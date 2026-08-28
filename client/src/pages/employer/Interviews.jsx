import { useEffect, useState } from 'react';
import api from '../../api';
import StatusChip from '../../components/StatusChip';
import EmptyState from '../../components/EmptyState';
import { useToast } from '../../context/ToastContext';
import { errorMessage, formatDateTime } from '../../utils';

export default function EmployerInterviews() {
  const { push } = useToast();
  const [interviews, setInterviews] = useState([]);

  const load = () => api.get('/interviews/mine').then((res) => setInterviews(res.data.interviews));

  useEffect(() => {
    load();
  }, []);

  const act = async (id, action) => {
    try {
      await api.patch(`/interviews/${id}`, { action });
      load();
    } catch (err) {
      push(errorMessage(err), 'error');
    }
  };

  return (
    <div>
      <h1 className="text-3xl font-semibold">Interviews</h1>
      <div className="mt-6 space-y-3">
        {interviews.length === 0 && <EmptyState title="No interviews yet" body="Propose a time from an applicant card." />}
        {interviews.map((iv) => (
          <div key={iv._id} className="rounded-2xl bg-paper p-5 shadow-sm">
            <div className="flex flex-wrap justify-between gap-3">
              <div>
                <p className="font-semibold">{iv.application?.job?.title}</p>
                <p className="text-sm text-ink-soft/70">with {iv.application?.seeker?.name}</p>
                <p className="mt-2 text-sm">{formatDateTime(iv.scheduledAt)}</p>
                <p className="text-sm capitalize text-ink-soft/70">{iv.mode}</p>
              </div>
              <StatusChip status={iv.status} />
            </div>
            <div className="mt-3 flex gap-2">
              {iv.status !== 'cancelled' && iv.status !== 'completed' && (
                <button onClick={() => act(iv._id, 'cancel')} className="rounded-xl border border-ink/15 px-3 py-1.5 text-sm">
                  Cancel
                </button>
              )}
              {iv.status === 'confirmed' && (
                <button onClick={() => act(iv._id, 'complete')} className="rounded-xl bg-ink px-3 py-1.5 text-sm text-white">
                  Mark complete
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
