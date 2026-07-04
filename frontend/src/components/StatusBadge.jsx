const STYLES = {
  active: 'bg-ledger-teal/10 text-ledger-teal border-ledger-teal/30',
  completed: 'bg-ledger-success/10 text-ledger-success border-ledger-success/30',
  overdue: 'bg-ledger-danger/10 text-ledger-danger border-ledger-danger/30',
  defaulted: 'bg-slate-500/10 text-slate-400 border-slate-500/30',
};

export default function StatusBadge({ status }) {
  const style = STYLES[status] || STYLES.defaulted;
  return (
    <span
      className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium border capitalize ${style}`}
    >
      {status}
    </span>
  );
}
