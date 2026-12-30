'use client';

import { useCallback, useEffect, useReducer, useRef } from 'react';

import type { PDFDocumentProxy } from 'pdfjs-dist';

import { takePendingFile } from '@/shared/lib/pending-file';
import { postToProcessor } from '@/shared/lib/processor';

export type SplitMode = 'pages' | 'ranges' | 'size';

export type SplitRange = { id: string; from: number; to: number };

type SplitConfig =
  | { mode: 'pages'; pages: number[]; merge: boolean }
  | { mode: 'ranges'; ranges: number[][]; merge: boolean }
  | { mode: 'size'; maxSizeKb: number; allowCompression: boolean };

export type SplitPhase =
  | { phase: 'IDLE' }
  | { phase: 'LOADING_PDF'; file: File }
  | {
      phase: 'PREVIEWING';
      file: File;
      pdf: PDFDocumentProxy;
      totalPages: number;
      mode: SplitMode;
      // Pages mode
      extractMode: 'all' | 'select';
      selectedPages: Set<number>;
      // Ranges mode
      ranges: SplitRange[];
      mergeRanges: boolean;
      // Size mode
      maxSize: number;
      sizeUnit: 'KB' | 'MB';
      allowCompression: boolean;
    }
  | { phase: 'PROCESSING'; file: File; config: SplitConfig; pageCount: number }
  | { phase: 'DONE'; downloadUrl: string; pageCount: number; filename: string }
  | { phase: 'ERROR'; message: string };

type Action =
  | { type: 'FILE_SELECTED'; file: File }
  | { type: 'PDF_LOADED'; pdf: PDFDocumentProxy; totalPages: number }
  | { type: 'PDF_LOAD_ERROR'; message: string }
  | { type: 'SET_MODE'; mode: SplitMode }
  | { type: 'SET_EXTRACT_MODE'; extractMode: 'all' | 'select' }
  | { type: 'TOGGLE_PAGE'; page: number }
  | { type: 'SELECT_ALL_PAGES' }
  | { type: 'DESELECT_ALL_PAGES' }
  | { type: 'ADD_RANGE' }
  | { type: 'REMOVE_RANGE'; id: string }
  | { type: 'UPDATE_RANGE'; id: string; field: 'from' | 'to'; value: number }
  | { type: 'TOGGLE_MERGE' }
  | { type: 'SET_MAX_SIZE'; value: number }
  | { type: 'SET_SIZE_UNIT'; unit: 'KB' | 'MB' }
  | { type: 'TOGGLE_COMPRESSION' }
  | { type: 'SUBMIT' }
  | { type: 'SPLIT_SUCCESS'; downloadUrl: string; pageCount: number; filename: string }
  | { type: 'SPLIT_ERROR'; message: string }
  | { type: 'RESET' };

let rangeIdCounter = 0;
function nextRangeId() { return String(++rangeIdCounter); }

