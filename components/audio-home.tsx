import Link from 'next/link';
import { ArrowRight, Headphones } from 'lucide-react';
import { audioCategories, audiobookHref, categoryHref, formatDuration } from '@/lib/audio-categories';
import type { AudioCard, Audiobook } from '@/lib/audiobooks';
import { AudiobookCard } from './audiobook-card';
import { AudioNav } from './audio-nav';
import { BookCover } from './book-cover';
import { ListeningLibrary } from './listening-library';
import { AudioShelf } from './audio-shelf';

export function AudioHome({ featured, shelves }: {
  featured: Audiobook | null;
  shelves: { title: string; href: string; books: AudioCard[] }[];
}) {
  return <div className="audio-site">
    <AudioNav />
    <main>
      <section className="audio-feature">
        {featured && <div className="audio-feature-backdrop" aria-hidden="true">
          <BookCover title="" author="" coverUrl={featured.cover_image_url} />
        </div>}
        <div className="audio-feature-copy">
          {featured && <span className="eyebrow">FEATURED AUDIOBOOK</span>}
          <h1>{featured?.title ?? 'Find your next listen'}</h1>
          {featured && <p className="audio-byline">{[featured.author, featured.language, formatDuration(featured.duration_seconds)].filter(Boolean).join(' · ')}</p>}
          {featured?.description && <p className="audio-feature-description">{featured.description.replace(/<[^>]+>/g, ' ')}</p>}
          <div className="audio-actions">
            {featured && <Link className="btn btn-light" href={audiobookHref(featured.id)}><Headphones size={18} /> Explore this audiobook</Link>}
            <Link className="btn btn-outline" href="/audiobooks">Browse audiobooks <ArrowRight size={16} /></Link>
          </div>
        </div>
        {featured && <Link href={audiobookHref(featured.id)} className="audio-feature-art" aria-label={featured.title}>
          <BookCover title={featured.title} author={featured.author ?? ''} coverUrl={featured.cover_image_url} priority />
        </Link>}
      </section>
      <div className="audio-content">
        <form action="/audiobooks" role="search" className="audio-filters">
          <label>Find an audiobook<input name="q" type="search" placeholder="Search titles, authors, and narrators" maxLength={80} /></label>
          <button className="btn btn-light">Search catalogue</button>
          <Link className="btn btn-outline" href="/audiobooks">All filters</Link>
        </form>
        <ListeningLibrary recommendations={Object.fromEntries(audioCategories.map(category => [
          category.slug, shelves.find(shelf => shelf.href === categoryHref(category.slug))?.books ?? [],
        ]))} />
        <section id="categories" className="audio-section">
          <h2>Browse by category</h2>
          <div className="audio-category-grid">{audioCategories.map(category =>
            <Link key={category.slug} href={categoryHref(category.slug)} style={{ '--category': category.color } as React.CSSProperties}>
              {category.title} <ArrowRight size={17} />
            </Link>
          )}</div>
        </section>
        {shelves.map(shelf => shelf.books.length > 0 && <section className="audio-section" key={shelf.href}>
          <h2><Link className="audio-shelf-link" href={shelf.href}>{shelf.title}<ArrowRight size={21} aria-hidden="true" /></Link></h2>
          <AudioShelf label={shelf.title}>{shelf.books.map(book => <AudiobookCard key={book.id} book={book} />)}</AudioShelf>
        </section>)}
      </div>
    </main>
  </div>;
}
