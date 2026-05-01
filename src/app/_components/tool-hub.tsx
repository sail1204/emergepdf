'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { useRouter } from 'next/navigation';

import type { ProductFeatureKey, ProcessingConfig } from '@/core/features/contracts';
import { setPendingFile, setPendingFiles } from '@/shared/lib/pending-file';

export type SerializableFeature = {
  key: ProductFeatureKey;
  name: string;
  route: string;
  enabled: boolean;
  summary: string;
  processing: ProcessingConfig;
};

import styles from '../page.module.css';

type AppState = 'EMPTY' | 'PROCESSING' | 'DONE';

type Toast = { id: number; message: string; type: 'error' | 'success' };

const TAB_LABELS: Record<ProductFeatureKey, string> = {
  compress: 'Compress',
  merge: 'Merge',
  split: 'Split',
  pdfToWord: 'PDF to Word',
  edit: 'Fill PDF',
};

const SELECT_LABELS: Record<ProductFeatureKey, string> = {
  compress: 'Compress PDF',
  merge: 'Merge PDF',
  split: 'Split PDF',
  pdfToWord: 'PDF to Word',
  edit: 'Fill PDF',
};

type ToolConfig = {
  title: string;
  hint: string;
  processing: string;
  simulatedSummary: string;
  ariaLabel: string;
  maxFileSizeMb: number;
};

const TOOL_CONFIG: Record<ProductFeatureKey, ToolConfig> = {
  compress: {
    title: 'Drop your PDF here',
    hint: 'PDF · Max 100MB',
    processing: 'Compressing…',
    simulatedSummary: '67% smaller — 0.8 MB saved',
    ariaLabel: 'Choose PDF file to compress',
    maxFileSizeMb: 50,
  },
  merge: {
    title: 'Drop your PDFs here',
    hint: 'PDF · Up to 20 files · Max 100MB',
    processing: 'Merging files…',
    simulatedSummary: '12 pages combined into one file',
    ariaLabel: 'Choose PDF files to merge',
    maxFileSizeMb: 50,
  },
  split: {
    title: 'Drop your PDF here',
    hint: 'PDF · Max 100MB',
    processing: 'Splitting pages…',
    simulatedSummary: 'Split into 4 files',
    ariaLabel: 'Choose PDF file to split',
    maxFileSizeMb: 50,
  },
  pdfToWord: {
    title: 'Drop your PDF here',
    hint: 'PDF · Max 50MB',
    processing: 'Converting…',
    simulatedSummary: 'Ready to edit in Word',
    ariaLabel: 'Choose PDF file to convert to Word',
    maxFileSizeMb: 50,
  },
  edit: {
    title: 'Drop your PDF here',
    hint: 'PDF · Max 50MB',
    processing: 'Loading…',
    simulatedSummary: 'Ready to fill',
    ariaLabel: 'Choose PDF file to fill',
    maxFileSizeMb: 50,
  },
};

const DEDICATED_PAGES: Partial<Record<ProductFeatureKey, string>> = {
  split: '/split-pdf',
  compress: '/compress-pdf',
  merge: '/merge-pdf',
  pdfToWord: '/pdf-to-word',
  edit: '/edit-pdf',
};