function reducer(state: SplitPhase, action: Action): SplitPhase {
  switch (action.type) {
    case 'FILE_SELECTED':
      return { phase: 'LOADING_PDF', file: action.file };

    case 'PDF_LOADED':
      if (state.phase !== 'LOADING_PDF') return state;
      return {
        phase: 'PREVIEWING',
        file: state.file,
        pdf: action.pdf,
        totalPages: action.totalPages,
        mode: 'pages',
        extractMode: 'all',
        selectedPages: new Set(),
        ranges: [{ id: nextRangeId(), from: 1, to: action.totalPages }],
        mergeRanges: false,
        maxSize: 500,
        sizeUnit: 'KB',
        allowCompression: false,
      };

    case 'PDF_LOAD_ERROR':
      return { phase: 'ERROR', message: action.message };

    case 'SET_MODE':
      if (state.phase !== 'PREVIEWING') return state;
      return { ...state, mode: action.mode };

    case 'SET_EXTRACT_MODE':
      if (state.phase !== 'PREVIEWING') return state;
      return { ...state, extractMode: action.extractMode };

    case 'TOGGLE_PAGE': {
      if (state.phase !== 'PREVIEWING') return state;
      const next = new Set(state.selectedPages);
      if (next.has(action.page)) next.delete(action.page);
      else next.add(action.page);
      return { ...state, selectedPages: next };
    }

    case 'SELECT_ALL_PAGES': {
      if (state.phase !== 'PREVIEWING') return state;
      return { ...state, selectedPages: new Set(Array.from({ length: state.totalPages }, (_, i) => i + 1)) };
    }

    case 'DESELECT_ALL_PAGES': {
      if (state.phase !== 'PREVIEWING') return state;
      return { ...state, selectedPages: new Set() };
    }

    case 'ADD_RANGE': {
      if (state.phase !== 'PREVIEWING') return state;
      if (state.ranges.length >= 20) return state;
      // Split the last range at its midpoint so the new range covers a distinct set of pages
      const last = state.ranges[state.ranges.length - 1];
      if (last.from >= last.to) return state; // single-page range can't be split further
      const mid = Math.floor((last.from + last.to) / 2);
      return {
        ...state,
        ranges: [
          ...state.ranges.slice(0, -1),
          { ...last, to: mid },
          { id: nextRangeId(), from: mid + 1, to: last.to },
        ],
      };
    }

    case 'REMOVE_RANGE': {
      if (state.phase !== 'PREVIEWING' || state.ranges.length <= 1) return state;
      return { ...state, ranges: state.ranges.filter((r) => r.id !== action.id) };
    }

    case 'UPDATE_RANGE': {
      if (state.phase !== 'PREVIEWING') return state;
      const ranges = state.ranges.map((r) => {
        if (r.id !== action.id) return r;
        const updated = { ...r, [action.field]: action.value };
        // Auto-clamp
        if (action.field === 'from' && updated.from > updated.to) updated.to = updated.from;
        if (action.field === 'to' && updated.to < updated.from) updated.from = updated.to;
        return updated;
      });
      return { ...state, ranges };
    }

    case 'TOGGLE_MERGE':
      if (state.phase !== 'PREVIEWING') return state;
      return { ...state, mergeRanges: !state.mergeRanges };

    case 'SET_MAX_SIZE':
      if (state.phase !== 'PREVIEWING') return state;
      return { ...state, maxSize: action.value };

    case 'SET_SIZE_UNIT':
      if (state.phase !== 'PREVIEWING') return state;
      return { ...state, sizeUnit: action.unit };

    case 'TOGGLE_COMPRESSION':
      if (state.phase !== 'PREVIEWING') return state;
      return { ...state, allowCompression: !state.allowCompression };

    case 'SUBMIT': {
      if (state.phase !== 'PREVIEWING') return state;

      if (state.mode === 'pages') {
        const pages =
          state.extractMode === 'all'
            ? Array.from({ length: state.totalPages }, (_, i) => i + 1)
            : [...state.selectedPages].sort((a, b) => a - b);
        if (pages.length === 0) return state;
        return { phase: 'PROCESSING', file: state.file, config: { mode: 'pages', pages, merge: state.mergeRanges }, pageCount: pages.length };
      }

      if (state.mode === 'ranges') {
        const valid = state.ranges.every(
          (r) => r.from >= 1 && r.to <= state.totalPages && r.from <= r.to
        );
        if (!valid || state.ranges.length === 0) return state;
        const rangeGroups = state.ranges.map((r) =>
          Array.from({ length: r.to - r.from + 1 }, (_, i) => r.from + i)
        );
        return {
          phase: 'PROCESSING',
          file: state.file,
          config: { mode: 'ranges', ranges: rangeGroups, merge: state.mergeRanges },
          pageCount: rangeGroups.reduce((sum, g) => sum + g.length, 0),
        };
      }

      if (state.mode === 'size') {
        if (state.maxSize <= 0) return state;
        const maxSizeKb = state.sizeUnit === 'MB' ? state.maxSize * 1024 : state.maxSize;
        return {
          phase: 'PROCESSING',
          file: state.file,
          config: { mode: 'size', maxSizeKb, allowCompression: state.allowCompression },
          pageCount: state.totalPages,
        };
      }

      return state;
    }

    case 'SPLIT_SUCCESS':
      return {
        phase: 'DONE',
        downloadUrl: action.downloadUrl,
        pageCount: action.pageCount,
        filename: action.filename,
      };

    case 'SPLIT_ERROR':
      return { phase: 'ERROR', message: action.message };

    case 'RESET':
      return { phase: 'IDLE' };

    default:
      return state;
  }
}

