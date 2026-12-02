'use client';

import { useId, useRef, type ReactNode } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export function AudioShelf({ label, children }: { label: string; children: ReactNode }) {
  const id = useId();
  const shelf = useRef<HTMLDivElement>(null);
  function scroll(direction: number) {
    const row = shelf.current;
    row?.scrollBy({ left: direction * (row.clientWidth * 0.85),
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  }
  return <div className="audio-shelf-wrap">
    <div className="shelf-controls" aria-label={label + ' shelf controls'}>
      <button type="button" aria-label={'Scroll ' + label + ' left'} aria-controls={id} onClick={() => scroll(-1)}><ChevronLeft size={19} /></button>
      <button type="button" aria-label={'Scroll ' + label + ' right'} aria-controls={id} onClick={() => scroll(1)}><ChevronRight size={19} /></button>
    </div>
    <div id={id} ref={shelf} className="audio-shelf">{children}</div>
  </div>;
}
