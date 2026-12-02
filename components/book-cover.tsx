'use client';

import { useState } from 'react';
import { getSafeCoverUrl } from '@/lib/cover-url';

type BookCoverProps = {
  title: string;
  author: string;
  accent?: string | null;
  coverUrl?: string | null;
  className?: string;
  style?: React.CSSProperties;
  priority?: boolean;
};

export function BookCover({ title, author, accent, coverUrl, className = '', style, priority }: BookCoverProps) {
  const [imageFailed, setImageFailed] = useState(false);
  const safeCoverUrl = getSafeCoverUrl(coverUrl);
  const showImage = Boolean(safeCoverUrl) && !imageFailed;

  return (
    <div className={`cover-art ${className}`.trim()} style={{ '--cover': accent || '#493b33', ...(className.includes('hero-audio-cover') ? { height: 'min(430px,65vh)', width: 'min(290px,28vw)', aspectRatio: '0.68', flex: 'none' } : {}), ...style } as React.CSSProperties}>
      {showImage ? (
        <img src={safeCoverUrl!} alt={`${title} book cover`} loading={priority ? 'eager' : 'lazy'} fetchPriority={priority ? 'high' : undefined} onError={() => setImageFailed(true)} />
      ) : (
        <>
          <span className="cover-ornament" aria-hidden="true">✦</span>
          <strong>{title}</strong>
          <small>{author}</small>
          <em>AFTERWORD CLASSICS</em>
        </>
      )}
    </div>
  );
}
