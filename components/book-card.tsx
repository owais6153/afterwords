import Link from 'next/link';
import type { Book } from '@/lib/types';
import { BookCover } from '@/components/book-cover';

export function BookCard({ book }: { book: Book }) {
  return (
    <Link className="book-card" href={`/book/${book.slug}`}>
      <BookCover title={book.title} author={book.author} accent={book.accent} coverUrl={book.cover_url} />
      <div className="card-title">{book.title}</div>
      <div className="card-sub">{book.author}{book.year ? ` · ${book.year}` : ''}</div>
    </Link>
  );
}
