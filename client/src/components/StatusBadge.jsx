const STATUS_STYLES = {
  PLANNED: {
    label: 'Planned',
    classes: 'bg-slate-100 text-slate-700 border-slate-200'
  },
  ONGOING: {
    label: 'Ongoing',
    classes: 'bg-amber-50 text-amber-700 border-amber-200'
  },
  DONE: {
    label: 'Done',
    classes: 'bg-emerald-50 text-emerald-700 border-emerald-200'
  }
};

export function StatusBadge({ status }) {
  const config = STATUS_STYLES[status] || STATUS_STYLES.PLANNED;
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${config.classes}`}
    >
      {config.label}
    </span>
  );
}

export function formatDueDate(isoString) {
  if (!isoString) return '—';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;

  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit'
  }).format(date);
}
