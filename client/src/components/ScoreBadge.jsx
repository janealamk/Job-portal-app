import { scoreTone } from '../utils';

export default function ScoreBadge({ score }) {
  const tone = scoreTone(score ?? 0);
  const styles = {
    high: 'bg-emerald-100 text-emerald-800',
    mid: 'bg-amber-100 text-amber-800',
    low: 'bg-rose-100 text-rose-800',
  };
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ${styles[tone]}`}>
      {Math.round(score ?? 0)}% match
    </span>
  );
}
