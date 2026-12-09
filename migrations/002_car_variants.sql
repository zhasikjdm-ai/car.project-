ALTER TABLE cars
  ADD COLUMN IF NOT EXISTS variants_json JSONB NOT NULL DEFAULT '[]'::jsonb;

UPDATE cars
   SET variants_json = COALESCE(specs_json->'variants', '[]'::jsonb)
 WHERE variants_json = '[]'::jsonb
   AND jsonb_typeof(specs_json->'variants') = 'array';
