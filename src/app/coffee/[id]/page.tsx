'use client';

import React, { useMemo } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { getShopById } from '@/data/coffeeShops';
import { AMENITY_LABELS, AMENITY_ICONS } from '@/types/coffee';
import { useGeolocation } from '@/hooks/useGeolocation';
import { useFavorites } from '@/hooks/useFavorites';
import { useReviews } from '@/hooks/useReviews';
import { haversineDistance, formatDistance } from '@/utils/distance';
import RatingStars from '@/components/coffee/RatingStars';
import PriceLevel from '@/components/coffee/PriceLevel';
import FavoriteButton from '@/components/coffee/FavoriteButton';
import ReviewCard from '@/components/coffee/ReviewCard';
import ReviewForm from '@/components/coffee/ReviewForm';
import styles from './detail.module.css';

export default function CoffeeDetailPage() {
  const params = useParams();
  const shopId = params.id as string;
  const shop = getShopById(shopId);
  const { location } = useGeolocation();
  const { isFavorite, toggleFavorite } = useFavorites();
  const { reviews, addReview } = useReviews(shopId);

  const distance = useMemo(() => {
    if (!shop) return 0;
    return haversineDistance(location.lat, location.lng, shop.lat, shop.lng);
  }, [shop, location]);

  if (!shop) {
    return (
      <div className={styles.notFound}>
        <span className={styles.notFoundIcon}>&#9749;</span>
        <h2>Coffee Shop Not Found</h2>
        <p>The coffee shop you&apos;re looking for doesn&apos;t exist.</p>
        <Link href="/coffee" className={styles.backBtn}>
          &#8592; Back to BrewFinder
        </Link>
      </div>
    );
  }

  const ratingDistribution = getRatingDistribution(reviews);
  const menuCategories = groupByCategory(shop.menuHighlights);
  const todayHours = getTodayHours(shop.hours);
  const isOpen = checkIsOpen(todayHours);

  const averageRating =
    reviews.length > 0
      ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
      : shop.rating;

  return (
    <div className={styles.page}>
      {/* Header */}
      <header className={styles.header}>
        <div
          className={styles.headerBg}
          style={{
            background: `linear-gradient(135deg, ${getShopColor(shop.id)} 0%, ${getShopColorAlt(shop.id)} 100%)`,
          }}
        >
          <span className={styles.headerIcon}>&#9749;</span>
        </div>
        <div className={styles.headerOverlay}>
          <div className={styles.headerContent}>
            <Link href="/coffee" className={styles.backLink}>
              &#8592; Back to BrewFinder
            </Link>

            <div className={styles.titleRow}>
              <div>
                <div className={styles.badges}>
                  {shop.isFeatured && (
                    <span className={styles.featuredBadge}>Featured</span>
                  )}
                  <span
                    className={`${styles.openBadge} ${
                      isOpen ? styles.open : styles.closed
                    }`}
                  >
                    {isOpen ? 'Open Now' : 'Closed'}
                  </span>
                </div>
                <h1 className={styles.shopName}>{shop.name}</h1>
                <div className={styles.shopMeta}>
                  <RatingStars rating={averageRating} size="md" showValue />
                  <span className={styles.reviewCount}>
                    ({reviews.length} reviews)
                  </span>
                  <PriceLevel level={shop.priceLevel} />
                </div>
              </div>
              <FavoriteButton
                isFavorite={isFavorite(shop.id)}
                onToggle={() => toggleFavorite(shop.id)}
                size="lg"
              />
            </div>
          </div>
        </div>
      </header>

      <main className={styles.main}>
        <div className={styles.contentGrid}>
          {/* Left Column */}
          <div className={styles.leftCol}>
            {/* About */}
            <section className={styles.section}>
              <h2 className={styles.sectionTitle}>About</h2>
              <p className={styles.aboutText}>{shop.description}</p>
              <div className={styles.specialtiesList}>
                {shop.specialties.map((spec) => (
                  <span key={spec} className={styles.specialtyTag}>
                    {spec}
                  </span>
                ))}
              </div>
            </section>

            {/* Menu Highlights */}
            <section className={styles.section}>
              <h2 className={styles.sectionTitle}>Menu Highlights</h2>
              {Object.entries(menuCategories).map(([category, items]) => (
                <div key={category} className={styles.menuCategory}>
                  <h3 className={styles.categoryTitle}>
                    {getCategoryLabel(category)}
                  </h3>
                  <div className={styles.menuItems}>
                    {items.map((item) => (
                      <div key={item.name} className={styles.menuItem}>
                        <div className={styles.menuItemInfo}>
                          <span className={styles.menuItemName}>
                            {item.name}
                            {item.isPopular && (
                              <span className={styles.popularBadge}>
                                Popular
                              </span>
                            )}
                          </span>
                          <span className={styles.menuItemDesc}>
                            {item.description}
                          </span>
                        </div>
                        <span className={styles.menuItemPrice}>
                          ${item.price.toFixed(2)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </section>

            {/* Reviews */}
            <section className={styles.section}>
              <h2 className={styles.sectionTitle}>
                Reviews ({reviews.length})
              </h2>

              {/* Rating Summary */}
              <div className={styles.ratingSummary}>
                <div className={styles.ratingOverview}>
                  <span className={styles.bigRating}>
                    {averageRating.toFixed(1)}
                  </span>
                  <RatingStars rating={averageRating} size="lg" />
                  <span className={styles.totalReviews}>
                    Based on {reviews.length} reviews
                  </span>
                </div>
                <div className={styles.ratingBars}>
                  {[5, 4, 3, 2, 1].map((star) => (
                    <div key={star} className={styles.ratingBar}>
                      <span className={styles.barLabel}>{star} &#9733;</span>
                      <div className={styles.barTrack}>
                        <div
                          className={styles.barFill}
                          style={{
                            width: `${
                              reviews.length > 0
                                ? (ratingDistribution[star] / reviews.length) * 100
                                : 0
                            }%`,
                          }}
                        />
                      </div>
                      <span className={styles.barCount}>
                        {ratingDistribution[star]}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Review Form */}
              <div className={styles.reviewFormWrapper}>
                <ReviewForm onSubmit={addReview} />
              </div>

              {/* Review List */}
              <div className={styles.reviewList}>
                {reviews.map((review) => (
                  <ReviewCard key={review.id} review={review} />
                ))}
              </div>
            </section>
          </div>

          {/* Right Column / Sidebar */}
          <aside className={styles.rightCol}>
            {/* Contact & Info */}
            <div className={styles.infoCard}>
              <h3 className={styles.infoTitle}>Info & Contact</h3>

              <div className={styles.infoItem}>
                <span className={styles.infoIcon}>&#128205;</span>
                <div>
                  <span className={styles.infoLabel}>Address</span>
                  <span className={styles.infoValue}>
                    {shop.address}, {shop.city}, {shop.state} {shop.zip}
                  </span>
                  <span className={styles.distanceText}>
                    {formatDistance(distance)} from you
                  </span>
                </div>
              </div>

              <div className={styles.infoItem}>
                <span className={styles.infoIcon}>&#128222;</span>
                <div>
                  <span className={styles.infoLabel}>Phone</span>
                  <span className={styles.infoValue}>{shop.phone}</span>
                </div>
              </div>

              <div className={styles.infoItem}>
                <span className={styles.infoIcon}>&#127760;</span>
                <div>
                  <span className={styles.infoLabel}>Website</span>
                  <span className={styles.infoValue}>{shop.website}</span>
                </div>
              </div>

              <div className={styles.infoItem}>
                <span className={styles.infoIcon}>&#128204;</span>
                <div>
                  <span className={styles.infoLabel}>Neighborhood</span>
                  <span className={styles.infoValue}>{shop.neighborhood}</span>
                </div>
              </div>
            </div>

            {/* Hours */}
            <div className={styles.infoCard}>
              <h3 className={styles.infoTitle}>Hours</h3>
              <div className={styles.hoursList}>
                {shop.hours.map((h) => {
                  const isToday =
                    h.day ===
                    [
                      'Sunday',
                      'Monday',
                      'Tuesday',
                      'Wednesday',
                      'Thursday',
                      'Friday',
                      'Saturday',
                    ][new Date().getDay()];
                  return (
                    <div
                      key={h.day}
                      className={`${styles.hoursRow} ${
                        isToday ? styles.todayRow : ''
                      }`}
                    >
                      <span className={styles.dayName}>
                        {h.day.slice(0, 3)}
                        {isToday && <span className={styles.todayDot} />}
                      </span>
                      <span className={styles.hoursTime}>
                        {h.closed ? 'Closed' : `${h.open} - ${h.close}`}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Amenities */}
            <div className={styles.infoCard}>
              <h3 className={styles.infoTitle}>Amenities</h3>
              <div className={styles.amenityList}>
                {shop.amenities.map((amenity) => (
                  <div key={amenity} className={styles.amenityItem}>
                    <span className={styles.amenityIcon}>
                      {AMENITY_ICONS[amenity]}
                    </span>
                    <span>{AMENITY_LABELS[amenity]}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Tags */}
            <div className={styles.infoCard}>
              <h3 className={styles.infoTitle}>Tags</h3>
              <div className={styles.tagList}>
                {shop.tags.map((tag) => (
                  <span key={tag} className={styles.tagItem}>
                    #{tag}
                  </span>
                ))}
              </div>
            </div>
          </aside>
        </div>
      </main>

      <footer className={styles.footer}>
        <p>&#9749; BrewFinder &mdash; Find your perfect cup of coffee</p>
      </footer>
    </div>
  );
}

function getRatingDistribution(
  reviews: { rating: number }[]
): Record<number, number> {
  const dist: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  reviews.forEach((r) => {
    dist[r.rating] = (dist[r.rating] || 0) + 1;
  });
  return dist;
}

function groupByCategory(
  items: { category: string; name: string; description: string; price: number; isPopular: boolean }[]
) {
  const groups: Record<string, typeof items> = {};
  items.forEach((item) => {
    if (!groups[item.category]) groups[item.category] = [];
    groups[item.category].push(item);
  });
  return groups;
}

function getCategoryLabel(category: string): string {
  const labels: Record<string, string> = {
    coffee: 'Coffee',
    tea: 'Tea',
    food: 'Food',
    specialty: 'Specialty Drinks',
    cold: 'Cold Drinks',
  };
  return labels[category] || category;
}

function getTodayHours(hours: { day: string; open: string; close: string; closed: boolean }[]) {
  const dayNames = [
    'Sunday', 'Monday', 'Tuesday', 'Wednesday',
    'Thursday', 'Friday', 'Saturday',
  ];
  return hours.find((h) => h.day === dayNames[new Date().getDay()]);
}

function checkIsOpen(todayHours?: { open: string; close: string; closed: boolean }): boolean {
  if (!todayHours || todayHours.closed) return false;
  const now = new Date();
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
