import Link from 'next/link';
import { Headphones } from 'lucide-react';
import type { AudioCard } from '@/lib/audiobooks';
import { audiobookHref, formatDuration } from '@/lib/audio-categories';
import { BookCover } from './book-cover';

export function AudiobookCard({ book }: { book: AudioCard }) {
  return <Link className="audio-poster" href={audiobookHref(book.id)} prefetch={false}>
    <div className="audio-poster-art">
      <BookCover title={book.title} author={book.author ?? ''} coverUrl={book.cover_image_url} />
      <span className="poster-action" aria-hidden="true"><Headphones size={18} /></span>
    </div>
    <strong title={book.title}>{book.title}</strong>
    {book.author && <span>{book.author}</span>}
    <small>{book.language} · {formatDuration(book.duration_seconds)}</small>
  </Link>;
}
