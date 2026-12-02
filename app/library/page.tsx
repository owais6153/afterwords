import Link from 'next/link';
import { LibraryClient } from '@/components/library-client';
export default function LibraryPage(){return <main className="library-page"><Link href="/" className="back-link">← Back to Afterword</Link><div className="library-heading"><div className="eyebrow">YOUR PERSONAL COLLECTION</div><h1>My Library</h1><p>Books you’ve saved are stored on this device and can be opened offline.</p></div><LibraryClient/></main>;}
