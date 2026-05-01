'use client';

import type { CompressLevel } from '../hooks/useCompressMachine';
import { LEVEL_META } from '../hooks/useCompressMachine';
import styles from './CompressionLevelPicker.module.css';

function formatSize(bytes: number): string {
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${Math.round(bytes / 1024)} KB`;
}

type Props = {
  selected: CompressLevel;
  fileSize: number;
  onChange: (level: CompressLevel) => void;
};

const LEVELS: CompressLevel[] = ['extreme', 'recommended', 'less'];

export function CompressionLevelPicker({ selected, fileSize, onChange }: Props) {
  return (
    <div className={styles.wrap}>
      <p className={styles.heading}>Compression level</p>
      <div className={styles.list}>
        {LEVELS.map((level) => {
          const meta = LEVEL_META[level];
          const estimatedSize = Math.round(fileSize * meta.ratio);
          const isSelected = selected === level;

          return (
            <button
              key={level}
              type="button"
              className={`${styles.row} ${isSelected ? styles.selected : ''}`}
              onClick={() => onChange(level)}
              aria-pressed={isSelected}
            >
              <div className={styles.rowContent}>
                <span className={styles.levelName}>{meta.label.toUpperCase()}</span>
                <span className={styles.levelDesc}>{meta.description}</span>
                <span className={styles.estimatedSize}>
                  ~{formatSize(estimatedSize)} after compression
                </span>
              </div>

              {isSelected && (
                <div className={styles.checkmark} aria-hidden="true">
                  <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                    <circle cx="10" cy="10" r="10" fill="var(--color-success)" />
                    <path d="M5.5 10l3 3 6-6" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </div>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
