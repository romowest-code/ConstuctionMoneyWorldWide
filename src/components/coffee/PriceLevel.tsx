'use client';

import React from 'react';
import styles from './PriceLevel.module.css';

interface PriceLevelProps {
  level: 1 | 2 | 3 | 4;
  size?: 'sm' | 'md';
}

export default function PriceLevel({ level, size = 'md' }: PriceLevelProps) {
  return (
    <span className={`${styles.price} ${styles[size]}`} title={`Price level ${level} of 4`}>
      {Array.from({ length: 4 }, (_, i) => (
        <span key={i} className={i < level ? styles.active : styles.inactive}>
          $
        </span>
      ))}
    </span>
  );
}
