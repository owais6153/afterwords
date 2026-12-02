import type { AudioCard } from './audiobooks';

export type ListeningEntry = { id: string; title: string; chapter: string; chapterId: string; seconds: number; updated: number };
export type SavedAudiobook = AudioCard & { savedAt: number };
type ListeningState = { interests: string[]; progress: Record<string, ListeningEntry>; saved: Record<string, SavedAudiobook> };
const key = 'afterword-listening-v1';
const event = 'afterword-listening-change';

export function listeningSnapshot() {
  try { return localStorage.getItem(key) ?? ''; } catch { return ''; }
}

export function readListening(snapshot = listeningSnapshot()): ListeningState {
  try {
    const data = JSON.parse(snapshot);
    if (data && Array.isArray(data.interests) && data.progress && typeof data.progress === 'object') {
      return { interests: data.interests, progress: data.progress, saved: data.saved ?? {} };
    }
  } catch { /* Fresh device or invalid local data. */ }
  return { interests: [], progress: {}, saved: {} };
}

export function updateListening(update: (state: ListeningState) => void) {
  try {
    const state = readListening();
    update(state);
    localStorage.setItem(key, JSON.stringify(state));
    window.dispatchEvent(new Event(event));
    return true;
  } catch { return false; }
}

export function subscribeListening(listener: () => void) {
  window.addEventListener(event, listener);
  window.addEventListener('storage', listener);
  return () => {
    window.removeEventListener(event, listener);
    window.removeEventListener('storage', listener);
  };
}
