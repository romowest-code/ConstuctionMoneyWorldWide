'use client';

import React, { useState } from 'react';
import RatingStars from './RatingStars';
import styles from './ReviewForm.module.css';

interface ReviewFormProps {
  onSubmit: (review: {
    author: string;
    avatar: string;
    rating: number;
    title: string;
    body: string;
    visitType: 'dine_in' | 'takeout' | 'drive_through';
  }) => void;
}

export default function ReviewForm({ onSubmit }: ReviewFormProps) {
  const [author, setAuthor] = useState('');
  const [rating, setRating] = useState(0);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [visitType, setVisitType] = useState<'dine_in' | 'takeout' | 'drive_through'>('dine_in');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!author || !rating || !title || !body) return;

    const initials = author
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);

    onSubmit({
      author,
      avatar: initials,
      rating,
      title,
      body,
      visitType,
    });

    setSubmitted(true);
    setAuthor('');
    setRating(0);
    setTitle('');
    setBody('');
  };

  if (submitted) {
    return (
      <div className={styles.successMessage}>
        <span className={styles.successIcon}>&#10004;</span>
        <h4>Thank you for your review!</h4>
        <p>Your review has been submitted successfully.</p>
        <button
          className={styles.writeAnother}
          onClick={() => setSubmitted(false)}
        >
          Write another review
        </button>
      </div>
    );
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <h3 className={styles.formTitle}>Write a Review</h3>

      <div className={styles.field}>
        <label className={styles.label}>Your Rating *</label>
        <RatingStars
          rating={rating}
          size="lg"
          interactive
          onRate={setRating}
        />
        {rating > 0 && (
          <span className={styles.ratingText}>
            {['', 'Poor', 'Fair', 'Good', 'Very Good', 'Excellent'][rating]}
          </span>
        )}
      </div>

      <div className={styles.field}>
        <label className={styles.label} htmlFor="review-author">
          Your Name *
        </label>
        <input
          id="review-author"
          type="text"
          className={styles.input}
          value={author}
          onChange={(e) => setAuthor(e.target.value)}
          placeholder="John D."
          required
        />
      </div>

      <div className={styles.field}>
        <label className={styles.label}>Visit Type</label>
        <div className={styles.visitOptions}>
          {[
            { value: 'dine_in', label: 'Dine-in' },
            { value: 'takeout', label: 'Takeout' },
            { value: 'drive_through', label: 'Drive-through' },
          ].map((opt) => (
            <button
              key={opt.value}
              type="button"
              className={`${styles.visitBtn} ${
                visitType === opt.value ? styles.active : ''
              }`}
              onClick={() =>
                setVisitType(opt.value as typeof visitType)
              }
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <div className={styles.field}>
        <label className={styles.label} htmlFor="review-title">
          Review Title *
        </label>
        <input
          id="review-title"
          type="text"
          className={styles.input}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Summarize your experience"
          required
        />
      </div>

      <div className={styles.field}>
        <label className={styles.label} htmlFor="review-body">
          Your Review *
        </label>
        <textarea
          id="review-body"
          className={styles.textarea}
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder="Tell others about your experience. What did you order? What was the atmosphere like?"
          rows={5}
          required
        />
      </div>

      <button
        type="submit"
        className={styles.submitBtn}
        disabled={!author || !rating || !title || !body}
      >
        Submit Review
      </button>
    </form>
  );
}