export function ToolHub({ features }: { features: SerializableFeature[] }) {
  const router = useRouter();
  const [appState, setAppState] = useState<AppState>('EMPTY');
  const [currentTool, setCurrentTool] = useState<ProductFeatureKey>('merge');
  const [pendingSwitch, setPendingSwitch] = useState<ProductFeatureKey | null>(null);
  const [processingFile, setProcessingFile] = useState<{ name: string; size: string } | null>(null);
  const [doneSummary, setDoneSummary] = useState('');
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [isDragOver, setIsDragOver] = useState(false);
  const [isRejecting, setIsRejecting] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [isTouch, setIsTouch] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const downloadBtnRef = useRef<HTMLButtonElement>(null);
  const processingTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const warningTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const toastIdRef = useRef(0);
  const appStateRef = useRef(appState);
  const currentToolRef = useRef(currentTool);

  useEffect(() => { appStateRef.current = appState; }, [appState]);
  useEffect(() => { currentToolRef.current = currentTool; }, [currentTool]);

  useEffect(() => { setIsTouch('ontouchstart' in window); }, []);

  useEffect(() => {
    const handler = (e: BeforeUnloadEvent) => {
      if (appStateRef.current === 'PROCESSING') {
        e.preventDefault();
        e.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', handler);
    return () => window.removeEventListener('beforeunload', handler);
  }, []);

  useEffect(() => {
    return () => {
      if (processingTimerRef.current) clearTimeout(processingTimerRef.current);
      if (warningTimerRef.current) clearTimeout(warningTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (appState === 'DONE') {
      setTimeout(() => downloadBtnRef.current?.focus(), 50);
    }
  }, [appState]);

  const addToast = useCallback((message: string, type: 'error' | 'success') => {
    const id = ++toastIdRef.current;
    setToasts([{ id, message, type }]);
    if (type === 'success') {
      setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 4000);
    }
  }, []);

  const removeToast = useCallback((id: number) => {
    setToasts(t => t.filter(x => x.id !== id));
  }, []);

  const resetToEmpty = useCallback(() => {
    if (processingTimerRef.current) clearTimeout(processingTimerRef.current);
    setAppState('EMPTY');
    setProcessingFile(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  }, []);

  const flashReject = useCallback(() => {
    setIsRejecting(true);
    setTimeout(() => setIsRejecting(false), 150);
  }, []);

  const processFile = useCallback((file: File | File[]) => {
    const files = Array.isArray(file) ? file : [file];
    const tool = currentToolRef.current;
    const config = TOOL_CONFIG[tool];
    const valid: File[] = [];

    for (const f of files) {
      if (!f.name.toLowerCase().endsWith('.pdf')) {
        flashReject();
        addToast('Only PDF files are supported.', 'error');
        continue;
      }
      if (f.size > config.maxFileSizeMb * 1024 * 1024) {
        flashReject();
        addToast(`File too large. Maximum size is ${config.maxFileSizeMb}MB.`, 'error');
        continue;
      }
      valid.push(f);
    }
    if (valid.length === 0) return;

    const dedicatedPage = DEDICATED_PAGES[tool];
    if (dedicatedPage) {
      if (valid.length === 1) {
        setPendingFile(valid[0]);
      } else {
        setPendingFiles(valid);
      }
      router.push(dedicatedPage);
      return;
    }

    // Simulated flow for tools without a dedicated page
    const first = valid[0];
    const sizeMB = (first.size / (1024 * 1024)).toFixed(1);
    setProcessingFile({ name: first.name, size: `${sizeMB} MB` });
    setAppState('PROCESSING');

    processingTimerRef.current = setTimeout(() => {
      if (appStateRef.current !== 'PROCESSING') return;
      setDoneSummary(TOOL_CONFIG[currentToolRef.current].simulatedSummary);
      setAppState('DONE');
    }, 3000);
  }, [flashReject, addToast]); // eslint-disable-line react-hooks/exhaustive-deps

  const commitTabSwitch = useCallback((tool: ProductFeatureKey) => {
    if (warningTimerRef.current) clearTimeout(warningTimerRef.current);
    setPendingSwitch(null);
    setCurrentTool(tool);
    resetToEmpty();
  }, [resetToEmpty]);

  const handleTabClick = useCallback((tool: ProductFeatureKey) => {
    if (tool === currentToolRef.current) return;
    if (appStateRef.current === 'PROCESSING') return;
    if (appStateRef.current === 'DONE') {
      setPendingSwitch(tool);
      if (warningTimerRef.current) clearTimeout(warningTimerRef.current);
      warningTimerRef.current = setTimeout(() => setPendingSwitch(null), 5000);
      return;
    }
    commitTabSwitch(tool);
  }, [commitTabSwitch]);

  const handleTabKeyDown = useCallback((e: React.KeyboardEvent) => {
    const keys = features.map(f => f.key);
    const idx = keys.indexOf(currentToolRef.current);
    if (e.key === 'ArrowRight') { e.preventDefault(); handleTabClick(keys[(idx + 1) % keys.length]); }
    if (e.key === 'ArrowLeft')  { e.preventDefault(); handleTabClick(keys[(idx - 1 + keys.length) % keys.length]); }
  }, [features, handleTabClick]);

  const handleSelectChange = useCallback((e: React.ChangeEvent<HTMLSelectElement>) => {
    const tool = e.target.value as ProductFeatureKey;
    if (appStateRef.current === 'PROCESSING') { e.target.value = currentToolRef.current; return; }
    if (appStateRef.current === 'DONE') { setPendingSwitch(tool); e.target.value = currentToolRef.current; return; }
    commitTabSwitch(tool);
  }, [commitTabSwitch]);

  const config = TOOL_CONFIG[currentTool];

  const uploadZoneClass = [
    styles.uploadZone,
    isDragOver ? styles.dragOver : '',
    isRejecting ? styles.reject : '',
  ].filter(Boolean).join(' ');

  return (
    <>
      {/* Hero */}
      <div className={styles.hero}>
        <h1 className={styles.heroHeading}>
          PDF tools that <em>actually work</em>
        </h1>
        <p className={styles.heroSub}>Free. No account needed. Four tools, done properly.</p>
      </div>

      {/* Tabs */}
      <div className={styles.tabsWrap}>
        <div className={styles.toolTabs} role="tablist" aria-label="PDF tools" onKeyDown={handleTabKeyDown}>
          {features.map((f) => (
            <button
              key={f.key}
              className={`${styles.toolTab}${currentTool === f.key ? ` ${styles.active}` : ''}`}
              role="tab"
              aria-selected={currentTool === f.key}
              tabIndex={currentTool === f.key ? 0 : -1}
              aria-controls="tool-panel"
              disabled={appState === 'PROCESSING' && currentTool !== f.key}
              onClick={() => handleTabClick(f.key)}
            >
              {TAB_LABELS[f.key]}
            </button>
          ))}
        </div>

        <div className={styles.toolSelectWrap}>
          <select className={styles.toolSelect} value={currentTool} onChange={handleSelectChange}>
            {features.map((f) => (
              <option key={f.key} value={f.key}>{SELECT_LABELS[f.key]}</option>
            ))}
          </select>
        </div>

        {pendingSwitch && (
          <div className={styles.tabSwitchWarning} role="alert">
            <span>Switching will clear your result.</span>
            <button className={styles.tabSwitchConfirm} onClick={() => commitTabSwitch(pendingSwitch)}>
              Switch anyway
            </button>
          </div>
        )}
      </div>

      {/* Tool panel */}
      <div id="tool-panel" role="tabpanel">

        {appState === 'EMPTY' && (
          <div className={styles.uploadWrap}>
            <div
              className={uploadZoneClass}
              role="presentation"
              onDragOver={(e) => { e.preventDefault(); setIsDragOver(true); }}
              onDragLeave={() => setIsDragOver(false)}
              onDrop={(e) => { e.preventDefault(); setIsDragOver(false); const fs = Array.from(e.dataTransfer.files); if (fs.length) processFile(currentTool === 'merge' ? fs : fs[0]); }}
            >
              <div className={styles.uploadIcon} aria-hidden="true">
                <svg width="48" height="48" viewBox="0 0 48 48" fill="none">
                  <path d="M16 32s-8 0-8-8c0-4 3-7 7-8 .5-5 5-9 10-9 6 0 10 4.5 10 10h1c4 0 6 3 6 6s-2 5-6 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  <path d="M24 28v12M20 32l4-4 4 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>

              <p className={styles.uploadTitle}>{config.title}</p>

              <div style={{ marginTop: 16 }}>
                <button className={styles.btnPrimary} aria-label={config.ariaLabel} onClick={() => fileInputRef.current?.click()}>
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                    <path d="M8 2v9M4 7l4-4 4 4" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                    <path d="M2 13h12" stroke="#fff" strokeWidth="1.5" strokeLinecap="round"/>
                  </svg>
                  {currentTool === 'merge' ? 'Choose files' : 'Choose file'}
                </button>
              </div>

              {!isTouch && <p className={styles.uploadDragHint}>or drag and drop</p>}
              <p className={styles.uploadHintLine}>{config.hint}</p>
            </div>

            <div className={styles.trustStrip} role="note">
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                <path d="M7 1L2 3v4c0 3 2.5 5.5 5 6 2.5-.5 5-3 5-6V3L7 1z" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round"/>
                <path d="M5 7l1.5 1.5L9 5.5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              Files deleted automatically after 60 minutes. We never read your documents.
            </div>
          </div>
        )}

        {appState === 'PROCESSING' && processingFile && (
          <div className={styles.processingZone}>
            <div className={styles.fileRow}>
              <div className={styles.fileIcon} aria-hidden="true">
                <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                  <path d="M5 3h8l4 4v10a1 1 0 01-1 1H5a1 1 0 01-1-1V4a1 1 0 011-1z" stroke="var(--color-accent-dark)" strokeWidth="1.5" strokeLinejoin="round"/>
                  <path d="M13 3v4h4" stroke="var(--color-accent-dark)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
              <div>
                <div className={styles.fileName}>{processingFile.name}</div>
                <div className={styles.fileSize}>{processingFile.size}</div>
              </div>
            </div>

            <div className={styles.progressHeader}>
              <span>{config.processing}</span>
            </div>
            <div className={styles.progressTrack} role="progressbar" aria-label="Processing file" aria-valuemin={0} aria-valuemax={100} />

            <div className={styles.adSlot} aria-hidden="true">Ad · 728×90 · Processing only</div>

            <div className={styles.processingFooter}>
              <button className={styles.linkCancel} onClick={resetToEmpty} aria-label="Cancel processing">
                Cancel
              </button>
            </div>
          </div>
        )}

        {appState === 'DONE' && (
          <div className={styles.doneZone}>
            <div className={styles.doneIcon} aria-hidden="true">
              <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
                <path d="M4 11l5 5 9-9" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
            <div className={styles.doneTitle}>Done. Your file is ready.</div>
            <div className={styles.doneSummary}>{doneSummary}</div>
            <div className={styles.doneActions}>
              <button
                ref={downloadBtnRef}
                className={`${styles.btnPrimary} ${styles.btnDownload}`}
                disabled={isDownloading}
                onClick={() => {
                  setIsDownloading(true);
                  setTimeout(() => { setIsDownloading(false); addToast('Download started.', 'success'); }, 2000);
                }}
              >
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                  <path d="M8 2v9M4 8l4 4 4-4" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                  <path d="M2 13h12" stroke="#fff" strokeWidth="1.5" strokeLinecap="round"/>
                </svg>
                {isDownloading ? 'Downloading…' : 'Download'}
              </button>
              <button className={styles.btnSecondary} onClick={resetToEmpty}>
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                  <path d="M2 8a6 6 0 1110.9-3.4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                  <path d="M11 2l2 2.6-2.6 2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
                Process another
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Hidden file input — multiple only for merge */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".pdf"
        multiple={currentTool === 'merge'}
        style={{ display: 'none' }}
        onChange={(e) => {
          const fs = Array.from(e.target.files ?? []);
          if (fs.length) processFile(currentTool === 'merge' ? fs : fs[0]);
          e.target.value = '';
        }}
      />

      {/* Toasts */}
      <div className={styles.toastContainer} aria-live="polite" aria-atomic="false">
        {toasts.map((toast) => (
          <div key={toast.id} className={`${styles.toast} ${toast.type === 'error' ? styles.toastError : styles.toastSuccess}`}>
            {toast.type === 'error' ? (
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                <circle cx="7" cy="7" r="5.5" stroke="currentColor" strokeWidth="1.2"/>
                <path d="M7 4.5v3M7 9.5h.01" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"/>
              </svg>
            ) : (
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                <circle cx="7" cy="7" r="5.5" stroke="currentColor" strokeWidth="1.2"/>
                <path d="M5 7l1.5 1.5L9 5.5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            )}
            <span>{toast.message}</span>
            {toast.type === 'error' && (
              <button className={styles.toastClose} aria-label="Dismiss" onClick={() => removeToast(toast.id)}>×</button>
            )}
          </div>
        ))}
      </div>
    </>
  );
}
