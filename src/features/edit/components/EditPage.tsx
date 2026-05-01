'use client';

import { useEffect, useRef, useState } from 'react';
import type { PDFDocumentProxy } from 'pdfjs-dist';

import { useEditMachine } from '../hooks/useEditMachine';
import type { EditTool } from '../hooks/useEditMachine';
import { AnnotationLayer } from './AnnotationLayer';
import { SignaturePad } from './SignaturePad';
import { FileDropZone } from '@/platform/pdf/FileDropZone';
import styles from './EditPage.module.css';

const RENDER_WIDTH = 760;

/* Renders a single PDF page to a canvas */
function PdfPageCanvas({ pdf, pageNumber }: { pdf: PDFDocumentProxy; pageNumber: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const page = await pdf.getPage(pageNumber);
      const viewport = page.getViewport({ scale: RENDER_WIDTH / page.getViewport({ scale: 1 }).width });
      const canvas = canvasRef.current;
      if (!canvas || cancelled) return;
      canvas.width = viewport.width;
      canvas.height = viewport.height;
      const ctx = canvas.getContext('2d')!;
      await page.render({ canvasContext: ctx, viewport, canvas }).promise;
    })();
    return () => { cancelled = true; };
  }, [pdf, pageNumber]);

  return <canvas ref={canvasRef} className={styles.pageCanvas} />;
}

function ToolButton({ tool, active, label, icon, onClick }: { tool: EditTool; active: boolean; label: string; icon: React.ReactNode; onClick: () => void }) {
  return (
    <button
      type="button"
      className={`${styles.toolBtn} ${active ? styles.toolBtnActive : ''}`}
      onClick={onClick}
      title={label}
      aria-pressed={active}
    >
      {icon}
      <span>{label}</span>
    </button>
  );
}

type Toast = { id: number; message: string };
let toastId = 0;

