'use client';

import { useEffect, useRef, useState } from 'react';

import { usePdfToWordMachine } from '../hooks/usePdfToWordMachine';
import { FileDropZone } from '@/platform/pdf/FileDropZone';
import { PageThumbnail } from '@/platform/pdf/PageThumbnail';
import styles from './PdfToWordPage.module.css';

type Toast = { id: number; message: string };
let toastId = 0;

function formatSize(bytes: number): string {
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  return `${(bytes / 1024).toFixed(1)} KB`;
}

export function PdfToWordPage() {
  const { state, selectFile, submit, reset } = usePdfToWordMachine();
  const [toasts, setToasts] = useState<Toast[]>([]);
  const downloadLinkRef = useRef<HTMLAnchorElement>(null);

  function showToast(message: string) {
    const id = ++toastId;
    setToasts([{ id, message }]);
  }

  function dismissToast(id: number) {
    setToasts((t) => t.filter((x) => x.id !== id));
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

  const trustStrip = (
    <div className={styles.trustStrip} role="note">
      <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
        <path d="M7 1L2 3v4c0 3 2.5 5.5 5 6 2.5-.5 5-3 5-6V3L7 1z" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round" />
        <path d="M5 7l1.5 1.5L9 5.5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      Files deleted automatically after 60 minutes. We never read your documents.
    </div>
  );

  return (
    <div className={styles.page}>

      {/* ── IDLE ── */}
      {(state.phase === 'IDLE' || state.phase === 'ERROR') && (
        <>
          <div className={styles.header}>
            <h1 className={styles.heading}>PDF to Word</h1>
            <p className={styles.sub}>Convert your PDF into an editable Word document.</p>
          </div>
          <FileDropZone onFile={selectFile} onError={showToast} maxFileSizeMb={50} />
          {trustStrip}
        </>
      )}

      {/* ── LOADING_PDF ── */}
      {state.phase === 'LOADING_PDF' && (
        <div className={styles.loadingZone}>
          <div className={styles.spinner} aria-label="Loading PDF…" />
          <p className={styles.loadingText}>Reading PDF…</p>
        </div>
      )}

      {/* ── PREVIEWING ── */}
      {state.phase === 'PREVIEWING' && (
        <>
          <div className={styles.header}>
            <h1 className={styles.heading}>PDF to Word</h1>
            <p className={styles.sub}>Convert your PDF into an editable Word document.</p>
          </div>
          <div className={styles.previewLayout}>
            <div className={styles.leftPanel}>
              <div className={styles.previewThumb}>
                <PageThumbnail
                  pdf={state.pdf}
                  pageNumber={1}
                  selected={false}
                  onToggle={() => {}}
                  thumbnailWidth={200}
                />
              </div>
              <div className={styles.fileInfo}>
                <p className={styles.fileName}>{state.file.name}</p>
                <p className={styles.fileMeta}>
                  {formatSize(state.file.size)} · {state.totalPages} page{state.totalPages !== 1 ? 's' : ''}
                </p>
              </div>
            </div>

            <div className={styles.rightPanel}>
              <h2 className={styles.panelTitle}>Convert to Word</h2>

              <div className={styles.qualityNote}>
                <p className={styles.qualityNoteTitle}>What to expect</p>
                <ul className={styles.qualityNoteList}>
                  <li>Text and basic formatting are preserved</li>
                  <li>Complex layouts may shift slightly</li>
                  <li>Scanned PDFs won&apos;t have editable text</li>
                </ul>
              </div>

              <div className={styles.panelActions}>
                <button type="button" className={styles.convertBtn} onClick={submit}>
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                    <path d="M3 2h7l4 4v8a1 1 0 01-1 1H3a1 1 0 01-1-1V3a1 1 0 011-1z" stroke="#fff" strokeWidth="1.4" strokeLinejoin="round" />
                    <path d="M10 2v4h4" stroke="#fff" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M5 9h6M5 11.5h4" stroke="#fff" strokeWidth="1.4" strokeLinecap="round" />
                  </svg>
                  Convert to Word
                </button>
                <button type="button" className={styles.resetBtn} onClick={reset}>
                  Choose different file
                </button>
              </div>
            </div>
          </div>
          {trustStrip}
        </>
      )}

      {/* ── PROCESSING ── */}
      {state.phase === 'PROCESSING' && (
        <div className={styles.processingZone}>
          <div className={styles.fileRow}>
            <div className={styles.fileIcon} aria-hidden="true">
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                <path d="M5 3h8l4 4v10a1 1 0 01-1 1H5a1 1 0 01-1-1V4a1 1 0 011-1z" stroke="var(--color-accent-dark)" strokeWidth="1.5" strokeLinejoin="round" />
                <path d="M13 3v4h4" stroke="var(--color-accent-dark)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <div>
              <div className={styles.processingName}>{state.file.name}</div>
              <div className={styles.processingDetail}>Converting to Word…</div>
            </div>
          </div>
          <div className={styles.progressHeader}><span>Processing…</span></div>
          <div className={styles.progressTrack} role="progressbar" aria-label="Converting PDF" aria-valuemin={0} aria-valuemax={100} />
          <div className={styles.processingFooter}>
            <button className={styles.cancelBtn} onClick={reset} type="button">Cancel</button>
          </div>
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
          <div className={styles.doneTitle}>Done. Your Word file is ready.</div>
          <div className={styles.doneSub}>Open in Microsoft Word, Google Docs, or any compatible editor.</div>

          <div className={styles.doneActions}>
            <a ref={downloadLinkRef} href={state.downloadUrl} download={state.filename} className={styles.downloadBtn}>
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <path d="M8 2v9M4 8l4 4 4-4" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M2 13h12" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
              Download .docx
            </a>
            <button type="button" className={styles.anotherBtn} onClick={reset}>
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <path d="M2 8a6 6 0 1110.9-3.4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                <path d="M11 2l2 2.6-2.6 2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              Convert another
            </button>
          </div>
        </div>
      )}

      {/* Toasts */}
      <div className={styles.toastContainer} aria-live="polite" aria-atomic="false">
        {toasts.map((toast) => (
          <div key={toast.id} className={`${styles.toast} ${styles.toastError}`}>
            <span>{toast.message}</span>
            <button className={styles.toastClose} aria-label="Dismiss" onClick={() => dismissToast(toast.id)}>×</button>
          </div>
        ))}
      </div>
    </div>
  );
}
