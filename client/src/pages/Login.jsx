import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { errorMessage } from '../utils';

export default function Login() {
  const { login } = useAuth();
  const { push } = useToast();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [busy, setBusy] = useState(false);

  const onSubmit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const user = await login(form.email, form.password);
      const dest = user.role === 'employer' ? '/employer' : user.role === 'admin' ? '/admin' : '/seeker';
      navigate(dest);
    } catch (err) {
      push(errorMessage(err, 'Login failed'), 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-md rounded-3xl bg-paper p-8 shadow-sm">
      <h1 className="text-2xl font-semibold">Welcome back</h1>
      <p className="mt-1 text-sm text-ink-soft/70">Log in to continue hiring or applying.</p>
      <form onSubmit={onSubmit} className="mt-6 space-y-4">
        <label className="block text-sm font-medium">
          Email
          <input
            type="email"
            required
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="mt-1 w-full rounded-xl border border-ink/10 bg-mist px-3 py-2 outline-none focus:border-sage"
          />
        </label>
        <label className="block text-sm font-medium">
          Password
          <input
            type="password"
            required
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            className="mt-1 w-full rounded-xl border border-ink/10 bg-mist px-3 py-2 outline-none focus:border-sage"
          />
        </label>
        <button
          disabled={busy}
          className="w-full rounded-xl bg-ink py-2.5 text-sm font-medium text-white hover:bg-ink-soft disabled:opacity-60"
        >
          {busy ? 'Signing in…' : 'Log in'}
        </button>
      </form>
      <p className="mt-4 text-center text-sm text-ink-soft/70">
        New here?{' '}
        <Link to="/register" className="font-medium text-sage">
          Create an account
        </Link>
      </p>
      <div className="mt-6 rounded-xl bg-mist p-3 text-xs text-ink-soft/80">
        Demo: seeker@portal.com / Seeker123! · employer@portal.com / Employer123! · admin@portal.com / Admin123!
      </div>
    </div>
  );
}
