import { notFound } from 'next/navigation';
import Link from 'next/link';
import { getBookBySlug } from '@/lib/books';
import { BookActions } from '@/components/book-actions';
import { BookCover } from '@/components/book-cover';

export const revalidate = 300;

export default async function BookPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const book = await getBookBySlug(id);
  if (!book) notFound();

  return (
    <main className="detail-page">
      <Link href="/" className="back-link">← Back to Afterword</Link>
      <div className="detail-layout">
        <BookCover
          className="detail-cover"
          title={book.title}
          author={book.author}
          accent={book.accent}
          coverUrl={book.cover_url}
        />
        <div className="detail-copy">
          <div className="eyebrow">{book.genre.toUpperCase()} · {book.year ?? 'CLASSIC'}</div>
          <h1>{book.title}</h1>
          <p className="detail-author">By {book.author}</p>
          <p className="detail-description">{book.description}</p>
          <BookActions book={{ slug: book.slug, title: book.title, epubPath: book.epub_path, externalReadUrl: book.external_read_url ?? book.source_url }} />
          <p className="rights-note">This is a catalogue record, not a hosted reading edition. Afterword will enable reading and offline downloads only when an EPUB has been added and its redistribution rights have been approved.</p>
        </div>
      </div>
    </main>
  );
}
