export default function EmptyState({ title, body }) {
  return (
    <div className="rounded-2xl border border-dashed border-ink/15 bg-paper px-6 py-12 text-center">
      <h3 className="text-lg font-semibold text-ink">{title}</h3>
      {body && <p className="mt-2 text-sm text-ink-soft/70">{body}</p>}
    </div>
  );
}
