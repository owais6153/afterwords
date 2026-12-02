'use client';

import Link from 'next/link';
import { useState, type FormEvent } from 'react';
import { listenerClient } from '@/lib/listener-auth';
import { useListener } from './listener-session';

export function ListenerAccount() {
  const { user, ready } = useListener();
  const [creating, setCreating] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const db = listenerClient();
    if (!db) return setMessage('Sign-in is unavailable.');
    const form = new FormData(event.currentTarget);
    const credentials = { email: String(form.get('email')).trim(), password: String(form.get('password')) };
    setBusy(true);
    setMessage('');
    try {
      const result = creating ? await db.auth.signUp({
        ...credentials, options: { emailRedirectTo: window.location.origin + '/account' },
      }) : await db.auth.signInWithPassword(credentials);
      setMessage(result.error ? 'Could not complete this request. Check your email and password and try again.'
        : creating && !result.data.session ? 'Check your inbox for a confirmation email.' : '');
    } catch {
      setMessage('Could not reach Afterword. Try again.');
    } finally {
      setBusy(false);
    }
  }

  if (!ready) return <p aria-live="polite">Loading account…</p>;
  return <section className="audio-about listener-account">
    {user ? <>
      <p>Signed in as {user.email}</p>
      <div className="audio-actions"><Link className="btn btn-light" href="/listening-library">Open My Library</Link>
        <button className="btn btn-outline" type="button" disabled={busy} onClick={async () => {
          setBusy(true);
          try {
            const result = await listenerClient()?.auth.signOut({ scope: 'local' });
            setMessage(result?.error ? 'Sign-out failed. Try again.' : '');
          } catch { setMessage('Sign-out failed. Try again.'); }
          finally { setBusy(false); }
        }}>Sign out</button></div>
    </> : <>
      <h2>{creating ? 'Create an account' : 'Sign in'}</h2>
      <p>Save audiobooks to your account and find them on your other devices.</p>
      <form method="post" onSubmit={submit}>
        <label>Email<input type="email" name="email" autoComplete="email" required maxLength={254} /></label>
        <label>Password<input key={String(creating)} type="password" name="password"
          autoComplete={creating ? 'new-password' : 'current-password'} required minLength={creating ? 8 : undefined} maxLength={72} /></label>
        <button className="btn btn-light" disabled={busy}>{creating ? 'Create account' : 'Sign in'}</button>
      </form>
      <button className="btn btn-outline" type="button" disabled={busy} onClick={() => {
        setCreating(!creating);
        setMessage('');
      }}>{creating ? 'Back to sign in' : 'Create an account'}</button>
    </>}
    {message && <p role="status">{message}</p>}
  </section>;
}
