import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../api';
import JobCard from '../components/JobCard';
import EmptyState from '../components/EmptyState';

export default function Jobs() {
  const [params, setParams] = useSearchParams();
  const [jobs, setJobs] = useState([]);
  const [filters, setFilters] = useState({
    q: params.get('q') || '',
    location: params.get('location') || '',
    type: params.get('type') || '',
    skill: params.get('skill') || '',
  });

  const load = () => {
    const query = new URLSearchParams();
    Object.entries(filters).forEach(([k, v]) => {
      if (v) query.set(k, v);
    });
    setParams(query);
    api.get(`/jobs?${query.toString()}`).then((res) => setJobs(res.data.jobs)).catch(() => setJobs([]));
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onSubmit = (e) => {
    e.preventDefault();
    load();
  };

  return (
    <div>
      <h1 className="text-3xl font-semibold">Browse jobs</h1>
      <form onSubmit={onSubmit} className="mt-5 grid gap-3 rounded-2xl bg-paper p-4 md:grid-cols-6">
        <input
          placeholder="Keyword"
          value={filters.q}
          onChange={(e) => setFilters({ ...filters, q: e.target.value })}
          className="rounded-xl border border-ink/10 bg-mist px-3 py-2 outline-none md:col-span-2"
        />
        <input
          placeholder="Location"
          value={filters.location}
          onChange={(e) => setFilters({ ...filters, location: e.target.value })}
          className="rounded-xl border border-ink/10 bg-mist px-3 py-2 outline-none"
        />
        <input
          placeholder="Skill"
          value={filters.skill}
          onChange={(e) => setFilters({ ...filters, skill: e.target.value })}
          className="rounded-xl border border-ink/10 bg-mist px-3 py-2 outline-none"
        />
        <select
          value={filters.type}
          onChange={(e) => setFilters({ ...filters, type: e.target.value })}
          className="rounded-xl border border-ink/10 bg-mist px-3 py-2 outline-none"
        >
          <option value="">Any type</option>
          <option value="remote">Remote</option>
          <option value="hybrid">Hybrid</option>
          <option value="onsite">Onsite</option>
        </select>
        <button className="rounded-xl bg-ink text-sm font-medium text-white">Filter</button>
      </form>
      <div className="mt-6 grid gap-4 md:grid-cols-2">
        {jobs.length === 0 ? (
          <div className="md:col-span-2">
            <EmptyState title="No jobs match" body="Try a broader keyword or clear filters." />
          </div>
        ) : (
          jobs.map((job) => <JobCard key={job._id} job={job} />)
        )}
      </div>
    </div>
  );
}
