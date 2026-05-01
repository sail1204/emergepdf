'use client';

import { useEffect, useMemo, useRef, useState } from 'react';

import { useSplitMachine } from '../hooks/useSplitMachine';
import { FileDropZone } from '@/platform/pdf/FileDropZone';
import { PageThumbnail } from '@/platform/pdf/PageThumbnail';
import { ThumbnailGrid } from '@/platform/pdf/ThumbnailGrid';
import { PagesMode } from './PagesMode';
import { RangeMode } from './RangeMode';
import { SizeMode } from './SizeMode';
import { SplitModeTabs } from './SplitModeTabs';
import styles from './SplitPage.module.css';

type Toast = { id: number; message: string; type: 'error' | 'success' };

let toastId = 0;

const RANGE_COLORS = [
  { border: '#e8a020', bg: '#fde9c0', checkFill: '#e8a020' },
  { border: '#3b82f6', bg: '#dbeafe', checkFill: '#3b82f6' },
  { border: '#22c55e', bg: '#dcfce7', checkFill: '#22c55e' },
  { border: '#8b5cf6', bg: '#ede9fe', checkFill: '#8b5cf6' },
  { border: '#f97316', bg: '#ffedd5', checkFill: '#f97316' },
  { border: '#ec4899', bg: '#fce7f3', checkFill: '#ec4899' },
];

