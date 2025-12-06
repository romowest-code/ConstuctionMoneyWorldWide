'use client';

import React from 'react';
import type { Language } from '@/types/estimate';
import styles from './LanguageToggle.module.css';

interface LanguageToggleProps {
  value: Language;
  onChange: (lang: Language) => void;
}

export function LanguageToggle({ value, onChange }: LanguageToggleProps) {
  return (
    <div className={styles.langToggle}>
      <button
        className={`${styles.langButton} ${value === 'en' ? styles.active : ''}`}
        onClick={() => onChange('en')}
        type="button"
      >
        EN
      </button>
      <button
        className={`${styles.langButton} ${value === 'es' ? styles.active : ''}`}
        onClick={() => onChange('es')}
        type="button"
      >
        ES
      </button>
    </div>
  );
}
