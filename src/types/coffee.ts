export interface CoffeeShop {
  id: string;
  name: string;
  slug: string;
  description: string;
  address: string;
  neighborhood: string;
  city: string;
  state: string;
  zip: string;
  lat: number;
  lng: number;
  phone: string;
  website: string;
  priceLevel: 1 | 2 | 3 | 4;
  rating: number;
  reviewCount: number;
  photos: string[];
  amenities: Amenity[];
  hours: DayHours[];
  menuHighlights: MenuItem[];
  specialties: string[];
  tags: string[];
  isFeatured: boolean;
  createdAt: string;
}

export type Amenity =
  | 'wifi'
  | 'outdoor_seating'
  | 'drive_through'
  | 'pet_friendly'
  | 'wheelchair_accessible'
  | 'parking'
  | 'live_music'
  | 'study_friendly'
  | 'power_outlets'
  | 'vegan_options'
  | 'breakfast'
  | 'lunch'
  | 'pastries'
  | 'cold_brew'
  | 'espresso_bar'
  | 'roasts_own_beans'
  | 'latte_art'
  | 'nitro_coffee';

export interface DayHours {
  day: string;
  open: string;
  close: string;
  closed: boolean;
}

export interface MenuItem {
  name: string;
  description: string;
  price: number;
  category: 'coffee' | 'tea' | 'food' | 'specialty' | 'cold';
  isPopular: boolean;
}

export interface Review {
  id: string;
  shopId: string;
  author: string;
  avatar: string;
  rating: number;
  title: string;
  body: string;
  date: string;
  helpful: number;
  photos: string[];
  visitType: 'dine_in' | 'takeout' | 'drive_through';
}

export interface SearchFilters {
  query: string;
  priceLevel: number[];
  minRating: number;
  maxDistance: number;
  amenities: Amenity[];
  sortBy: 'distance' | 'rating' | 'reviews' | 'price_low' | 'price_high';
  neighborhood: string;
}

export interface UserLocation {
  lat: number;
  lng: number;
  address?: string;
  loading: boolean;
  error: string | null;
}

export const AMENITY_LABELS: Record<Amenity, string> = {
  wifi: 'Free WiFi',
  outdoor_seating: 'Outdoor Seating',
  drive_through: 'Drive-Through',
  pet_friendly: 'Pet Friendly',
  wheelchair_accessible: 'Wheelchair Accessible',
  parking: 'Parking',
  live_music: 'Live Music',
  study_friendly: 'Study Friendly',
  power_outlets: 'Power Outlets',
  vegan_options: 'Vegan Options',
  breakfast: 'Breakfast',
  lunch: 'Lunch',
  pastries: 'Pastries',
  cold_brew: 'Cold Brew',
  espresso_bar: 'Espresso Bar',
  roasts_own_beans: 'Roasts Own Beans',
  latte_art: 'Latte Art',
  nitro_coffee: 'Nitro Coffee',
};

export const AMENITY_ICONS: Record<Amenity, string> = {
  wifi: '\u{1F4F6}',
  outdoor_seating: '\u{2600}\u{FE0F}',
  drive_through: '\u{1F697}',
  pet_friendly: '\u{1F43E}',
  wheelchair_accessible: '\u{267F}',
  parking: '\u{1F17F}\u{FE0F}',
  live_music: '\u{1F3B5}',
  study_friendly: '\u{1F4DA}',
  power_outlets: '\u{1F50C}',
  vegan_options: '\u{1F331}',
  breakfast: '\u{1F95E}',
  lunch: '\u{1F96A}',
  pastries: '\u{1F950}',
  cold_brew: '\u{1F9CA}',
  espresso_bar: '\u{2615}',
  roasts_own_beans: '\u{1FAD8}',
  latte_art: '\u{1F3A8}',
  nitro_coffee: '\u{1F37A}',
};
