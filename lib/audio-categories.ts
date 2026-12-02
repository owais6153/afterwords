export const audioCategories = [
  { slug: 'mystery', title: 'Mystery & Thrillers', terms: ['mystery', 'detective', 'suspense', 'thriller', 'crime'], color: '#592f3f' },
  { slug: 'romance', title: 'Romance', terms: ['romance'], color: '#6a3d43' },
  { slug: 'fantasy', title: 'Fantasy & Adventure', terms: ['fantasy', 'adventure', 'myths', 'fairy', 'fantastic'], color: '#41466f' },
  { slug: 'poetry', title: 'Poetry & Drama', terms: ['poetry', 'plays', 'drama', 'tragedy'], color: '#594166' },
  { slug: 'children', title: 'Children & Family', terms: ['children', 'family'], color: '#3e594d' },
  { slug: 'history', title: 'History & Biography', terms: ['history', 'biography', 'memoir'], color: '#604737' },
  { slug: 'science', title: 'Science & Ideas', terms: ['science', 'philosophy', 'psychology', 'education'], color: '#315366' },
] as const;

export type AudioCategory = (typeof audioCategories)[number];
export const categoryHref = (slug: string) => '/audiobooks/category/' + slug;
export const audiobookHref = (id: string) => '/audiobooks/' + id;

export function httpsUrl(value: string | null | undefined) {
  try {
    const url = new URL(value ?? '');
    return url.protocol === 'https:' && !url.username && !url.password ? url.href : null;
  } catch {
    return null;
  }
}

export function formatDuration(seconds: number | null) {
  if (!seconds || seconds < 1) return 'Duration unavailable';
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor(seconds % 3600 / 60);
  if (hours) return hours + 'h ' + minutes + 'm';
  return minutes ? minutes + 'm' : Math.floor(seconds) + 's';
}
