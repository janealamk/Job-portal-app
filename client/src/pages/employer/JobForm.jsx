import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../../api';
import { useToast } from '../../context/ToastContext';
import { errorMessage } from '../../utils';

const empty = {
  title: '',
  description: '',
  requiredSkills: '',
  minExperience: 0,
  location: '',
  type: 'onsite',
  employmentType: 'full-time',
  salaryMin: '',
  salaryMax: '',
};

export default function JobForm() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const { push } = useToast();
  const [form, setForm] = useState(empty);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!isEdit) return;
    api.get(`/jobs/${id}`).then((res) => {
      const job = res.data.job;
      setForm({
        title: job.title,
        description: job.description,
        requiredSkills: (job.requiredSkills || []).join(', '),
        minExperience: job.minExperience,
        location: job.location,
        type: job.type,
        employmentType: job.employmentType,
        salaryMin: job.salaryMin || '',
        salaryMax: job.salaryMax || '',
      });
    });
  }, [id, isEdit]);

  const save = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      if (isEdit) await api.patch(`/jobs/${id}`, form);
      else await api.post('/jobs', form);
      push(isEdit ? 'Job updated' : 'Job posted');
      navigate('/employer/jobs');
    } catch (err) {
      push(errorMessage(err), 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl rounded-3xl bg-paper p-8 shadow-sm">
      <h1 className="text-3xl font-semibold">{isEdit ? 'Edit job' : 'Post a job'}</h1>
      <form onSubmit={save} className="mt-6 space-y-4">
        <label className="block text-sm font-medium">
          Title
          <input
            required
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            className="mt-1 w-full rounded-xl border border-ink/10 bg-mist px-3 py-2"
          />
        </label>
        <label className="block text-sm font-medium">
          Description
          <textarea
            required
            rows={6}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="mt-1 w-full rounded-xl border border-ink/10 bg-mist px-3 py-2"
          />
        </label>
        <label className="block text-sm font-medium">
          Required skills (comma separated)
          <input
            required
            value={form.requiredSkills}
            onChange={(e) => setForm({ ...form, requiredSkills: e.target.value })}
            className="mt-1 w-full rounded-xl border border-ink/10 bg-mist px-3 py-2"
          />
        </label>
        <div className="grid gap-4 md:grid-cols-2">
          <label className="block text-sm font-medium">
            Location
            <input
              required
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              className="mt-1 w-full rounded-xl border border-ink/10 bg-mist px-3 py-2"
            />
          </label>
          <label className="block text-sm font-medium">
            Min experience (years)
            <input
              type="number"
              min="0"
              value={form.minExperience}
              onChange={(e) => setForm({ ...form, minExperience: e.target.value })}
              className="mt-1 w-full rounded-xl border border-ink/10 bg-mist px-3 py-2"
            />
          </label>
          <label className="block text-sm font-medium">
            Work type
            <select
              value={form.type}
              onChange={(e) => setForm({ ...form, type: e.target.value })}
              className="mt-1 w-full rounded-xl border border-ink/10 bg-mist px-3 py-2"
            >
              <option value="onsite">Onsite</option>
              <option value="hybrid">Hybrid</option>
              <option value="remote">Remote</option>
            </select>
          </label>
          <label className="block text-sm font-medium">
            Employment
            <select
              value={form.employmentType}
              onChange={(e) => setForm({ ...form, employmentType: e.target.value })}
              className="mt-1 w-full rounded-xl border border-ink/10 bg-mist px-3 py-2"
            >
              <option value="full-time">Full-time</option>
              <option value="part-time">Part-time</option>
              <option value="contract">Contract</option>
              <option value="internship">Internship</option>
            </select>
          </label>
          <label className="block text-sm font-medium">
            Salary min
            <input
              type="number"
              value={form.salaryMin}
              onChange={(e) => setForm({ ...form, salaryMin: e.target.value })}
              className="mt-1 w-full rounded-xl border border-ink/10 bg-mist px-3 py-2"
            />
          </label>
          <label className="block text-sm font-medium">
            Salary max
            <input
              type="number"
              value={form.salaryMax}
              onChange={(e) => setForm({ ...form, salaryMax: e.target.value })}
              className="mt-1 w-full rounded-xl border border-ink/10 bg-mist px-3 py-2"
            />
          </label>
        </div>
        <button disabled={busy} className="rounded-xl bg-ink px-5 py-2 text-sm font-medium text-white">
          {busy ? 'Saving…' : isEdit ? 'Save changes' : 'Publish job'}
        </button>
      </form>
    </div>
  );
}
