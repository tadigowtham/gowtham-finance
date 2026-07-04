import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import ProtectedRoute from './routes/ProtectedRoute';

import Login from './pages/Login';
import Dashboard from './pages/admin/Dashboard';
import Borrowers from './pages/admin/Borrowers';
import BorrowerDetail from './pages/admin/BorrowerDetail';
import Loans from './pages/admin/Loans';
import LoanDetail from './pages/admin/LoanDetail';
import Payments from './pages/admin/Payments';
import BorrowerDashboard from './pages/borrower/BorrowerDashboard';

function HomeRedirect() {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  return <Navigate to={user.role === 'admin' ? '/admin/dashboard' : '/my-account'} replace />;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: '#111A2E',
              color: '#F1F5F9',
              border: '1px solid #22304F',
            },
          }}
        />
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/" element={<HomeRedirect />} />

          {/* Admin routes */}
          <Route
            path="/admin/dashboard"
            element={<ProtectedRoute allowedRoles={['admin']}><Dashboard /></ProtectedRoute>}
          />
          <Route
            path="/admin/borrowers"
            element={<ProtectedRoute allowedRoles={['admin']}><Borrowers /></ProtectedRoute>}
          />
          <Route
            path="/admin/borrowers/:id"
            element={<ProtectedRoute allowedRoles={['admin']}><BorrowerDetail /></ProtectedRoute>}
          />
          <Route
            path="/admin/loans"
            element={<ProtectedRoute allowedRoles={['admin']}><Loans /></ProtectedRoute>}
          />
          <Route
            path="/admin/loans/:id"
            element={<ProtectedRoute allowedRoles={['admin']}><LoanDetail /></ProtectedRoute>}
          />
          <Route
            path="/admin/payments"
            element={<ProtectedRoute allowedRoles={['admin']}><Payments /></ProtectedRoute>}
          />

          {/* Borrower route */}
          <Route
            path="/my-account"
            element={<ProtectedRoute allowedRoles={['borrower']}><BorrowerDashboard /></ProtectedRoute>}
          />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
