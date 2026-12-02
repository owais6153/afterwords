import Link from 'next/link';
import { AudioNav } from './audio-nav';
import { AudiobookCard } from './audiobook-card';
import { audioCategories, categoryHref, type AudioCategory } from '@/lib/audio-categories';
import { browseAudio, languages, pageSize, readFilters, sources, type SearchParams } from '@/lib/audiobooks';

export async function AudioBrowse({ params, category }: { params: SearchParams; category?: AudioCategory }) {
  const filters = readFilters(params);
  const path = category ? categoryHref(category.slug) : '/audiobooks';
  const results = await browseAudio(filters, category).catch(() => null);
  function pageHref(page: number) {
    const query = new URLSearchParams();
    for (const [key, value] of Object.entries(filters)) if (key !== 'page' && value) query.set(key, String(value));
    if (page > 1) query.set('page', String(page));
    return query.size ? path + '?' + query : path;
  }

  return <div className="audio-site"><AudioNav /><main className="audio-content audio-browse">
    {category && <Link href="/audiobooks" className="back-link">← All audiobooks</Link>}
    <h1>{category?.title ?? 'Explore audiobooks'}</h1>
    <nav aria-label="Audiobook categories" className="audio-category-links">
      {audioCategories.map(item => <Link key={item.slug} href={categoryHref(item.slug)}
        aria-current={category?.slug === item.slug ? 'page' : undefined}>{item.title}</Link>)}
    </nav>
    <form action={path} method="get" role="search" className="audio-filters">
      <label>Search<input type="search" name="q" defaultValue={filters.q} placeholder="Title, author, or narrator" maxLength={80} /></label>
      <label>Language<select name="language" defaultValue={filters.language}><option value="">All languages</option>
        {languages.map(language => <option key={language}>{language}</option>)}</select></label>
      <label>Source<select name="source" defaultValue={filters.source}><option value="">All sources</option>
        {sources.map(source => <option key={source}>{source}</option>)}</select></label>
      <label>Sort by<select name="sort" defaultValue={filters.sort}>
        <option value="">Title A–Z</option><option value="recent">Recently added</option>
        <option value="short">Shortest first</option><option value="long">Longest first</option>
      </select></label>
      <button className="btn btn-light">Apply filters</button><Link className="btn btn-outline" href={path}>Reset</Link>
    </form>
    {results ? <>
      <p className="audio-byline">{results.total.toLocaleString('en')} {results.total === 1 ? 'audiobook' : 'audiobooks'}</p>
      {results.books.length ? <div className="audio-grid">{results.books.map(book => <AudiobookCard key={book.id} book={book} />)}</div>
        : <p>{filters.page > 1 ? 'No audiobooks on this page.' : 'No audiobooks match these filters.'}</p>}
      <nav className="audio-actions" aria-label="Results pages">
        {filters.page > 1 && <Link className="btn btn-outline" href={pageHref(filters.page - 1)}>Previous page</Link>}
        {filters.page * pageSize < results.total && <Link className="btn btn-outline" href={pageHref(filters.page + 1)}>Next page</Link>}
      </nav>
    </> : <p role="alert">The catalogue couldn’t load. <Link href={pageHref(filters.page)}>Try again</Link>.</p>}
  </main></div>;
}
