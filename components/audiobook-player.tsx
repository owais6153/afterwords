'use client';

import { useEffect, useEffectEvent, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, RotateCcw, RotateCw } from 'lucide-react';
import type { AudiobookChapter } from '@/lib/audiobooks';
import { formatDuration, httpsUrl } from '@/lib/audio-categories';
import { readListening, updateListening } from '@/lib/listening-state';

export function AudiobookPlayer({ chapters, fallbackUrl, title, id }: {
  chapters: AudiobookChapter[]; fallbackUrl: string | null; title: string; id: string;
}) {
  const tracks = useMemo(() => {
    const items = chapters.flatMap((chapter, index) => {
      const url = httpsUrl(chapter.audio_url);
      return url ? [{ id: chapter.id, url, title: chapter.title?.trim() || 'Chapter ' + (chapter.chapter_number ?? index + 1), duration: chapter.duration_seconds }] : [];
    });
    const fallback = httpsUrl(fallbackUrl);
    return !items.length && fallback ? [{ id: 'recording', url: fallback, title, duration: null }] : items;
  }, [chapters, fallbackUrl, title]);
  const audio = useRef<HTMLAudioElement>(null);
  const active = useRef(0);
  const restoredTime = useRef(0);
  const lastSaved = useRef(0);
  const sleepTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [index, setIndex] = useState(0);
  const [speed, setSpeed] = useState(1);
  const [sleep, setSleep] = useState(0);
  const [status, setStatus] = useState('');
  const current = tracks[index];

  useEffect(() => {
    const element = audio.current;
    if (!element) return;
    const saved = readListening().progress[id];
    const linkedChapter = window.location.hash.startsWith('#chapter-') ? window.location.hash.slice(9) : '';
    const linkedIndex = tracks.findIndex(track => track.id === linkedChapter);
    const nextIndex = linkedIndex >= 0 ? linkedIndex : tracks.findIndex(track => track.id === saved?.chapterId);
    if (nextIndex < 0) return;
    active.current = nextIndex;
    const seconds = saved?.chapterId === tracks[nextIndex].id && Number.isFinite(saved.seconds) ? Math.max(0, saved.seconds) : 0;
    restoredTime.current = seconds;
    if (element.src !== tracks[nextIndex].url) element.src = tracks[nextIndex].url;
    if (element.readyState >= 1) {
      element.currentTime = Math.min(seconds, element.duration || seconds);
      restoredTime.current = 0;
    }
    const frame = requestAnimationFrame(() => setIndex(active.current));
    return () => cancelAnimationFrame(frame);
  }, [id, tracks]);

  useEffect(() => () => {
    if (sleepTimer.current) clearTimeout(sleepTimer.current);
  }, []);

  function save(force = false) {
    const element = audio.current;
    const track = tracks[active.current];
    if (!element || !track || element.ended || element.src !== track.url || element.readyState < 1 || !Number.isFinite(element.currentTime) || element.currentTime <= 0) return;
    const now = Date.now();
    if (!force && now - lastSaved.current < 4000) return;
    lastSaved.current = now;
    updateListening(state => {
      state.progress[id] = { id, title, chapter: track.title, chapterId: track.id, seconds: element.currentTime, updated: now };
      for (const old of Object.values(state.progress).sort((a, b) => b.updated - a.updated).slice(100)) delete state.progress[old.id];
    });
  }

  const saveOnExit = useEffectEvent(() => save(true));
  useEffect(() => {
    const onExit = () => saveOnExit();
    const onVisibility = () => { if (document.hidden) onExit(); };
    window.addEventListener('pagehide', onExit);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      onExit();
      window.removeEventListener('pagehide', onExit);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  function select(nextIndex: number) {
    const element = audio.current;
    const next = tracks[nextIndex];
    if (!element || !next) return;
    setStatus('');
    if (active.current !== nextIndex) {
      save(true);
      restoredTime.current = 0;
      active.current = nextIndex;
      setIndex(nextIndex);
      element.src = next.url;
      element.playbackRate = speed;
    }
    window.history.replaceState(null, '', '#chapter-' + next.id);
    void element.play().catch((error: unknown) => {
      if (!(error instanceof DOMException && error.name === 'AbortError')) {
        setStatus('Playback could not start. Try the player controls or check the source link.');
      }
    });
  }

  function seek(delta: number) {
    const element = audio.current;
    if (element && Number.isFinite(element.duration)) {
      element.currentTime = Math.max(0, Math.min(element.duration, element.currentTime + delta));
      save(true);
    }
  }

  return <section id="player" className="audiobook-player">
    <h2>Listen</h2>
    {current ? <>
      <div className="player-heading"><strong>{current.title}</strong>
        <small>{chapters.length ? 'Chapter ' + (index + 1) + ' of ' + tracks.length : 'Source recording'}</small></div>
      <audio ref={audio} controls preload="none" aria-label={'Play ' + current.title}
        src={tracks[0]?.url}
        onLoadedMetadata={event => {
          const element = event.currentTarget;
          if (restoredTime.current > 0) {
            element.currentTime = Math.min(restoredTime.current, element.duration || restoredTime.current);
            restoredTime.current = 0;
          }
          element.playbackRate = speed;
        }}
        onPlaying={() => setStatus('')} onTimeUpdate={() => save()} onPause={() => save(true)}
        onSeeked={() => save(true)}
        onError={() => setStatus('This recording could not load. Try another chapter or visit the source.')}
        onEnded={() => {
          if (active.current + 1 < tracks.length) select(active.current + 1);
          else updateListening(state => { delete state.progress[id]; });
        }} />
      <div className="player-actions">
        <button className="btn btn-outline" type="button" disabled={index === 0} onClick={() => select(index - 1)}><ChevronLeft size={16} /> Previous</button>
        <button className="btn btn-outline" type="button" onClick={() => seek(-15)} aria-label="Back 15 seconds"><RotateCcw size={16} /> 15s</button>
        <button className="btn btn-outline" type="button" onClick={() => seek(30)} aria-label="Forward 30 seconds"><RotateCw size={16} /> 30s</button>
        <button className="btn btn-outline" type="button" disabled={index + 1 >= tracks.length} onClick={() => select(index + 1)}>Next <ChevronRight size={16} /></button>
        <label>Speed <select value={speed} onChange={event => {
          const rate = Number(event.target.value);
          setSpeed(rate);
          if (audio.current) audio.current.playbackRate = rate;
        }}>{[0.75, 1, 1.25, 1.5, 1.75, 2].map(rate => <option value={rate} key={rate}>{rate}×</option>)}</select></label>
        <label>Sleep timer <select value={sleep} onChange={event => {
          const minutes = Number(event.target.value);
          setSleep(minutes);
          if (sleepTimer.current) clearTimeout(sleepTimer.current);
          sleepTimer.current = minutes ? setTimeout(() => {
            audio.current?.pause();
            setSleep(0);
            setStatus('Paused by the sleep timer.');
          }, minutes * 60_000) : null;
        }}><option value={0}>Off</option>{[15, 30, 60].map(minutes =>
          <option key={minutes} value={minutes}>{minutes} min</option>)}</select></label>
      </div>
      {status && <p role="status">{status}</p>}
      <h3>{chapters.length ? 'Chapters' : 'Recording'}</h3>
      <div className="chapter-list">{tracks.map((track, position) => <button type="button" key={track.id} id={'chapter-' + track.id}
        className={position === index ? 'chapter active' : 'chapter'} aria-current={position === index ? 'true' : undefined}
        onClick={() => select(position)}>
        <span>{String(position + 1).padStart(2, '0')}</span><strong>{track.title}</strong>
        <small>{formatDuration(track.duration)}</small>
      </button>)}</div>
    </> : <p>No direct stream is available. Check the source for listening options.</p>}
  </section>;
}
