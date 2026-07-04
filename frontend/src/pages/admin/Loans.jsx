import { useEffect, useState, useCallback } from 'react';
import { Plus, Search, Eye } from 'lucide-react';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import api from '../../api/axios';
import AdminLayout from '../../components/AdminLayout';
import Modal from '../../components/Modal';
import Input from '../../components/Input';
import Loader from '../../components/Loader';
import Pagination from '../../components/Pagination';
import StatusBadge from '../../components/StatusBadge';

const inr = (n) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n || 0);

const emptyForm = { borrower_id: '', loan_amount: '', total_payable: '', duration_weeks: '', start_date: '' };

export default function Loans() {
  const navigate = useNavigate();
  const [loans, setLoans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const [borrowers, setBorrowers] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  const fetchLoans = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/loans', { params: { search, status, page, limit: 8 } });
      setLoans(res.data.data);
      setTotalPages(res.data.pagination.totalPages || 1);
    } catch (err) {
      toast.error('Failed to load loans.');
    } finally {
      setLoading(false);
    }
  }, [search, status, page]);

  useEffect(() => {
    const t = setTimeout(fetchLoans, 300);
    return () => clearTimeout(t);
  }, [fetchLoans]);

  const openCreate = async () => {
    setForm(emptyForm);
    setFormError('');
    setModalOpen(true);
    try {
      const res = await api.get('/borrowers', { params: { limit: 100 } });
      setBorrowers(res.data.data);
    } catch {
      toast.error('Failed to load borrower list.');
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (Number(form.loan_amount) <= 0) {
      setFormError('Loan amount cannot be negative or zero.');
      return;
    }
    setSaving(true);
    setFormError('');
    try {
      await api.post('/loans', form);
      toast.success('Loan created successfully.');
      setModalOpen(false);
      fetchLoans();
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to create loan.';
      setFormError(msg);
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminLayout title="Loans">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
        <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
          <div className="relative w-full sm:w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-ledger-textMuted" size={16} />
            <input
              placeholder="Search by borrower name/phone..."
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              className="w-full bg-ledger-surface border border-ledger-border rounded-lg pl-9 pr-3 py-2.5 text-sm text-slate-100 placeholder:text-ledger-textMuted focus:border-ledger-gold outline-none"
            />
          </div>
          <select
            value={status}
            onChange={(e) => { setStatus(e.target.value); setPage(1); }}
            className="bg-ledger-surface border border-ledger-border rounded-lg px-3 py-2.5 text-sm text-slate-100 focus:border-ledger-gold outline-none"
          >
            <option value="">All statuses</option>
            <option value="active">Active</option>
            <option value="completed">Completed</option>
            <option value="overdue">Overdue</option>
          </select>
        </div>
        <button
          onClick={openCreate}
          className="flex items-center justify-center gap-2 bg-ledger-gold text-ledger-bg font-semibold px-4 py-2.5 rounded-lg hover:bg-ledger-goldSoft transition-colors text-sm"
        >
          <Plus size={16} /> New Loan
        </button>
      </div>

      <div className="bg-ledger-surface border border-ledger-border rounded-xl overflow-hidden">
        {loading ? (
          <Loader full />
        ) : loans.length === 0 ? (
          <p className="text-center text-ledger-textMuted py-16">No loans found.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-ledger-border text-left text-ledger-textMuted">
                  <th className="px-5 py-3 font-medium">Borrower</th>
                  <th className="px-5 py-3 font-medium">Loan Amount</th>
                  <th className="px-5 py-3 font-medium">Weekly</th>
                  <th className="px-5 py-3 font-medium">Progress</th>
                  <th className="px-5 py-3 font-medium">Remaining</th>
                  <th className="px-5 py-3 font-medium">Status</th>
                  <th className="px-5 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {loans.map((l) => (
                  <tr key={l.id} className="border-b border-ledger-border/60 hover:bg-ledger-surface2/50">
                    <td className="px-5 py-3">
                      <p className="text-slate-100 font-medium">{l.borrower_name}</p>
                      <p className="text-ledger-textMuted text-xs figure">{l.borrower_phone}</p>
                    </td>
                    <td className="px-5 py-3 figure text-slate-200">{inr(l.loan_amount)}</td>
                    <td className="px-5 py-3 figure text-slate-200">{inr(l.weekly_installment)}</td>
                    <td className="px-5 py-3 figure text-slate-300">
                      {l.weeks_completed}/{l.duration_weeks} wks
                    </td>
                    <td className="px-5 py-3 figure text-slate-200">{inr(l.remaining_balance)}</td>
                    <td className="px-5 py-3"><StatusBadge status={l.status} /></td>
                    <td className="px-5 py-3 text-right">
                      <button
                        title="Manage payments"
                        onClick={() => navigate(`/admin/loans/${l.id}`)}
                        className="text-ledger-textMuted hover:text-ledger-gold transition-colors"
                      >
                        <Eye size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <div className="px-5">
          <Pagination page={page} totalPages={totalPages} onChange={setPage} />
        </div>
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Create New Loan">
        <form onSubmit={handleSave} className="space-y-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-slate-300">Borrower</label>
            <select
              required
              value={form.borrower_id}
              onChange={(e) => setForm({ ...form, borrower_id: e.target.value })}
              className="bg-ledger-bg border border-ledger-border rounded-lg px-3 py-2.5 text-sm text-slate-100 focus:border-ledger-gold outline-none"
            >
              <option value="">Select a borrower</option>
              {borrowers.map((b) => (
                <option key={b.id} value={b.id}>{b.name} — {b.phone}</option>
              ))}
            </select>
          </div>
          <Input
            label="Loan amount (₹)"
            type="number"
            min="1"
            required
            value={form.loan_amount}
            onChange={(e) => setForm({ ...form, loan_amount: e.target.value })}
          />
          <Input
            label="Total payable (₹) — includes interest"
            type="number"
            min="1"
            required
            value={form.total_payable}
            onChange={(e) => setForm({ ...form, total_payable: e.target.value })}
          />
          <Input
            label="Duration (weeks)"
            type="number"
            min="1"
            required
            value={form.duration_weeks}
            onChange={(e) => setForm({ ...form, duration_weeks: e.target.value })}
          />
          <Input
            label="Start date"
            type="date"
            value={form.start_date}
            onChange={(e) => setForm({ ...form, start_date: e.target.value })}
          />
          {form.total_payable && form.duration_weeks > 0 && (
            <p className="text-xs text-ledger-textMuted">
              Weekly installment will be{' '}
              <span className="text-ledger-gold figure">
                {inr(Number(form.total_payable) / Number(form.duration_weeks))}
              </span>
            </p>
          )}
          {formError && <p className="text-sm text-ledger-danger">{formError}</p>}
          <button
            type="submit"
            disabled={saving}
            className="w-full bg-ledger-gold text-ledger-bg font-semibold py-2.5 rounded-lg hover:bg-ledger-goldSoft transition-colors disabled:opacity-60"
          >
            {saving ? 'Creating...' : 'Create Loan'}
          </button>
        </form>
      </Modal>
    </AdminLayout>
  );
}
