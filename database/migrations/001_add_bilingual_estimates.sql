-- Migration: Add bilingual support to estimates
-- Description: Adds JSONB columns for translations and AI generation tracking

-- Add bilingual columns to estimates table
ALTER TABLE estimates ADD COLUMN IF NOT EXISTS title_translations JSONB DEFAULT '{}';
ALTER TABLE estimates ADD COLUMN IF NOT EXISTS description_translations JSONB DEFAULT '{}';
ALTER TABLE estimates ADD COLUMN IF NOT EXISTS ai_generated BOOLEAN DEFAULT false;
ALTER TABLE estimates ADD COLUMN IF NOT EXISTS ai_notes TEXT;
ALTER TABLE estimates ADD COLUMN IF NOT EXISTS detected_language VARCHAR(5);

-- Add bilingual columns to line_items table
ALTER TABLE line_items ADD COLUMN IF NOT EXISTS description_translations JSONB DEFAULT '{}';

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_estimates_ai_generated ON estimates(ai_generated);
CREATE INDEX IF NOT EXISTS idx_estimates_detected_language ON estimates(detected_language);

-- Example: Update existing estimates to have default translations
-- UPDATE estimates SET
--   title_translations = jsonb_build_object('en', title, 'es', ''),
--   description_translations = jsonb_build_object('en', description, 'es', '')
-- WHERE title_translations = '{}';

COMMENT ON COLUMN estimates.title_translations IS 'JSON object with language codes as keys (en, es) and translated titles as values';
COMMENT ON COLUMN estimates.description_translations IS 'JSON object with language codes as keys (en, es) and translated descriptions as values';
COMMENT ON COLUMN estimates.ai_generated IS 'Whether this estimate was generated using AI';
COMMENT ON COLUMN estimates.ai_notes IS 'Original user input used for AI generation';
COMMENT ON COLUMN estimates.detected_language IS 'Language detected from user input (en or es)';
COMMENT ON COLUMN line_items.description_translations IS 'JSON object with language codes as keys (en, es) and translated descriptions as values';
