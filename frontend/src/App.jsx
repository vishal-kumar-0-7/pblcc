import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import Layout from './components/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Medicines from './pages/Medicines';
import Stock from './pages/Stock';
import Expiry from './pages/Expiry';
import Alerts from './pages/Alerts';
import Billing from './pages/Billing';
import Suppliers from './pages/Suppliers';
import Reminders from './pages/Reminders';
import Marketplace from './pages/Marketplace';
import Shortage from './pages/Shortage';
import Users from './pages/Users';
import Analytics from './pages/Analytics';
import './index.css';

// Redirect to login if not authenticated
const Protected = ({ children, adminOnly = false }) => {
  const { user, loading, isAdmin } = useAuth();
  if (loading) return <div className="loading-screen">Loading…</div>;
  if (!user) return <Navigate to="/login" replace />;
  if (adminOnly && !isAdmin) return <Navigate to="/" replace />;
  return children;
};

export default function App() {
  return (
    <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <AuthProvider>
        <ToastProvider>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/" element={<Protected><Layout /></Protected>}>
              <Route index element={<Dashboard />} />
              <Route path="medicines"    element={<Medicines />} />
              <Route path="stock"        element={<Stock />} />
              <Route path="expiry"       element={<Expiry />} />
              <Route path="alerts"       element={<Alerts />} />
              <Route path="billing"      element={<Billing />} />
              <Route path="suppliers"    element={<Suppliers />} />
              <Route path="reminders"    element={<Reminders />} />
              <Route path="marketplace"  element={<Marketplace />} />
              <Route path="shortage"     element={<Shortage />} />
              <Route path="users"        element={<Protected adminOnly><Users /></Protected>} />
              <Route path="analytics"    element={<Analytics />} />
            </Route>
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </ToastProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
