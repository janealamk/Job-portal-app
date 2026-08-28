import { useEffect, useState } from 'react';
import api from '../../api';
import StatusChip from '../../components/StatusChip';
import EmptyState from '../../components/EmptyState';
import { useToast } from '../../context/ToastContext';
import { errorMessage, formatDateTime } from '../../utils';

export default function SeekerInterviews() {
  const { push } = useToast();
  const [interviews, setInterviews] = useState([]);

  const load = () => api.get('/interviews/mine').then((res) => setInterviews(res.data.interviews));

  useEffect(() => {
    load();
  }, []);

  const act = async (id, action) => {
    try {
      await api.patch(`/interviews/${id}`, { action });
      push(action === 'confirm' ? 'Interview confirmed' : 'Interview updated');
      load();
    } catch (err) {
      push(errorMessage(err), 'error');
    }
  };

  return (
    <div>
      <h1 className="text-3xl font-semibold">Interviews</h1>
      <div className="mt-6 space-y-3">
        {interviews.length === 0 && <EmptyState title="No interviews scheduled" />}
        {interviews.map((iv) => (
          <div key={iv._id} className="rounded-2xl bg-paper p-5 shadow-sm">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="font-semibold">{iv.application?.job?.title}</p>
                <p className="text-sm text-ink-soft/70">{iv.application?.job?.company?.name}</p>
                <p className="mt-2 text-sm">{formatDateTime(iv.scheduledAt)}</p>
                <p className="text-sm capitalize text-ink-soft/70">
                  {iv.mode}
                  {iv.meetingLink ? ` · ${iv.meetingLink}` : ''}
                  {iv.location ? ` · ${iv.location}` : ''}
                </p>
                {iv.notes && <p className="mt-2 text-sm text-ink-soft/80">{iv.notes}</p>}
              </div>
              <StatusChip status={iv.status} />
            </div>
            {iv.status === 'proposed' && (
              <div className="mt-4 flex gap-2">
                <button
                  onClick={() => act(iv._id, 'confirm')}
                  className="rounded-xl bg-sage px-4 py-2 text-sm text-white"
                >
                  Confirm
                </button>
                <button
                  onClick={() => act(iv._id, 'decline')}
                  className="rounded-xl border border-ink/15 px-4 py-2 text-sm"
                >
                  Decline
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
