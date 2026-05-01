'use client';

import styles from './PagesMode.module.css';

type Props = {
  extractMode: 'all' | 'select';
  totalPages: number;
  selectedCount: number;
  mergePages: boolean;
  onExtractModeChange: (mode: 'all' | 'select') => void;
  onToggleMerge: () => void;
};

export function PagesMode({ extractMode, totalPages, selectedCount, mergePages, onExtractModeChange, onToggleMerge }: Props) {
  const count = extractMode === 'all' ? totalPages : selectedCount;

  return (
    <div className={styles.wrap}>
      <p className={styles.label}>Extract mode:</p>
      <div className={styles.toggle} role="group" aria-label="Extract mode">
        <button
          type="button"
          className={`${styles.toggleBtn}${extractMode === 'all' ? ` ${styles.active}` : ''}`}
          onClick={() => onExtractModeChange('all')}
          aria-pressed={extractMode === 'all'}
        >
          Extract all pages
        </button>
        <button
          type="button"
          className={`${styles.toggleBtn}${extractMode === 'select' ? ` ${styles.active}` : ''}`}
          onClick={() => onExtractModeChange('select')}
          aria-pressed={extractMode === 'select'}
        >
          Select pages
        </button>
      </div>
      <div className={styles.infoBox} role="note">
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
          <circle cx="7" cy="7" r="5.5" stroke="currentColor" strokeWidth="1.2" />
          <path d="M7 6v4M7 4.5h.01" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
        </svg>
        {mergePages
          ? <>Selected pages will be combined into <strong>1 PDF</strong>.</>
          : <>{count} page{count !== 1 ? 's' : ''} will become <strong>{count} separate PDF{count !== 1 ? 's' : ''}</strong>.</>
        }
      </div>

      <label className={styles.mergeWrap}>
        <input
          type="checkbox"
          className={styles.mergeCheckbox}
          checked={mergePages}
          onChange={onToggleMerge}
        />
        <span className={styles.mergeLabel}>Merge all pages into one PDF</span>
      </label>
    </div>
  );
}
