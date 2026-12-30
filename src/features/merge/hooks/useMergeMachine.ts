'use client';

import { useCallback, useEffect, useReducer, useRef } from 'react';

import type { PDFDocumentProxy } from 'pdfjs-dist';

import { takePendingFile, takePendingFiles } from '@/shared/lib/pending-file';
import { postToProcessor } from '@/shared/lib/processor';

export type MergeFileEntry =
  | { id: string; status: 'loading'; file: File }
  | { id: string; status: 'ready'; file: File; pdf: PDFDocumentProxy; totalPages: number }
  | { id: string; status: 'error'; file: File; message: string };

export type MergePhase =
  | { phase: 'IDLE' }
  | { phase: 'READY'; files: MergeFileEntry[] }
  | { phase: 'PROCESSING'; files: MergeFileEntry[] }
  | { phase: 'DONE'; downloadUrl: string; fileCount: number; filename: string }
  | { phase: 'ERROR'; message: string };

type Action =
  | { type: 'ADD_FILES'; files: File[] }
  | { type: 'FILE_PDF_LOADED'; id: string; pdf: PDFDocumentProxy; totalPages: number }
  | { type: 'FILE_PDF_ERROR'; id: string; message: string }
  | { type: 'REMOVE_FILE'; id: string }
  | { type: 'REORDER'; fromIndex: number; toIndex: number }
  | { type: 'SUBMIT' }
  | { type: 'MERGE_SUCCESS'; downloadUrl: string; fileCount: number; filename: string }
  | { type: 'MERGE_ERROR'; message: string }
  | { type: 'RESET' };

let idCounter = 0;
function nextId() { return String(++idCounter); }

function reducer(state: MergePhase, action: Action): MergePhase {
  switch (action.type) {
    case 'ADD_FILES': {
      const newEntries: MergeFileEntry[] = action.files.map((f) => ({
        id: nextId(),
        status: 'loading' as const,
        file: f,
      }));
      if (newEntries.length === 0) return state;
      if (state.phase === 'IDLE') {
        return { phase: 'READY', files: newEntries };
      }
      if (state.phase === 'READY') {
        return { ...state, files: [...state.files, ...newEntries] };
      }
      return state;
    }

    case 'FILE_PDF_LOADED': {
      if (state.phase !== 'READY') return state;
      return {
        ...state,
        files: state.files.map((f) =>
          f.id === action.id
            ? { id: f.id, status: 'ready' as const, file: f.file, pdf: action.pdf, totalPages: action.totalPages }
            : f
        ),
      };
    }

    case 'FILE_PDF_ERROR': {
      if (state.phase !== 'READY') return state;
      return {
        ...state,
        files: state.files.map((f) =>
          f.id === action.id
            ? { id: f.id, status: 'error' as const, file: f.file, message: action.message }
            : f
        ),
      };
    }

    case 'REMOVE_FILE': {
      if (state.phase !== 'READY') return state;
      const filtered = state.files.filter((f) => f.id !== action.id);
      if (filtered.length === 0) return { phase: 'IDLE' };
      return { ...state, files: filtered };
    }

    case 'REORDER': {
      if (state.phase !== 'READY') return state;
      const { fromIndex, toIndex } = action;
      if (fromIndex === toIndex) return state;
      const arr = [...state.files];
      const [moved] = arr.splice(fromIndex, 1);
      arr.splice(toIndex, 0, moved);
      return { ...state, files: arr };
    }

    case 'SUBMIT': {
      if (state.phase !== 'READY') return state;
      const readyCount = state.files.filter((f) => f.status === 'ready').length;
      if (readyCount < 2) return state;
      return { phase: 'PROCESSING', files: state.files };
    }

    case 'MERGE_SUCCESS':
      return {
        phase: 'DONE',
        downloadUrl: action.downloadUrl,
        fileCount: action.fileCount,
        filename: action.filename,
      };

    case 'MERGE_ERROR':
      return { phase: 'ERROR', message: action.message };

    case 'RESET':
      return { phase: 'IDLE' };

    default:
      return state;
  }
}

