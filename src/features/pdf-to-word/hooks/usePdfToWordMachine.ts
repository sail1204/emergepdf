'use client';

import { useCallback, useEffect, useReducer, useRef } from 'react';

import type { PDFDocumentProxy } from 'pdfjs-dist';

import { takePendingFile } from '@/shared/lib/pending-file';
import { postToProcessor } from '@/shared/lib/processor';

export type PdfToWordPhase =
  | { phase: 'IDLE' }
  | { phase: 'LOADING_PDF'; file: File }
  | { phase: 'PREVIEWING'; file: File; pdf: PDFDocumentProxy; totalPages: number }
  | { phase: 'PROCESSING'; file: File }
  | { phase: 'DONE'; downloadUrl: string; filename: string }
  | { phase: 'ERROR'; message: string };

type Action =
  | { type: 'FILE_SELECTED'; file: File }
  | { type: 'PDF_LOADED'; pdf: PDFDocumentProxy; totalPages: number }
  | { type: 'PDF_LOAD_ERROR'; message: string }
  | { type: 'SUBMIT' }
  | { type: 'CONVERT_SUCCESS'; downloadUrl: string; filename: string }
  | { type: 'CONVERT_ERROR'; message: string }
  | { type: 'RESET' };

function reducer(state: PdfToWordPhase, action: Action): PdfToWordPhase {
  switch (action.type) {
    case 'FILE_SELECTED':
      return { phase: 'LOADING_PDF', file: action.file };

    case 'PDF_LOADED':
      if (state.phase !== 'LOADING_PDF') return state;
      return { phase: 'PREVIEWING', file: state.file, pdf: action.pdf, totalPages: action.totalPages };

    case 'PDF_LOAD_ERROR':
      return { phase: 'ERROR', message: action.message };

    case 'SUBMIT':
      if (state.phase !== 'PREVIEWING') return state;
      return { phase: 'PROCESSING', file: state.file };

    case 'CONVERT_SUCCESS':
      return { phase: 'DONE', downloadUrl: action.downloadUrl, filename: action.filename };

    case 'CONVERT_ERROR':
      return { phase: 'ERROR', message: action.message };

    case 'RESET':
      return { phase: 'IDLE' };

    default:
      return state;
  }
}

export function usePdfToWordMachine() {
  const [state, dispatch] = useReducer(reducer, { phase: 'IDLE' });
  const blobUrlRef = useRef<string | null>(null);

  useEffect(() => {
    return () => { if (blobUrlRef.current) URL.revokeObjectURL(blobUrlRef.current); };
  }, []);

  useEffect(() => {
    const file = takePendingFile();
    if (file) dispatch({ type: 'FILE_SELECTED', file });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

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

  useEffect(() => {
    if (state.phase !== 'PROCESSING') return;
    const { file } = state;
    let cancelled = false;

    (async () => {
      try {
        const formData = new FormData();
        formData.append('file', file);

        const res = await postToProcessor('pdf-to-word', formData);
        if (cancelled) return;

        if (!res.ok) {
          let message = 'Conversion failed. Try again.';
          try { const json = await res.json(); message = json.error ?? message; } catch { /* ignore */ }
          dispatch({ type: 'CONVERT_ERROR', message });
          return;
        }

        const blob = await res.blob();
        if (cancelled) return;

        if (blobUrlRef.current) URL.revokeObjectURL(blobUrlRef.current);
        const downloadUrl = URL.createObjectURL(blob);
        blobUrlRef.current = downloadUrl;

        const baseName = file.name.replace(/\.pdf$/i, '');
        dispatch({ type: 'CONVERT_SUCCESS', downloadUrl, filename: `${baseName}.docx` });
      } catch {
        if (!cancelled) dispatch({ type: 'CONVERT_ERROR', message: 'Network error. Check your connection and try again.' });
      }
    })();

    return () => { cancelled = true; };
  }, [state.phase]); // eslint-disable-line react-hooks/exhaustive-deps

  const selectFile = useCallback((file: File) => dispatch({ type: 'FILE_SELECTED', file }), []);
  const submit = useCallback(() => dispatch({ type: 'SUBMIT' }), []);
  const reset = useCallback(() => dispatch({ type: 'RESET' }), []);

  return { state, selectFile, submit, reset };
}
