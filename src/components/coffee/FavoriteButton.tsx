'use client';

import React from 'react';
import styles from './FavoriteButton.module.css';

interface FavoriteButtonProps {
  isFavorite: boolean;
  onToggle: () => void;
  size?: 'sm' | 'md' | 'lg';
}

export default function FavoriteButton({
  isFavorite,
  onToggle,
  size = 'md',
}: FavoriteButtonProps) {
  return (
    <button
      className={`${styles.button} ${styles[size]} ${
        isFavorite ? styles.active : ''
      }`}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        onToggle();
      }}
      aria-label={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
      title={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
    >
      {isFavorite ? '\u2764\uFE0F' : '\u{1F90D}'}
    </button>
  );
}
