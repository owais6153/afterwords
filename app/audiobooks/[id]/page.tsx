import Link from 'next/link';
import { notFound } from 'next/navigation';
import { BookCover } from '@/components/book-cover';
import { AudioNav } from '@/components/audio-nav';
import { AudiobookPlayer } from '@/components/audiobook-player';
import { SaveAudiobook } from '@/components/save-audiobook';
import { getAudiobookById, getAudiobookChapters } from '@/lib/audiobooks';
import { audioCategories, categoryHref, formatDuration, httpsUrl } from '@/lib/audio-categories';

export const revalidate = 300;
type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props) {
  const book = await getAudiobookById((await params).id);
  if (!book) notFound();
  const description = book.description?.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 155);
  return { title: book.title + ' audiobook | Afterword', description: description || 'Listen to ' + book.title + ' on Afterword.' };
}

export default async function AudiobookDetail({ params }: Props) {
  const { id } = await params;
  const book = await getAudiobookById(id);
  if (!book) notFound();
  const chapters = await getAudiobookChapters(id);
  const source = httpsUrl(book.source_page_url);
  const streamAllowed = !['restricted', 'permission_required'].includes(book.rights_status)
    && (book.source_name === 'LibriVox' || ['licensed', 'verified_public_domain'].includes(book.rights_status));
  const hasAudio = streamAllowed && (chapters.some(chapter => httpsUrl(chapter.audio_url)) || Boolean(httpsUrl(book.audio_url)));
  const categories = audioCategories.filter(category => category.terms.some(term => book.genre?.toLowerCase().includes(term)));
  return <div className="audio-site"><AudioNav /><main className="audio-content audio-detail">
    <Link href="/audiobooks" className="back-link">← Explore audiobooks</Link>
    <div className="audio-detail-intro">
      <BookCover title={book.title} author={book.author ?? ''} coverUrl={book.cover_image_url} />
      <div>
        <p className="eyebrow">{book.language} · {book.source_name}</p>
        <h1>{book.title}</h1>
        {book.author && <p className="audio-byline">By {book.author}</p>}
        {book.narrator && <p className="audio-byline">Narrated by {book.narrator}</p>}
        <p className="audio-byline">{formatDuration(book.duration_seconds)}{chapters.length > 0 && ' · ' + chapters.length + ' chapters'}</p>
        <div className="audio-category-links">{categories.map(category =>
          <Link key={category.slug} href={categoryHref(category.slug)}>{category.title}</Link>)}</div>
        <div className="audio-actions">
          {hasAudio && <Link className="btn btn-light" href="#player">Listen</Link>}
          {!hasAudio && source && <a className="btn btn-light" href={source} target="_blank" rel="noopener noreferrer">Open source</a>}
          <SaveAudiobook book={{ id, title: book.title, author: book.author, language: book.language,
            duration_seconds: book.duration_seconds, cover_image_url: book.cover_image_url, genre: book.genre, savedAt: 0 }} />
        </div>
      </div>
    </div>
    <div className={hasAudio ? 'audio-detail-body' : 'audio-detail-body audio-detail-source-only'}>
      {hasAudio && <AudiobookPlayer key={id} id={id} chapters={chapters} fallbackUrl={book.audio_url} title={book.title} />}
      <aside className="audio-about">
        {book.description && <><h2>About this audiobook</h2><p>{book.description.replace(/<[^>]+>/g, ' ')}</p></>}
        <h2>Source and rights</h2>
        <p>{book.source_name} · {book.rights_status.replaceAll('_', ' ')}</p>
        {book.source_name === 'LibriVox' && <p>LibriVox reports public-domain status in the United States. For availability and rights outside the US, check the source and your local rules.</p>}
        {!hasAudio && <p>{streamAllowed ? 'The imported record has no direct audio stream.' : 'Playback is available only through the source, where offered.'}</p>}
        {book.rights_notes && <p>{book.rights_notes}</p>}
        {source && <a className="btn btn-outline" href={source} target="_blank" rel="noopener noreferrer">Visit original source</a>}
      </aside>
    </div>
  </main></div>;
}
