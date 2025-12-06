'use client';

import React, { useState } from 'react';
import { useLanguage } from '@/i18n';
import type { Estimate } from '@/types/estimate';
import styles from './AINotesBox.module.css';

interface AINotesBoxProps {
  onGenerate: (estimate: Partial<Estimate>) => void;
}

export function AINotesBox({ onGenerate }: AINotesBoxProps) {
  const { t } = useLanguage();
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async () => {
    if (!notes.trim() || notes.length < 20) {
      setError(t('ai.notesMinLength'));
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/estimates/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ notes })
      });

      const data = await res.json();

      if (data.success) {
        onGenerate(data.estimate);
      } else {
        setError(data.error || t('ai.generateError'));
      }
    } catch (err) {
      setError(t('ai.generateError'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.aiNotesBox}>
      <div className={styles.aiHeader}>
        <span className={styles.aiIcon}>🤖</span>
        <label className={styles.aiLabel}>{t('ai.describeJob')}</label>
      </div>

      <textarea
        className={styles.notesTextarea}
        value={notes}
        onChange={(e) => {
          setNotes(e.target.value);
          if (error) setError(null);
        }}
        placeholder={t('ai.placeholder')}
        rows={6}
        disabled={loading}
      />

      <button
        className={styles.generateButton}
        onClick={handleGenerate}
        disabled={loading || notes.length < 20}
      >
        {loading ? (
          <span>{t('ai.generating')}</span>
        ) : (
          <span>✨ {t('ai.generateButton')}</span>
        )}
      </button>

      {error && <p className={styles.error}>{error}</p>}

      <div className={styles.divider}>
        <span>{t('common.or')}</span>
      </div>
    </div>
  );
}
