# Afterword: bulk book catalogue import

## Important: source changed

The importer no longer contacts Project Gutenberg or Gutendex. Both were unavailable during setup. It now downloads a static JSON snapshot hosted independently on GitHub Pages, with a second `raw.githubusercontent.com` URL as fallback. The dataset repository reports **68,502 Project Gutenberg metadata records**, so it is large enough to supply the 10,000+ English catalogue target. This is a third-party snapshot, not a live feed.

Sources:
- Dataset repository: https://github.com/hugovk/gutenberg-metadata
- Published JSON: https://hugovk.github.io/gutenberg-metadata/gutenberg-metadata.json
- Raw GitHub fallback: https://raw.githubusercontent.com/hugovk/gutenberg-metadata/main/gutenberg-metadata.json

## What this importer does

- Tries the independent GitHub Pages JSON snapshot, then the raw GitHub mirror.
- Does not request any URL on `gutenberg.org` during metadata import.
- Selects English-language records and imports at least 10,000 by default.
- Use `--all` to import every English record in the snapshot.
- Writes batches of 500 and upserts by `gutenberg_id`; reruns are safe after an interrupted batch.
- Saves title, author, subjects, language and Gutenberg ID. Runtime source/EPUB URLs remain empty until a specific edition is separately verified; the app does not redirect readers to Gutenberg.
- Imports metadata only. It does not download EPUB files or claim worldwide commercial redistribution rights.

## Run it

Make sure `.env.local` contains:

```env
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
SUPABASE_SERVICE_ROLE_KEY=YOUR_SERVER_ONLY_SECRET_KEY
```

Then from the project folder:

```bash
npm install
npm run import:books:10k
```

To import all English records in the snapshot:

```bash
npm run import:books:all
```

If GitHub Pages is unavailable but GitHub is accessible, the importer automatically tries `raw.githubusercontent.com`. If both are blocked, download `gutenberg-metadata.json` from the repository above using a browser or another network, place it in the project root, and run:

```bash
npm run import:books -- --file=./gutenberg-metadata.json
```

## Rights and reading safety

The snapshot's sample rights statements say `Public domain in the USA.` That is not worldwide clearance and must not be treated as permission for commercial redistribution in Pakistan or any other country. All imported rows therefore remain `rights_review_status = 'pending'`. They are catalogue/discovery records only. The existing Afterword EPUB API still refuses to serve an Afterword-hosted EPUB unless a matching `rights_records` row confirms both `text_rights_verified = true` and `commercial_redistribution_allowed = true`.

This lets Afterword build a large searchable metadata catalogue without pretending every entry is legally cleared. No EPUB or Gutenberg runtime URL is copied into Supabase by this importer.

**Important:** Project Gutenberg's rights assessment is based on US law. Do not use the Project Gutenberg trademark as if the service is affiliated with or endorses Afterword.
