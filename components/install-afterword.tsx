'use client';

import { useEffect, useState } from 'react';
import { Download } from 'lucide-react';

type InstallPrompt = Event & { prompt(): Promise<unknown> };

export function InstallAfterword() {
  const [prompt, setPrompt] = useState<InstallPrompt | null>(null);
  const [installed, setInstalled] = useState(false);
  const [help, setHelp] = useState(false);

  useEffect(() => {
    const mode = window.matchMedia('(display-mode: standalone)');
    const syncMode = () => setInstalled(mode.matches || Boolean((navigator as Navigator & { standalone?: boolean }).standalone));
    const promptReady = (event: Event) => { event.preventDefault(); setPrompt(event as InstallPrompt); };
    const onInstalled = () => { setInstalled(true); setPrompt(null); };
    syncMode();
    mode.addEventListener('change', syncMode);
    window.addEventListener('beforeinstallprompt', promptReady);
    window.addEventListener('appinstalled', onInstalled);
    return () => {
      mode.removeEventListener('change', syncMode);
      window.removeEventListener('beforeinstallprompt', promptReady);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  if (installed) return null;
  return <div className="install-afterword">
    <button className="btn btn-outline" type="button" onClick={async () => {
      if (!prompt) {
        setHelp(!help);
        return;
      }
      try { await prompt.prompt(); }
      catch { setHelp(true); }
      finally { setPrompt(null); }
    }}><Download size={16} /> Install</button>
    {help && <p role="status">On iPhone, open Safari’s Share menu and choose Add to Home Screen. On supported desktop and Android browsers, use the install option in the browser menu. Installation requires HTTPS or localhost.</p>}
  </div>;
}
