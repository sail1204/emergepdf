'use client';

import { useCallback, useEffect, useReducer, useRef } from 'react';

import type { PDFDocumentProxy } from 'pdfjs-dist';

import { takePendingFile } from '@/shared/lib/pending-file';

export type EditTool = 'select' | 'text' | 'sign' | 'whiteout' | 'tick' | 'cross';

// Coordinates are normalized (0–1) relative to page width/height.
// y=0 is the TOP of the page in screen space.
export type Annotation =
  | { id: string; pageIndex: number; type: 'text'; x: number; y: number; content: string; fontSize: number }
  | { id: string; pageIndex: number; type: 'sign'; x: number; y: number; width: number; height: number; dataUrl: string }
  | { id: string; pageIndex: number; type: 'whiteout'; x: number; y: number; width: number; height: number }
  | { id: string; pageIndex: number; type: 'tick'; x: number; y: number; size: number }
  | { id: string; pageIndex: number; type: 'cross'; x: number; y: number; size: number };

export type EditPhase =
  | { phase: 'IDLE' }
  | { phase: 'LOADING_PDF'; file: File }
  | { phase: 'EDITING'; file: File; pdf: PDFDocumentProxy; totalPages: number; annotations: Annotation[]; activeTool: EditTool; pendingSignature: string | null }
  | { phase: 'SAVING'; file: File; pdf: PDFDocumentProxy; totalPages: number; annotations: Annotation[] }
  | { phase: 'DONE'; downloadUrl: string; filename: string }
  | { phase: 'ERROR'; message: string };

type Action =
  | { type: 'FILE_SELECTED'; file: File }
  | { type: 'PDF_LOADED'; pdf: PDFDocumentProxy; totalPages: number }
  | { type: 'PDF_LOAD_ERROR'; message: string }
  | { type: 'SET_TOOL'; tool: EditTool }
  | { type: 'SET_SIGNATURE'; dataUrl: string }
  | { type: 'ADD_ANNOTATION'; annotation: Annotation }
  | { type: 'REMOVE_ANNOTATION'; id: string }
  | { type: 'MOVE_ANNOTATION'; id: string; x: number; y: number }
  | { type: 'RESIZE_ANNOTATION'; id: string; width: number; height: number }
  | { type: 'RESIZE_STAMP'; id: string; size: number }
  | { type: 'UNDO' }
  | { type: 'CLEAR_ALL' }
  | { type: 'SUBMIT' }
  | { type: 'SAVE_SUCCESS'; downloadUrl: string; filename: string }
  | { type: 'SAVE_ERROR'; message: string }
  | { type: 'RESET' };

let annotationCounter = 0;
export function nextAnnotationId() { return `ann-${++annotationCounter}`; }

function reducer(state: EditPhase, action: Action): EditPhase {
  switch (action.type) {
    case 'FILE_SELECTED':
      return { phase: 'LOADING_PDF', file: action.file };

    case 'PDF_LOADED':
      if (state.phase !== 'LOADING_PDF') return state;
      return { phase: 'EDITING', file: state.file, pdf: action.pdf, totalPages: action.totalPages, annotations: [], activeTool: 'select', pendingSignature: null };

    case 'PDF_LOAD_ERROR':
      return { phase: 'ERROR', message: action.message };

    case 'SET_TOOL':
      if (state.phase !== 'EDITING') return state;
      return { ...state, activeTool: action.tool };

    case 'SET_SIGNATURE':
      if (state.phase !== 'EDITING') return state;
      return { ...state, pendingSignature: action.dataUrl, activeTool: 'sign' };

    case 'ADD_ANNOTATION':
      if (state.phase !== 'EDITING') return state;
      return { ...state, annotations: [...state.annotations, action.annotation] };

    case 'REMOVE_ANNOTATION':
      if (state.phase !== 'EDITING') return state;
      return { ...state, annotations: state.annotations.filter((a) => a.id !== action.id) };

    case 'MOVE_ANNOTATION':
      if (state.phase !== 'EDITING') return state;
      return { ...state, annotations: state.annotations.map((a) => a.id === action.id ? { ...a, x: action.x, y: action.y } : a) };

    case 'RESIZE_ANNOTATION':
      if (state.phase !== 'EDITING') return state;
      return { ...state, annotations: state.annotations.map((a) => a.id === action.id && (a.type === 'whiteout' || a.type === 'sign') ? { ...a, width: action.width, height: action.height } : a) };

    case 'RESIZE_STAMP':
      if (state.phase !== 'EDITING') return state;
      return { ...state, annotations: state.annotations.map((a) => a.id === action.id && (a.type === 'tick' || a.type === 'cross') ? { ...a, size: action.size } : a) };

    case 'UNDO':
      if (state.phase !== 'EDITING') return state;
      return { ...state, annotations: state.annotations.slice(0, -1) };

    case 'CLEAR_ALL':
      if (state.phase !== 'EDITING') return state;
      return { ...state, annotations: [] };

    case 'SUBMIT':
      if (state.phase !== 'EDITING') return state;
      return { phase: 'SAVING', file: state.file, pdf: state.pdf, totalPages: state.totalPages, annotations: state.annotations };

    case 'SAVE_SUCCESS':
      return { phase: 'DONE', downloadUrl: action.downloadUrl, filename: action.filename };

    case 'SAVE_ERROR':
      return { phase: 'ERROR', message: action.message };

    case 'RESET':
      return { phase: 'IDLE' };

    default:
      return state;
  }
}

