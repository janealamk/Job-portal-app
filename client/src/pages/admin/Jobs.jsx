import { useEffect, useState } from 'react';
import api from '../../api';
import StatusChip from '../../components/StatusChip';
import { useToast } from '../../context/ToastContext';
import { errorMessage } from '../../utils';

export default function AdminJobs() {
  const { push } = useToast();
  const [jobs, setJobs] = useState([]);

  const load = () => api.get('/admin/jobs').then((res) => setJobs(res.data.jobs));

  useEffect(() => {
    load();
  }, []);

  const close = async (id) => {
    try {
      await api.post(`/admin/jobs/${id}/close`);
      load();
    } catch (err) {
      push(errorMessage(err), 'error');
    }
  };

  return (
    <div>
      <h1 className="text-3xl font-semibold">Jobs moderation</h1>
      <div className="mt-6 overflow-hidden rounded-2xl bg-paper shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="bg-mist">
            <tr>
              <th className="px-4 py-3">Title</th>
              <th className="px-4 py-3">Company</th>
              <th className="px-4 py-3">Posted by</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody>
            {jobs.map((job) => (
              <tr key={job._id} className="border-t border-ink/5">
                <td className="px-4 py-3">{job.title}</td>
                <td className="px-4 py-3">{job.company?.name}</td>
                <td className="px-4 py-3">{job.postedBy?.email}</td>
                <td className="px-4 py-3">
                  <StatusChip status={job.status} />
                </td>
                <td className="px-4 py-3">
                  {job.status === 'open' && (
                    <button onClick={() => close(job._id)} className="text-sm text-rose-700">
                      Close
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
