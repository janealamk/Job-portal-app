import { useEffect, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import api from '../../api';

const COLORS = ['#1f7a5c', '#d4a017', '#c23b3b'];

export default function EmployerAnalytics() {
  const [data, setData] = useState(null);

  useEffect(() => {
    api.get('/analytics/employer').then((res) => setData(res.data));
  }, []);

  if (!data) return <p>Loading analytics…</p>;

  return (
    <div>
      <h1 className="text-3xl font-semibold">Analytics</h1>
      <div className="mt-6 grid gap-4 md:grid-cols-4">
        {Object.entries(data.totals).map(([k, v]) => (
          <div key={k} className="rounded-2xl bg-paper p-5 shadow-sm">
            <p className="text-sm capitalize text-ink-soft/70">{k.replace(/([A-Z])/g, ' $1')}</p>
            <p className="mt-1 text-2xl font-semibold">{k === 'avgScore' ? `${v}%` : v}</p>
          </div>
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <ChartCard title="Applications over time">
          <ResponsiveContainer width="100%" height={240}>
            <LineChart data={data.applicationsOverTime}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e8e4da" />
              <XAxis dataKey="date" tick={{ fontSize: 10 }} hide />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Line type="monotone" dataKey="count" stroke="#1f7a5c" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>
        <ChartCard title="Match score distribution">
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
        </ChartCard>
        <ChartCard title="Applications per job">
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={data.appsPerJob} layout="vertical" margin={{ left: 80 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e8e4da" />
              <XAxis type="number" allowDecimals={false} />
              <YAxis type="category" dataKey="title" width={80} tick={{ fontSize: 11 }} />
              <Tooltip />
              <Bar dataKey="total" fill="#0f1c2e" radius={[0, 6, 6, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
        <ChartCard title="Hiring funnel">
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={data.funnel}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e8e4da" />
              <XAxis dataKey="stage" />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="count" fill="#1b2d4a" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>
    </div>
  );
}

function ChartCard({ title, children }) {
  return (
    <div className="rounded-2xl bg-paper p-5 shadow-sm">
      <h2 className="mb-4 font-semibold">{title}</h2>
      {children}
    </div>
  );
}
