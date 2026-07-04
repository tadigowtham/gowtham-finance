export default function StatCard({ label, value, icon: Icon, accent = 'gold', trend }) {
  const accentClasses = {
    gold: 'text-ledger-gold bg-ledger-gold/10',
    teal: 'text-ledger-teal bg-ledger-teal/10',
    danger: 'text-ledger-danger bg-ledger-danger/10',
    success: 'text-ledger-success bg-ledger-success/10',
  };

  return (
    <div className="bg-ledger-surface border border-ledger-border rounded-xl p-5 flex flex-col gap-3 hover:border-ledger-gold/40 transition-colors">
      <div className="flex items-center justify-between">
        <span className="text-sm text-ledger-textMuted font-medium">{label}</span>
        {Icon && (
          <div className={`p-2 rounded-lg ${accentClasses[accent]}`}>
            <Icon size={18} />
          </div>
        )}
      </div>
      <div className="figure text-2xl font-semibold text-slate-50">{value}</div>
      {trend && <span className="text-xs text-ledger-textMuted">{trend}</span>}
    </div>
  );
}
