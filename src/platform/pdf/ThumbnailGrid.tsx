'use client';

import type { PDFDocumentProxy } from 'pdfjs-dist';

import { PageThumbnail } from './PageThumbnail';
import styles from './ThumbnailGrid.module.css';

const MAX_RENDERED_PAGES = 200;

type RangeColor = { border: string; bg: string; checkFill: string };

type Props = {
  pdf: PDFDocumentProxy;
  totalPages: number;
  selectedPages: Set<number>;
  onToggle: (page: number) => void;
  pageColors?: Map<number, RangeColor>;
};

export function ThumbnailGrid({ pdf, totalPages, selectedPages, onToggle, pageColors }: Props) {
  const renderCount = Math.min(totalPages, MAX_RENDERED_PAGES);
  const capped = totalPages > MAX_RENDERED_PAGES;

  return (
    <div>
      <div className={styles.grid}>
        {Array.from({ length: renderCount }, (_, i) => i + 1).map((n) => (
          <PageThumbnail
            key={n}
            pdf={pdf}
            pageNumber={n}
            selected={selectedPages.has(n)}
            onToggle={onToggle}
            highlightColor={pageColors?.get(n)}
          />
        ))}
      </div>
      {capped && (
        <p className={styles.cappedNote}>
          Showing first {MAX_RENDERED_PAGES} of {totalPages} pages.
          Use <strong>Custom range</strong> to extract any page by number.
        </p>
      )}
    </div>
  );
}
