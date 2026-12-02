# Book catalogue

The importer (`scripts/import-gutenberg.mjs`) downloads the hugovk `gutenberg-metadata.json` snapshot, selects English records, and upserts batches by `gutenberg_id`.

Commands: `npm run import:books:10k`, `npm run import:books`, `npm run import:books:all`, or `--file=...` for a local snapshot. It never contacts Gutenberg runtime endpoints and never downloads EPUBs.

Imported records contain descriptive metadata, `rights_review_status = pending`, `epub_path = null`, and no cover URL. `gutenberg_id` identifies catalogue provenance only. Covers may be added later only as explicit, verified HTTPS URLs; Gutenberg cover URLs must not be constructed from IDs.

A metadata row is not a readable edition. Hosting requires a specific EPUB, cover/text rights evidence, permitted territories, and a private Storage object. US public-domain status does not automatically establish worldwide public-domain or commercial redistribution rights.

Current limitations: rights review and edition upload are manual; many catalogue rows have no year or cover; there is no protected admin workflow yet.

The Standard Ebooks adapter can add real external editions and source-supplied cover candidates, but it intentionally leaves them rights-pending until territory and asset review is recorded. It cannot honestly turn the existing 10,000 metadata rows into 10,000 hosted readable books by itself.
