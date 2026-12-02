import type { Metadata, Viewport } from 'next';
import './globals.css';
import './audiobooks.css';
import { ServiceWorkerRegister } from '@/components/service-worker-register';
import { ListenerProvider } from '@/components/listener-session';

export const metadata: Metadata = {
  title: 'Afterword | Discover audiobooks',
  description: 'Explore audiobooks by genre, find your next listen, and pick up where you left off.',
  applicationName: 'Afterword',
  manifest: '/manifest.webmanifest',
  appleWebApp: { capable: true, statusBarStyle: 'black-translucent', title: 'Afterword' },
  icons: { icon: '/icons/icon-192.png', apple: '/icons/icon-192.png' },
};

export const viewport: Viewport = { themeColor: '#100f12', width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body><ListenerProvider>{children}</ListenerProvider><ServiceWorkerRegister /></body></html>;
}
