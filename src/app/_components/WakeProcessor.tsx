'use client';

import { useEffect } from 'react';

import { wakeProcessor } from '@/shared/lib/processor';

export function WakeProcessor() {
  useEffect(() => { wakeProcessor(); }, []);
  return null;
}
