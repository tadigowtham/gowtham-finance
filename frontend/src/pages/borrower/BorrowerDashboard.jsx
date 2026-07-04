import { useEffect, useState, useCallback } from 'react';
import { LogOut, Landmark, CalendarClock } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import Loader from '../../components/Loader';
import StatusBadge from '../../components/StatusBadge';

const inr = (n) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n || 0);
const fmtDate = (d) =>
  d ? new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';

export default function BorrowerDashboard() {
  const { user, logout } = useAuth();
  const [loans, setLoans] = useState([]);
  const [selectedLoan, setSelectedLoan] = useState(null);
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchLoans = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/loans');
      setLoans(res.data.data);
      if (res.data.data.length > 0) {
        setSelectedLoan(res.data.data[0]);
      }
    } catch (err) {
      toast.error('Failed to load your loan information.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchLoans(); }, [fetchLoans]);

  useEffect(() => {
    if (!selectedLoan) return;
    api
      .get(`/payments/${selectedLoan.id}`)
      .then((res) => setPayments(res.data.data))
      .catch(() => toast.error('Failed to load payment history.'));
  }, [selectedLoan]);

  if (loading) return <div className="min-h-screen bg-ledger-bg"><Loader full /></div>;

  return (
    <div className="min-h-screen bg-ledger-bg">
      <header className="flex items-center justify-between px-4 md:px-8 py-4 border-b border-ledger-border">
        <div>
          <p className="font-display font-bold text-ledger-gold">Gowtham Finance</p>
          <p className="text-xs text-ledger-textMuted">My Account</p>
        </div>
        <button
          onClick={logout}
          className="flex items-center gap-2 text-sm text-ledger-danger hover:text-red-400 transition-colors"
        >
          <LogOut size={16} /> Sign out
        </button>
      </header>

      <main className="max-w-4xl mx-auto p-4 md:p-8">
        <div className="bg-ledger-surface border border-ledger-border rounded-xl p-6 mb-6">
          <h2 className="font-display font-semibold text-xl text-slate-50">{user?.name}</h2>
          <p className="text-ledger-textMuted text-sm figure">{user?.phone}</p>
        </div>

        {loans.length === 0 ? (
          <div className="bg-ledger-surface border border-ledger-border rounded-xl p-10 text-center">
            <Landmark className="mx-auto text-ledger-textMuted mb-3" size={32} />
            <p className="text-ledger-textMuted">You don't have any loans yet.</p>
          </div>
        ) : (
          <>
            {loans.length > 1 && (
              <div className="flex gap-2 mb-4 overflow-x-auto">
                {loans.map((l) => (
                  <button
                    key={l.id}
                    onClick={() => setSelectedLoan(l)}
                    className={`px-4 py-2 rounded-lg text-sm whitespace-nowrap border transition-colors ${
                      selectedLoan?.id === l.id
                        ? 'bg-ledger-gold/15 border-ledger-gold text-ledger-gold'
                        : 'border-ledger-border text-slate-300'
                    }`}
                  >
                    Loan #{l.id} — {inr(l.loan_amount)}
                  </button>
                ))}
              </div>
            )}

            {selectedLoan && (
              <>
                <div className="bg-ledger-surface border border-ledger-border rounded-xl p-6 mb-6">
                  <div className="flex items-center justify-between mb-5">
                    <h3 className="font-display font-semibold text-slate-50">Loan Summary</h3>
                    <StatusBadge status={selectedLoan.status} />
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-5 text-sm">
                    <Metric label="Loan Amount" value={inr(selectedLoan.loan_amount)} />
                    <Metric label="Total Payable" value={inr(selectedLoan.total_payable)} />
                    <Metric label="Weekly Installment" value={inr(selectedLoan.weekly_installment)} />
                    <Metric label="Weeks Completed" value={`${selectedLoan.weeks_completed}/${selectedLoan.duration_weeks}`} />
                    <Metric label="Remaining Weeks" value={selectedLoan.duration_weeks - selectedLoan.weeks_completed} />
                    <Metric label="Amount Paid" value={inr(selectedLoan.amount_paid)} accent="success" />
                    <Metric label="Remaining Amount" value={inr(selectedLoan.remaining_balance)} accent="danger" />
                    <Metric label="Next Due Date" value={fmtDate(selectedLoan.next_due_date)} />
                  </div>

                  {selectedLoan.status !== 'completed' && (
                    <div className="mt-5 flex items-center gap-2 text-xs text-ledger-textMuted bg-ledger-bg border border-ledger-border rounded-lg px-3 py-2 w-fit">
                      <CalendarClock size={14} />
                      Your next payment of {inr(selectedLoan.weekly_installment)} is due on {fmtDate(selectedLoan.next_due_date)}.
                    </div>
                  )}
                </div>

                <div className="bg-ledger-surface border border-ledger-border rounded-xl p-6">
                  <h3 className="font-display font-semibold text-slate-50 mb-4">Payment History</h3>
                  {payments.length === 0 ? (
                    <p className="text-ledger-textMuted text-sm text-center py-6">No payments recorded yet.</p>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="border-b border-ledger-border text-left text-ledger-textMuted">
                            <th className="py-2 font-medium">Week</th>
                            <th className="py-2 font-medium">Amount</th>
                            <th className="py-2 font-medium">Date</th>
                          </tr>
                        </thead>
                        <tbody>
                          {payments.map((p) => (
                            <tr key={p.id} className="border-b border-ledger-border/60">
                              <td className="py-2.5 figure text-slate-300">#{p.week_number}</td>
                              <td className="py-2.5 figure text-slate-100">{inr(p.amount)}</td>
                              <td className="py-2.5 text-slate-300">{fmtDate(p.payment_date)}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </>
            )}
          </>
        )}
      </main>
    </div>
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
