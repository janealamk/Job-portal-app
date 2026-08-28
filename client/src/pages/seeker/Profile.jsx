import { useState } from 'react';
import api from '../../api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { errorMessage } from '../../utils';

export default function SeekerProfile() {
  const { user, refresh } = useAuth();
  const { push } = useToast();
  const [form, setForm] = useState({
    name: user?.name || '',
    headline: user?.headline || '',
    location: user?.location || '',
    experienceYears: user?.experienceYears || 0,
    skills: (user?.skills || []).join(', '),
    bio: user?.bio || '',
    phone: user?.phone || '',
  });
  const [busy, setBusy] = useState(false);

  const save = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await api.patch('/users/me', form);
      await refresh();
      push('Profile saved');
    } catch (err) {
      push(errorMessage(err), 'error');
    } finally {
      setBusy(false);
    }
  };

  const onResume = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const data = new FormData();
    data.append('resume', file);
    try {
      await api.post('/users/me/resume', data, { headers: { 'Content-Type': 'multipart/form-data' } });
      await refresh();
      push('Resume uploaded');
    } catch (err) {
      push(errorMessage(err, 'Upload failed'), 'error');
    }
  };

  return (
    <div className="mx-auto max-w-2xl rounded-3xl bg-paper p-8 shadow-sm">
      <h1 className="text-3xl font-semibold">Profile & resume</h1>
      <p className="mt-1 text-sm text-ink-soft/70">
        Skills and resume text feed the local match engine when you apply.
      </p>
      <form onSubmit={save} className="mt-6 space-y-4">
        <label className="block text-sm font-medium">
          Name
          <input
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="mt-1 w-full rounded-xl border border-ink/10 bg-mist px-3 py-2"
          />
        </label>
        <label className="block text-sm font-medium">
          Headline
          <input
            value={form.headline}
            onChange={(e) => setForm({ ...form, headline: e.target.value })}
            className="mt-1 w-full rounded-xl border border-ink/10 bg-mist px-3 py-2"
          />
        </label>
        <div className="grid gap-4 md:grid-cols-2">
          <label className="block text-sm font-medium">
            Location
            <input
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              className="mt-1 w-full rounded-xl border border-ink/10 bg-mist px-3 py-2"
            />
          </label>
          <label className="block text-sm font-medium">
            Years of experience
            <input
              type="number"
              min="0"
              value={form.experienceYears}
              onChange={(e) => setForm({ ...form, experienceYears: e.target.value })}
              className="mt-1 w-full rounded-xl border border-ink/10 bg-mist px-3 py-2"
            />
          </label>
        </div>
        <label className="block text-sm font-medium">
          Skills (comma separated)
          <input
            value={form.skills}
            onChange={(e) => setForm({ ...form, skills: e.target.value })}
            className="mt-1 w-full rounded-xl border border-ink/10 bg-mist px-3 py-2"
          />
        </label>
        <label className="block text-sm font-medium">
          Bio
          <textarea
            rows={4}
            value={form.bio}
            onChange={(e) => setForm({ ...form, bio: e.target.value })}
            className="mt-1 w-full rounded-xl border border-ink/10 bg-mist px-3 py-2"
          />
        </label>
        <label className="block text-sm font-medium">
          Resume (PDF)
          <input type="file" accept=".pdf,.doc,.docx" onChange={onResume} className="mt-1 block text-sm" />
          {user?.resumeOriginalName && (
            <p className="mt-1 text-xs text-sage">Current: {user.resumeOriginalName}</p>
          )}
        </label>
        <button disabled={busy} className="rounded-xl bg-ink px-5 py-2 text-sm font-medium text-white">
          {busy ? 'Saving…' : 'Save profile'}
        </button>
      </form>
    </div>
  );
}
