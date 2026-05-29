import { useState } from 'react';
import { supabase } from '../lib/supabase';

export default function SignIn() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setError('');
    const { error: err } = await supabase.auth.signInWithPassword({ email, password });
    if (err) {
      setError(
        err.message === 'Invalid login credentials'
          ? 'Incorrect email or password.'
          : err.message === 'Email not confirmed'
          ? 'Please verify your email first — check your inbox.'
          : 'Something went wrong. Please try again.'
      );
    }
    setLoading(false);
  }

  return (
    <div className="signin-shell">
      <div className="signin-card">
        <div className="signin-logo">PaperKeep</div>
        <p className="signin-tagline">Your digital scrapbook journal ✨</p>

        <form onSubmit={handleSubmit} className="signin-form">
          <div className="form-row">
            <label className="signin-label">Email</label>
            <input
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="form-input signin-field"
              placeholder="you@example.com"
            />
          </div>

          <div className="form-row">
            <label className="signin-label">Password</label>
            <input
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="form-input signin-field"
              placeholder="••••••••"
            />
          </div>

          {error && <p className="signin-error">{error}</p>}

          <button type="submit" className="btn-primary signin-submit" disabled={loading}>
            {loading ? 'Signing in…' : 'Sign in'}
          </button>
        </form>

        <div className="signin-washi" />
      </div>
    </div>
  );
}
