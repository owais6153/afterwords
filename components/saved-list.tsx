'use client';

import Link from 'next/link';
import { useEffect, useState, useSyncExternalStore } from 'react';
import { listenerClient } from '@/lib/listener-auth';
import { listeningSnapshot, readListening, subscribeListening } from '@/lib/listening-state';
import { AudiobookCard } from './audiobook-card';
import { useListener } from './listener-session';
import type { AudioCard } from '@/lib/audiobooks';

export function SavedList() {
  const { ready, user } = useListener();
  const snapshot = useSyncExternalStore(subscribeListening, listeningSnapshot, () => '');
  return <section className="audio-section">
    <h2>Saved audiobooks</h2>
    {!ready ? <p>Loading saved titles…</p> : user ? <AccountList key={user.id} userId={user.id} /> : <>
      <p className="audio-byline">Guest saves stay in this browser. <Link href="/account">Sign in for an account library.</Link></p>
      <BookGrid books={Object.values(readListening(snapshot).saved).sort((a, b) => b.savedAt - a.savedAt)} />
    </>}
  </section>;
}

function BookGrid({ books }: { books: AudioCard[] }) {
  return books.length ? <div className="audio-grid">{books.map(book => <AudiobookCard key={book.id} book={book} />)}</div>
    : <p><Link href="/audiobooks">Explore audiobooks</Link> and save something for later.</p>;
}

function AccountList({ userId }: { userId: string }) {
  const [books, setBooks] = useState<AudioCard[]>([]);
  const [status, setStatus] = useState<'loading' | 'done' | 'error'>('loading');
  const [page, setPage] = useState(0);
  const [next, setNext] = useState(false);

  useEffect(() => {
    const db = listenerClient();
    if (!db) return;
    const controller = new AbortController();
    void db.from('listener_saved_audiobooks')
      .select('audiobooks(id,title,author,language,duration_seconds,cover_image_url,genre)')
      .eq('user_id', userId).order('saved_at', { ascending: false }).order('audiobook_id')
      .range(page * 30, page * 30 + 30).abortSignal(controller.signal).then(result => {
        if (controller.signal.aborted) return;
        if (result.error) {
          setStatus('error');
          return;
        }
        const rows = result.data ?? [];
        setBooks(rows.slice(0, 30).flatMap(row => {
          const book = row.audiobooks as unknown as AudioCard | null;
          return book ? [book] : [];
        }));
        setNext(rows.length > 30);
        setStatus('done');
      });
    return () => controller.abort();
  }, [page, userId]);

  if (status === 'loading') return <p aria-live="polite">Loading saved titles…</p>;
  if (status === 'error') return <p role="alert">Your saved titles couldn’t load. Reload the page to try again.</p>;
  return <><BookGrid books={books} /><div className="audio-actions">
    {page > 0 && <button className="btn btn-outline" onClick={() => { setStatus('loading'); setPage(page - 1); }}>Previous</button>}
    {next && <button className="btn btn-outline" onClick={() => { setStatus('loading'); setPage(page + 1); }}>Next</button>}
  </div></>;
}
