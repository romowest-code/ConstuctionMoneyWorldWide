'use client';

import React from 'react';
import Link from 'next/link';
import { CoffeeShop, AMENITY_ICONS } from '@/types/coffee';
import { formatDistance } from '@/utils/distance';
import RatingStars from './RatingStars';
import PriceLevel from './PriceLevel';
import FavoriteButton from './FavoriteButton';
import styles from './CoffeeCard.module.css';

interface CoffeeCardProps {
  shop: CoffeeShop & { distance?: number };
  isFavorite: boolean;
  onToggleFavorite: () => void;
  layout?: 'grid' | 'list';
}

export default function CoffeeCard({
  shop,
  isFavorite,
  onToggleFavorite,
  layout = 'grid',
}: CoffeeCardProps) {
  const isOpen = getIsOpen(shop.hours);
  const topAmenities = shop.amenities.slice(0, 4);

  return (
    <Link
      href={`/coffee/${shop.id}`}
      className={`${styles.card} ${styles[layout]}`}
    >
      <div className={styles.imageContainer}>
        <div
          className={styles.image}
          style={{
            background: `linear-gradient(135deg, ${getShopColor(shop.id)} 0%, ${getShopColorAlt(shop.id)} 100%)`,
          }}
        >
          <span className={styles.imageIcon}>&#9749;</span>
        </div>
        <div className={styles.favoriteBtn}>
          <FavoriteButton
            isFavorite={isFavorite}
            onToggle={onToggleFavorite}
            size="sm"
          />
        </div>
        {shop.isFeatured && (
          <span className={styles.featured}>Featured</span>
        )}
        <span className={`${styles.openBadge} ${isOpen ? styles.open : styles.closed}`}>
          {isOpen ? 'Open' : 'Closed'}
        </span>
      </div>

      <div className={styles.content}>
        <div className={styles.header}>
          <h3 className={styles.name}>{shop.name}</h3>
          <PriceLevel level={shop.priceLevel} size="sm" />
        </div>

        <div className={styles.ratingRow}>
          <RatingStars rating={shop.rating} size="sm" showValue />
          <span className={styles.reviewCount}>({shop.reviewCount})</span>
        </div>

        <p className={styles.neighborhood}>
          {shop.neighborhood}
          {shop.distance !== undefined && (
            <span className={styles.distance}>
              {' '}&middot; {formatDistance(shop.distance)}
            </span>
          )}
        </p>

        <p className={styles.description}>{shop.description}</p>

        <div className={styles.specialties}>
          {shop.specialties.slice(0, 3).map((spec) => (
            <span key={spec} className={styles.tag}>
              {spec}
            </span>
          ))}
        </div>

        <div className={styles.amenities}>
          {topAmenities.map((amenity) => (
            <span
              key={amenity}
              className={styles.amenity}
              title={amenity.replace(/_/g, ' ')}
            >
              {AMENITY_ICONS[amenity]}
            </span>
          ))}
          {shop.amenities.length > 4 && (
            <span className={styles.moreAmenities}>
              +{shop.amenities.length - 4}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}

function getIsOpen(hours: CoffeeShop['hours']): boolean {
  const now = new Date();
  const dayNames = [
    'Sunday',
    'Monday',
    'Tuesday',
    'Wednesday',
    'Thursday',
    'Friday',
    'Saturday',
  ];
  const today = dayNames[now.getDay()];
  const todayHours = hours.find((h) => h.day === today);
  if (!todayHours || todayHours.closed) return false;

  const currentMinutes = now.getHours() * 60 + now.getMinutes();
  const openMinutes = parseTime(todayHours.open);
  const closeMinutes = parseTime(todayHours.close);

  if (closeMinutes < openMinutes) {
    return currentMinutes >= openMinutes || currentMinutes < closeMinutes;
  }
  return currentMinutes >= openMinutes && currentMinutes < closeMinutes;
}

function parseTime(timeStr: string): number {
  const [time, period] = timeStr.split(' ');
  const [hours, minutes] = time.split(':').map(Number);
  let h = hours;
  if (period === 'PM' && h !== 12) h += 12;
  if (period === 'AM' && h === 12) h = 0;
  return h * 60 + minutes;
}

function getShopColor(id: string): string {
  const colors = [
    '#6B4226', '#8B5E3C', '#A0522D', '#7B3F00', '#5C3317',
    '#4E3524', '#654321', '#795548', '#8D6E63', '#6D4C41',
    '#4E342E', '#3E2723', '#5D4037', '#A1887F', '#8D6E63',
    '#6B4226', '#8B5E3C', '#A0522D', '#7B3F00', '#5C3317',
  ];
  return colors[parseInt(id) % colors.length];
}

function getShopColorAlt(id: string): string {
  const colors = [
    '#D4A574', '#C49B6E', '#D2B48C', '#DEB887', '#C8A97E',
    '#BC8F8F', '#CD853F', '#DAA520', '#B8860B', '#D2691E',
    '#CC7722', '#C4A35A', '#BDB76B', '#E8C07A', '#D4A574',
    '#C49B6E', '#D2B48C', '#DEB887', '#C8A97E', '#BC8F8F',
  ];
  return colors[parseInt(id) % colors.length];
}
