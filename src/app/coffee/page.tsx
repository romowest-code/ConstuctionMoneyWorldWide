'use client';

import React, { useState, useMemo, useCallback } from 'react';
import Link from 'next/link';
import { CoffeeShop, SearchFilters } from '@/types/coffee';
import { coffeeShops, searchShops, getNeighborhoods, getFeaturedShops } from '@/data/coffeeShops';
import { haversineDistance } from '@/utils/distance';
import { useGeolocation } from '@/hooks/useGeolocation';
import { useFavorites } from '@/hooks/useFavorites';
import SearchBar from '@/components/coffee/SearchBar';
import CoffeeFilters from '@/components/coffee/CoffeeFilters';
import CoffeeCard from '@/components/coffee/CoffeeCard';
import CoffeeMap from '@/components/coffee/CoffeeMap';
import styles from './coffee.module.css';

type ViewMode = 'grid' | 'list' | 'map';
type Tab = 'all' | 'featured' | 'favorites';

export default function CoffeePage() {
  const { location } = useGeolocation();
  const { isFavorite, toggleFavorite, favorites } = useFavorites();

  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [activeTab, setActiveTab] = useState<Tab>('all');
  const [selectedMapShop, setSelectedMapShop] = useState<string | undefined>();
  const [filters, setFilters] = useState<SearchFilters>({
    query: '',
    priceLevel: [],
    minRating: 0,
    maxDistance: 50,
    amenities: [],
    sortBy: 'distance',
    neighborhood: '',
  });

  const neighborhoods = useMemo(() => getNeighborhoods(), []);

  const suggestions = useMemo(() => {
    if (filters.query.length < 2) return [];
    return searchShops(filters.query);
  }, [filters.query]);

  const processedShops = useMemo(() => {
    let shops: CoffeeShop[] = [];

    switch (activeTab) {
      case 'featured':
        shops = getFeaturedShops();
        break;
      case 'favorites':
        shops = coffeeShops.filter((s) => favorites.includes(s.id));
        break;
      default:
        shops = filters.query ? searchShops(filters.query) : [...coffeeShops];
    }

    // Add distance
    const withDistance = shops.map((shop) => ({
      ...shop,
      distance: haversineDistance(
        location.lat,
        location.lng,
        shop.lat,
        shop.lng
      ),
    }));

    // Apply filters
    let filtered = withDistance;

    if (filters.priceLevel.length > 0) {
      filtered = filtered.filter((s) =>
        filters.priceLevel.includes(s.priceLevel)
      );
    }

    if (filters.minRating > 0) {
      filtered = filtered.filter((s) => s.rating >= filters.minRating);
    }

    if (filters.maxDistance < 50) {
      filtered = filtered.filter((s) => s.distance <= filters.maxDistance);
    }

    if (filters.amenities.length > 0) {
      filtered = filtered.filter((s) =>
        filters.amenities.every((a) => s.amenities.includes(a))
      );
    }

    if (filters.neighborhood) {
      filtered = filtered.filter(
        (s) => s.neighborhood === filters.neighborhood
      );
    }

    // Sort
    switch (filters.sortBy) {
      case 'distance':
        filtered.sort((a, b) => a.distance - b.distance);
        break;
      case 'rating':
        filtered.sort((a, b) => b.rating - a.rating);
        break;
      case 'reviews':
        filtered.sort((a, b) => b.reviewCount - a.reviewCount);
        break;
      case 'price_low':
        filtered.sort((a, b) => a.priceLevel - b.priceLevel);
        break;
      case 'price_high':
        filtered.sort((a, b) => b.priceLevel - a.priceLevel);
        break;
    }

    return filtered;
  }, [filters, location, activeTab, favorites]);

  const handleSelectSuggestion = useCallback(
    (shop: CoffeeShop) => {
      setFilters((prev) => ({ ...prev, query: shop.name }));
    },
    []
  );

  return (
    <div className={styles.page}>
      {/* Header / Hero */}
      <header className={styles.hero}>
        <div className={styles.heroContent}>
          <Link href="/" className={styles.backLink}>
            &#8592; Back to BuildFlow
          </Link>
          <h1 className={styles.title}>
            <span className={styles.titleIcon}>&#9749;</span>
            BrewFinder
          </h1>
          <p className={styles.subtitle}>
            Discover the best coffee shops near you. Search, filter, read reviews,
            and find your perfect cup.
          </p>

          {/* Location info */}
          <div className={styles.locationBar}>
            {location.loading ? (
              <span className={styles.locationLoading}>
                &#128205; Detecting your location...
              </span>
            ) : (
              <span className={styles.locationText}>
                &#128205;{' '}
                {location.address ||
                  `${location.lat.toFixed(4)}, ${location.lng.toFixed(4)}`}
                {location.error && (
                  <span className={styles.locationError}>
                    {' '}
                    &middot; {location.error}
                  </span>
                )}
              </span>
            )}
          </div>

          {/* Search */}
          <div className={styles.searchWrapper}>
            <SearchBar
              value={filters.query}
              onChange={(query) => setFilters((prev) => ({ ...prev, query }))}
              suggestions={suggestions}
              onSelectSuggestion={handleSelectSuggestion}
            />
          </div>
        </div>
      </header>

      <main className={styles.main}>
        {/* Tabs */}
        <div className={styles.tabs}>
          <div className={styles.tabGroup}>
            {[
              { key: 'all' as Tab, label: 'All Shops', count: coffeeShops.length },
              { key: 'featured' as Tab, label: 'Featured', count: getFeaturedShops().length },
              { key: 'favorites' as Tab, label: 'My Favorites', count: favorites.length },
            ].map((tab) => (
              <button
                key={tab.key}
                className={`${styles.tab} ${
                  activeTab === tab.key ? styles.activeTab : ''
                }`}
                onClick={() => setActiveTab(tab.key)}
              >
                {tab.label}
                <span className={styles.tabCount}>{tab.count}</span>
              </button>
            ))}
          </div>

          <div className={styles.viewToggle}>
            {[
              { key: 'grid' as ViewMode, icon: '\u25A6', label: 'Grid' },
              { key: 'list' as ViewMode, icon: '\u2630', label: 'List' },
              { key: 'map' as ViewMode, icon: '\u{1F5FA}', label: 'Map' },
            ].map((v) => (
              <button
                key={v.key}
                className={`${styles.viewBtn} ${
                  viewMode === v.key ? styles.activeView : ''
                }`}
                onClick={() => setViewMode(v.key)}
                title={v.label}
              >
                {v.icon}
              </button>
            ))}
          </div>
        </div>

        {/* Filters */}
        <CoffeeFilters
          filters={filters}
          onFiltersChange={setFilters}
          neighborhoods={neighborhoods}
          resultCount={processedShops.length}
        />

        {/* Map View */}
        {viewMode === 'map' && (
          <div className={styles.mapSection}>
            <CoffeeMap
              shops={processedShops}
              userLat={location.lat}
              userLng={location.lng}
              selectedShopId={selectedMapShop}
              onSelectShop={setSelectedMapShop}
            />
          </div>
        )}

        {/* Shop List */}
        {processedShops.length === 0 ? (
          <div className={styles.emptyState}>
            <span className={styles.emptyIcon}>&#9749;</span>
            <h3>No coffee shops found</h3>
            <p>
              {activeTab === 'favorites'
                ? 'You haven\'t added any favorites yet. Browse all shops and tap the heart to save your favorites.'
                : 'Try adjusting your filters or search terms to find more coffee shops.'}
            </p>
            {activeTab !== 'all' && (
              <button
                className={styles.emptyBtn}
                onClick={() => setActiveTab('all')}
              >
                Browse All Shops
              </button>
            )}
          </div>
        ) : (
          viewMode !== 'map' && (
            <div
              className={
                viewMode === 'grid' ? styles.gridLayout : styles.listLayout
              }
            >
              {processedShops.map((shop) => (
                <CoffeeCard
                  key={shop.id}
                  shop={shop}
                  isFavorite={isFavorite(shop.id)}
                  onToggleFavorite={() => toggleFavorite(shop.id)}
                  layout={viewMode === 'list' ? 'list' : 'grid'}
                />
              ))}
            </div>
          )
        )}

        {/* Quick Stats */}
        <section className={styles.statsSection}>
          <h2 className={styles.statsTitle}>Coffee Scene at a Glance</h2>
          <div className={styles.statsGrid}>
            <div className={styles.statCard}>
              <span className={styles.statValue}>{coffeeShops.length}</span>
              <span className={styles.statLabel}>Coffee Shops</span>
            </div>
            <div className={styles.statCard}>
              <span className={styles.statValue}>
                {neighborhoods.length}
              </span>
              <span className={styles.statLabel}>Neighborhoods</span>
            </div>
            <div className={styles.statCard}>
              <span className={styles.statValue}>
                {(
                  coffeeShops.reduce((sum, s) => sum + s.rating, 0) /
                  coffeeShops.length
                ).toFixed(1)}
              </span>
              <span className={styles.statLabel}>Avg Rating</span>
            </div>
            <div className={styles.statCard}>
              <span className={styles.statValue}>
                {coffeeShops.reduce((sum, s) => sum + s.reviewCount, 0).toLocaleString()}
              </span>
              <span className={styles.statLabel}>Total Reviews</span>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className={styles.footer}>
        <p>
          &#9749; BrewFinder &mdash; Find your perfect cup of coffee
        </p>
      </footer>
    </div>
  );
}
