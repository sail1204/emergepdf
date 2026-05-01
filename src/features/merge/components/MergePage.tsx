'use client';

import { useEffect, useRef, useState } from 'react';

import { useMergeMachine } from '../hooks/useMergeMachine';
import { MergeFileCard } from './MergeFileCard';
import styles from './MergePage.module.css';

type Toast = { id: number; message: string; type: 'error' | 'success' };
let toastId = 0;

export function MergePage() {
  const { state, addFiles, removeFile, reorder, submit, reset } = useMergeMachine();
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [isDragOver, setIsDragOver] = useState(false);
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [dropIndex, setDropIndex] = useState<number | null>(null);
  const downloadLinkRef = useRef<HTMLAnchorElement>(null);
  const addInputRef = useRef<HTMLInputElement>(null);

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

  function validateAndAdd(files: FileList | null) {
    if (!files || files.length === 0) return;
    const valid: File[] = [];
    for (const f of Array.from(files)) {
      if (!f.name.toLowerCase().endsWith('.pdf')) {
        showToast(`"${f.name}" is not a PDF.`, 'error');
        continue;
      }
      if (f.size > 50 * 1024 * 1024) {
        showToast(`"${f.name}" exceeds 50 MB.`, 'error');
        continue;
      }
      valid.push(f);
    }
    if (valid.length > 0) addFiles(valid);
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    setIsDragOver(false);
    validateAndAdd(e.dataTransfer.files);
  }

  function handleCardDragEnd() {
    if (dragIndex !== null && dropIndex !== null && dragIndex !== dropIndex) {
      reorder(dragIndex, dropIndex);
    }
    setDragIndex(null);
    setDropIndex(null);
  }

  const readyCount = state.phase === 'READY'
    ? state.files.filter((f) => f.status === 'ready').length
    : 0;

  const totalPages = state.phase === 'READY'
    ? state.files.reduce((sum, f) => sum + (f.status === 'ready' ? f.totalPages : 0), 0)
    : 0;

  const canSubmit = readyCount >= 2;

  return (
    <div className={styles.page}>
      {/* Single persistent file input — always mounted so ref is stable across phase transitions */}
      <input
        ref={addInputRef}
        type="file"
        accept="application/pdf,.pdf"
        multiple
        style={{ position: 'absolute', left: '-9999px', opacity: 0, pointerEvents: 'none' }}
        tabIndex={-1}
        aria-hidden="true"
        onChange={(e) => { validateAndAdd(e.target.files); e.target.value = ''; }}
      />

      {/* ── IDLE ── */}
      {(state.phase === 'IDLE' || state.phase === 'ERROR') && (
        <>
          <div className={styles.header}>
            <h1 className={styles.heading}>Merge PDF</h1>
            <p className={styles.sub}>Combine multiple PDF files into one document.</p>
          </div>

          <div
            className={`${styles.dropZone} ${isDragOver ? styles.dropOver : ''}`}
            role="presentation"
            onDragOver={(e) => { e.preventDefault(); setIsDragOver(true); }}
            onDragLeave={() => setIsDragOver(false)}
            onDrop={handleDrop}
          >
            <div className={styles.dropIcon} aria-hidden="true">
              <svg width="48" height="48" viewBox="0 0 48 48" fill="none">
                <path
                  d="M16 32s-8 0-8-8c0-4 3-7 7-8 .5-5 5-9 10-9 6 0 10 4.5 10 10h1c4 0 6 3 6 6s-2 5-6 5"
                  stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
                />
                <path d="M24 28v12M20 32l4-4 4 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <p className={styles.dropTitle}>Drop your PDFs here</p>
            <p className={styles.dropSub}>Select multiple files to set the merge order</p>
            <button
              type="button"
              className={styles.chooseBtn}
              onClick={() => addInputRef.current?.click()}
            >
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <path d="M8 2v9M4 7l4-4 4 4" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M2 13h12" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
              Choose files
            </button>
            <p className={styles.dropHint}>PDF · Max 50 MB each</p>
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

      {/* ── READY: grid + action bar ── */}
      {state.phase === 'READY' && (
        <>
          <div className={styles.readyHeader}>
            <div>
              <h1 className={styles.heading}>Merge PDF</h1>
              <p className={styles.sub}>Drag to reorder. Add more files or remove any you don&apos;t need.</p>
            </div>
          </div>

          <div
            className={`${styles.grid} ${isDragOver ? styles.gridDropOver : ''}`}
            onDragOver={(e) => { e.preventDefault(); setIsDragOver(true); }}
            onDragLeave={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget as Node)) setIsDragOver(false);
            }}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragOver(false);
              // If dropping files from OS (not a card reorder), add them
              if (dragIndex === null && e.dataTransfer.files.length > 0) {
                validateAndAdd(e.dataTransfer.files);
              }
            }}
          >
            {state.files.map((entry, i) => (
              <MergeFileCard
                key={entry.id}
                entry={entry}
                index={i}
                onRemove={removeFile}
                onDragStart={(idx) => setDragIndex(idx)}
                onDragEnter={(idx) => setDropIndex(idx)}
                onDragEnd={handleCardDragEnd}
                isDragTarget={dropIndex === i && dragIndex !== i}
              />
            ))}

            {/* Add more card */}
            <button
              type="button"
              className={styles.addMoreCard}
              onClick={() => addInputRef.current?.click()}
              aria-label="Add more PDF files"
            >
              <svg width="28" height="28" viewBox="0 0 28 28" fill="none" aria-hidden="true">
                <circle cx="14" cy="14" r="13" stroke="currentColor" strokeWidth="1.5" strokeDasharray="3 2" />
                <path d="M14 8v12M8 14h12" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
              </svg>
              <span>Add files</span>
            </button>

          </div>

          <div className={styles.actionBar}>
            <div className={styles.fileSummary}>
              <span className={styles.fileCount}>{state.files.length} file{state.files.length !== 1 ? 's' : ''}</span>
              {totalPages > 0 && (
                <span className={styles.pageSummary}>· {totalPages} total pages</span>
              )}
            </div>
            <button
              type="button"
              className={styles.mergeBtn}
              disabled={!canSubmit}
              onClick={submit}
            >
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <path d="M3 4h4v8H3zM9 4h4v8H9z" stroke="#fff" strokeWidth="1.4" strokeLinejoin="round" />
                <path d="M7 8h2" stroke="#fff" strokeWidth="1.4" strokeLinecap="round" />
              </svg>
              Merge PDFs
            </button>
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
              <div className={styles.processingName}>
                {state.files.filter((f) => f.status === 'ready').length} files
              </div>
              <div className={styles.processingDetail}>Merging…</div>
            </div>
          </div>
          <div className={styles.progressHeader}><span>Processing…</span></div>
          <div className={styles.progressTrack} role="progressbar" aria-label="Merging PDFs" aria-valuemin={0} aria-valuemax={100} />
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
          <div className={styles.doneTitle}>Done. Your merged PDF is ready.</div>
          <div className={styles.doneSummary}>{state.fileCount} files merged</div>
          <div className={styles.doneActions}>
            <a
              ref={downloadLinkRef}
              href={state.downloadUrl}
              download={state.filename}
              className={styles.downloadBtn}
            >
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
              Merge more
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
