# Rights and licensing

## Audiobook rollout by territory

Audit the imported queue with `node --env-file=.env.local scripts/audit-audiobook-rights.mjs`. The import status and evidence link describe source metadata. The territorial review ledger tracks reviewed decisions separately.

1. Pick the first launch market. Start by reviewing the US LibriVox collection against its [source policy](https://librivox.org/pages/public-domain/) and the actual project and files. Prioritize complete recordings with matching cover art.
2. Record the exact text, translation or edited edition, audio recording and cover as separate decisions in `audiobook_territorial_reviews`. Each approved row needs a country code, source version, evidence link, notes and review date. Store streaming, display, commercial use and download permissions separately. Keep uncertain assets pending and record any expiry.
3. Repeat the assessment for each new country. Language, uploader location and a US public-domain notice are insufficient evidence for other territories. For recent or uncertain work, seek a signed agreement that explicitly covers the intended countries and uses.
4. Before a territory-restricted release, wire enforcement to a trusted deployment market signal and keep unknown markets out of the approved catalogue. Enforce access server-side before disclosing controlled asset URLs. Existing public source URLs stay under the source's own availability rules. This migration records decisions and requires integration before it can enforce market restrictions.
5. Build growth around titles with working playback and clear permissions. Measure discovery to first listen, chapter completion and return listening. Add regional charts only after there is consented aggregate usage at an appropriate privacy threshold.

Afterword separates catalogue metadata from edition and asset rights. A book can have an underlying public-domain work while a particular EPUB or cover still needs independent review.

Rights evidence records source, URL, licence/evidence, territories, commercial redistribution, website display, download permission, verification method/date, and status (`approved`, `pending`, `rejected`). Pending or rejected assets must not be hosted or presented as approved downloads. US public-domain statements do not establish worldwide status.

The legal-library migration adds `book_editions` and `book_assets` for edition/file/cover provenance. Apply it only after reviewing the existing Supabase schema. Standard Ebooks feed records remain pending until territorial review; their source page can be offered as external reading where permitted.
