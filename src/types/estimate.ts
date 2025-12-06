// Supported languages for translations
export type Language = 'en' | 'es';

// Translation object for bilingual content
export interface Translations {
  en: string;
  es: string;
}

// Line item in an estimate
export interface LineItem {
  id: string;
  description: string;
  description_translations: Translations;
  quantity: number;
  unit: string;
  unit_price: number;
  total: number;
}

// Complete estimate with bilingual support
export interface Estimate {
  id: string;
  title: string;
  title_translations: Translations;
  description: string;
  description_translations: Translations;
  line_items: LineItem[];
  subtotal: number;
  tax_rate: number;
  tax_amount: number;
  total: number;
  ai_generated: boolean;
  ai_notes: string | null;
  detected_language: Language | null;
  client_name: string;
  client_email: string;
  client_phone: string;
  created_at: string;
  updated_at: string;
}

// AI generation request
export interface GenerateEstimateRequest {
  notes: string;
  company_id?: string;
}

// AI generation response
export interface GenerateEstimateResponse {
  success: boolean;
  estimate?: Partial<Estimate>;
  error?: string;
}

// Company rate for pricing
export interface CompanyRate {
  id: string;
  category: string;
  description: string;
  rate: number;
  unit: string;
}

// AI-generated estimate structure from Claude
export interface AIGeneratedEstimate {
  detected_language: Language;
  title: Translations;
  description: Translations;
  line_items: {
    description: Translations;
    quantity: number;
    unit: string;
    unit_price: number;
  }[];
}