export function SplitPage() {
  const {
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
  } = useSplitMachine();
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

  // Leave-page warning when a file is loaded
  const hasFile = state.phase === 'PREVIEWING' || state.phase === 'PROCESSING';

  useEffect(() => {
    if (!hasFile) return;
    const handler = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', handler);
    return () => window.removeEventListener('beforeunload', handler);
  }, [hasFile]);

  useEffect(() => {
    if (!hasFile) return;
    window.history.pushState(null, '', window.location.href);
    const handler = () => {
      window.history.pushState(null, '', window.location.href);
      if (window.confirm('You have a file loaded. Leave this page and lose your progress?')) {
        reset();
        window.history.back();
      }
    };
    window.addEventListener('popstate', handler);
    return () => window.removeEventListener('popstate', handler);
  }, [hasFile]); // eslint-disable-line react-hooks/exhaustive-deps

  // All-pages set for extract-all visual
  const allPages = useMemo(() => {
    if (state.phase !== 'PREVIEWING') return new Set<number>();
    return new Set(Array.from({ length: state.totalPages }, (_, i) => i + 1));
  }, [state.phase === 'PREVIEWING' ? state.totalPages : 0]); // eslint-disable-line react-hooks/exhaustive-deps

  // Color-coded page map for range mode
  const { rangeColorMap, rangeSelectedPages } = useMemo(() => {
    if (state.phase !== 'PREVIEWING' || state.mode !== 'ranges') {
      return { rangeColorMap: new Map<number, (typeof RANGE_COLORS)[0]>(), rangeSelectedPages: new Set<number>() };
    }
    const colorMap = new Map<number, (typeof RANGE_COLORS)[0]>();
    const selected = new Set<number>();
    state.ranges.forEach((range, idx) => {
      const color = RANGE_COLORS[idx % RANGE_COLORS.length];
      for (let p = range.from; p <= range.to; p++) {
        colorMap.set(p, color);
        selected.add(p);
      }
    });
    return { rangeColorMap: colorMap, rangeSelectedPages: selected };
  }, [ // eslint-disable-line react-hooks/exhaustive-deps
    state.phase === 'PREVIEWING' && state.mode === 'ranges' ? JSON.stringify(state.phase === 'PREVIEWING' ? state.ranges : []) : null,
  ]);

  function getActionBarProps() {
    if (state.phase !== 'PREVIEWING') return { summary: '', canSubmit: false };
    const { mode } = state;
    if (mode === 'pages') {
      if (state.extractMode === 'all')
        return { summary: `Extract all ${state.totalPages} pages`, canSubmit: true };
      const n = state.selectedPages.size;
      return {
        summary: n === 0 ? 'Select pages to split' : `${n} of ${state.totalPages} page${n !== 1 ? 's' : ''} selected`,
        canSubmit: n > 0,
      };
    }
    if (mode === 'ranges') {
      const valid = state.ranges.every((r) => r.from >= 1 && r.to <= state.totalPages && r.from <= r.to);
      const total = state.ranges.reduce((s, r) => s + (r.to - r.from + 1), 0);
      const summary = state.mergeRanges
        ? `${state.ranges.length} range${state.ranges.length !== 1 ? 's' : ''} · merged into 1 PDF`
        : `${state.ranges.length} range${state.ranges.length !== 1 ? 's' : ''} · ${total} pages`;
      return { summary, canSubmit: valid };
    }
    if (mode === 'size') {
      return { summary: `Split at ${state.maxSize} ${state.sizeUnit} per file`, canSubmit: state.maxSize > 0 };
    }
    return { summary: '', canSubmit: false };
  }

  const { canSubmit } = getActionBarProps();

  return (
    <div className={styles.page}>

      {/* ── IDLE ── */}
      {(state.phase === 'IDLE' || state.phase === 'ERROR') && (
        <>
          <div className={styles.header}>
            <h1 className={styles.heading}>Split PDF</h1>
            <p className={styles.sub}>Split your PDF by page range, individual pages, or file size.</p>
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
          <div className={styles.spinner} aria-label="Loading PDF pages…" />
          <p className={styles.loadingText}>Reading PDF…</p>
        </div>
      )}

      {/* ── PREVIEWING: two-panel layout ── */}
      {state.phase === 'PREVIEWING' && (
        <>
          <div className={styles.previewLayout}>
            {/* LEFT — thumbnails */}
            <div className={styles.leftPanel}>
              {state.mode === 'ranges' && (
                <ThumbnailGrid
                  pdf={state.pdf}
                  totalPages={state.totalPages}
                  selectedPages={rangeSelectedPages}
                  onToggle={() => {}}
                  pageColors={rangeColorMap}
                />
              )}
              {state.mode === 'pages' && (
                <>
                  {state.extractMode === 'select' && (
                    <div className={styles.gridToolbar}>
                      <button
                        type="button"
                        className={styles.selectAllBtn}
                        onClick={state.selectedPages.size === state.totalPages ? deselectAllPages : selectAllPages}
                      >
                        {state.selectedPages.size === state.totalPages ? 'Deselect all' : 'Select all'}
                      </button>
                    </div>
                  )}
                  <ThumbnailGrid
                    pdf={state.pdf}
                    totalPages={state.totalPages}
                    selectedPages={state.extractMode === 'all' ? allPages : state.selectedPages}
                    onToggle={state.extractMode === 'select' ? togglePage : () => setExtractMode('select')}
                  />
                </>
              )}
              {state.mode === 'size' && (
                <div className={styles.sizePreview}>
                  <PageThumbnail pdf={state.pdf} pageNumber={1} selected={false} onToggle={() => {}} thumbnailWidth={160} />
                  <p className={styles.sizePreviewLabel}>{state.file.name}</p>
                </div>
              )}
            </div>

            {/* RIGHT — controls sidebar */}
            <div className={styles.rightPanel}>
              <h2 className={styles.panelTitle}>Split</h2>

              <SplitModeTabs mode={state.mode} onModeChange={setMode} />

              <div className={styles.fileStats}>
                <span>Original file size: {(state.file.size / 1024).toFixed(2)} KB</span>
                <span>Total pages: {state.totalPages}</span>
              </div>

              {state.mode === 'ranges' && (
                <div className={styles.rangeLegend}>
                  {state.ranges.map((range, idx) => {
                    const color = RANGE_COLORS[idx % RANGE_COLORS.length];
                    return (
                      <span
                        key={range.id}
                        className={styles.legendDot}
                        style={{ background: color.bg, borderColor: color.border, color: color.checkFill }}
                      >
                        Range {idx + 1}
                      </span>
                    );
                  })}
                </div>
              )}

              <div className={styles.modeControls}>
                {state.mode === 'ranges' && (
                  <RangeMode
                    ranges={state.ranges}
                    mergeRanges={state.mergeRanges}
                    totalPages={state.totalPages}
                    onAddRange={addRange}
                    onRemoveRange={removeRange}
                    onUpdateRange={updateRange}
                    onToggleMerge={toggleMerge}
                  />
                )}
                {state.mode === 'pages' && (
                  <PagesMode
                    extractMode={state.extractMode}
                    totalPages={state.totalPages}
                    selectedCount={state.selectedPages.size}
                    mergePages={state.mergeRanges}
                    onExtractModeChange={setExtractMode}
                    onToggleMerge={toggleMerge}
                  />
                )}
                {state.mode === 'size' && (
                  <SizeMode
                    maxSize={state.maxSize}
                    sizeUnit={state.sizeUnit}
                    allowCompression={state.allowCompression}
                    onSetMaxSize={setMaxSize}
                    onSetSizeUnit={setSizeUnit}
                    onToggleCompression={toggleCompression}
                  />
                )}
              </div>

              <div className={styles.panelActions}>
                <button
                  type="button"
                  className={styles.splitBtn}
                  disabled={!canSubmit}
                  onClick={submit}
                >
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                    <path d="M4 3h8v10H4z" stroke="#fff" strokeWidth="1.5" strokeLinejoin="round" />
                    <path d="M4 8h8" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" strokeDasharray="2 1.5" />
                  </svg>
                  Split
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
              <div className={styles.processingDetail}>Splitting…</div>
            </div>
          </div>
          <div className={styles.progressHeader}><span>Processing…</span></div>
          <div className={styles.progressTrack} role="progressbar" aria-label="Splitting PDF" aria-valuemin={0} aria-valuemax={100} />
          <div className={styles.adSlot} aria-hidden="true">Ad · 728×90 · Processing only</div>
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
          <div className={styles.doneSummary}>{state.pageCount} page{state.pageCount !== 1 ? 's' : ''} extracted</div>
          <div className={styles.doneActions}>
            <a ref={downloadLinkRef} href={state.downloadUrl} download={state.filename} className={styles.downloadBtn}>
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <path d="M8 2v9M4 8l4 4 4-4" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M2 13h12" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
              Download ZIP
            </a>
            <button type="button" className={styles.anotherBtn} onClick={reset}>
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <path d="M2 8a6 6 0 1110.9-3.4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                <path d="M11 2l2 2.6-2.6 2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              Split another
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
