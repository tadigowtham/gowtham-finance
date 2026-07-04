import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function Pagination({ page, totalPages, onChange }) {
  if (totalPages <= 1) return null;

  return (
    <div className="flex items-center justify-between px-1 py-3 text-sm text-ledger-textMuted">
      <span>
        Page <span className="text-slate-200 figure">{page}</span> of{' '}
        <span className="text-slate-200 figure">{totalPages}</span>
      </span>
      <div className="flex gap-2">
        <button
          disabled={page <= 1}
          onClick={() => onChange(page - 1)}
          className="p-2 rounded-lg border border-ledger-border disabled:opacity-40 hover:border-ledger-gold/40 transition-colors"
          aria-label="Previous page"
        >
          <ChevronLeft size={16} />
        </button>
        <button
          disabled={page >= totalPages}
          onClick={() => onChange(page + 1)}
          className="p-2 rounded-lg border border-ledger-border disabled:opacity-40 hover:border-ledger-gold/40 transition-colors"
          aria-label="Next page"
        >
          <ChevronRight size={16} />
        </button>
      </div>
    </div>
  );
}
