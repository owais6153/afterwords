# Audiobook supply audit

The audiobook migration is `supabase/migrations/20261203_audiobooks.sql`. It adds `audiobooks`, `audiobook_chapters`, and `audiobook_import_jobs` without touching the existing book catalogue.

LibriVox is imported through its official paginated API (`limit=500`, `extended=1`, `coverart=1`). The importer filters English, Hindi, and Urdu locally because the API response provides the project language field. It stores source page/RSS/ZIP/audio URLs and chapter records, but leaves rights `rights_pending`; a LibriVox recording is not automatically worldwide or commercially cleared.

Internet Archive import uses Advanced Search followed by each item’s metadata endpoint. It records only actual audio files (`mp3`, `m4b`, or `ogg`) and never assumes an item’s metadata proves redistribution rights.

Commands:

```text
npm run import:audiobooks:librivox
npm run import:audiobooks:archive
npm run import:audiobooks:all
```

Set `AUDIOBOOK_LANGUAGES=English,Hindi,Urdu`, `AUDIOBOOK_OFFSET` to resume LibriVox, `ARCHIVE_QUERY` to narrow Archive searches, and `ARCHIVE_ROWS` to cap each run. The dedicated catalogue is `/audiobooks`; it displays source links and only renders a play link when the source supplied an actual audio URL.
