'use client';

import { useEffect, useState, useSyncExternalStore } from 'react';
import { Bookmark, Check } from 'lucide-react';
import { listenerClient } from '@/lib/listener-auth';
import { listeningSnapshot, readListening, subscribeListening, updateListening, type SavedAudiobook } from '@/lib/listening-state';
import { useListener } from './listener-session';

export function SaveAudiobook({ book }: { book: SavedAudiobook }) {
  const { user, ready } = useListener();
  if (!ready) return <button type="button" className="btn btn-outline" disabled>Save to library</button>;
  return user ? <CloudSave key={user.id + book.id} userId={user.id} bookId={book.id} /> : <DeviceSave book={book} />;
}

function SaveButton({ saved, busy, toggle }: { saved: boolean; busy?: boolean; toggle: () => void }) {
  return <button className="btn btn-outline" type="button" disabled={busy} aria-pressed={saved} onClick={toggle}>
    {saved ? <Check size={17} /> : <Bookmark size={17} />}{saved ? 'Saved to library' : 'Save to library'}
  </button>;
}

function DeviceSave({ book }: { book: SavedAudiobook }) {
  const snapshot = useSyncExternalStore(subscribeListening, listeningSnapshot, () => '');
  const saved = Boolean(readListening(snapshot).saved[book.id]);
  const [error, setError] = useState('');
  return <div><SaveButton saved={saved} toggle={() => {
    const ok = updateListening(state => {
      if (state.saved[book.id]) delete state.saved[book.id];
      else state.saved[book.id] = { ...book, savedAt: Date.now() };
    });
    setError(ok ? '' : 'This browser could not save to My Library.');
  }} />{error && <p role="status">{error}</p>}</div>;
}

function CloudSave({ userId, bookId }: { userId: string; bookId: string }) {
  const [saved, setSaved] = useState(false);
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const db = listenerClient();
    if (!db) return;
    const controller = new AbortController();
    void db.from('listener_saved_audiobooks').select('audiobook_id')
      .eq('user_id', userId).eq('audiobook_id', bookId).abortSignal(controller.signal).maybeSingle().then(result => {
        if (controller.signal.aborted) return;
        if (result.error) setError('Your account library is unavailable.');
        else {
          setSaved(Boolean(result.data));
          setReady(true);
        }
      });
    return () => controller.abort();
  }, [bookId, userId]);

  async function toggle() {
    const db = listenerClient();
    if (!db) return;
    setBusy(true);
    setError('');
    try {
      const table = db.from('listener_saved_audiobooks');
      const result = saved ? await table.delete().eq('user_id', userId).eq('audiobook_id', bookId)
        : await table.upsert({ user_id: userId, audiobook_id: bookId }, { onConflict: 'user_id,audiobook_id', ignoreDuplicates: true });
      if (result.error) setError('Could not update My Library. Try again.');
      else setSaved(!saved);
    } catch { setError('Could not update My Library. Try again.'); }
    finally { setBusy(false); }
  }

  return <div><SaveButton saved={saved} busy={busy || !ready} toggle={() => void toggle()} />
    {error && <p role="status">{error}</p>}</div>;
}
