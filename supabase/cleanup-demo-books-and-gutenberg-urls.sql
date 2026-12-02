-- Run once in Supabase SQL Editor to remove the original demo/sample records
-- and clear all Gutenberg-hosted image/content/source URLs from imported rows.
BEGIN;
DELETE FROM public.books
WHERE source_name = 'Catalogue preview'
  AND gutenberg_id IS NULL;

UPDATE public.books
SET cover_url = NULL,
    source_url = NULL,
    epub_source_url = NULL
WHERE gutenberg_id IS NOT NULL;
COMMIT;

-- Verify the result:
SELECT
  COUNT(*) AS total_catalogue_books,
  COUNT(*) FILTER (WHERE gutenberg_id IS NOT NULL) AS imported_gutenberg_metadata,
  COUNT(*) FILTER (WHERE source_name = 'Catalogue preview') AS remaining_demo_books,
  COUNT(*) FILTER (WHERE cover_url LIKE '%gutenberg.org%'
                    OR source_url LIKE '%gutenberg.org%'
                    OR epub_source_url LIKE '%gutenberg.org%') AS remaining_gutenberg_urls
FROM public.books;
