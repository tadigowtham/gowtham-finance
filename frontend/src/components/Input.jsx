export default function Input({ label, error, className = '', ...props }) {
  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label className="text-sm font-medium text-slate-300">{label}</label>
      )}
      <input
        className={`bg-ledger-bg border rounded-lg px-3 py-2.5 text-sm text-slate-100 placeholder:text-ledger-textMuted
        focus:border-ledger-gold outline-none transition-colors
        ${error ? 'border-ledger-danger' : 'border-ledger-border'} ${className}`}
        {...props}
      />
      {error && <span className="text-xs text-ledger-danger">{error}</span>}
    </div>
  );
}
