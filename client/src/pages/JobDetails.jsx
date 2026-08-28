import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import api from '../api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import ScoreBadge from '../components/ScoreBadge';
import { errorMessage, formatSalary } from '../utils';

export default function JobDetails() {
  const { id } = useParams();
  const { user } = useAuth();
  const { push } = useToast();
  const [job, setJob] = useState(null);
  const [alreadyApplied, setAlreadyApplied] = useState(false);
  const [coverLetter, setCoverLetter] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api.get(`/jobs/${id}`).then((res) => {
      setJob(res.data.job);
      setAlreadyApplied(res.data.alreadyApplied);
    });
  }, [id]);

  if (!job) return <p>Loading…</p>;

  const apply = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await api.post('/applications', { jobId: job._id, coverLetter });
      setAlreadyApplied(true);
      push('Application sent');
    } catch (err) {
      push(errorMessage(err, 'Could not apply'), 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <article className="rounded-3xl bg-paper p-8 shadow-sm">
      <p className="text-sm font-medium text-sage">{job.company?.name}</p>
      <div className="mt-1 flex flex-wrap items-center gap-3">
        <h1 className="text-3xl font-semibold">{job.title}</h1>
        {typeof job.matchScore === 'number' && <ScoreBadge score={job.matchScore} />}
      </div>
      <p className="mt-2 text-ink-soft/75">
        {job.location} · {job.type} · {job.employmentType} · {formatSalary(job.salaryMin, job.salaryMax)}
      </p>
      <p className="mt-1 text-sm text-ink-soft/60">{job.minExperience}+ years experience</p>
      <div className="mt-4 flex flex-wrap gap-2">
        {(job.requiredSkills || []).map((s) => (
          <span
            key={s}
            className={`rounded-full px-3 py-1 text-xs ${
              job.matchedSkills?.includes(s) ? 'bg-emerald-100 text-emerald-800' : 'bg-mist text-ink-soft'
            }`}
          >
            {s}
          </span>
        ))}
      </div>
      <div className="prose mt-6 max-w-none whitespace-pre-wrap text-ink-soft">{job.description}</div>

      {user?.role === 'seeker' && (
        <form onSubmit={apply} className="mt-8 border-t border-ink/10 pt-6">
          {alreadyApplied ? (
            <p className="rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-800">You have already applied.</p>
          ) : (
            <>
              <label className="block text-sm font-medium">
                Cover letter (optional)
                <textarea
                  rows={5}
                  value={coverLetter}
                  onChange={(e) => setCoverLetter(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-ink/10 bg-mist px-3 py-2 outline-none"
                />
              </label>
              <button
                disabled={busy}
                className="mt-3 rounded-xl bg-sage px-5 py-2 text-sm font-medium text-white hover:bg-sage-dark"
              >
                {busy ? 'Submitting…' : 'Apply with your profile resume'}
              </button>
            </>
          )}
        </form>
      )}
    </article>
  );
}
