# Import pipeline

The existing `import-gutenberg.mjs` imports metadata only from the independent hugovk snapshot. It never downloads EPUBs and never creates cover URLs.

The new `import-standard-ebooks.mjs` consumes only Standard Ebooks’ public new-release Atom feed (the full OPDS feed requires membership), imports source records and external EPUB/page links, and records supplied covers as pending assets. It does not silently host files or mark rights approved.

Before running the Standard Ebooks importer, apply `supabase/migrations/20261203_legal_library.sql`. It is idempotent by source record/format. `npm run books:report` prints counts for catalogue records, hosted EPUB paths, external links, covers, editions, and approved editions.

Future acquisition scripts should validate EPUB ZIP structure, size, checksum, duplicate content, cover match confidence, and rights evidence before uploading to private Storage. Long-running work belongs in resumable scripts with checkpoints, not page requests.
