'use client';

import styles from './SizeMode.module.css';

type Props = {
  maxSize: number;
  sizeUnit: 'KB' | 'MB';
  allowCompression: boolean;
  onSetMaxSize: (value: number) => void;
  onSetSizeUnit: (unit: 'KB' | 'MB') => void;
  onToggleCompression: () => void;
};

export function SizeMode({
  maxSize,
  sizeUnit,
  allowCompression,
  onSetMaxSize,
  onSetSizeUnit,
  onToggleCompression,
}: Props) {
  return (
    <div className={styles.wrap}>
      <label className={styles.fieldLabel}>Maximum size per file</label>

      <div className={styles.sizeRow}>
        <input
          type="number"
          className={styles.sizeInput}
          value={maxSize}
          min={1}
          onChange={(e) => onSetMaxSize(Math.max(1, Number(e.target.value) || 1))}
          aria-label="Maximum file size"
        />
        <div className={styles.unitToggle} role="group" aria-label="Size unit">
          <button
            type="button"
            className={`${styles.unitBtn}${sizeUnit === 'KB' ? ` ${styles.active}` : ''}`}
            onClick={() => onSetSizeUnit('KB')}
            aria-pressed={sizeUnit === 'KB'}
          >
            KB
          </button>
          <button
            type="button"
            className={`${styles.unitBtn}${sizeUnit === 'MB' ? ` ${styles.active}` : ''}`}
            onClick={() => onSetSizeUnit('MB')}
            aria-pressed={sizeUnit === 'MB'}
          >
            MB
          </button>
        </div>
      </div>

      <div className={styles.infoBox} role="note">
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
          <circle cx="7" cy="7" r="5.5" stroke="currentColor" strokeWidth="1.2" />
          <path d="M7 6v4M7 4.5h.01" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
        </svg>
        This PDF will be split into files no larger than {maxSize} {sizeUnit} each.
      </div>

      <label className={styles.checkWrap}>
        <input
          type="checkbox"
          className={styles.checkbox}
          checked={allowCompression}
          onChange={onToggleCompression}
        />
        <span className={styles.checkLabel}>Allow compression</span>
      </label>
    </div>
  );
}
