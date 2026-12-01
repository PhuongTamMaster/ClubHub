import { useState, type FormEvent } from 'react';
import { login, type CurrentUser } from '../api/auth';

interface Props {
  onLoggedIn: (user: CurrentUser) => void;
}

export function LoginPage({ onLoggedIn }: Props) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      onLoggedIn(await login(email, password));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Đăng nhập không thành công');
      setSubmitting(false);
    }
  }

  return (
    <section>
      <div className="page-header">
        <h2>Đăng nhập</h2>
      </div>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      <form className="event-form card" onSubmit={(e) => void handleSubmit(e)}>
        <label>
          Email
          <input
            type="email"
            autoComplete="email"
            placeholder="ten@fpt.edu.vn"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </label>
        <label>
          Mật khẩu
          <input
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </label>
        <div className="actions">
          <button type="submit" className="primary" disabled={submitting}>
            {submitting ? 'Đang đăng nhập…' : 'Đăng nhập'}
          </button>
        </div>
      </form>
    </section>
  );
}
