import { NextRequest, NextResponse } from 'next/server';
import { coffeeShops, searchShops, getReviewsByShopId } from '@/data/coffeeShops';
import { haversineDistance } from '@/utils/distance';
import { Amenity } from '@/types/coffee';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);

  const query = searchParams.get('q') || '';
  const lat = parseFloat(searchParams.get('lat') || '30.2672');
  const lng = parseFloat(searchParams.get('lng') || '-97.7431');
  const maxDistance = parseFloat(searchParams.get('maxDistance') || '50');
  const minRating = parseFloat(searchParams.get('minRating') || '0');
  const priceLevel = searchParams.get('priceLevel')?.split(',').map(Number) || [];
  const amenities = (searchParams.get('amenities')?.split(',') || []) as Amenity[];
  const neighborhood = searchParams.get('neighborhood') || '';
  const sortBy = searchParams.get('sortBy') || 'distance';
  const page = parseInt(searchParams.get('page') || '1');
  const limit = parseInt(searchParams.get('limit') || '20');

  // Start with query search or all shops
  let shops = query ? searchShops(query) : [...coffeeShops];

  // Add distance
  const withDistance = shops.map((shop) => ({
    ...shop,
    distance: haversineDistance(lat, lng, shop.lat, shop.lng),
    reviews: getReviewsByShopId(shop.id),
  }));

  // Filter
  let filtered = withDistance;

  if (maxDistance < 50) {
    filtered = filtered.filter((s) => s.distance <= maxDistance);
  }

  if (minRating > 0) {
    filtered = filtered.filter((s) => s.rating >= minRating);
  }

  if (priceLevel.length > 0) {
    filtered = filtered.filter((s) => priceLevel.includes(s.priceLevel));
  }

  if (amenities.length > 0) {
    filtered = filtered.filter((s) =>
      amenities.every((a) => s.amenities.includes(a))
    );
  }

  if (neighborhood) {
    filtered = filtered.filter((s) => s.neighborhood === neighborhood);
  }

  // Sort
  switch (sortBy) {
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

  // Paginate
  const total = filtered.length;
  const start = (page - 1) * limit;
  const paginated = filtered.slice(start, start + limit);

  return NextResponse.json({
    shops: paginated,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  });
}
