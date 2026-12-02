'use client';

import Link from 'next/link';
import { useSyncExternalStore } from 'react';
import { Headphones } from 'lucide-react';
import { audioCategories, audiobookHref, categoryHref, formatDuration } from '@/lib/audio-categories';
import { listeningSnapshot, readListening, subscribeListening, updateListening } from '@/lib/listening-state';
import { AudiobookCard } from './audiobook-card';
import type { AudioCard } from '@/lib/audiobooks';

export function ListeningLibrary({ standalone = false, recommendations = {} }: {
  standalone?: boolean; recommendations?: Record<string, AudioCard[]>;
}) {
  const snapshot = useSyncExternalStore(subscribeListening, listeningSnapshot, () => '');
  const { interests, progress } = readListening(snapshot);
  const recent = Object.values(progress).filter(entry => entry && entry.seconds > 0)
    .sort((a, b) => b.updated - a.updated).slice(0, standalone ? 30 : 6);
  const suggested = Array.from(new Map(interests.flatMap(slug => recommendations[slug] ?? [])
    .filter(book => !progress[book.id]).map(book => [book.id, book])).values()).slice(0, 10);

  return <>
    {(standalone || recent.length > 0) && <section className="audio-section">
      <h2>Continue listening</h2>
      {recent.length ? <div className="continue-grid">{recent.map(entry =>
        <Link key={entry.id} href={audiobookHref(entry.id) + '#player'}>
          <Headphones size={20} /><span><strong>{entry.title}</strong><small>{entry.chapter} · {formatDuration(entry.seconds)} in</small></span>
        </Link>)}</div> : <p className="audio-byline">Your listening progress will appear here.</p>}
    </section>}
    <section className="audio-section">
      <h2>Recommended for you</h2>
      <p className="audio-byline">Choose genres you enjoy. Your interests and listening progress are saved on this device.</p>
      <div className="audio-category-links">{audioCategories.map(category => <button key={category.slug} type="button"
        aria-pressed={interests.includes(category.slug)} onClick={() => updateListening(state => {
          state.interests = state.interests.includes(category.slug)
            ? state.interests.filter(slug => slug !== category.slug) : [...state.interests, category.slug];
        })}>{category.title}</button>)}</div>
      {suggested.length > 0 && <div className="audio-shelf">{suggested.map(book => <AudiobookCard key={book.id} book={book} />)}</div>}
      {interests.length > 0 && !suggested.length && <div className="audio-actions">
        {audioCategories.filter(category => interests.includes(category.slug)).map(category =>
          <Link key={category.slug} href={categoryHref(category.slug)} className="btn btn-outline">Explore {category.title}</Link>)}
      </div>}
    </section>
  </>;
}
