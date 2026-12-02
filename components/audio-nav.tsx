import Link from 'next/link';
import { Headphones, Search, UserRound } from 'lucide-react';
import { InstallAfterword } from './install-afterword';

export function AudioNav() {
  return <header className="audio-nav">
    <Link href="/" className="logo" aria-label="Afterword home">AFTER<span>WORD</span></Link>
    <nav aria-label="Main navigation">
      <Link href="/audiobooks"><Search size={17} /> Explore</Link>
      <Link href="/#categories">Categories</Link>
      <Link href="/listening-library"><Headphones size={17} /> My Library</Link>
      <Link href="/account"><UserRound size={17} /> Account</Link>
      <InstallAfterword />
    </nav>
  </header>;
}
