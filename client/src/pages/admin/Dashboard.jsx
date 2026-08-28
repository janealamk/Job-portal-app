import { useEffect, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import api from '../../api';
import ScoreBadge from '../../components/ScoreBadge';
import StatusChip from '../../components/StatusChip';

const COLORS = ['#1f7a5c', '#d4a017', '#c23b3b'];

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [applications, setApplications] = useState([]);

  useEffect(() => {
    api.get('/analytics/admin').then((res) => setData(res.data));
    api.get('/admin/applications').then((res) => setApplications(res.data.applications.slice(0, 12)));
  }, []);

  if (!data) return <p>Loading…</p>;

  return (
    <div>
      <h1 className="text-3xl font-semibold">Platform overview</h1>
      <div className="mt-6 grid gap-4 md:grid-cols-3">
        {Object.entries(data.totals).map(([k, v]) => (
          <div key={k} className="rounded-2xl bg-paper p-5 shadow-sm">
            <p className="text-sm capitalize text-ink-soft/70">{k}</p>
            <p className="mt-1 text-2xl font-semibold">{v}</p>
          </div>
        ))}
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl bg-paper p-5 shadow-sm">
          <h2 className="mb-4 font-semibold">Score distribution</h2>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={data.scoreDistribution}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e8e4da" />
              <XAxis dataKey="bucket" />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="count">
                {data.scoreDistribution.map((entry, i) => (
                  <Cell key={entry.bucket} fill={COLORS[i % COLORS.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="rounded-2xl bg-paper p-5 shadow-sm">
          <h2 className="mb-4 font-semibold">Application funnel</h2>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={data.funnel}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e8e4da" />
              <XAxis dataKey="stage" />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="count" fill="#0f1c2e" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
      <h2 className="mt-8 text-xl font-semibold">Recent applications</h2>
      <div className="mt-4 overflow-hidden rounded-2xl bg-paper shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="bg-mist">
            <tr>
              <th className="px-4 py-3">Candidate</th>
              <th className="px-4 py-3">Job</th>
              <th className="px-4 py-3">Score</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody>
            {applications.map((app) => (
              <tr key={app._id} className="border-t border-ink/5">
                <td className="px-4 py-3">{app.seeker?.name}</td>
                <td className="px-4 py-3">
                  {app.job?.title} · {app.job?.company?.name}
                </td>
                <td className="px-4 py-3">
                  <ScoreBadge score={app.matchScore} />
                </td>
                <td className="px-4 py-3">
                  <StatusChip status={app.status} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