export function useEditMachine() {
  const [state, dispatch] = useReducer(reducer, { phase: 'IDLE' });
  const blobUrlRef = useRef<string | null>(null);

  useEffect(() => {
    return () => { if (blobUrlRef.current) URL.revokeObjectURL(blobUrlRef.current); };
  }, []);

  useEffect(() => {
    const file = takePendingFile();
    if (file) dispatch({ type: 'FILE_SELECTED', file });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Load PDF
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

  // Save — stamp annotations with pdf-lib
  useEffect(() => {
    if (state.phase !== 'SAVING') return;
    const { file, annotations } = state;
    let cancelled = false;

    (async () => {
      try {
        const { PDFDocument, rgb } = await import('pdf-lib');
        const arrayBuffer = await file.arrayBuffer();
        const pdfDoc = await PDFDocument.load(arrayBuffer);
        const pages = pdfDoc.getPages();

        for (const ann of annotations) {
          const page = pages[ann.pageIndex];
          if (!page) continue;
          const { width: pw, height: ph } = page.getSize();

          if (ann.type === 'whiteout') {
            // PDF origin is bottom-left; screen y=0 is top
            page.drawRectangle({
              x: ann.x * pw,
              y: ph - (ann.y + ann.height) * ph,
              width: ann.width * pw,
              height: ann.height * ph,
              color: rgb(1, 1, 1),
            });
          } else if (ann.type === 'text') {
            page.drawText(ann.content, {
              x: ann.x * pw,
              y: ph - ann.y * ph - ann.fontSize,
              size: ann.fontSize,
              color: rgb(0, 0, 0),
            });
          } else if (ann.type === 'sign') {
            const base64 = ann.dataUrl.split(',')[1];
            const imgBytes = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
            const img = ann.dataUrl.startsWith('data:image/png')
              ? await pdfDoc.embedPng(imgBytes)
              : await pdfDoc.embedJpg(imgBytes);
            page.drawImage(img, {
              x: ann.x * pw,
              y: ph - (ann.y + ann.height) * ph,
              width: ann.width * pw,
              height: ann.height * ph,
            });
          } else if (ann.type === 'tick') {
            // Green checkmark: two strokes meeting at a pivot point
            const sW = ann.size * pw;
            const sH = ann.size * ph;
            const bx = ann.x * pw;
            const by = ph - ann.y * ph; // PDF y of top edge (y increases upward in PDF)
            const thickness = Math.max(1.5, sW * 0.07);
            const black = rgb(0, 0, 0);
            page.drawLine({ start: { x: bx, y: by - 0.55 * sH }, end: { x: bx + 0.38 * sW, y: by - sH }, thickness, color: black });
            page.drawLine({ start: { x: bx + 0.38 * sW, y: by - sH }, end: { x: bx + sW, y: by - 0.12 * sH }, thickness, color: black });
          } else if (ann.type === 'cross') {
            // Black X: two diagonal strokes
            const sW = ann.size * pw;
            const sH = ann.size * ph;
            const bx = ann.x * pw;
            const by = ph - ann.y * ph;
            const thickness = Math.max(1.5, sW * 0.07);
            const black = rgb(0, 0, 0);
            page.drawLine({ start: { x: bx, y: by }, end: { x: bx + sW, y: by - sH }, thickness, color: black });
            page.drawLine({ start: { x: bx + sW, y: by }, end: { x: bx, y: by - sH }, thickness, color: black });
          }
        }

        if (cancelled) return;
        const pdfBytes = await pdfDoc.save();
        const blob = new Blob([pdfBytes.buffer as ArrayBuffer], { type: 'application/pdf' });
        if (blobUrlRef.current) URL.revokeObjectURL(blobUrlRef.current);
        const downloadUrl = URL.createObjectURL(blob);
        blobUrlRef.current = downloadUrl;
        const baseName = file.name.replace(/\.pdf$/i, '');
        dispatch({ type: 'SAVE_SUCCESS', downloadUrl, filename: `${baseName}_edited.pdf` });
      } catch (err) {
        if (!cancelled) dispatch({ type: 'SAVE_ERROR', message: `Could not save PDF: ${err}` });
      }
    })();

    return () => { cancelled = true; };
  }, [state.phase]); // eslint-disable-line react-hooks/exhaustive-deps

  const selectFile = useCallback((file: File) => dispatch({ type: 'FILE_SELECTED', file }), []);
  const setTool = useCallback((tool: EditTool) => dispatch({ type: 'SET_TOOL', tool }), []);
  const setSignature = useCallback((dataUrl: string) => dispatch({ type: 'SET_SIGNATURE', dataUrl }), []);
  const addAnnotation = useCallback((annotation: Annotation) => dispatch({ type: 'ADD_ANNOTATION', annotation }), []);
  const removeAnnotation = useCallback((id: string) => dispatch({ type: 'REMOVE_ANNOTATION', id }), []);
  const moveAnnotation = useCallback((id: string, x: number, y: number) => dispatch({ type: 'MOVE_ANNOTATION', id, x, y }), []);
  const resizeAnnotation = useCallback((id: string, width: number, height: number) => dispatch({ type: 'RESIZE_ANNOTATION', id, width, height }), []);
  const resizeStamp = useCallback((id: string, size: number) => dispatch({ type: 'RESIZE_STAMP', id, size }), []);
  const undo = useCallback(() => dispatch({ type: 'UNDO' }), []);
  const clearAll = useCallback(() => dispatch({ type: 'CLEAR_ALL' }), []);
  const submit = useCallback(() => dispatch({ type: 'SUBMIT' }), []);
  const reset = useCallback(() => dispatch({ type: 'RESET' }), []);

  return { state, selectFile, setTool, setSignature, addAnnotation, removeAnnotation, moveAnnotation, resizeAnnotation, resizeStamp, undo, clearAll, submit, reset };
}
