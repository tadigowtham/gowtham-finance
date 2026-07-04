import { useEffect, useState, useCallback } from 'react';
import { Search } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../../api/axios';
import AdminLayout from '../../components/AdminLayout';
import Loader from '../../components/Loader';
import StatusBadge from '../../components/StatusBadge';
import Pagination from '../../components/Pagination';

const inr = (n) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n || 0);
const fmtDate = (d) => (d ? new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—');

export default function Payments() {
  const navigate = useNavigate();
  const [loans, setLoans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const fetchLoans = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/loans', { params: { search, status: 'active', page, limit: 8 } });
      setLoans(res.data.data);
      setTotalPages(res.data.pagination.totalPages || 1);
    } catch (err) {
      toast.error('Failed to load loans.');
    } finally {
      setLoading(false);
    }
  }, [search, page]);

  useEffect(() => {
    const t = setTimeout(fetchLoans, 300);
    return () => clearTimeout(t);
  }, [fetchLoans]);

  return (
    <AdminLayout title="Payments">
      <p className="text-ledger-textMuted text-sm mb-5">
        Select an active loan below to record this week's payment or review its full payment history.
      </p>

      <div className="relative w-full sm:w-80 mb-5">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-ledger-textMuted" size={16} />
        <input
          placeholder="Search active loans by borrower..."
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          className="w-full bg-ledger-surface border border-ledger-border rounded-lg pl-9 pr-3 py-2.5 text-sm text-slate-100 placeholder:text-ledger-textMuted focus:border-ledger-gold outline-none"
        />
      </div>

      <div className="bg-ledger-surface border border-ledger-border rounded-xl overflow-hidden">
        {loading ? (
          <Loader full />
        ) : loans.length === 0 ? (
          <p className="text-center text-ledger-textMuted py-16">No active loans found.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-ledger-border text-left text-ledger-textMuted">
                  <th className="px-5 py-3 font-medium">Borrower</th>
                  <th className="px-5 py-3 font-medium">Weekly Due</th>
                  <th className="px-5 py-3 font-medium">Next Due Date</th>
                  <th className="px-5 py-3 font-medium">Remaining</th>
                  <th className="px-5 py-3 font-medium">Status</th>
                  <th className="px-5 py-3 font-medium text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                {loans.map((l) => (
                  <tr key={l.id} className="border-b border-ledger-border/60 hover:bg-ledger-surface2/50">
                    <td className="px-5 py-3">
                      <p className="text-slate-100 font-medium">{l.borrower_name}</p>
                      <p className="text-ledger-textMuted text-xs figure">{l.borrower_phone}</p>
                    </td>
                    <td className="px-5 py-3 figure text-slate-200">{inr(l.weekly_installment)}</td>
                    <td className="px-5 py-3 text-slate-300">{fmtDate(l.next_due_date)}</td>
                    <td className="px-5 py-3 figure text-slate-200">{inr(l.remaining_balance)}</td>
                    <td className="px-5 py-3"><StatusBadge status={l.status} /></td>
                    <td className="px-5 py-3 text-right">
                      <button
                        onClick={() => navigate(`/admin/loans/${l.id}`)}
                        className="text-ledger-gold text-sm font-medium hover:underline"
                      >
                        Record payment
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
    </AdminLayout>
  );
}
