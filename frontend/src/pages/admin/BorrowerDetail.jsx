import { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../api/axios';
import AdminLayout from '../../components/AdminLayout';
import Loader from '../../components/Loader';
import StatusBadge from '../../components/StatusBadge';

const inr = (n) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n || 0);

export default function BorrowerDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [borrower, setBorrower] = useState(null);
  const [loans, setLoans] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      const [bRes, lRes] = await Promise.all([
        api.get(`/borrowers/${id}`),
        api.get('/loans', { params: { search: '', limit: 50 } }),
      ]);
      setBorrower(bRes.data.data);
      setLoans(lRes.data.data.filter((l) => Number(l.borrower_id) === Number(id)));
    } catch (err) {
      toast.error('Failed to load borrower.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  if (loading) return <AdminLayout title="Borrower Details"><Loader full /></AdminLayout>;
  if (!borrower) return <AdminLayout title="Borrower Details"><p className="text-ledger-textMuted">Not found.</p></AdminLayout>;

  return (
    <AdminLayout title="Borrower Details">
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-sm text-ledger-textMuted hover:text-ledger-gold mb-5 transition-colors"
      >
        <ArrowLeft size={16} /> Back to borrowers
      </button>

      <div className="bg-ledger-surface border border-ledger-border rounded-xl p-6 mb-5">
        <h2 className="font-display font-semibold text-lg text-slate-50">{borrower.name}</h2>
        <p className="text-ledger-textMuted text-sm figure">{borrower.phone}</p>
        {borrower.email && <p className="text-ledger-textMuted text-sm">{borrower.email}</p>}
        {borrower.address && <p className="text-ledger-textMuted text-sm mt-1">{borrower.address}</p>}
      </div>

      <h3 className="font-display font-semibold text-slate-50 mb-3">Loans</h3>
      {loans.length === 0 ? (
        <p className="text-ledger-textMuted text-sm">No loans issued to this borrower yet.</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {loans.map((l) => (
            <button
              key={l.id}
              onClick={() => navigate(`/admin/loans/${l.id}`)}
              className="text-left bg-ledger-surface border border-ledger-border rounded-xl p-5 hover:border-ledger-gold/40 transition-colors"
            >
              <div className="flex items-center justify-between mb-3">
                <span className="figure font-semibold text-slate-100">{inr(l.loan_amount)}</span>
                <StatusBadge status={l.status} />
              </div>
              <p className="text-ledger-textMuted text-xs">
                {l.weeks_completed}/{l.duration_weeks} weeks paid · Remaining {inr(l.remaining_balance)}
              </p>
            </button>
          ))}
        </div>
      )}
    </AdminLayout>
  );
}
