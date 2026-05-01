'use client';

import type { SplitMode } from '../hooks/useSplitMachine';
import styles from './SplitModeTabs.module.css';

type Props = {
  mode: SplitMode;
  onModeChange: (mode: SplitMode) => void;
};

const TABS: { id: SplitMode; label: string; icon: React.ReactNode }[] = [
  {
    id: 'pages',
    label: 'Pages',
    icon: (
      <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
        <rect x="2" y="3" width="4" height="5" rx="0.8" stroke="currentColor" strokeWidth="1.4" />
        <rect x="7" y="3" width="4" height="5" rx="0.8" stroke="currentColor" strokeWidth="1.4" />
        <rect x="12" y="3" width="4" height="5" rx="0.8" stroke="currentColor" strokeWidth="1.4" />
        <rect x="2" y="10" width="4" height="5" rx="0.8" stroke="currentColor" strokeWidth="1.4" />
        <rect x="7" y="10" width="4" height="5" rx="0.8" stroke="currentColor" strokeWidth="1.4" />
      </svg>
    ),
  },
  {
    id: 'ranges',
    label: 'Range',
    icon: (
      <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
        <rect x="2" y="4" width="5" height="10" rx="1" stroke="currentColor" strokeWidth="1.4" />
        <rect x="11" y="4" width="5" height="10" rx="1" stroke="currentColor" strokeWidth="1.4" />
        <path d="M7 9h4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeDasharray="1.5 1" />
      </svg>
    ),
  },
];

export function SplitModeTabs({ mode, onModeChange }: Props) {
  return (
    <div className={styles.tabs} role="tablist" aria-label="Split mode">
      {TABS.map((tab) => (
        <button
          key={tab.id}
          role="tab"
          type="button"
          aria-selected={mode === tab.id}
          className={`${styles.tab}${mode === tab.id ? ` ${styles.active}` : ''}`}
          onClick={() => onModeChange(tab.id)}
        >
          {tab.icon}
          <span>{tab.label}</span>
        </button>
      ))}
    </div>
  );
}
