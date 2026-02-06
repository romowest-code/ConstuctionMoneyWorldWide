'use client';

import React, { useState } from 'react';
import { SearchFilters, Amenity, AMENITY_LABELS, AMENITY_ICONS } from '@/types/coffee';
import styles from './CoffeeFilters.module.css';

interface CoffeeFiltersProps {
  filters: SearchFilters;
  onFiltersChange: (filters: SearchFilters) => void;
  neighborhoods: string[];
  resultCount: number;
}

export default function CoffeeFilters({
  filters,
  onFiltersChange,
  neighborhoods,
  resultCount,
}: CoffeeFiltersProps) {
  const [expanded, setExpanded] = useState(false);

  const update = (partial: Partial<SearchFilters>) => {
    onFiltersChange({ ...filters, ...partial });
  };

  const togglePrice = (level: number) => {
    const current = filters.priceLevel;
    if (current.includes(level)) {
      update({ priceLevel: current.filter((p) => p !== level) });
    } else {
      update({ priceLevel: [...current, level] });
    }
  };

  const toggleAmenity = (amenity: Amenity) => {
    const current = filters.amenities;
    if (current.includes(amenity)) {
      update({ amenities: current.filter((a) => a !== amenity) });
    } else {
      update({ amenities: [...current, amenity] });
    }
  };

  const activeFilterCount =
    filters.priceLevel.length +
    (filters.minRating > 0 ? 1 : 0) +
    (filters.maxDistance < 50 ? 1 : 0) +
    filters.amenities.length +
    (filters.neighborhood ? 1 : 0);

  const clearAll = () => {
    onFiltersChange({
      ...filters,
      priceLevel: [],
      minRating: 0,
      maxDistance: 50,
      amenities: [],
      neighborhood: '',
    });
  };

  const popularAmenities: Amenity[] = [
    'wifi',
    'outdoor_seating',
    'pet_friendly',
    'parking',
    'drive_through',
    'study_friendly',
    'roasts_own_beans',
    'vegan_options',
    'breakfast',
    'espresso_bar',
    'latte_art',
    'nitro_coffee',
    'live_music',
    'power_outlets',
  ];

  return (
    <div className={styles.container}>
      {/* Sort & Quick Controls */}
      <div className={styles.topBar}>
        <div className={styles.sortGroup}>
          <label className={styles.sortLabel}>Sort by:</label>
          <select
            className={styles.sortSelect}
            value={filters.sortBy}
            onChange={(e) =>
              update({ sortBy: e.target.value as SearchFilters['sortBy'] })
            }
          >
            <option value="distance">Nearest</option>
            <option value="rating">Highest Rated</option>
            <option value="reviews">Most Reviews</option>
            <option value="price_low">Price: Low to High</option>
            <option value="price_high">Price: High to Low</option>
          </select>
        </div>

        <button
          className={`${styles.filterToggle} ${activeFilterCount > 0 ? styles.hasFilters : ''}`}
          onClick={() => setExpanded(!expanded)}
        >
          <span>&#9776;</span> Filters
          {activeFilterCount > 0 && (
            <span className={styles.filterBadge}>{activeFilterCount}</span>
          )}
        </button>

        <span className={styles.resultCount}>
          {resultCount} {resultCount === 1 ? 'shop' : 'shops'} found
        </span>
      </div>

      {/* Expanded Filters */}
      {expanded && (
        <div className={styles.filterPanel}>
          {/* Price */}
          <div className={styles.filterGroup}>
            <h4 className={styles.filterTitle}>Price Range</h4>
            <div className={styles.priceButtons}>
              {[1, 2, 3, 4].map((level) => (
                <button
                  key={level}
                  className={`${styles.priceBtn} ${
                    filters.priceLevel.includes(level) ? styles.active : ''
                  }`}
                  onClick={() => togglePrice(level)}
                >
                  {'$'.repeat(level)}
                </button>
              ))}
            </div>
          </div>

          {/* Rating */}
          <div className={styles.filterGroup}>
            <h4 className={styles.filterTitle}>
              Minimum Rating: {filters.minRating > 0 ? `${filters.minRating}+` : 'Any'}
            </h4>
            <div className={styles.ratingButtons}>
              {[0, 3, 3.5, 4, 4.5].map((r) => (
                <button
                  key={r}
                  className={`${styles.ratingBtn} ${
                    filters.minRating === r ? styles.active : ''
                  }`}
                  onClick={() => update({ minRating: r })}
                >
                  {r === 0 ? 'Any' : `${r}+ \u2605`}
                </button>
              ))}
            </div>
          </div>

          {/* Distance */}
          <div className={styles.filterGroup}>
            <h4 className={styles.filterTitle}>
              Max Distance: {filters.maxDistance >= 50 ? 'Any' : `${filters.maxDistance} mi`}
            </h4>
            <input
              type="range"
              className={styles.slider}
              min={1}
              max={50}
              value={filters.maxDistance}
              onChange={(e) =>
                update({ maxDistance: parseInt(e.target.value) })
              }
            />
            <div className={styles.sliderLabels}>
              <span>1 mi</span>
              <span>25 mi</span>
              <span>Any</span>
            </div>
          </div>

          {/* Neighborhood */}
          <div className={styles.filterGroup}>
            <h4 className={styles.filterTitle}>Neighborhood</h4>
            <select
              className={styles.neighborhoodSelect}
              value={filters.neighborhood}
              onChange={(e) => update({ neighborhood: e.target.value })}
            >
              <option value="">All Neighborhoods</option>
              {neighborhoods.map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </div>

          {/* Amenities */}
          <div className={styles.filterGroup}>
            <h4 className={styles.filterTitle}>Amenities</h4>
            <div className={styles.amenityGrid}>
              {popularAmenities.map((amenity) => (
                <button
                  key={amenity}
                  className={`${styles.amenityBtn} ${
                    filters.amenities.includes(amenity) ? styles.active : ''
                  }`}
                  onClick={() => toggleAmenity(amenity)}
                >
                  <span>{AMENITY_ICONS[amenity]}</span>
                  <span>{AMENITY_LABELS[amenity]}</span>
                </button>
              ))}
            </div>
          </div>

          {activeFilterCount > 0 && (
            <button className={styles.clearAll} onClick={clearAll}>
              Clear all filters
            </button>
          )}
        </div>
      )}
    </div>
  );
}
