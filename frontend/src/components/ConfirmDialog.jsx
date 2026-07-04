import { AlertTriangle } from 'lucide-react';
import Modal from './Modal';

export default function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title = 'Are you sure?',
  message,
  confirmLabel = 'Confirm',
  danger = true,
  loading = false,
}) {
  return (
    <Modal open={open} onClose={onClose} title={title} maxWidth="max-w-sm">
      <div className="flex flex-col items-center text-center gap-3">
        <div
          className={`p-3 rounded-full ${danger ? 'bg-ledger-danger/10 text-ledger-danger' : 'bg-ledger-gold/10 text-ledger-gold'}`}
        >
          <AlertTriangle size={24} />
        </div>
        <p className="text-slate-300 text-sm">{message}</p>
        <div className="flex gap-3 w-full mt-2">
          <button
            onClick={onClose}
            className="flex-1 px-4 py-2 rounded-lg border border-ledger-border text-slate-200 hover:bg-ledger-surface2 transition-colors text-sm font-medium"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            disabled={loading}
            className={`flex-1 px-4 py-2 rounded-lg text-sm font-medium text-white transition-colors disabled:opacity-60 ${
              danger ? 'bg-ledger-danger hover:bg-red-600' : 'bg-ledger-gold hover:bg-yellow-500 text-ledger-bg'
            }`}
          >
            {loading ? 'Please wait...' : confirmLabel}
          </button>
        </div>
      </div>
    </Modal>
  );
}
