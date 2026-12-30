'use client';

import { useCallback, useEffect, useReducer, useRef } from 'react';

import type { PDFDocumentProxy } from 'pdfjs-dist';

import { takePendingFile } from '@/shared/lib/pending-file';
import { postToProcessor } from '@/shared/lib/processor';

export type CompressLevel = 'extreme' | 'recommended' | 'less';

export const LEVEL_META: Record<CompressLevel, { label: string; description: string; ratio: number }> = {
  extreme:     { label: 'Highest compression', description: 'Low quality, high compression',   ratio: 0.22 },
  recommended: { label: 'Medium compression',  description: 'Okay quality, okay compression',  ratio: 0.42 },
  less:        { label: 'Low compression',      description: 'High quality, low compression',  ratio: 0.67 },
};

export type CompressPhase =
  | { phase: 'IDLE' }
  | { phase: 'LOADING_PDF'; file: File }
  | { phase: 'PREVIEWING'; file: File; pdf: PDFDocumentProxy; totalPages: number; level: CompressLevel }
  | { phase: 'PROCESSING'; file: File; level: CompressLevel }
  | { phase: 'DONE'; downloadUrl: string; filename: string; originalSize: number; compressedSize: number }
  | { phase: 'ERROR'; message: string };

type Action =
  | { type: 'FILE_SELECTED'; file: File }
  | { type: 'PDF_LOADED'; pdf: PDFDocumentProxy; totalPages: number }
  | { type: 'PDF_LOAD_ERROR'; message: string }
  | { type: 'SET_LEVEL'; level: CompressLevel }
  | { type: 'SUBMIT' }
  | { type: 'COMPRESS_SUCCESS'; downloadUrl: string; filename: string; originalSize: number; compressedSize: number }
  | { type: 'COMPRESS_ERROR'; message: string }
  | { type: 'RESET' };

function reducer(state: CompressPhase, action: Action): CompressPhase {
  switch (action.type) {
    case 'FILE_SELECTED':
      return { phase: 'LOADING_PDF', file: action.file };

    case 'PDF_LOADED':
      if (state.phase !== 'LOADING_PDF') return state;
      return { phase: 'PREVIEWING', file: state.file, pdf: action.pdf, totalPages: action.totalPages, level: 'recommended' };

    case 'PDF_LOAD_ERROR':
      return { phase: 'ERROR', message: action.message };

    case 'SET_LEVEL':
      if (state.phase !== 'PREVIEWING') return state;
      return { ...state, level: action.level };

    case 'SUBMIT':
      if (state.phase !== 'PREVIEWING') return state;
      return { phase: 'PROCESSING', file: state.file, level: state.level };

    case 'COMPRESS_SUCCESS':
      return {
        phase: 'DONE',
        downloadUrl: action.downloadUrl,
        filename: action.filename,
        originalSize: action.originalSize,
        compressedSize: action.compressedSize,
      };

    case 'COMPRESS_ERROR':
      return { phase: 'ERROR', message: action.message };

    case 'RESET':
      return { phase: 'IDLE' };

    default:
      return state;
  }
}

export function useCompressMachine() {
  const [state, dispatch] = useReducer(reducer, { phase: 'IDLE' });
  const blobUrlRef = useRef<string | null>(null);

  useEffect(() => {
    return () => { if (blobUrlRef.current) URL.revokeObjectURL(blobUrlRef.current); };
  }, []);

  // Pick up file passed from home page
  useEffect(() => {
    const file = takePendingFile();
    if (file) dispatch({ type: 'FILE_SELECTED', file });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Load PDF when file selected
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
        if (!cancelled) dispatch({ type: 'PDF_LOAD_ERROR', message: 'Could not read PDF. The file may be corrupt or password-protected.' });
      }
    })();

    return () => { cancelled = true; };
  }, [state.phase === 'LOADING_PDF' ? state.file : null]); // eslint-disable-line react-hooks/exhaustive-deps

  // Execute compression when PROCESSING
  useEffect(() => {
    if (state.phase !== 'PROCESSING') return;
    const { file, level } = state;
    let cancelled = false;

    (async () => {
      try {
        const formData = new FormData();
        formData.append('file', file);
        formData.append('level', level);

        const res = await postToProcessor('compress', formData);
        if (cancelled) return;

        if (!res.ok) {
          let message = 'Compression failed. Try again.';
          try { const json = await res.json(); message = json.error ?? message; } catch { /* ignore */ }
          dispatch({ type: 'COMPRESS_ERROR', message });
          return;
        }

        const originalSize = parseInt(res.headers.get('x-original-size') ?? '0', 10);
        const compressedSize = parseInt(res.headers.get('x-compressed-size') ?? '0', 10);

        const blob = await res.blob();
        if (cancelled) return;

        if (blobUrlRef.current) URL.revokeObjectURL(blobUrlRef.current);
        const downloadUrl = URL.createObjectURL(blob);
        blobUrlRef.current = downloadUrl;

        const baseName = file.name.replace(/\.pdf$/i, '');
        dispatch({
          type: 'COMPRESS_SUCCESS',
          downloadUrl,
          filename: `${baseName}_compressed.pdf`,
          originalSize: originalSize || file.size,
          compressedSize: compressedSize || blob.size,
        });
      } catch {
        if (!cancelled) dispatch({ type: 'COMPRESS_ERROR', message: 'Network error. Check your connection and try again.' });
      }
    })();

    return () => { cancelled = true; };
  }, [state.phase]); // eslint-disable-line react-hooks/exhaustive-deps

  const selectFile = useCallback((file: File) => dispatch({ type: 'FILE_SELECTED', file }), []);
  const setLevel = useCallback((level: CompressLevel) => dispatch({ type: 'SET_LEVEL', level }), []);
  const submit = useCallback(() => dispatch({ type: 'SUBMIT' }), []);
  const reset = useCallback(() => dispatch({ type: 'RESET' }), []);

  return { state, selectFile, setLevel, submit, reset };
}
