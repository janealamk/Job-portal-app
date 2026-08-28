import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { errorMessage } from '../utils';

export default function Register() {
  const { register } = useAuth();
  const { push } = useToast();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    role: 'seeker',
    location: '',
    companyName: '',
  });
  const [busy, setBusy] = useState(false);

  const onSubmit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const user = await register(form);
      navigate(user.role === 'employer' ? '/employer' : '/seeker');
    } catch (err) {
      push(errorMessage(err, 'Registration failed'), 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-md rounded-3xl bg-paper p-8 shadow-sm">
      <h1 className="text-2xl font-semibold">Create your account</h1>
      <p className="mt-1 text-sm text-ink-soft/70">Seekers apply. Employers hire. Pick a side.</p>
      <form onSubmit={onSubmit} className="mt-6 space-y-4">
        <div className="grid grid-cols-2 gap-2 rounded-xl bg-mist p-1">
          {['seeker', 'employer'].map((role) => (
            <button
              key={role}
              type="button"
              onClick={() => setForm({ ...form, role })}
              className={`rounded-lg py-2 text-sm capitalize ${form.role === role ? 'bg-white font-medium shadow-sm' : 'text-ink-soft/70'}`}
            >
              {role}
            </button>
          ))}
        </div>
        <label className="block text-sm font-medium">
          Name
          <input
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="mt-1 w-full rounded-xl border border-ink/10 bg-mist px-3 py-2 outline-none focus:border-sage"
          />
        </label>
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
            minLength={6}
            required
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            className="mt-1 w-full rounded-xl border border-ink/10 bg-mist px-3 py-2 outline-none focus:border-sage"
          />
        </label>
        <label className="block text-sm font-medium">
          Location
          <input
            value={form.location}
            onChange={(e) => setForm({ ...form, location: e.target.value })}
            className="mt-1 w-full rounded-xl border border-ink/10 bg-mist px-3 py-2 outline-none focus:border-sage"
          />
        </label>
        {form.role === 'employer' && (
          <label className="block text-sm font-medium">
            Company name
            <input
              required
              value={form.companyName}
              onChange={(e) => setForm({ ...form, companyName: e.target.value })}
              className="mt-1 w-full rounded-xl border border-ink/10 bg-mist px-3 py-2 outline-none focus:border-sage"
            />
          </label>
        )}
        <button
          disabled={busy}
          className="w-full rounded-xl bg-ink py-2.5 text-sm font-medium text-white hover:bg-ink-soft disabled:opacity-60"
        >
          {busy ? 'Creating…' : 'Create account'}
        </button>
      </form>
      <p className="mt-4 text-center text-sm text-ink-soft/70">
        Already have an account?{' '}
        <Link to="/login" className="font-medium text-sage">
          Log in
        </Link>
      </p>
    </div>
  );
}
