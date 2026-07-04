import { useEffect, useState } from 'react';
import { Users, Landmark, Wallet, TrendingUp, AlertCircle, Banknote } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import toast from 'react-hot-toast';
import api from '../../api/axios';
import AdminLayout from '../../components/AdminLayout';
import StatCard from '../../components/StatCard';
import Loader from '../../components/Loader';

const inr = (n) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(
    n || 0
  );

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await api.get('/dashboard');
        setStats(res.data.data);
      } catch (err) {
        toast.error('Failed to load dashboard data.');
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) return <AdminLayout title="Dashboard"><Loader full /></AdminLayout>;
  if (!stats) return <AdminLayout title="Dashboard"><p className="text-ledger-textMuted">No data available.</p></AdminLayout>;

  const pieData = [
    { name: 'Collected', value: stats.totalCollected },
    { name: 'Remaining', value: stats.remainingBalance },
  ];
  const COLORS = ['#D4AF37', '#22304F'];

  return (
    <AdminLayout title="Dashboard">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
        <StatCard label="Total Borrowers" value={stats.totalBorrowers} icon={Users} accent="teal" />
        <StatCard label="Active Loans" value={stats.activeLoans} icon={Landmark} accent="gold" />
        <StatCard label="Overdue Loans" value={stats.overdueLoans} icon={AlertCircle} accent="danger" />
        <StatCard label="Total Money Lent" value={inr(stats.totalMoneyLent)} icon={Banknote} accent="gold" />
        <StatCard label="Total Collected" value={inr(stats.totalCollected)} icon={Wallet} accent="success" />
        <StatCard label="Remaining Balance" value={inr(stats.remainingBalance)} icon={TrendingUp} accent="teal" />
      </div>

      <div className="bg-ledger-surface border border-ledger-border rounded-xl p-6">
        <h3 className="font-display font-semibold text-slate-50 mb-4">Collection Overview</h3>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={pieData}
                dataKey="value"
                innerRadius={60}
                outerRadius={100}
                paddingAngle={3}
              >
                {pieData.map((entry, index) => (
                  <Cell key={entry.name} fill={COLORS[index]} />
                ))}
              </Pie>
              <Tooltip
                formatter={(value) => inr(value)}
                contentStyle={{ background: '#111A2E', border: '1px solid #22304F', borderRadius: 8 }}
              />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
    </AdminLayout>
  );
}
