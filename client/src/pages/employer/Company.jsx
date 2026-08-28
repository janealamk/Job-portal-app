import { useEffect, useState } from 'react';
import api from '../../api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { errorMessage } from '../../utils';

export default function Company() {
  const { company, refresh } = useAuth();
  const { push } = useToast();
  const [form, setForm] = useState({
    name: '',
    description: '',
    website: '',
    industry: '',
    size: '',
    location: '',
  });

  useEffect(() => {
    if (company) {
      setForm({
        name: company.name || '',
        description: company.description || '',
        website: company.website || '',
        industry: company.industry || '',
        size: company.size || '',
        location: company.location || '',
      });
    }
  }, [company]);

  const save = async (e) => {
    e.preventDefault();
    try {
      await api.patch('/companies/me', form);
      await refresh();
      push('Company saved');
    } catch (err) {
      push(errorMessage(err), 'error');
    }
  };

  return (
    <div className="mx-auto max-w-2xl rounded-3xl bg-paper p-8 shadow-sm">
      <h1 className="text-3xl font-semibold">Company profile</h1>
      <form onSubmit={save} className="mt-6 space-y-4">
        {['name', 'website', 'industry', 'size', 'location'].map((field) => (
          <label key={field} className="block text-sm font-medium capitalize">
            {field}
            <input
              value={form[field]}
              onChange={(e) => setForm({ ...form, [field]: e.target.value })}
              className="mt-1 w-full rounded-xl border border-ink/10 bg-mist px-3 py-2"
            />
          </label>
        ))}
        <label className="block text-sm font-medium">
          Description
          <textarea
            rows={5}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="mt-1 w-full rounded-xl border border-ink/10 bg-mist px-3 py-2"
          />
        </label>
        <button className="rounded-xl bg-ink px-5 py-2 text-sm font-medium text-white">Save</button>
      </form>
    </div>
  );
}
