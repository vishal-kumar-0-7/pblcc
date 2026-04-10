import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { login } = useAuth();
  const navigate  = useNavigate();
  const [form,     setForm]    = useState({ email: 'admin@pharmacore.in', password: 'admin123' });
  const [loading,  setLoading] = useState(false);
  const [error,    setError]   = useState('');

  const fill = (email, password) => setForm({ email, password });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true); setError('');
    try {
      await login(form.email, form.password);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div id="login-screen">
      <div className="login-bg-grid" />
      <div className="login-bg-glow" />
      <div className="login-card">
        <div className="login-brand">
          <div className="brand-mark">
            <svg viewBox="0 0 24 24" fill="white" width="22" height="22"><path d="M19 3H5a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2V5a2 2 0 00-2-2zm-7 3a3 3 0 110 6 3 3 0 010-6zm-4 10a4 4 0 018 0H8z"/></svg>
          </div>
          <span className="brand-name">Pharma<em>Core</em></span>
        </div>

        <h2>Sign in to your workspace</h2>
        <p className="sub">Pharmacy Management System v2.0</p>

        {error && (
          <div style={{ background: 'var(--redbg)', border: '1px solid var(--red)', borderRadius: 'var(--r)', padding: '10px 14px', fontSize: 13, color: 'var(--red2)', marginBottom: 16 }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="fgroup">
            <label>Email address</label>
            <input type="email" value={form.email} onChange={e => setForm(p => ({ ...p, email: e.target.value }))} placeholder="admin@pharmacore.in" required />
          </div>
          <div className="fgroup">
            <label>Password</label>
            <input type="password" value={form.password} onChange={e => setForm(p => ({ ...p, password: e.target.value }))} placeholder="••••••••" required />
          </div>
          <button className="btn-login" type="submit" disabled={loading}>
            {loading ? 'Signing in…' : 'Sign in'}
          </button>
        </form>

        <div className="login-hints">
          <div className="hint-card h-admin" onClick={() => fill('admin@pharmacore.in','admin123')}>
            <div className="hint-role">Admin</div>
            <div className="hint-cred">admin123</div>
          </div>
          <div className="hint-card h-pharm" onClick={() => fill('pharma@pharmacore.in','pharm123')}>
            <div className="hint-role">Pharmacist</div>
            <div className="hint-cred">pharm123</div>
          </div>
          <div className="hint-card h-staff" onClick={() => fill('staff@pharmacore.in','staff123')}>
            <div className="hint-role">Staff</div>
            <div className="hint-cred">staff123</div>
          </div>
        </div>
      </div>
    </div>
  );
}
