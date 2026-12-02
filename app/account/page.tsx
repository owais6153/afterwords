import { AudioNav } from '@/components/audio-nav';
import { ListenerAccount } from '@/components/listener-account';

export const metadata = { title: 'Your account | Afterword', robots: { index: false, follow: true } };

export default function AccountPage() {
  return <div className="audio-site"><AudioNav /><main className="audio-content audio-browse">
    <h1>Your account</h1><ListenerAccount />
  </main></div>;
}