export function useMergeMachine() {
  const [state, dispatch] = useReducer(reducer, { phase: 'IDLE' });
  const blobUrlRef = useRef<string | null>(null);
  const loadingRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    return () => {
      if (blobUrlRef.current) URL.revokeObjectURL(blobUrlRef.current);
    };
  }, []);

  // Pick up files passed from the home page hub
  useEffect(() => {
    const many = takePendingFiles();
    if (many.length > 0) { dispatch({ type: 'ADD_FILES', files: many }); return; }
    const one = takePendingFile();
    if (one) dispatch({ type: 'ADD_FILES', files: [one] });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Load PDFs for 'loading' entries
  const loadingIds =
    state.phase === 'READY'
      ? state.files
          .filter((f) => f.status === 'loading')
          .map((f) => f.id)
          .join(',')
      : '';

  useEffect(() => {
    if (state.phase !== 'READY') return;
    const toLoad = state.files.filter(
      (f) => f.status === 'loading' && !loadingRef.current.has(f.id)
    );
    for (const entry of toLoad) {
      const { id, file } = entry;
      loadingRef.current.add(id);
      (async () => {
        try {
          const pdfjsLib = await import('pdfjs-dist');
          pdfjsLib.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs';
          const arrayBuffer = await file.arrayBuffer();
          const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
          if (pdf.numPages > 200) {
            dispatch({ type: 'FILE_PDF_ERROR', id, message: 'This PDF has more than 200 pages. Please use a smaller file.' });
          } else {
            dispatch({ type: 'FILE_PDF_LOADED', id, pdf, totalPages: pdf.numPages });
          }
        } catch {
          dispatch({ type: 'FILE_PDF_ERROR', id, message: 'Could not read PDF. The file may be corrupt or password-protected.' });
        } finally {
          loadingRef.current.delete(id);
        }
      })();
    }
  }, [loadingIds]); // eslint-disable-line react-hooks/exhaustive-deps

  // Execute merge when PROCESSING
  useEffect(() => {
    if (state.phase !== 'PROCESSING') return;
    const readyFiles = state.files.filter(
      (f): f is Extract<MergeFileEntry, { status: 'ready' }> => f.status === 'ready'
    );
    if (readyFiles.length < 2) {
      dispatch({ type: 'MERGE_ERROR', message: 'Need at least 2 valid PDF files to merge.' });
      return;
    }
    let cancelled = false;

    (async () => {
      try {
        const formData = new FormData();
        for (const entry of readyFiles) {
          formData.append('files', entry.file);
        }
        const res = await postToProcessor('merge', formData);
        if (cancelled) return;
        if (!res.ok) {
          let message = 'Something went wrong. Try again.';
          try {
            const json = await res.json();
            message = json.error ?? message;
          } catch { /* ignore */ }
          dispatch({ type: 'MERGE_ERROR', message });
          return;
        }
        const blob = await res.blob();
        if (cancelled) return;
        if (blobUrlRef.current) URL.revokeObjectURL(blobUrlRef.current);
        const downloadUrl = URL.createObjectURL(blob);
        blobUrlRef.current = downloadUrl;
        const firstName = readyFiles[0].file.name.replace(/\.pdf$/i, '');
        dispatch({
          type: 'MERGE_SUCCESS',
          downloadUrl,
          fileCount: readyFiles.length,
          filename: `${firstName}_merged.pdf`,
        });
      } catch {
        if (!cancelled) {
          dispatch({ type: 'MERGE_ERROR', message: 'Network error. Check your connection and try again.' });
        }
      }
    })();

    return () => { cancelled = true; };
  }, [state.phase]); // eslint-disable-line react-hooks/exhaustive-deps

  const addFiles = useCallback((files: File[]) => dispatch({ type: 'ADD_FILES', files }), []);
  const removeFile = useCallback((id: string) => dispatch({ type: 'REMOVE_FILE', id }), []);
  const reorder = useCallback((fromIndex: number, toIndex: number) => dispatch({ type: 'REORDER', fromIndex, toIndex }), []);
  const submit = useCallback(() => dispatch({ type: 'SUBMIT' }), []);
  const reset = useCallback(() => dispatch({ type: 'RESET' }), []);

  return { state, addFiles, removeFile, reorder, submit, reset };
}
