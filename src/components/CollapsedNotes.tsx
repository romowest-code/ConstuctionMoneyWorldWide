'use client';

import React from 'react';
import { useLanguage } from '@/i18n';
import styles from './CollapsedNotes.module.css';

interface CollapsedNotesProps {
  notes: string;
  onEdit: () => void;
  onRegenerate: () => void;
}

export function CollapsedNotes({ notes, onEdit, onRegenerate }: CollapsedNotesProps) {
  const { t } = useLanguage();

  // Truncate notes for display
  const displayNotes = notes.length > 100 ? `${notes.substring(0, 100)}...` : notes;

  return (
    <div className={styles.collapsedNotes}>
      <div className={styles.header}>
        <span className={styles.checkmark}>✅</span>
        <span className={styles.label}>{t('ai.generatedFrom')}</span>
        <div className={styles.actions}>
          <button className={styles.actionButton} onClick={onEdit} type="button">
            {t('ai.edit')}
          </button>
          <button className={styles.actionButton} onClick={onRegenerate} type="button">
            {t('ai.regenerate')}
          </button>
        </div>
      </div>
      <p className={styles.notesPreview}>"{displayNotes}"</p>
    </div>
  );
}
