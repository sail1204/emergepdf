'use client';

import { useEffect, useRef, useState } from 'react';

import type { PDFDocumentProxy } from 'pdfjs-dist';

import type { MergeFileEntry } from '../hooks/useMergeMachine';
import styles from './MergeFileCard.module.css';

type Props = {
  entry: MergeFileEntry;
  index: number;
  onRemove: (id: string) => void;
  onDragStart: (index: number) => void;
  onDragEnter: (index: number) => void;
  onDragEnd: () => void;
  isDragTarget: boolean;
};

function PDFFirstPage({ pdf }: { pdf: PDFDocumentProxy }) {
  const [src, setSrc] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const page = await pdf.getPage(1);
        const vp = page.getViewport({ scale: 1 });
        const scale = 160 / vp.width;
        const scaledVp = page.getViewport({ scale });
        const canvas = document.createElement('canvas');
        canvas.width = scaledVp.width;
        canvas.height = scaledVp.height;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        await page.render({ canvasContext: ctx, viewport: scaledVp, canvas }).promise;
        if (mounted) setSrc(canvas.toDataURL('image/jpeg', 0.8));
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => { mounted = false; };
  }, [pdf]);

  if (loading) return <div className={styles.thumbSkeleton} />;
  if (!src) return <div className={styles.thumbError}><span>?</span></div>;
  return <img src={src} alt="PDF preview" className={styles.thumbImg} draggable={false} />;
}

export function MergeFileCard({ entry, index, onRemove, onDragStart, onDragEnter, onDragEnd, isDragTarget }: Props) {
  const dragRef = useRef<HTMLDivElement>(null);

  function handleDragStart(e: React.DragEvent) {
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', String(index));
    onDragStart(index);
  }

  const cardClass = [styles.card, isDragTarget ? styles.dragTarget : ''].filter(Boolean).join(' ');

  return (
    <div
      ref={dragRef}
      className={cardClass}
      draggable
      onDragStart={handleDragStart}
      onDragEnter={(e) => { e.preventDefault(); onDragEnter(index); }}
      onDragOver={(e) => e.preventDefault()}
      onDragEnd={onDragEnd}
    >
      <div className={styles.cardHeader}>
        <span className={styles.dragHandle} aria-hidden="true">
          <svg width="10" height="14" viewBox="0 0 10 14" fill="none">
            <circle cx="3" cy="2" r="1.2" fill="currentColor" />
            <circle cx="7" cy="2" r="1.2" fill="currentColor" />
            <circle cx="3" cy="7" r="1.2" fill="currentColor" />
            <circle cx="7" cy="7" r="1.2" fill="currentColor" />
            <circle cx="3" cy="12" r="1.2" fill="currentColor" />
            <circle cx="7" cy="12" r="1.2" fill="currentColor" />
          </svg>
        </span>
        <span className={styles.orderBadge}>{index + 1}</span>
        <button
          type="button"
          className={styles.removeBtn}
          onClick={() => onRemove(entry.id)}
          aria-label={`Remove ${entry.file.name}`}
        >
          ×
        </button>
      </div>

      <div className={styles.thumbWrap}>
        {entry.status === 'loading' && (
          <div className={styles.thumbSkeleton}>
            <div className={styles.spinner} />
          </div>
        )}
        {entry.status === 'ready' && <PDFFirstPage pdf={entry.pdf} />}
        {entry.status === 'error' && (
          <div className={styles.thumbError}>
            <span>!</span>
            <p>Could not read</p>
          </div>
        )}
      </div>

      <div className={styles.cardBody}>
        <p className={styles.fileName} title={entry.file.name}>{entry.file.name}</p>
        {entry.status === 'ready' && (
          <p className={styles.pageCount}>{entry.totalPages} page{entry.totalPages !== 1 ? 's' : ''}</p>
        )}
        {entry.status === 'loading' && <p className={styles.pageCount}>Loading…</p>}
        {entry.status === 'error' && <p className={styles.pageCountError}>{entry.message}</p>}
      </div>
    </div>
  );
}
