import { NextRequest, NextResponse } from 'next/server';
import { getShopById, getReviewsByShopId } from '@/data/coffeeShops';

export async function GET(
  _request: NextRequest,
  { params }: { params: { id: string } }
) {
  const shop = getShopById(params.id);

  if (!shop) {
    return NextResponse.json(
      { error: 'Coffee shop not found' },
      { status: 404 }
    );
  }

  const reviews = getReviewsByShopId(params.id);

  const averageRating =
    reviews.length > 0
      ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
      : shop.rating;

  return NextResponse.json({
    ...shop,
    reviews,
    averageRating,
  });
}
