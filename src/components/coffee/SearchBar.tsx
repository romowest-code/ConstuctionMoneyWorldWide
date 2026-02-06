'use client';

import React, { useState, useRef, useEffect } from 'react';
import { CoffeeShop } from '@/types/coffee';
import styles from './SearchBar.module.css';

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  suggestions?: CoffeeShop[];
  onSelectSuggestion?: (shop: CoffeeShop) => void;
  placeholder?: string;
}

export default function SearchBar({
  value,
  onChange,
  suggestions = [],
  onSelectSuggestion,
  placeholder = 'Search for coffee shops, specialties, neighborhoods...',
}: SearchBarProps) {
  const [showSuggestions, setShowSuggestions] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        wrapperRef.current &&
        !wrapperRef.current.contains(event.target as Node)
      ) {
        setShowSuggestions(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className={styles.wrapper} ref={wrapperRef}>
      <div className={styles.inputWrapper}>
        <span className={styles.searchIcon}>&#128269;</span>
        <input
          type="text"
          className={styles.input}
          value={value}
          onChange={(e) => {
            onChange(e.target.value);
            setShowSuggestions(true);
          }}
          onFocus={() => setShowSuggestions(true)}
          placeholder={placeholder}
          aria-label="Search coffee shops"
        />
        {value && (
          <button
            className={styles.clearBtn}
            onClick={() => {
              onChange('');
              setShowSuggestions(false);
            }}
            aria-label="Clear search"
          >
            &#10005;
          </button>
        )}
      </div>
      {showSuggestions && suggestions.length > 0 && value.length > 0 && (
        <ul className={styles.suggestions}>
          {suggestions.slice(0, 5).map((shop) => (
            <li key={shop.id}>
              <button
                className={styles.suggestion}
                onClick={() => {
                  onSelectSuggestion?.(shop);
                  setShowSuggestions(false);
                }}
              >
                <span className={styles.suggestionIcon}>&#9749;</span>
                <div>
                  <div className={styles.suggestionName}>{shop.name}</div>
                  <div className={styles.suggestionDetail}>
                    {shop.neighborhood} &middot; {shop.rating} &#9733;
                  </div>
                </div>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
