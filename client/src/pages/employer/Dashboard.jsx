import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api';

export default function EmployerDashboard() {
  const [jobs, setJobs] = useState([]);
  const [stats, setStats] = useState(null);

  useEffect(() => {
    api.get('/jobs/mine').then((res) => setJobs(res.data.jobs));
    api.get('/analytics/employer').then((res) => setStats(res.data.totals));
  }, []);

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-semibold">Hiring overview</h1>
        <Link to="/employer/jobs/new" className="rounded-xl bg-sage px-4 py-2 text-sm font-medium text-white">
          Post a job
        </Link>
      </div>
      <div className="mt-6 grid gap-4 md:grid-cols-4">
        {[
          ['Open jobs', jobs.filter((j) => j.status === 'open').length],
          ['Applications', stats?.applications ?? '—'],
          ['Avg match', stats ? `${stats.avgScore}%` : '—'],
          ['Interviews', stats?.interviews ?? '—'],
        ].map(([label, value]) => (
          <div key={label} className="rounded-2xl bg-paper p-5 shadow-sm">
            <p className="text-sm text-ink-soft/70">{label}</p>
            <p className="mt-1 text-2xl font-semibold">{value}</p>
          </div>
        ))}
      </div>
      <h2 className="mt-10 text-xl font-semibold">Your postings</h2>
      <div className="mt-4 overflow-hidden rounded-2xl bg-paper shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="bg-mist text-ink-soft/70">
            <tr>
              <th className="px-4 py-3">Role</th>
              <th className="px-4 py-3">Apps</th>
              <th className="px-4 py-3">Avg score</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody>
            {jobs.map((job) => (
              <tr key={job._id} className="border-t border-ink/5">
                <td className="px-4 py-3">
                  <Link to={`/employer/jobs/${job._id}/applicants`} className="font-medium hover:text-sage">
                    {job.title}
                  </Link>
                </td>
                <td className="px-4 py-3">{job.applicationCount}</td>
                <td className="px-4 py-3">{job.avgScore}%</td>
                <td className="px-4 py-3 capitalize">{job.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
