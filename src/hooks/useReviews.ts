'use client';

import { useState, useEffect, useCallback } from 'react';
import { Review } from '@/types/coffee';
import { reviews as defaultReviews } from '@/data/coffeeShops';

const STORAGE_KEY = 'coffee_user_reviews';

export function useReviews(shopId: string) {
  const [userReviews, setUserReviews] = useState<Review[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        setUserReviews(JSON.parse(stored));
      }
    } catch {
      // localStorage not available
    }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (loaded) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(userReviews));
      } catch {
        // localStorage not available
      }
    }
  }, [userReviews, loaded]);

  const addReview = useCallback(
    (review: Omit<Review, 'id' | 'shopId' | 'date' | 'helpful' | 'photos'>) => {
      const newReview: Review = {
        ...review,
        id: `user_${Date.now()}`,
        shopId,
        date: new Date().toISOString().split('T')[0],
        helpful: 0,
        photos: [],
      };
      setUserReviews((prev) => [newReview, ...prev]);
      return newReview;
    },
    [shopId]
  );

  const allReviews = [
    ...userReviews.filter((r) => r.shopId === shopId),
    ...defaultReviews.filter((r) => r.shopId === shopId),
  ];

  return { reviews: allReviews, addReview, loaded };
}
