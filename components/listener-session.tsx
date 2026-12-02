'use client';

import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { User } from '@supabase/supabase-js';
import { listenerClient } from '@/lib/listener-auth';

const ListenerSession = createContext<{ user: User | null; ready: boolean }>({ user: null, ready: false });

export function ListenerProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState({ user: null as User | null, ready: false });
  useEffect(() => {
    const db = listenerClient();
    if (!db) {
      const frame = requestAnimationFrame(() => setSession({ user: null, ready: true }));
      return () => cancelAnimationFrame(frame);
    }
    const { data } = db.auth.onAuthStateChange((_event, session) => {
      setSession({ user: session?.user ?? null, ready: true });
    });
    return () => data.subscription.unsubscribe();
  }, []);

  return <ListenerSession.Provider value={session}>{children}</ListenerSession.Provider>;
}

export function useListener() {
  return useContext(ListenerSession);
}
