import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Users, Landmark, Wallet, LogOut, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const links = [
  { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/admin/borrowers', label: 'Borrowers', icon: Users },
  { to: '/admin/loans', label: 'Loans', icon: Landmark },
  { to: '/admin/payments', label: 'Payments', icon: Wallet },
];

export default function Sidebar({ open, onClose }) {
  const { logout, user } = useAuth();

  return (
    <>
      {/* Mobile overlay */}
      {open && (
        <div
          className="fixed inset-0 bg-black/60 z-30 md:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed md:static top-0 left-0 h-full w-64 bg-ledger-surface border-r border-ledger-border z-40
        flex flex-col transition-transform duration-200
        ${open ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0`}
      >
        <div className="flex items-center justify-between px-6 py-5 border-b border-ledger-border">
          <div>
            <p className="font-display font-bold text-lg text-ledger-gold leading-tight">
              Gowtham Finance
            </p>
            <p className="text-xs text-ledger-textMuted">Loan Management</p>
          </div>
          <button className="md:hidden text-ledger-textMuted" onClick={onClose} aria-label="Close menu">
            <X size={20} />
          </button>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1">
          {links.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-ledger-gold/15 text-ledger-gold'
                    : 'text-slate-300 hover:bg-ledger-surface2 hover:text-white'
                }`
              }
            >
              <Icon size={18} />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="px-4 py-4 border-t border-ledger-border">
          <div className="mb-3">
            <p className="text-sm font-medium text-slate-200 truncate">{user?.name}</p>
            <p className="text-xs text-ledger-textMuted">Administrator</p>
          </div>
          <button
            onClick={logout}
            className="flex items-center gap-2 text-sm text-ledger-danger hover:text-red-400 transition-colors"
          >
            <LogOut size={16} /> Sign out
          </button>
        </div>
      </aside>
    </>
  );
}