export function EditPage() {
  const { state, selectFile, setTool, setSignature, addAnnotation, removeAnnotation, moveAnnotation, resizeAnnotation, resizeStamp, undo, clearAll, submit, reset } = useEditMachine();
  const [showSignPad, setShowSignPad] = useState(false);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const downloadLinkRef = useRef<HTMLAnchorElement>(null);

  function showToast(message: string) {
    const id = ++toastId;
    setToasts([{ id, message }]);
  }

  useEffect(() => {
    if (state.phase === 'DONE') downloadLinkRef.current?.click();
  }, [state.phase === 'DONE' ? state.downloadUrl : null]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (state.phase === 'ERROR') {
      showToast(state.message);
      setTimeout(reset, 100);
    }
  }, [state.phase === 'ERROR' ? state.message : null]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className={styles.page}>

      {/* ── IDLE ── */}
      {(state.phase === 'IDLE' || state.phase === 'ERROR') && (
        <>
          <div className={styles.header}>
            <h1 className={styles.heading}>Fill PDF</h1>
            <p className={styles.sub}>Add text, signatures, tick marks, and whiteout — no account needed.</p>
          </div>
          <FileDropZone onFile={selectFile} onError={showToast} maxFileSizeMb={50} />
          <div className={styles.trustStrip} role="note">
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
              <path d="M7 1L2 3v4c0 3 2.5 5.5 5 6 2.5-.5 5-3 5-6V3L7 1z" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round" />
              <path d="M5 7l1.5 1.5L9 5.5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            Files deleted automatically after 60 minutes. We never read your documents.
          </div>
        </>
      )}

      {/* ── LOADING ── */}
      {state.phase === 'LOADING_PDF' && (
        <div className={styles.loadingZone}>
          <div className={styles.spinner} />
          <p className={styles.loadingText}>Reading PDF…</p>
        </div>
      )}

      {/* ── EDITING ── */}
      {state.phase === 'EDITING' && (
        <>
          {/* Toolbar */}
          <div className={styles.toolbar}>
            <div className={styles.toolGroup}>
              <ToolButton tool="text" active={state.activeTool === 'text'} label="Text" onClick={() => setTool('text')}
                icon={<svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M2 4h12M8 4v9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /></svg>}
              />
              <ToolButton tool="sign" active={state.activeTool === 'sign'} label="Sign" onClick={() => setShowSignPad(true)}
                icon={<svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M2 12c2-4 4-8 5-8s1 3 2 3 2-2 3-2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /><path d="M2 14h12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /></svg>}
              />
              <ToolButton tool="whiteout" active={state.activeTool === 'whiteout'} label="Whiteout" onClick={() => setTool('whiteout')}
                icon={<svg width="16" height="16" viewBox="0 0 16 16" fill="none"><rect x="2" y="4" width="12" height="8" rx="1" stroke="currentColor" strokeWidth="1.5" /><path d="M5 8h6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /></svg>}
              />
              <ToolButton tool="tick" active={state.activeTool === 'tick'} label="Tick" onClick={() => setTool('tick')}
                icon={<svg width="16" height="16" viewBox="0 0 16 16" fill="none"><polyline points="2,9 6,13 14,3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>}
              />
              <ToolButton tool="cross" active={state.activeTool === 'cross'} label="Cross" onClick={() => setTool('cross')}
                icon={<svg width="16" height="16" viewBox="0 0 16 16" fill="none"><line x1="3" y1="3" x2="13" y2="13" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /><line x1="13" y1="3" x2="3" y2="13" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>}
              />
            </div>

            <div className={styles.toolGroup}>
              <button type="button" className={styles.actionBtn} onClick={undo} disabled={state.annotations.length === 0} title="Undo last action">
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M3 7a5 5 0 109.7-1.4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /><path d="M3 3v4h4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
                Undo{state.annotations.length > 0 ? ` (${state.annotations.length})` : ''}
              </button>
              <button type="button" className={styles.actionBtn} onClick={clearAll} disabled={state.annotations.length === 0} title="Remove all annotations">
                Clear all
              </button>
              <button type="button" className={styles.resetBtn} onClick={reset}>Change file</button>
              <button type="button" className={styles.saveBtn} onClick={submit}>
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M8 2v9M4 8l4 4 4-4" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /><path d="M2 13h12" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" /></svg>
                Download
              </button>
            </div>
          </div>

          {/* Tool hint */}
          {state.activeTool !== 'select' && (
            <div className={styles.toolHint}>
              {state.activeTool === 'text' && 'Click anywhere on the page to add text'}
              {state.activeTool === 'sign' && (state.pendingSignature ? 'Click on the page to place your signature' : 'Draw your signature first')}
              {state.activeTool === 'whiteout' && 'Click and drag to cover content with white'}
              {state.activeTool === 'tick' && 'Click anywhere on the page to stamp a tick mark ✓'}
              {state.activeTool === 'cross' && 'Click anywhere on the page to stamp a cross mark ✗'}
            </div>
          )}

          {/* Pages */}
          <div className={styles.pagesArea}>
            {Array.from({ length: state.totalPages }, (_, i) => {
              const pageNum = i + 1;
              return (
                <div key={pageNum} className={styles.pageWrapper}>
                  <div className={styles.pageLabel}>{pageNum}</div>
                  <div className={styles.pageContainer}>
                    <PdfPageCanvas pdf={state.pdf} pageNumber={pageNum} />
                    <AnnotationLayer
                      pageIndex={i}
                      width={RENDER_WIDTH}
                      height={RENDER_WIDTH * 1.414}
                      activeTool={state.activeTool}
                      pendingSignature={state.pendingSignature}
                      annotations={state.annotations}
                      onAdd={addAnnotation}
                      onRemove={removeAnnotation}
                      onMove={moveAnnotation}
                      onResize={resizeAnnotation}
                      onResizeStamp={resizeStamp}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}

      {/* ── SAVING ── */}
      {state.phase === 'SAVING' && (
        <div className={styles.loadingZone}>
          <div className={styles.spinner} />
          <p className={styles.loadingText}>Saving changes…</p>
        </div>
      )}

      {/* ── DONE ── */}
      {state.phase === 'DONE' && (
        <div className={styles.doneZone}>
          <div className={styles.doneIcon} aria-hidden="true">
            <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
              <path d="M4 11l5 5 9-9" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <div className={styles.doneTitle}>Done. Your edited PDF is ready.</div>
          <div className={styles.doneActions}>
            <a ref={downloadLinkRef} href={state.downloadUrl} download={state.filename} className={styles.downloadBtn}>
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M8 2v9M4 8l4 4 4-4" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /><path d="M2 13h12" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" /></svg>
              Download PDF
            </a>
            <button type="button" className={styles.anotherBtn} onClick={reset}>Edit another</button>
          </div>
        </div>
      )}

      {/* Signature pad modal */}
      {showSignPad && (
        <SignaturePad
          onConfirm={(dataUrl) => { setSignature(dataUrl); setShowSignPad(false); }}
          onClose={() => setShowSignPad(false)}
        />
      )}

      {/* Toasts */}
      <div className={styles.toastContainer} aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className={styles.toast}>
            <span>{t.message}</span>
            <button className={styles.toastClose} onClick={() => setToasts((x) => x.filter((i) => i.id !== t.id))}>×</button>
          </div>
        ))}
      </div>
    </div>
  );
}
