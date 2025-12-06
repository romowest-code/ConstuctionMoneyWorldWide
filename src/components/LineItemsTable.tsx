'use client';

import React, { useCallback } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { useLanguage } from '@/i18n';
import type { Language, LineItem } from '@/types/estimate';
import styles from './LineItemsTable.module.css';

interface LineItemsTableProps {
  items: LineItem[];
  viewLang: Language;
  onUpdate: (items: LineItem[]) => void;
}

export function LineItemsTable({ items, viewLang, onUpdate }: LineItemsTableProps) {
  const { t } = useLanguage();

  // Get translated description for a line item
  const getItemText = useCallback((item: LineItem): string => {
    return item.description_translations?.[viewLang] || item.description || '';
  }, [viewLang]);

  // Update a specific field on a line item
  const updateItem = useCallback((index: number, field: keyof LineItem, value: string | number) => {
    const newItems = [...items];
    const item = { ...newItems[index] };

    if (field === 'description') {
      // Update the description and translation
      item.description = viewLang === 'en' ? String(value) : item.description;
      item.description_translations = {
        ...item.description_translations,
        [viewLang]: String(value)
      };
    } else if (field === 'quantity' || field === 'unit_price') {
      const numValue = typeof value === 'string' ? parseFloat(value) || 0 : value;
      (item as Record<string, unknown>)[field] = numValue;
      item.total = item.quantity * item.unit_price;
    } else if (field === 'unit') {
      item.unit = String(value);
    }

    newItems[index] = item;
    onUpdate(newItems);
  }, [items, viewLang, onUpdate]);

  // Delete a line item
  const deleteItem = useCallback((index: number) => {
    const newItems = items.filter((_, i) => i !== index);
    onUpdate(newItems);
  }, [items, onUpdate]);

  // Add a new line item
  const addItem = useCallback(() => {
    const newItem: LineItem = {
      id: uuidv4(),
      description: '',
      description_translations: { en: '', es: '' },
      quantity: 1,
      unit: 'each',
      unit_price: 0,
      total: 0
    };
    onUpdate([...items, newItem]);
  }, [items, onUpdate]);

  // Format currency for display
  const formatCurrency = (amount: number): string => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  return (
    <div className={styles.lineItemsTable}>
      <table>
        <thead>
          <tr>
            <th className={styles.descriptionCol}>{t('lineItems.description')}</th>
            <th className={styles.qtyCol}>{t('lineItems.quantity')}</th>
            <th className={styles.unitCol}>{t('lineItems.unit')}</th>
            <th className={styles.priceCol}>{t('lineItems.unitPrice')}</th>
            <th className={styles.totalCol}>{t('lineItems.total')}</th>
            <th className={styles.actionsCol}></th>
          </tr>
        </thead>
        <tbody>
          {items.map((item, index) => (
            <tr key={item.id}>
              <td>
                <input
                  type="text"
                  value={getItemText(item)}
                  onChange={(e) => updateItem(index, 'description', e.target.value)}
                  className={styles.descriptionInput}
                />
              </td>
              <td>
                <input
                  type="number"
                  value={item.quantity}
                  onChange={(e) => updateItem(index, 'quantity', e.target.value)}
                  className={styles.numberInput}
                  min="0"
                  step="1"
                />
              </td>
              <td>
                <input
                  type="text"
                  value={item.unit}
                  onChange={(e) => updateItem(index, 'unit', e.target.value)}
                  className={styles.unitInput}
                />
              </td>
              <td>
                <input
                  type="number"
                  value={item.unit_price}
                  onChange={(e) => updateItem(index, 'unit_price', e.target.value)}
                  className={styles.numberInput}
                  min="0"
                  step="0.01"
                />
              </td>
              <td className={styles.totalCell}>
                {formatCurrency(item.total)}
              </td>
              <td>
                <button
                  type="button"
                  onClick={() => deleteItem(index)}
                  className={styles.deleteButton}
                  title={t('common.delete')}
                >
                  ✕
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <button
        type="button"
        onClick={addItem}
        className={styles.addButton}
      >
        + {t('lineItems.addItem')}
      </button>
    </div>
  );
}
