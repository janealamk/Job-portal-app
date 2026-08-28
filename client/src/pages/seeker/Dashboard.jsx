import { useEffect, useState } from 'react';
import api from '../../api';
import JobCard from '../../components/JobCard';
import EmptyState from '../../components/EmptyState';
import { useAuth } from '../../context/AuthContext';

export default function SeekerDashboard() {
  const { user } = useAuth();
  const [jobs, setJobs] = useState([]);

  useEffect(() => {
    api.get('/jobs/recommended').then((res) => setJobs(res.data.jobs)).catch(() => {});
  }, []);

  return (
    <div>
      <h1 className="text-3xl font-semibold">Recommended for you</h1>
      <p className="mt-1 text-ink-soft/70">
        Ranked with your skills{user?.skills?.length ? ` (${user.skills.slice(0, 4).join(', ')})` : ''}. Add a resume
        on your profile to improve scores.
      </p>
      <div className="mt-6 grid gap-4 md:grid-cols-2">
        {jobs.length === 0 ? (
          <div className="md:col-span-2">
            <EmptyState title="No recommendations yet" body="Complete your profile and check back." />
          </div>
        ) : (
          jobs.map((job) => <JobCard key={job._id} job={job} />)
        )}
      </div>
    </div>
  );
}
