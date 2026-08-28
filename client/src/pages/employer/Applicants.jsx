import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import api from '../../api';
import ScoreBadge from '../../components/ScoreBadge';
import StatusChip from '../../components/StatusChip';
import EmptyState from '../../components/EmptyState';
import { useToast } from '../../context/ToastContext';
import { errorMessage } from '../../utils';

const STATUSES = ['applied', 'shortlisted', 'interview', 'rejected', 'hired'];

export default function Applicants() {
  const { id } = useParams();
  const { push } = useToast();
  const [job, setJob] = useState(null);
  const [applications, setApplications] = useState([]);
  const [sort, setSort] = useState('score');
  const [openFor, setOpenFor] = useState(null);
  const [slot, setSlot] = useState({ scheduledAt: '', mode: 'online', meetingLink: '', notes: '' });

  const load = () => {
    const q = sort === 'recent' ? '?sort=recent' : '';
    api.get(`/applications/job/${id}${q}`).then((res) => {
      setApplications(res.data.applications);
      setJob(res.data.job);
    });
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, sort]);

  const setStatus = async (appId, status) => {
    try {
      await api.patch(`/applications/${appId}/status`, { status });
      load();
    } catch (err) {
      push(errorMessage(err), 'error');
    }
  };

  const schedule = async (e) => {
    e.preventDefault();
    try {
      await api.post('/interviews', { applicationId: openFor, ...slot });
      push('Interview proposed');
      setOpenFor(null);
      load();
    } catch (err) {
      push(errorMessage(err), 'error');
    }
  };

  return (
    <div>
      <h1 className="text-3xl font-semibold">{job?.title || 'Applicants'}</h1>
      <div className="mt-4 flex gap-2">
        <button
          onClick={() => setSort('score')}
          className={`rounded-full px-3 py-1 text-sm ${sort === 'score' ? 'bg-ink text-white' : 'bg-paper'}`}
        >
          Best match
        </button>
        <button
          onClick={() => setSort('recent')}
          className={`rounded-full px-3 py-1 text-sm ${sort === 'recent' ? 'bg-ink text-white' : 'bg-paper'}`}
        >
          Recent
        </button>
      </div>
      <div className="mt-6 space-y-3">
        {applications.length === 0 && <EmptyState title="No applicants yet" />}
        {applications.map((app) => (
          <div key={app._id} className="rounded-2xl bg-paper p-5 shadow-sm">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="font-semibold">{app.seeker?.name}</p>
                <p className="text-sm text-ink-soft/70">
                  {app.seeker?.headline || app.seeker?.email} · {app.seeker?.experienceYears || 0} yrs ·{' '}
                  {app.seeker?.location}
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {(app.matchedSkills || []).map((s) => (
                    <span key={s} className="rounded-full bg-emerald-50 px-2 py-0.5 text-xs text-emerald-800">
                      {s}
                    </span>
                  ))}
                </div>
                {app.coverLetter && <p className="mt-3 text-sm text-ink-soft/80">{app.coverLetter}</p>}
              </div>
              <div className="flex items-center gap-2">
                <ScoreBadge score={app.matchScore} />
                <StatusChip status={app.status} />
              </div>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              <select
                value={app.status}
                onChange={(e) => setStatus(app._id, e.target.value)}
                className="rounded-xl border border-ink/10 bg-mist px-3 py-1.5 text-sm"
              >
                {STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
              <button
                onClick={() => setOpenFor(openFor === app._id ? null : app._id)}
                className="rounded-xl bg-ink px-3 py-1.5 text-sm text-white"
              >
                Schedule interview
              </button>
            </div>
            {openFor === app._id && (
              <form onSubmit={schedule} className="mt-4 grid gap-3 rounded-xl bg-mist p-4 md:grid-cols-2">
                <input
                  type="datetime-local"
                  required
                  value={slot.scheduledAt}
                  onChange={(e) => setSlot({ ...slot, scheduledAt: e.target.value })}
                  className="rounded-xl border border-ink/10 bg-white px-3 py-2 text-sm"
                />
                <select
                  value={slot.mode}
                  onChange={(e) => setSlot({ ...slot, mode: e.target.value })}
                  className="rounded-xl border border-ink/10 bg-white px-3 py-2 text-sm"
                >
                  <option value="online">Online</option>
                  <option value="onsite">Onsite</option>
                </select>
                <input
                  placeholder="Meeting link"
                  value={slot.meetingLink}
                  onChange={(e) => setSlot({ ...slot, meetingLink: e.target.value })}
                  className="rounded-xl border border-ink/10 bg-white px-3 py-2 text-sm"
                />
                <input
                  placeholder="Notes"
                  value={slot.notes}
                  onChange={(e) => setSlot({ ...slot, notes: e.target.value })}
                  className="rounded-xl border border-ink/10 bg-white px-3 py-2 text-sm"
                />
                <button className="rounded-xl bg-sage py-2 text-sm text-white md:col-span-2">Send invite</button>
              </form>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
