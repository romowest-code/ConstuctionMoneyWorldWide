import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'BrewFinder - Find the Best Coffee Near You',
  description:
    'Discover top-rated coffee shops near your location. Read reviews, compare prices, find amenities, and explore the best coffee experiences in your area.',
};

export default function CoffeeLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
