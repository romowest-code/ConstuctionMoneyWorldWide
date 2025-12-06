'use client';

import React, { useState } from 'react';
import { useLanguage } from '@/i18n';
import type { Estimate, Language } from '@/types/estimate';
import styles from './SendEstimateModal.module.css';

type SendLanguage = Language | 'both';

interface SendEstimateModalProps {
  estimate: Partial<Estimate>;
  onClose: () => void;
  onSend: (language: SendLanguage) => void;
}

export function SendEstimateModal({ estimate, onClose, onSend }: SendEstimateModalProps) {
  const { t } = useLanguage();
  const [selectedLanguage, setSelectedLanguage] = useState<SendLanguage>('en');

  const handleSend = () => {
    onSend(selectedLanguage);
  };

  return (
    <div className={styles.modalOverlay} onClick={onClose}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        <h2>{t('send.title')}</h2>

        <div className={styles.formGroup}>
          <label>{t('send.to')}:</label>
          <input
            type="email"
            value={estimate.client_email || ''}
            readOnly
            className={styles.emailInput}
          />
        </div>

        <div className={styles.formGroup}>
          <label>{t('send.documentLanguage')}:</label>
          <div className={styles.radioGroup}>
            <label className={styles.radioLabel}>
              <input
                type="radio"
                name="language"
                value="en"
                checked={selectedLanguage === 'en'}
                onChange={() => setSelectedLanguage('en')}
              />
              <span>{t('send.english')}</span>
            </label>
            <label className={styles.radioLabel}>
              <input
                type="radio"
                name="language"
                value="es"
                checked={selectedLanguage === 'es'}
                onChange={() => setSelectedLanguage('es')}
              />
              <span>{t('send.spanish')}</span>
            </label>
            <label className={styles.radioLabel}>
              <input
                type="radio"
                name="language"
                value="both"
                checked={selectedLanguage === 'both'}
                onChange={() => setSelectedLanguage('both')}
              />
              <span>{t('send.both')}</span>
            </label>
          </div>
        </div>

        <div className={styles.actions}>
          <button
            type="button"
            className={styles.cancelButton}
            onClick={onClose}
          >
            {t('common.cancel')}
          </button>
          <button
            type="button"
            className={styles.sendButton}
            onClick={handleSend}
            disabled={!estimate.client_email}
          >
            {t('common.send')}
          </button>
        </div>
      </div>
    </div>
  );
}