export function useSplitMachine() {
  const [state, dispatch] = useReducer(reducer, { phase: 'IDLE' });
  const stateRef = useRef(state);
  const blobUrlRef = useRef<string | null>(null);

  useEffect(() => { stateRef.current = state; }, [state]);

  // Auto-load file passed from home page hub
  useEffect(() => {
    const file = takePendingFile();
    if (file) dispatch({ type: 'FILE_SELECTED', file });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Revoke blob URL on unmount
  useEffect(() => {
    return () => {
      if (blobUrlRef.current) URL.revokeObjectURL(blobUrlRef.current);
    };
  }, []);

  // Load PDF when file is selected
  useEffect(() => {
    if (state.phase !== 'LOADING_PDF') return;
    const file = state.file;
    let cancelled = false;

    (async () => {
      try {
        const pdfjsLib = await import('pdfjs-dist');
        pdfjsLib.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs';
        const arrayBuffer = await file.arrayBuffer();
        const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
        if (!cancelled) {
          if (pdf.numPages > 200) {
            dispatch({ type: 'PDF_LOAD_ERROR', message: 'This PDF has more than 200 pages. Please use a smaller file.' });
          } else {
            dispatch({ type: 'PDF_LOADED', pdf, totalPages: pdf.numPages });
          }
        }
      } catch {
        if (!cancelled)
          dispatch({ type: 'PDF_LOAD_ERROR', message: 'Could not read PDF. The file may be corrupt or password-protected.' });
      }
    })();

    return () => { cancelled = true; };
  }, [state.phase === 'LOADING_PDF' ? state.file : null]); // eslint-disable-line react-hooks/exhaustive-deps

  // Execute split when PROCESSING
  useEffect(() => {
    if (state.phase !== 'PROCESSING') return;
    const { file, config, pageCount } = state;
    let cancelled = false;

    (async () => {
      try {
        const formData = new FormData();
        formData.append('file', file);
        formData.append('mode', config.mode);

        if (config.mode === 'pages') {
          formData.append('pages', JSON.stringify(config.pages));
          formData.append('merge', String(config.merge));
        } else if (config.mode === 'ranges') {
          formData.append('ranges', JSON.stringify(config.ranges));
          formData.append('merge', String(config.merge));
        } else if (config.mode === 'size') {
          formData.append('max_size_kb', String(config.maxSizeKb));
          formData.append('allow_compression', String(config.allowCompression));
        }

        const res = await postToProcessor('split', formData);
        if (cancelled) return;

        if (!res.ok) {
          let message = 'Something went wrong. Try again.';
          try { const json = await res.json(); message = json.error ?? message; } catch { /* ignore */ }
          dispatch({ type: 'SPLIT_ERROR', message });
          return;
        }

        const blob = await res.blob();
        if (cancelled) return;

        if (blobUrlRef.current) URL.revokeObjectURL(blobUrlRef.current);
        const downloadUrl = URL.createObjectURL(blob);
        blobUrlRef.current = downloadUrl;

        const baseName = file.name.replace(/\.pdf$/i, '');
        dispatch({
          type: 'SPLIT_SUCCESS',
          downloadUrl,
          pageCount,
          filename: `${baseName}_split.zip`,
        });
      } catch {
        if (!cancelled)
          dispatch({ type: 'SPLIT_ERROR', message: 'Network error. Check your connection and try again.' });
      }
    })();

    return () => { cancelled = true; };
  }, [state.phase === 'PROCESSING' ? state.file : null]); // eslint-disable-line react-hooks/exhaustive-deps

  const selectFile = useCallback((file: File) => dispatch({ type: 'FILE_SELECTED', file }), []);
  const setMode = useCallback((mode: SplitMode) => dispatch({ type: 'SET_MODE', mode }), []);
  const setExtractMode = useCallback((extractMode: 'all' | 'select') => dispatch({ type: 'SET_EXTRACT_MODE', extractMode }), []);
  const togglePage = useCallback((page: number) => dispatch({ type: 'TOGGLE_PAGE', page }), []);
  const selectAllPages = useCallback(() => dispatch({ type: 'SELECT_ALL_PAGES' }), []);
  const deselectAllPages = useCallback(() => dispatch({ type: 'DESELECT_ALL_PAGES' }), []);
  const addRange = useCallback(() => dispatch({ type: 'ADD_RANGE' }), []);
  const removeRange = useCallback((id: string) => dispatch({ type: 'REMOVE_RANGE', id }), []);
  const updateRange = useCallback((id: string, field: 'from' | 'to', value: number) => dispatch({ type: 'UPDATE_RANGE', id, field, value }), []);
  const toggleMerge = useCallback(() => dispatch({ type: 'TOGGLE_MERGE' }), []);
  const setMaxSize = useCallback((value: number) => dispatch({ type: 'SET_MAX_SIZE', value }), []);
  const setSizeUnit = useCallback((unit: 'KB' | 'MB') => dispatch({ type: 'SET_SIZE_UNIT', unit }), []);
  const toggleCompression = useCallback(() => dispatch({ type: 'TOGGLE_COMPRESSION' }), []);
  const submit = useCallback(() => dispatch({ type: 'SUBMIT' }), []);
  const reset = useCallback(() => dispatch({ type: 'RESET' }), []);

  return {
    state,
    selectFile,
    setMode,
    setExtractMode,
    togglePage,
    selectAllPages,
    deselectAllPages,
    addRange,
    removeRange,
    updateRange,
    toggleMerge,
    setMaxSize,
    setSizeUnit,
    toggleCompression,
    submit,
    reset,
  };
}
