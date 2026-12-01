import { useEffect, useState } from 'react';
import { getMe, logout, type CurrentUser } from './api/auth';
import { ApiError } from './api/events';
import { EventsPage } from './pages/events-page';
import { LoginPage } from './pages/login-page';

type Session =
  | { kind: 'loading' }
  | { kind: 'error'; message: string }
  | { kind: 'anonymous' }
  | { kind: 'user'; user: CurrentUser };

export function App() {
  const [session, setSession] = useState<Session>({ kind: 'loading' });

  // Ask the server who is logged in; 401 means show the login page.
  useEffect(() => {
    let cancelled = false;
    getMe()
      .then((user) => {
        if (!cancelled) setSession({ kind: 'user', user });
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        if (err instanceof ApiError && err.status === 401) setSession({ kind: 'anonymous' });
        else setSession({ kind: 'error', message: err instanceof Error ? err.message : 'Đã xảy ra lỗi' });
      });
    return () => {
      cancelled = true;
    };
  }, []);

  async function handleLogout() {
    try {
      await logout();
    } finally {
      setSession({ kind: 'anonymous' });
    }
  }

  return (
    <main className="container">
      <header className="app-header">
        <h1>ClubHub</h1>
        {session.kind === 'user' && (
          <div className="user-box">
            <span>{session.user.fullName}</span>
            <button onClick={() => void handleLogout()}>Đăng xuất</button>
          </div>
        )}
      </header>
      {session.kind === 'loading' && <p>Đang tải…</p>}
      {session.kind === 'error' && (
        <p className="error" role="alert">
          {session.message}
        </p>
      )}
      {session.kind === 'anonymous' && (
        <LoginPage onLoggedIn={(user) => setSession({ kind: 'user', user })} />
      )}
      {session.kind === 'user' && <EventsPage key={session.user.id} currentUser={session.user} />}
    </main>
  );
}
