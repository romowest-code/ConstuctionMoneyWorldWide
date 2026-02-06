'use client';

import React from 'react';
import Link from 'next/link';
import { CoffeeShop } from '@/types/coffee';
import RatingStars from './RatingStars';
import styles from './CoffeeMap.module.css';

interface CoffeeMapProps {
  shops: (CoffeeShop & { distance?: number })[];
  userLat: number;
  userLng: number;
  selectedShopId?: string;
  onSelectShop?: (id: string) => void;
}

export default function CoffeeMap({
  shops,
  userLat,
  userLng,
  selectedShopId,
  onSelectShop,
}: CoffeeMapProps) {
  const allLats = [userLat, ...shops.map((s) => s.lat)];
  const allLngs = [userLng, ...shops.map((s) => s.lng)];
  const minLat = Math.min(...allLats);
  const maxLat = Math.max(...allLats);
  const minLng = Math.min(...allLngs);
  const maxLng = Math.max(...allLngs);

  const padding = 0.02;
  const rangeLatRaw = maxLat - minLat + padding * 2;
  const rangeLngRaw = maxLng - minLng + padding * 2;
  const rangeLat = Math.max(rangeLatRaw, 0.01);
  const rangeLng = Math.max(rangeLngRaw, 0.01);

  const toX = (lng: number) =>
    ((lng - minLng + padding) / rangeLng) * 100;
  const toY = (lat: number) =>
    100 - ((lat - minLat + padding) / rangeLat) * 100;

  const selectedShop = shops.find((s) => s.id === selectedShopId);

  return (
    <div className={styles.container}>
      <div className={styles.mapArea}>
        {/* Grid lines */}
        <div className={styles.gridLines}>
          {[20, 40, 60, 80].map((p) => (
            <React.Fragment key={p}>
              <div
                className={styles.gridLineH}
                style={{ top: `${p}%` }}
              />
              <div
                className={styles.gridLineV}
                style={{ left: `${p}%` }}
              />
            </React.Fragment>
          ))}
        </div>

        {/* User location */}
        <div
          className={styles.userPin}
          style={{
            left: `${toX(userLng)}%`,
            top: `${toY(userLat)}%`,
          }}
          title="Your location"
        >
          <div className={styles.userPulse} />
          <div className={styles.userDot} />
        </div>

        {/* Shop pins */}
        {shops.map((shop) => (
          <button
            key={shop.id}
            className={`${styles.shopPin} ${
              selectedShopId === shop.id ? styles.selected : ''
            }`}
            style={{
              left: `${toX(shop.lng)}%`,
              top: `${toY(shop.lat)}%`,
            }}
            onClick={() => onSelectShop?.(shop.id)}
            title={shop.name}
          >
            <span className={styles.pinIcon}>&#9749;</span>
          </button>
        ))}
      </div>

      {/* Selected shop info */}
      {selectedShop && (
        <Link href={`/coffee/${selectedShop.id}`} className={styles.infoCard}>
          <div className={styles.infoHeader}>
            <h4 className={styles.infoName}>{selectedShop.name}</h4>
            <RatingStars rating={selectedShop.rating} size="sm" showValue />
          </div>
          <p className={styles.infoAddress}>
            {selectedShop.address}, {selectedShop.neighborhood}
          </p>
          <span className={styles.viewDetail}>View details &#8594;</span>
        </Link>
      )}

      <div className={styles.legend}>
        <span className={styles.legendItem}>
          <span className={styles.legendDotUser} /> You
        </span>
        <span className={styles.legendItem}>
          <span className={styles.legendDotShop} /> Coffee Shop
        </span>
      </div>
    </div>
  );
}
