import { useEffect, useState, useCallback } from 'react';
import { Plus, Search, Pencil, Trash2, Eye } from 'lucide-react';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import api from '../../api/axios';
import AdminLayout from '../../components/AdminLayout';
import Modal from '../../components/Modal';
import ConfirmDialog from '../../components/ConfirmDialog';
import Input from '../../components/Input';
import Loader from '../../components/Loader';
import Pagination from '../../components/Pagination';

const emptyForm = { name: '', phone: '', email: '', address: '', password: '' };

export default function Borrowers() {
  const navigate = useNavigate();
  const [borrowers, setBorrowers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchBorrowers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/borrowers', { params: { search, page, limit: 8 } });
      setBorrowers(res.data.data);
      setTotalPages(res.data.pagination.totalPages || 1);
    } catch (err) {
      toast.error('Failed to load borrowers.');
    } finally {
      setLoading(false);
    }
  }, [search, page]);

  useEffect(() => {
    const t = setTimeout(fetchBorrowers, 300); // debounce search
    return () => clearTimeout(t);
  }, [fetchBorrowers]);

  const openCreate = () => {
    setEditingId(null);
    setForm(emptyForm);
    setFormError('');
    setModalOpen(true);
  };

  const openEdit = (b) => {
    setEditingId(b.id);
    setForm({ name: b.name, phone: b.phone, email: b.email || '', address: b.address || '', password: '' });
    setFormError('');
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFormError('');
    try {
      if (editingId) {
        const payload = { ...form };
        if (!payload.password) delete payload.password;
        await api.put(`/borrowers/${editingId}`, payload);
        toast.success('Borrower updated successfully.');
      } else {
        await api.post('/borrowers', form);
        toast.success('Borrower added successfully.');
      }
      setModalOpen(false);
      fetchBorrowers();
    } catch (err) {
      const msg = err.response?.data?.message || 'Something went wrong.';
      setFormError(msg);
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await api.delete(`/borrowers/${deleteTarget.id}`);
      toast.success('Borrower deleted.');
      setDeleteTarget(null);
      fetchBorrowers();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete borrower.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <AdminLayout title="Borrowers">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-ledger-textMuted" size={16} />
          <input
            placeholder="Search by name or phone..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="w-full bg-ledger-surface border border-ledger-border rounded-lg pl-9 pr-3 py-2.5 text-sm text-slate-100 placeholder:text-ledger-textMuted focus:border-ledger-gold outline-none"
          />
        </div>
        <button
          onClick={openCreate}
          className="flex items-center justify-center gap-2 bg-ledger-gold text-ledger-bg font-semibold px-4 py-2.5 rounded-lg hover:bg-ledger-goldSoft transition-colors text-sm"
        >
          <Plus size={16} /> Add Borrower
        </button>
      </div>

      <div className="bg-ledger-surface border border-ledger-border rounded-xl overflow-hidden">
        {loading ? (
          <Loader full />
        ) : borrowers.length === 0 ? (
          <p className="text-center text-ledger-textMuted py-16">No borrowers found.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-ledger-border text-left text-ledger-textMuted">
                  <th className="px-5 py-3 font-medium">Name</th>
                  <th className="px-5 py-3 font-medium">Phone</th>
                  <th className="px-5 py-3 font-medium">Email</th>
                  <th className="px-5 py-3 font-medium">Status</th>
                  <th className="px-5 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {borrowers.map((b) => (
                  <tr key={b.id} className="border-b border-ledger-border/60 hover:bg-ledger-surface2/50">
                    <td className="px-5 py-3 text-slate-100 font-medium">{b.name}</td>
                    <td className="px-5 py-3 text-slate-300 figure">{b.phone}</td>
                    <td className="px-5 py-3 text-slate-300">{b.email || '—'}</td>
                    <td className="px-5 py-3">
                      <span
                        className={`px-2 py-1 rounded-full text-xs border ${
                          b.is_active
                            ? 'bg-ledger-success/10 text-ledger-success border-ledger-success/30'
                            : 'bg-slate-500/10 text-slate-400 border-slate-500/30'
                        }`}
                      >
                        {b.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex items-center justify-end gap-3">
                        <button
                          title="View"
                          onClick={() => navigate(`/admin/borrowers/${b.id}`)}
                          className="text-ledger-textMuted hover:text-ledger-teal transition-colors"
                        >
                          <Eye size={16} />
                        </button>
                        <button
                          title="Edit"
                          onClick={() => openEdit(b)}
                          className="text-ledger-textMuted hover:text-ledger-gold transition-colors"
                        >
                          <Pencil size={16} />
                        </button>
                        <button
                          title="Delete"
                          onClick={() => setDeleteTarget(b)}
                          className="text-ledger-textMuted hover:text-ledger-danger transition-colors"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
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

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editingId ? 'Edit Borrower' : 'Add Borrower'}>
        <form onSubmit={handleSave} className="space-y-4">
          <Input label="Full name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <Input
            label="Phone number"
            required
            pattern="\d{10}"
            title="10-digit phone number"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
          />
          <Input label="Email (optional)" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          <Input label="Address (optional)" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
          <Input
            label={editingId ? 'New password (leave blank to keep unchanged)' : 'Password'}
            type="password"
            required={!editingId}
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
          />
          {formError && <p className="text-sm text-ledger-danger">{formError}</p>}
          <button
            type="submit"
            disabled={saving}
            className="w-full bg-ledger-gold text-ledger-bg font-semibold py-2.5 rounded-lg hover:bg-ledger-goldSoft transition-colors disabled:opacity-60"
          >
            {saving ? 'Saving...' : editingId ? 'Update Borrower' : 'Add Borrower'}
          </button>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Delete borrower?"
        message={`This will permanently remove ${deleteTarget?.name} and all their loan records. This cannot be undone.`}
        confirmLabel="Delete"
      />
    </AdminLayout>
  );
}
