import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, Sparkles, CalendarCheck, BarChart3 } from 'lucide-react';
import api from '../api';
import JobCard from '../components/JobCard';

export default function Home() {
  const navigate = useNavigate();
  const [q, setQ] = useState('');
  const [jobs, setJobs] = useState([]);

  useEffect(() => {
    api.get('/jobs').then((res) => setJobs(res.data.jobs.slice(0, 6))).catch(() => {});
  }, []);

  const onSearch = (e) => {
    e.preventDefault();
    navigate(`/jobs?q=${encodeURIComponent(q)}`);
  };

  return (
    <div>
      <section className="overflow-hidden rounded-3xl bg-ink px-6 py-14 text-white md:px-12">
        <p className="text-sm font-medium uppercase tracking-[0.2em] text-sage">Job matching, scored locally</p>
        <h1 className="mt-3 max-w-2xl text-4xl font-semibold leading-tight md:text-5xl">
          Find work that actually fits your skills.
        </h1>
        <p className="mt-4 max-w-xl text-white/70">
          Hireline ranks jobs and applicants with a transparent skills engine — no black-box AI, no extra API keys.
        </p>
        <form onSubmit={onSearch} className="mt-8 flex max-w-xl gap-2 rounded-2xl bg-white p-2 text-ink">
          <Search className="ml-2 mt-2.5 text-ink/40" size={20} />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Role, skill, or city"
            className="flex-1 bg-transparent px-2 py-2 outline-none"
          />
          <button type="submit" className="rounded-xl bg-sage px-5 py-2 text-sm font-medium text-white hover:bg-sage-dark">
            Search
          </button>
        </form>
      </section>

      <section className="mt-10 grid gap-4 md:grid-cols-3">
        {[
          { icon: Sparkles, title: 'Skill match scores', body: 'Every application gets a 0–100 score from skills, experience, and location.' },
          { icon: CalendarCheck, title: 'Interview scheduling', body: 'Employers propose times. Candidates confirm or decline in one click.' },
          { icon: BarChart3, title: 'Hiring analytics', body: 'Funnel, score bands, and applications over time on the employer dashboard.' },
        ].map(({ icon: Icon, title, body }) => (
          <div key={title} className="rounded-2xl bg-paper p-5 shadow-sm">
            <Icon className="text-sage" size={22} />
            <h3 className="mt-3 font-semibold">{title}</h3>
            <p className="mt-1 text-sm text-ink-soft/70">{body}</p>
          </div>
        ))}
      </section>

      <section className="mt-12">
        <div className="flex items-end justify-between">
          <h2 className="text-2xl font-semibold">Open roles</h2>
          <Link to="/jobs" className="text-sm font-medium text-sage hover:underline">
            View all
          </Link>
        </div>
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          {jobs.map((job) => (
            <JobCard key={job._id} job={job} />
          ))}
        </div>
      </section>
    </div>
  );
}
