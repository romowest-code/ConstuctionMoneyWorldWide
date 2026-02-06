'use client';

import { useState, useEffect, useCallback } from 'react';

const STORAGE_KEY = 'coffee_favorites';

export function useFavorites() {
  const [favorites, setFavorites] = useState<string[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        setFavorites(JSON.parse(stored));
      }
    } catch {
      // localStorage not available
    }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (loaded) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(favorites));
      } catch {
        // localStorage not available
      }
    }
  }, [favorites, loaded]);

  const toggleFavorite = useCallback((shopId: string) => {
    setFavorites((prev) =>
      prev.includes(shopId)
        ? prev.filter((id) => id !== shopId)
        : [...prev, shopId]
    );
  }, []);

  const isFavorite = useCallback(
    (shopId: string) => favorites.includes(shopId),
    [favorites]
  );

  return { favorites, toggleFavorite, isFavorite, loaded };
}
