'use client';

import { useEffect, useRef, useState } from 'react';

import { useCompressMachine } from '../hooks/useCompressMachine';
import { CompressionLevelPicker } from './CompressionLevelPicker';
import { FileDropZone } from '@/platform/pdf/FileDropZone';
import { PageThumbnail } from '@/platform/pdf/PageThumbnail';
import styles from './CompressPage.module.css';

type Toast = { id: number; message: string; type: 'error' | 'success' };
let toastId = 0;

function formatSize(bytes: number): string {
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  return `${(bytes / 1024).toFixed(1)} KB`;
}

function pct(original: number, compressed: number): string {
  if (!original) return '0%';
  return `${Math.round((1 - compressed / original) * 100)}%`;
}

export function CompressPage() {
  const { state, selectFile, setLevel, submit, reset } = useCompressMachine();
  const [toasts, setToasts] = useState<Toast[]>([]);
  const downloadLinkRef = useRef<HTMLAnchorElement>(null);

  function showToast(message: string, type: 'error' | 'success') {
    const id = ++toastId;
    setToasts([{ id, message, type }]);
    if (type === 'success') setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 4000);
  }

  function dismissToast(id: number) {
    setToasts((t) => t.filter((x) => x.id !== id));
  }

  useEffect(() => {
    if (state.phase === 'DONE') downloadLinkRef.current?.click();
  }, [state.phase === 'DONE' ? state.downloadUrl : null]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (state.phase === 'ERROR') {
      showToast(state.message, 'error');
      setTimeout(reset, 100);
    }
  }, [state.phase === 'ERROR' ? state.message : null]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className={styles.page}>

      {/* ── IDLE ── */}
      {(state.phase === 'IDLE' || state.phase === 'ERROR') && (
        <>
          <div className={styles.header}>
            <h1 className={styles.heading}>Compress PDF</h1>
            <p className={styles.sub}>Reduce file size while keeping your document readable.</p>
          </div>
          <FileDropZone onFile={selectFile} onError={(msg) => showToast(msg, 'error')} maxFileSizeMb={50} />
          <div className={styles.trustStrip} role="note">
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
              <path d="M7 1L2 3v4c0 3 2.5 5.5 5 6 2.5-.5 5-3 5-6V3L7 1z" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round" />
              <path d="M5 7l1.5 1.5L9 5.5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            Files deleted automatically after 60 minutes. We never read your documents.
          </div>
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
            <h1 className={styles.heading}>Compress PDF</h1>
            <p className={styles.sub}>Reduce file size while keeping your document readable.</p>
          </div>
          <div className={styles.previewLayout}>
            {/* Left — first page preview */}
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

            {/* Right — compression options */}
            <div className={styles.rightPanel}>
              <h2 className={styles.panelTitle}>Compress</h2>

              <CompressionLevelPicker
                selected={state.level}
                fileSize={state.file.size}
                onChange={setLevel}
              />

              <div className={styles.panelActions}>
                <button
                  type="button"
                  className={styles.compressBtn}
                  onClick={submit}
                >
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                    <path d="M8 2v8M5 7l3 3 3-3" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M3 12h10" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" />
                  </svg>
                  Compress PDF
                </button>
                <button type="button" className={styles.resetBtn} onClick={reset}>
                  Choose different file
                </button>
              </div>
            </div>
          </div>

          <div className={styles.trustStrip} role="note">
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
              <path d="M7 1L2 3v4c0 3 2.5 5.5 5 6 2.5-.5 5-3 5-6V3L7 1z" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round" />
              <path d="M5 7l1.5 1.5L9 5.5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            Files deleted automatically after 60 minutes. We never read your documents.
          </div>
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
              <div className={styles.processingDetail}>Compressing…</div>
            </div>
          </div>
          <div className={styles.progressHeader}><span>Processing…</span></div>
          <div className={styles.progressTrack} role="progressbar" aria-label="Compressing PDF" aria-valuemin={0} aria-valuemax={100} />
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
          <div className={styles.doneTitle}>Done. Your file is ready.</div>

          <div className={styles.sizeSummary}>
            <div className={styles.sizeBox}>
              <span className={styles.sizeLabel}>Original</span>
              <span className={styles.sizeValue}>{formatSize(state.originalSize)}</span>
            </div>
            <div className={styles.sizeArrow} aria-hidden="true">→</div>
            <div className={styles.sizeBox}>
              <span className={styles.sizeLabel}>Compressed</span>
              <span className={`${styles.sizeValue} ${styles.sizeValueGreen}`}>{formatSize(state.compressedSize)}</span>
            </div>
            <div className={styles.sizeSaved}>
              {pct(state.originalSize, state.compressedSize)} smaller
            </div>
          </div>

          <div className={styles.doneActions}>
            <a ref={downloadLinkRef} href={state.downloadUrl} download={state.filename} className={styles.downloadBtn}>
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <path d="M8 2v9M4 8l4 4 4-4" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M2 13h12" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
              Download PDF
            </a>
            <button type="button" className={styles.anotherBtn} onClick={reset}>
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <path d="M2 8a6 6 0 1110.9-3.4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                <path d="M11 2l2 2.6-2.6 2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              Compress another
            </button>
          </div>
        </div>
      )}

      {/* Toasts */}
      <div className={styles.toastContainer} aria-live="polite" aria-atomic="false">
        {toasts.map((toast) => (
          <div key={toast.id} className={`${styles.toast} ${toast.type === 'error' ? styles.toastError : styles.toastSuccess}`}>
            <span>{toast.message}</span>
            {toast.type === 'error' && (
              <button className={styles.toastClose} aria-label="Dismiss" onClick={() => dismissToast(toast.id)}>×</button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
