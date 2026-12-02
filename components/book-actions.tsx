'use client';
import { useState } from 'react';
import { BookOpen, Download, Check, LoaderCircle } from 'lucide-react';
import { saveBookOffline } from '@/lib/offline-books';

type Props = { book: { slug: string; title: string; epubPath: string | null; externalReadUrl?: string | null } };

export function BookActions({ book }: Props) {
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');
  async function download() {
    if (!book.epubPath) return;
    setBusy(true); setError('');
    try { await saveBookOffline(book.slug, book.title, book.epubPath); setSaved(true); }
    catch (e) { setError(e instanceof Error ? e.message : 'Could not save this book.'); }
    finally { setBusy(false); }
  }
  if (!book.epubPath) return <div className="book-actions">
    {book.externalReadUrl && <a className="btn btn-light" href={book.externalReadUrl} target="_blank" rel="noreferrer"> <BookOpen size={18}/> Read at source</a>}
    <p className="rights-note">This is a catalogue record. Afterword does not host this edition until its text, cover, and territorial redistribution rights are verified.</p>
  </div>;
  return <div className="book-actions">
    <a className="btn btn-light" href={`/read/${book.slug}`}><BookOpen size={18}/> Read on Afterword</a>
    <a className="btn btn-outline" href={`/api/books/${encodeURIComponent(book.slug)}`}><Download size={18}/> Download EPUB</a>
    <button className="btn btn-outline" onClick={download} disabled={busy}>{busy ? <LoaderCircle className="spin" size={18}/> : saved ? <Check size={18}/> : <Download size={18}/>} {busy ? 'Saving…' : saved ? 'Saved for offline' : 'Download for offline'}</button>
    {error && <p className="action-error">{error}</p>}
  </div>;
}
