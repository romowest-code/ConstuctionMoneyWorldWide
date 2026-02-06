'use client';

import React from 'react';
import { Review } from '@/types/coffee';
import RatingStars from './RatingStars';
import styles from './ReviewCard.module.css';

interface ReviewCardProps {
  review: Review;
}

export default function ReviewCard({ review }: ReviewCardProps) {
  const visitLabels = {
    dine_in: 'Dine-in',
    takeout: 'Takeout',
    drive_through: 'Drive-through',
  };

  return (
    <div className={styles.card}>
      <div className={styles.header}>
        <div className={styles.avatar}>{review.avatar}</div>
        <div className={styles.authorInfo}>
          <span className={styles.author}>{review.author}</span>
          <div className={styles.meta}>
            <RatingStars rating={review.rating} size="sm" />
            <span className={styles.date}>{formatDate(review.date)}</span>
          </div>
        </div>
        <span className={styles.visitType}>
          {visitLabels[review.visitType]}
        </span>
      </div>

      <h4 className={styles.title}>{review.title}</h4>
      <p className={styles.body}>{review.body}</p>

      <div className={styles.footer}>
        <button className={styles.helpfulBtn}>
          &#128077; Helpful ({review.helpful})
        </button>
      </div>
    </div>
  );
}

function formatDate(dateStr: string): string {
  const date = new Date(dateStr + 'T00:00:00');
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}
