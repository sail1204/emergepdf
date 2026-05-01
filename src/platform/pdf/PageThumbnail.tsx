'use client';

import React, { useEffect, useRef, useState } from 'react';

import type { PDFDocumentProxy } from 'pdfjs-dist';

import styles from './PageThumbnail.module.css';

type Props = {
  pdf: PDFDocumentProxy;
  pageNumber: number;
  selected: boolean;
  onToggle: (page: number) => void;
  thumbnailWidth?: number;
  highlightColor?: { border: string; bg: string; checkFill: string };
};

export function PageThumbnail({ pdf, pageNumber, selected, onToggle, thumbnailWidth = 140, highlightColor }: Props) {
  const [dataUrl, setDataUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    setLoading(true);
    setDataUrl(null);

    (async () => {
      try {
        const page = await pdf.getPage(pageNumber);
        const viewport = page.getViewport({ scale: thumbnailWidth / page.getViewport({ scale: 1 }).width });

        const canvas = document.createElement('canvas');
        canvas.width = viewport.width;
        canvas.height = viewport.height;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        await page.render({ canvasContext: ctx, viewport, canvas }).promise;

        if (mountedRef.current) {
          setDataUrl(canvas.toDataURL('image/jpeg', 0.85));
          setLoading(false);
        }
      } catch {
        if (mountedRef.current) setLoading(false);
      }
    })();

    return () => { mountedRef.current = false; };
  }, [pdf, pageNumber, thumbnailWidth]);

  const checkboxId = `page-${pageNumber}`;

  const colorStyle = selected && highlightColor
    ? { borderColor: highlightColor.border, background: highlightColor.bg } as React.CSSProperties
    : undefined;

  return (
    <label
      className={`${styles.tile} ${selected ? styles.selected : ''}`}
      style={colorStyle}
      htmlFor={checkboxId}
      aria-label={`Page ${pageNumber}${selected ? ', selected' : ''}`}
    >
      <input
        id={checkboxId}
        type="checkbox"
        checked={selected}
        onChange={() => onToggle(pageNumber)}
        className={styles.hiddenCheckbox}
      />

      <div className={styles.imageWrap}>
        {loading ? (
          <div className={styles.skeleton} style={{ height: Math.round(thumbnailWidth * 1.414) }} />
        ) : dataUrl ? (
          <img src={dataUrl} alt={`Page ${pageNumber}`} className={styles.thumb} draggable={false} />
        ) : (
          <div className={styles.errorThumb} style={{ height: Math.round(thumbnailWidth * 1.414) }}>
            <span>?</span>
          </div>
        )}

        {selected && (
          <div className={styles.checkmark} aria-hidden="true">
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <circle cx="7" cy="7" r="7" fill={highlightColor ? highlightColor.checkFill : 'var(--color-accent)'} />
              <path d="M3.5 7l2.5 2.5 4.5-4.5" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
        )}
      </div>

      <span className={styles.pageNum}>{pageNumber}</span>
    </label>
  );
}
