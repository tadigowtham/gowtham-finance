import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Landmark, Phone, Lock } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import Input from '../components/Input';

export default function Login() {
  const { login, loading } = useAuth();
  const navigate = useNavigate();
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const user = await login(phone, password);
      toast.success(`Welcome back, ${user.name.split(' ')[0]}!`);
      navigate(user.role === 'admin' ? '/admin/dashboard' : '/my-account');
    } catch (err) {
      const msg = err.response?.data?.message || 'Login failed. Please try again.';
      setError(msg);
      toast.error(msg);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-ledger-bg px-4">
      <div className="w-full max-w-md">
        <div className="flex flex-col items-center mb-8">
          <div className="p-3 rounded-xl bg-ledger-gold/10 text-ledger-gold mb-3">
            <Landmark size={28} />
          </div>
          <h1 className="font-display font-bold text-2xl text-slate-50">Gowtham Finance</h1>
          <p className="text-ledger-textMuted text-sm mt-1">Loan Management System</p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="bg-ledger-surface border border-ledger-border rounded-xl p-6 md:p-8 space-y-5"
        >
          <div className="relative">
            <Phone className="absolute left-3 top-[38px] text-ledger-textMuted" size={16} />
            <Input
              label="Phone number"
              type="tel"
              placeholder="10-digit phone number"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="pl-9"
              required
            />
          </div>

          <div className="relative">
            <Lock className="absolute left-3 top-[38px] text-ledger-textMuted" size={16} />
            <Input
              label="Password"
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="pl-9"
              required
            />
          </div>

          {error && <p className="text-sm text-ledger-danger">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-ledger-gold text-ledger-bg font-semibold py-2.5 rounded-lg hover:bg-ledger-goldSoft transition-colors disabled:opacity-60"
          >
            {loading ? 'Signing in...' : 'Sign in'}
          </button>

          <p className="text-xs text-center text-ledger-textMuted">
            Borrowers: use the phone number and password provided by your loan officer.
          </p>
        </form>
      </div>
    </div>
  );
}
