'use client';

import React, { useState, useCallback } from 'react';
import { useLanguage } from '@/i18n';
import type { Estimate, Language, LineItem } from '@/types/estimate';
import { AINotesBox } from './AINotesBox';
import { LanguageToggle } from './LanguageToggle';
import { CollapsedNotes } from './CollapsedNotes';
import { LineItemsTable } from './LineItemsTable';
import { SendEstimateModal } from './SendEstimateModal';
import styles from './EstimateForm.module.css';

export function EstimateForm() {
  const { t } = useLanguage();
  const [estimate, setEstimate] = useState<Partial<Estimate> | null>(null);
  const [viewLang, setViewLang] = useState<Language>('en');
  const [showSendModal, setShowSendModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  // Helper to get translated value for estimate fields
  const getText = useCallback((field: 'title' | 'description'): string => {
    if (!estimate) return '';
    const translationsKey = `${field}_translations` as const;
    const translations = estimate[translationsKey];
    return translations?.[viewLang] || estimate[field] || '';
  }, [estimate, viewLang]);

  // Update translation for a specific field and language
  const updateTranslation = useCallback((
    field: 'title' | 'description',
    lang: Language,
    value: string
  ) => {
    setEstimate(prev => {
      if (!prev) return prev;
      const translationsKey = `${field}_translations` as const;
      const currentTranslations = prev[translationsKey] || { en: '', es: '' };
      return {
        ...prev,
        [field]: lang === 'en' ? value : prev[field],
        [translationsKey]: {
          ...currentTranslations,
          [lang]: value
        }
      };
    });
  }, []);

  // Update client information
  const updateClientInfo = useCallback((field: 'client_name' | 'client_email' | 'client_phone', value: string) => {
    setEstimate(prev => prev ? { ...prev, [field]: value } : prev);
  }, []);

  // Update line items
  const updateLineItems = useCallback((newItems: LineItem[]) => {
    const subtotal = newItems.reduce((sum, item) => sum + item.total, 0);
    const taxRate = estimate?.tax_rate || 0.08;
    const taxAmount = subtotal * taxRate;
    const total = subtotal + taxAmount;

    setEstimate(prev => prev ? {
      ...prev,
      line_items: newItems,
      subtotal,
      tax_amount: taxAmount,
      total
    } : prev);
  }, [estimate?.tax_rate]);

  // Handle AI generation
  const handleGenerate = useCallback((generatedEstimate: Partial<Estimate>) => {
    setEstimate(generatedEstimate);
    setIsEditing(false);
  }, []);

  // Handle regenerate
  const handleRegenerate = useCallback(() => {
    setEstimate(null);
    setIsEditing(false);
  }, []);

  // Handle edit original notes
  const handleEdit = useCallback(() => {
    setIsEditing(true);
  }, []);

  // Format currency
  const formatCurrency = (amount: number): string => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  // Render AI input or estimate form
  if (!estimate || isEditing) {
    return (
      <div className={styles.estimateForm}>
        <div className={styles.formHeader}>
          <h1>📋 {t('estimate.new')}</h1>
        </div>
        <AINotesBox onGenerate={handleGenerate} />

        {/* Manual entry section placeholder */}
        <div className={styles.manualEntry}>
          <p className={styles.manualEntryHint}>
            Manual entry fields appear here for users who prefer to enter data directly.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.estimateForm}>
      <div className={styles.formHeader}>
        <h1>📋 {t('estimate.new')}</h1>
        <LanguageToggle value={viewLang} onChange={setViewLang} />
      </div>

      {estimate.ai_notes && (
        <CollapsedNotes
          notes={estimate.ai_notes}
          onEdit={handleEdit}
          onRegenerate={handleRegenerate}
        />
      )}

      {/* Client Information */}
      <section className={styles.section}>
        <h2>{t('client.title')}</h2>
        <div className={styles.clientFields}>
          <div className={styles.formGroup}>
            <label>{t('client.name')}</label>
            <input
              type="text"
              value={estimate.client_name || ''}
              onChange={(e) => updateClientInfo('client_name', e.target.value)}
              placeholder={t('client.name')}
            />
          </div>
          <div className={styles.formGroup}>
            <label>{t('client.email')}</label>
            <input
              type="email"
              value={estimate.client_email || ''}
              onChange={(e) => updateClientInfo('client_email', e.target.value)}
              placeholder={t('client.email')}
            />
          </div>
          <div className={styles.formGroup}>
            <label>{t('client.phone')}</label>
            <input
              type="tel"
              value={estimate.client_phone || ''}
              onChange={(e) => updateClientInfo('client_phone', e.target.value)}
              placeholder={t('client.phone')}
            />
          </div>
        </div>
      </section>

      {/* Project Details */}
      <section className={styles.section}>
        <h2>{t('project.title')}</h2>
        <div className={styles.formGroup}>
          <label>{t('project.titleLabel')}</label>
          <input
            type="text"
            value={getText('title')}
            onChange={(e) => updateTranslation('title', viewLang, e.target.value)}
          />
        </div>
        <div className={styles.formGroup}>
          <label>{t('project.descriptionLabel')}</label>
          <textarea
            value={getText('description')}
            onChange={(e) => updateTranslation('description', viewLang, e.target.value)}
            rows={3}
          />
        </div>
      </section>

      {/* Line Items */}
      <section className={styles.section}>
        <h2>{t('lineItems.title')}</h2>
        <LineItemsTable
          items={estimate.line_items || []}
          viewLang={viewLang}
          onUpdate={updateLineItems}
        />
      </section>

      {/* Totals */}
      <div className={styles.totals}>
        <div className={styles.totalRow}>
          <span>{t('totals.subtotal')}:</span>
          <span>{formatCurrency(estimate.subtotal || 0)}</span>
        </div>
        <div className={styles.totalRow}>
          <span>{t('totals.tax')} ({((estimate.tax_rate || 0.08) * 100).toFixed(0)}%):</span>
          <span>{formatCurrency(estimate.tax_amount || 0)}</span>
        </div>
        <div className={`${styles.totalRow} ${styles.grandTotal}`}>
          <span>{t('totals.total')}:</span>
          <span>{formatCurrency(estimate.total || 0)}</span>
        </div>
      </div>

      {/* Action Buttons */}
      <div className={styles.actions}>
        <button
          type="button"
          className={styles.secondaryButton}
          onClick={handleRegenerate}
        >
          ↻ {t('ai.regenerate')}
        </button>
        <button
          type="button"
          className={styles.secondaryButton}
        >
          {t('common.save')}
        </button>
        <button
          type="button"
          className={styles.primaryButton}
          onClick={() => setShowSendModal(true)}
        >
          {t('estimate.sendToClient')}
        </button>
      </div>

      {/* Send Modal */}
      {showSendModal && (
        <SendEstimateModal
          estimate={estimate}
          onClose={() => setShowSendModal(false)}
          onSend={(language) => {
            console.log('Sending estimate in', language);
            setShowSendModal(false);
          }}
        />
      )}
    </div>
  );
}
