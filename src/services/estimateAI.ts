import OpenAI from 'openai';
import { v4 as uuidv4 } from 'uuid';
import type {
  AIGeneratedEstimate,
  CompanyRate,
  Estimate,
  LineItem
} from '@/types/estimate';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// Default company rates for construction work
const DEFAULT_RATES: CompanyRate[] = [
  { id: '1', category: 'Demolition', description: 'Tile removal', rate: 3.50, unit: 'sqft' },
  { id: '2', category: 'Demolition', description: 'Drywall removal', rate: 2.50, unit: 'sqft' },
  { id: '3', category: 'Flooring', description: 'Tile installation', rate: 8.00, unit: 'sqft' },
  { id: '4', category: 'Flooring', description: 'Hardwood installation', rate: 12.00, unit: 'sqft' },
  { id: '5', category: 'Flooring', description: 'Vinyl/LVP installation', rate: 6.00, unit: 'sqft' },
  { id: '6', category: 'Wall', description: 'Wall tile installation', rate: 9.00, unit: 'sqft' },
  { id: '7', category: 'Wall', description: 'Drywall installation', rate: 4.00, unit: 'sqft' },
  { id: '8', category: 'Painting', description: 'Interior painting', rate: 2.00, unit: 'sqft' },
  { id: '9', category: 'Painting', description: 'Exterior painting', rate: 3.00, unit: 'sqft' },
  { id: '10', category: 'Plumbing', description: 'Toilet installation', rate: 450.00, unit: 'each' },
  { id: '11', category: 'Plumbing', description: 'Sink installation', rate: 350.00, unit: 'each' },
  { id: '12', category: 'Plumbing', description: 'Faucet installation', rate: 150.00, unit: 'each' },
  { id: '13', category: 'Electrical', description: 'Outlet installation', rate: 85.00, unit: 'each' },
  { id: '14', category: 'Electrical', description: 'Light fixture installation', rate: 120.00, unit: 'each' },
  { id: '15', category: 'Carpentry', description: 'Cabinet installation', rate: 200.00, unit: 'linear ft' },
  { id: '16', category: 'Carpentry', description: 'Door installation', rate: 300.00, unit: 'each' },
  { id: '17', category: 'Roofing', description: 'Shingle replacement', rate: 5.00, unit: 'sqft' },
  { id: '18', category: 'General', description: 'Labor rate', rate: 65.00, unit: 'hour' },
];

/**
 * Build the system prompt for the AI model
 */
function buildSystemPrompt(rates: CompanyRate[]): string {
  const ratesList = rates
    .map(r => `- ${r.category} - ${r.description}: $${r.rate}/${r.unit}`)
    .join('\n');

  return `You are an expert construction estimator with years of experience creating accurate, professional estimates.

Parse the user's job description and generate a detailed, professional estimate.

COMPANY RATES:
${ratesList}

REQUIREMENTS:
1. Detect the input language (English or Spanish)
2. Generate ALL text content in BOTH English AND Spanish
3. Break the job into specific, billable line items
4. Use realistic quantities based on the description provided
5. Apply company rates where applicable, or use industry-standard pricing
6. Separate labor from materials when appropriate
7. Be thorough but realistic - include all necessary work items
8. Round quantities to reasonable numbers

OUTPUT FORMAT (JSON only, no markdown code blocks):
{
  "detected_language": "es" or "en",
  "title": {
    "en": "English title for the project",
    "es": "Spanish title for the project"
  },
  "description": {
    "en": "Detailed English description of the work scope",
    "es": "Detailed Spanish description of the work scope"
  },
  "line_items": [
    {
      "description": {
        "en": "English description of line item",
        "es": "Spanish description of line item"
      },
      "quantity": 80,
      "unit": "sqft",
      "unit_price": 8.00
    }
  ]
}

Important notes:
- Always include both English AND Spanish translations for all text fields
- Use standard units: sqft, linear ft, each, hour, lot
- Include a "Materials" line item when materials are mentioned or implied
- Keep descriptions concise but clear
- Output ONLY valid JSON, no explanations or markdown`;
}

/**
 * Get company rates (placeholder - would fetch from database)
 */
async function getCompanyRates(companyId?: string): Promise<CompanyRate[]> {
  // In a real implementation, this would fetch from the database
  // For now, return default rates
  return DEFAULT_RATES;
}

/**
 * Generate an estimate from user notes using AI
 */
export async function generateEstimateFromNotes(
  notes: string,
  companyId?: string
): Promise<Partial<Estimate>> {
  // Get company-specific rates or defaults
  const rates = await getCompanyRates(companyId);

  // Call OpenAI API
  const response = await openai.chat.completions.create({
    model: 'gpt-4o',
    max_tokens: 4096,
    messages: [
      { role: 'system', content: buildSystemPrompt(rates) },
      { role: 'user', content: notes }
    ]
  });

  // Extract the text response
  const messageContent = response.choices[0]?.message?.content;
  if (!messageContent) {
    throw new Error('No response from AI');
  }

  // Parse the JSON response
  let data: AIGeneratedEstimate;
  try {
    // Clean the response in case it has markdown code blocks
    let jsonStr = messageContent.trim();
    if (jsonStr.startsWith('```')) {
      jsonStr = jsonStr.replace(/^```(?:json)?\n?/, '').replace(/\n?```$/, '');
    }
    data = JSON.parse(jsonStr);
  } catch (parseError) {
    throw new Error('Failed to parse AI response as JSON');
  }

  // Transform to estimate structure
  const lineItems: LineItem[] = data.line_items.map((item, index) => ({
    id: uuidv4(),
    description: item.description.en,
    description_translations: item.description,
    quantity: item.quantity,
    unit: item.unit,
    unit_price: item.unit_price,
    total: item.quantity * item.unit_price
  }));

  const subtotal = lineItems.reduce((sum, item) => sum + item.total, 0);
  const taxRate = 0.08; // 8% default tax rate
  const taxAmount = subtotal * taxRate;
  const total = subtotal + taxAmount;

  return {
    id: uuidv4(),
    title: data.title.en,
    title_translations: data.title,
    description: data.description.en,
    description_translations: data.description,
    line_items: lineItems,
    subtotal,
    tax_rate: taxRate,
    tax_amount: taxAmount,
    total,
    ai_generated: true,
    ai_notes: notes,
    detected_language: data.detected_language,
    client_name: '',
    client_email: '',
    client_phone: '',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  };
}

/**
 * Regenerate an estimate with modifications
 */
export async function regenerateEstimate(
  originalNotes: string,
  feedback: string,
  companyId?: string
): Promise<Partial<Estimate>> {
  const combinedNotes = `Original request: ${originalNotes}\n\nAdditional feedback: ${feedback}`;
  return generateEstimateFromNotes(combinedNotes, companyId);
}
