'use client';

import { useRef, useState } from 'react';

import styles from './FileDropZone.module.css';

type Props = {
  onFile: (file: File) => void;
  onError: (message: string) => void;
  maxFileSizeMb: number;
};

export function FileDropZone({ onFile, onError, maxFileSizeMb }: Props) {
  const [isDragOver, setIsDragOver] = useState(false);
  const [isRejecting, setIsRejecting] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  function validate(file: File): string | null {
    if (!file.name.toLowerCase().endsWith('.pdf')) return 'Only PDF files are supported.';
    if (file.size > maxFileSizeMb * 1024 * 1024) return `File too large. Maximum size is ${maxFileSizeMb}MB.`;
    return null;
  }

  function handleFile(file: File) {
    const error = validate(file);
    if (error) {
      setIsRejecting(true);
      setTimeout(() => setIsRejecting(false), 150);
      onError(error);
      return;
    }
    onFile(file);
  }

  return (
    <div
      className={`${styles.zone} ${isDragOver ? styles.dragOver : ''} ${isRejecting ? styles.reject : ''}`}
      role="presentation"
      onDragOver={(e) => { e.preventDefault(); setIsDragOver(true); }}
      onDragLeave={() => setIsDragOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setIsDragOver(false);
        const file = e.dataTransfer.files[0];
        if (file) handleFile(file);
      }}
    >
      <div className={styles.icon} aria-hidden="true">
        <svg width="48" height="48" viewBox="0 0 48 48" fill="none">
          <path d="M16 32s-8 0-8-8c0-4 3-7 7-8 .5-5 5-9 10-9 6 0 10 4.5 10 10h1c4 0 6 3 6 6s-2 5-6 5"
            stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M24 28v12M20 32l4-4 4 4"
            stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>

      <p className={styles.title}>Drop your PDF here</p>

      <div style={{ marginTop: 16 }}>
        <button
          type="button"
          className={styles.btn}
          onClick={() => inputRef.current?.click()}
          aria-label="Choose PDF file to split"
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path d="M8 2v9M4 7l4-4 4 4" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M2 13h12" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
          Choose file
        </button>
      </div>

      <p className={styles.hint}>or drag and drop</p>
      <p className={styles.subHint}>PDF · Max {maxFileSizeMb}MB</p>

      <input
        ref={inputRef}
        type="file"
        accept=".pdf"
        style={{ display: 'none' }}
        onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFile(f); }}
      />
    </div>
  );
}
