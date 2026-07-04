export default function Loader({ size = 24, full = false }) {
  const spinner = (
    <div
      className="animate-spin rounded-full border-2 border-ledger-border border-t-ledger-gold"
      style={{ width: size, height: size }}
      role="status"
      aria-label="Loading"
    />
  );

  if (full) {
    return (
      <div className="flex items-center justify-center min-h-[200px]">{spinner}</div>
    );
  }
  return spinner;
}
