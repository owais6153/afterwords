# Development

Listener account setup requires the `202612030001_listener_library.sql` migration and Supabase Email Auth. Configure your production site URL, mail delivery, and allowed `/account` confirmation callback in Supabase. Keep email confirmation enabled. Deploy over HTTPS for PWA installation. The public site reads the publishable key and each listener's Supabase session. Production rights review setup uses `202612030002_audiobook_territorial_reviews.sql`.

Windows setup requires Node 20.9+ (Node 22 recommended) and npm.

1. `npm install`
2. Copy `.env.example` to `.env.local`.
3. Set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`. Set `SUPABASE_SERVICE_ROLE_KEY` only for server/import commands; never expose it.
4. Apply `supabase/schema.sql` in the intended Supabase project.
5. Run `npm run dev` and open `http://localhost:3000`.

Checks: `npm run lint`, `npx tsc --noEmit`, and `npm run build`. Import commands are documented in [BOOK_CATALOG.md](BOOK_CATALOG.md).

Troubleshooting: an empty catalogue usually means missing anon variables, RLS/publish flags, or a Supabase query error. After shell changes, reload once to activate the new service-worker cache. Do not solve data problems by seeding demo books or disabling RLS.
