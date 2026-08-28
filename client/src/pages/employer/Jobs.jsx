import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api';
import StatusChip from '../../components/StatusChip';
import EmptyState from '../../components/EmptyState';
import { useToast } from '../../context/ToastContext';
import { errorMessage } from '../../utils';

export default function EmployerJobs() {
  const [jobs, setJobs] = useState([]);
  const { push } = useToast();

  const load = () => api.get('/jobs/mine').then((res) => setJobs(res.data.jobs));

  useEffect(() => {
    load();
  }, []);

  const close = async (id) => {
    try {
      await api.post(`/jobs/${id}/close`);
      push('Job closed');
      load();
    } catch (err) {
      push(errorMessage(err), 'error');
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-semibold">Jobs</h1>
        <Link to="/employer/jobs/new" className="rounded-xl bg-sage px-4 py-2 text-sm font-medium text-white">
          New job
        </Link>
      </div>
      <div className="mt-6 space-y-3">
        {jobs.length === 0 && <EmptyState title="No jobs posted" body="Create your first opening." />}
        {jobs.map((job) => (
          <div key={job._id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-paper p-5 shadow-sm">
            <div>
              <p className="font-semibold">{job.title}</p>
              <p className="text-sm text-ink-soft/70">
                {job.applicationCount} applications · avg {job.avgScore}%
              </p>
            </div>
            <div className="flex items-center gap-2">
              <StatusChip status={job.status} />
              <Link to={`/employer/jobs/${job._id}/applicants`} className="rounded-xl bg-mist px-3 py-1.5 text-sm">
                Applicants
              </Link>
              <Link to={`/employer/jobs/${job._id}/edit`} className="rounded-xl bg-mist px-3 py-1.5 text-sm">
                Edit
              </Link>
              {job.status === 'open' && (
                <button onClick={() => close(job._id)} className="rounded-xl px-3 py-1.5 text-sm text-rose-700">
                  Close
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
