export default function StatusChip({ status }) {
  const map = {
    applied: 'bg-sky-100 text-sky-800',
    shortlisted: 'bg-violet-100 text-violet-800',
    interview: 'bg-amber-100 text-amber-800',
    rejected: 'bg-rose-100 text-rose-800',
    hired: 'bg-emerald-100 text-emerald-800',
    proposed: 'bg-sky-100 text-sky-800',
    confirmed: 'bg-emerald-100 text-emerald-800',
    completed: 'bg-slate-200 text-slate-800',
    cancelled: 'bg-rose-100 text-rose-800',
    open: 'bg-emerald-100 text-emerald-800',
    closed: 'bg-slate-200 text-slate-700',
  };
  return (
    <span className={`rounded-full px-2.5 py-1 text-xs font-medium capitalize ${map[status] || 'bg-mist text-ink'}`}>
      {status}
    </span>
  );
}
