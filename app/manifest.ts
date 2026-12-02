import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: '/', name: 'Afterword Audiobooks', short_name: 'Afterword',
    description: 'Discover audiobooks and continue listening.',
    scope: '/', start_url: '/', display: 'standalone',
    background_color: '#100f12', theme_color: '#100f12',
    icons: [
      { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
    ],
    shortcuts: [
      { name: 'Explore audiobooks', url: '/audiobooks' },
      { name: 'My listening library', url: '/listening-library' },
    ],
  };
}
