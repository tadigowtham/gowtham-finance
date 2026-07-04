import { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../api/axios';
import AdminLayout from '../../components/AdminLayout';
import Loader from '../../components/Loader';
import StatusBadge from '../../components/StatusBadge';
import Input from '../../components/Input';

const inr = (n) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n || 0);

const fmtDate = (d) => (d ? new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—');

export default function LoanDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loan, setLoan] = useState(null);
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      const [loanRes, payRes] = await Promise.all([
        api.get(`/loans/${id}`),
        api.get(`/payments/${id}`),
      ]);
      setLoan(loanRes.data.data);
      setPayments(payRes.data.data);
      setAmount(loanRes.data.data.weekly_installment);
    } catch (err) {
      toast.error('Failed to load loan details.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  const handleRecordPayment = async (e) => {
    e.preventDefault();
    setError('');
    if (Number(amount) > Number(loan.remaining_balance)) {
      setError(`Payment cannot exceed remaining balance of ${inr(loan.remaining_balance)}.`);
      return;
    }
    setSaving(true);
    try {
      await api.post('/payments', { loan_id: id, amount, note });
      toast.success('Payment recorded successfully.');
      setNote('');
      fetchAll();
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to record payment.';
      setError(msg);
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <AdminLayout title="Loan Details"><Loader full /></AdminLayout>;
  if (!loan) return <AdminLayout title="Loan Details"><p className="text-ledger-textMuted">Loan not found.</p></AdminLayout>;

  return (
    <AdminLayout title="Loan Details">
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-sm text-ledger-textMuted hover:text-ledger-gold mb-5 transition-colors"
      >
        <ArrowLeft size={16} /> Back to loans
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Loan summary */}
        <div className="lg:col-span-2 bg-ledger-surface border border-ledger-border rounded-xl p-6">
          <div className="flex items-start justify-between mb-5">
            <div>
              <h2 className="font-display font-semibold text-lg text-slate-50">{loan.borrower_name}</h2>
              <p className="text-ledger-textMuted text-sm figure">{loan.borrower_phone}</p>
            </div>
            <StatusBadge status={loan.status} />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-sm">
            <Metric label="Loan Amount" value={inr(loan.loan_amount)} />
            <Metric label="Total Payable" value={inr(loan.total_payable)} />
            <Metric label="Weekly Installment" value={inr(loan.weekly_installment)} />
            <Metric label="Amount Paid" value={inr(loan.amount_paid)} accent="success" />
            <Metric label="Remaining Balance" value={inr(loan.remaining_balance)} accent="danger" />
            <Metric label="Weeks Completed" value={`${loan.weeks_completed}/${loan.duration_weeks}`} />
            <Metric label="Start Date" value={fmtDate(loan.start_date)} />
            <Metric label="Next Due Date" value={fmtDate(loan.next_due_date)} />
          </div>

          <h3 className="font-display font-semibold text-slate-50 mt-8 mb-3">Payment History</h3>
          {payments.length === 0 ? (
            <p className="text-ledger-textMuted text-sm py-6 text-center">No payments recorded yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-ledger-border text-left text-ledger-textMuted">
                    <th className="py-2 font-medium">Week</th>
                    <th className="py-2 font-medium">Amount</th>
                    <th className="py-2 font-medium">Date</th>
                    <th className="py-2 font-medium">Recorded By</th>
                  </tr>
                </thead>
                <tbody>
                  {payments.map((p) => (
                    <tr key={p.id} className="border-b border-ledger-border/60">
                      <td className="py-2.5 figure text-slate-300">#{p.week_number}</td>
                      <td className="py-2.5 figure text-slate-100">{inr(p.amount)}</td>
                      <td className="py-2.5 text-slate-300">{fmtDate(p.payment_date)}</td>
                      <td className="py-2.5 text-slate-300">{p.recorded_by_name || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Record payment form */}
        <div className="bg-ledger-surface border border-ledger-border rounded-xl p-6 h-fit">
          <h3 className="font-display font-semibold text-slate-50 mb-4">Record Weekly Payment</h3>
          {loan.status === 'completed' ? (
            <p className="text-ledger-success text-sm">This loan has been fully paid. 🎉</p>
          ) : (
            <form onSubmit={handleRecordPayment} className="space-y-4">
              <Input
                label="Amount (₹)"
                type="number"
                min="1"
                step="0.01"
                required
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
              />
              <Input
                label="Note (optional)"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="e.g. Paid in cash"
              />
              {error && <p className="text-sm text-ledger-danger">{error}</p>}
              <button
                type="submit"
                disabled={saving}
                className="w-full bg-ledger-gold text-ledger-bg font-semibold py-2.5 rounded-lg hover:bg-ledger-goldSoft transition-colors disabled:opacity-60"
              >
                {saving ? 'Recording...' : 'Record Payment'}
              </button>
            </form>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}

function Metric({ label, value, accent }) {
  const color = accent === 'success' ? 'text-ledger-success' : accent === 'danger' ? 'text-ledger-danger' : 'text-slate-100';
  return (
    <div>
      <p className="text-ledger-textMuted text-xs mb-1">{label}</p>
      <p className={`figure font-semibold ${color}`}>{value}</p>
    </div>
  );
}
