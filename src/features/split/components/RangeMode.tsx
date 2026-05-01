'use client';

import { useEffect, useState } from 'react';

import type { SplitRange } from '../hooks/useSplitMachine';
import styles from './RangeMode.module.css';

type Props = {
  ranges: SplitRange[];
  mergeRanges: boolean;
  totalPages: number;
  onAddRange: () => void;
  onRemoveRange: (id: string) => void;
  onUpdateRange: (id: string, field: 'from' | 'to', value: number) => void;
  onToggleMerge: () => void;
};

type RowProps = {
  range: SplitRange;
  idx: number;
  totalPages: number;
  canRemove: boolean;
  onRemove: () => void;
  onUpdate: (field: 'from' | 'to', value: number) => void;
};

function RangeRow({ range, idx, totalPages, canRemove, onRemove, onUpdate }: RowProps) {
  const [fromStr, setFromStr] = useState(String(range.from));
  const [toStr, setToStr] = useState(String(range.to));
  const [fromError, setFromError] = useState(false);
  const [toError, setToError] = useState(false);

  useEffect(() => { setFromStr(String(range.from)); setFromError(false); }, [range.from]);
  useEffect(() => { setToStr(String(range.to)); setToError(false); }, [range.to]);

  function handleFromChange(val: string) {
    setFromStr(val);
    if (val === '') { setFromError(true); return; }
    const n = parseInt(val, 10);
    if (!isNaN(n) && n >= 1 && n <= totalPages) { setFromError(false); onUpdate('from', n); }
    else setFromError(true);
  }

  function handleFromBlur() {
    const n = parseInt(fromStr, 10);
    if (isNaN(n) || n < 1 || n > totalPages) { setFromStr(String(range.from)); setFromError(false); }
  }

  function handleToChange(val: string) {
    setToStr(val);
    if (val === '') { setToError(true); return; }
    const n = parseInt(val, 10);
    if (!isNaN(n) && n >= 1 && n <= totalPages) { setToError(false); onUpdate('to', n); }
    else setToError(true);
  }

  function handleToBlur() {
    const n = parseInt(toStr, 10);
    if (isNaN(n) || n < 1 || n > totalPages) { setToStr(String(range.to)); setToError(false); }
  }

  const pageCount = range.to - range.from + 1;

  return (
    <div className={styles.rangeCard}>
      {/* header row: label + remove button */}
      <div className={styles.rangeCardHeader}>
        <span className={styles.rangeLabel}>Range {idx + 1}</span>
        {canRemove && (
          <button
            type="button"
            className={styles.removeBtn}
            onClick={onRemove}
            aria-label={`Remove range ${idx + 1}`}
          >
            <svg width="10" height="10" viewBox="0 0 10 10" fill="none" aria-hidden="true">
              <path d="M1 1l8 8M9 1l-8 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
            Remove
          </button>
        )}
      </div>

      {/* inputs row */}
      <div className={styles.rangeInputsRow}>
        <label className={styles.fieldLabel} htmlFor={`from-${range.id}`}>from</label>
        <input
          id={`from-${range.id}`}
          type="number"
          className={`${styles.numInput}${fromError ? ` ${styles.numInputError}` : ''}`}
          value={fromStr}
          min={1}
          max={totalPages}
          onChange={(e) => handleFromChange(e.target.value)}
          onBlur={handleFromBlur}
          aria-label={`Range ${idx + 1} start page`}
          aria-invalid={fromError}
        />
        <label className={styles.fieldLabel} htmlFor={`to-${range.id}`}>to</label>
        <input
          id={`to-${range.id}`}
          type="number"
          className={`${styles.numInput}${toError ? ` ${styles.numInputError}` : ''}`}
          value={toStr}
          min={1}
          max={totalPages}
          onChange={(e) => handleToChange(e.target.value)}
          onBlur={handleToBlur}
          aria-label={`Range ${idx + 1} end page`}
          aria-invalid={toError}
        />
        <span className={styles.pageCount}>{pageCount > 0 ? `${pageCount}p` : '—'}</span>
      </div>
    </div>
  );
}

export function RangeMode({
  ranges,
  mergeRanges,
  totalPages,
  onAddRange,
  onRemoveRange,
  onUpdateRange,
  onToggleMerge,
}: Props) {
  const lastRange = ranges[ranges.length - 1];
  const canAddRange = ranges.length < 20 && lastRange.from < lastRange.to;

  return (
    <div className={styles.wrap}>
      <div className={styles.rangeList}>
        {ranges.map((range, idx) => (
          <RangeRow
            key={range.id}
            range={range}
            idx={idx}
            totalPages={totalPages}
            canRemove={ranges.length > 1}
            onRemove={() => onRemoveRange(range.id)}
            onUpdate={(field, value) => onUpdateRange(range.id, field, value)}
          />
        ))}
      </div>

      {canAddRange && (
        <button type="button" className={styles.addBtn} onClick={onAddRange}>
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
            <path d="M7 3v8M3 7h8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
          Add Range
        </button>
      )}

      <label className={styles.mergeWrap}>
        <input
          type="checkbox"
          className={styles.mergeCheckbox}
          checked={mergeRanges}
          onChange={onToggleMerge}
        />
        <span className={styles.mergeLabel}>Merge all ranges into one PDF</span>
      </label>
    </div>
  );
}
