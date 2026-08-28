import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api';
import ScoreBadge from '../../components/ScoreBadge';
import StatusChip from '../../components/StatusChip';
import EmptyState from '../../components/EmptyState';
import { formatDate } from '../../utils';

export default function SeekerApplications() {
  const [applications, setApplications] = useState([]);

  useEffect(() => {
    api.get('/applications/mine').then((res) => setApplications(res.data.applications));
  }, []);

  return (
    <div>
      <h1 className="text-3xl font-semibold">Your applications</h1>
      <div className="mt-6 space-y-3">
        {applications.length === 0 && <EmptyState title="No applications yet" body="Browse jobs and apply with your resume." />}
        {applications.map((app) => (
          <Link
            key={app._id}
            to={`/jobs/${app.job?._id}`}
            className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-paper p-5 shadow-sm"
          >
            <div>
              <p className="font-semibold">{app.job?.title}</p>
              <p className="text-sm text-ink-soft/70">
                {app.job?.company?.name} · Applied {formatDate(app.createdAt)}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <ScoreBadge score={app.matchScore} />
              <StatusChip status={app.status} />
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
