import { Link } from 'react-router-dom';
import { MapPin, Clock } from 'lucide-react';
import ScoreBadge from './ScoreBadge';
import { formatSalary } from '../utils';

export default function JobCard({ job }) {
  const companyName = job.company?.name || 'Company';
  return (
    <Link
      to={`/jobs/${job._id}`}
      className="block rounded-2xl border border-ink/10 bg-paper p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-sage/40 hover:shadow-md"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-sage">{companyName}</p>
          <h3 className="mt-1 text-lg font-semibold text-ink">{job.title}</h3>
        </div>
        {typeof job.matchScore === 'number' && <ScoreBadge score={job.matchScore} />}
      </div>
      <div className="mt-3 flex flex-wrap gap-3 text-sm text-ink-soft/80">
        <span className="inline-flex items-center gap-1">
          <MapPin size={14} /> {job.location}
        </span>
        <span className="inline-flex items-center gap-1 capitalize">
          <Clock size={14} /> {job.type} · {job.employmentType}
        </span>
      </div>
      <p className="mt-3 text-sm text-ink-soft/80">{formatSalary(job.salaryMin, job.salaryMax)}</p>
      <div className="mt-3 flex flex-wrap gap-1.5">
        {(job.requiredSkills || []).slice(0, 5).map((skill) => (
          <span key={skill} className="rounded-full bg-mist px-2.5 py-0.5 text-xs text-ink-soft">
            {skill}
          </span>
        ))}
      </div>
    </Link>
  );
}
