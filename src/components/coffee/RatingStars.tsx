'use client';

import React from 'react';
import styles from './RatingStars.module.css';

interface RatingStarsProps {
  rating: number;
  maxStars?: number;
  size?: 'sm' | 'md' | 'lg';
  interactive?: boolean;
  onRate?: (rating: number) => void;
  showValue?: boolean;
}

export default function RatingStars({
  rating,
  maxStars = 5,
  size = 'md',
  interactive = false,
  onRate,
  showValue = false,
}: RatingStarsProps) {
  const [hoverRating, setHoverRating] = React.useState(0);

  const handleClick = (star: number) => {
    if (interactive && onRate) {
      onRate(star);
    }
  };

  const displayRating = hoverRating || rating;

  return (
    <div className={`${styles.container} ${styles[size]}`}>
      <div className={styles.stars}>
        {Array.from({ length: maxStars }, (_, i) => {
          const starValue = i + 1;
          const filled = displayRating >= starValue;
          const halfFilled =
            !filled && displayRating >= starValue - 0.5;

          return (
            <span
              key={i}
              className={`${styles.star} ${filled ? styles.filled : ''} ${
                halfFilled ? styles.half : ''
              } ${interactive ? styles.interactive : ''}`}
              onClick={() => handleClick(starValue)}
              onMouseEnter={() => interactive && setHoverRating(starValue)}
              onMouseLeave={() => interactive && setHoverRating(0)}
              role={interactive ? 'button' : undefined}
              tabIndex={interactive ? 0 : undefined}
              onKeyDown={(e) => {
                if (interactive && (e.key === 'Enter' || e.key === ' ')) {
                  handleClick(starValue);
                }
              }}
            >
              {filled ? '\u2605' : halfFilled ? '\u2BEA' : '\u2606'}
            </span>
          );
        })}
      </div>
      {showValue && <span className={styles.value}>{rating.toFixed(1)}</span>}
    </div>
  );
}
