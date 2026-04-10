import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const NavItem = ({ to, icon, label, badge }) => {
  const location = useLocation();
  const navigate  = useNavigate();
  const active = location.pathname === to || (to !== '/' && location.pathname.startsWith(to));
  return (
    <div className={`nav-item${active ? ' active' : ''}`} onClick={() => navigate(to)}>
      <svg viewBox="0 0 24 24" fill="currentColor" dangerouslySetInnerHTML={{ __html: icon }} />
      {label}
      {badge ? <span className="nav-nbadge">{badge}</span> : null}
    </div>
  );
};

export default function Layout() {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();

  const initials = user?.name?.split(' ').map(w => w[0]).slice(0,2).join('').toUpperCase() || 'U';
  const avatarStyle = {
    admin:      { background: 'var(--purplebg)', color: 'var(--purple2)' },
    pharmacist: { background: 'var(--greenbg)',  color: 'var(--green2)'  },
    staff:      { background: 'var(--amberbg)',  color: 'var(--amber2)'  },
  }[user?.role] || {};

  return (
    <div className="shell">
      {/* ── Sidebar ── */}
      <nav className="sidebar">
        {/* Brand */}
        <div className="sb-brand">
          <div className="sb-brandmark">
            <svg viewBox="0 0 24 24" fill="white" width="15" height="15"><path d="M19 3H5a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2V5a2 2 0 00-2-2zm-7 3a3 3 0 110 6 3 3 0 010-6zm-4 10a4 4 0 018 0H8z"/></svg>
          </div>
          <span className="sb-brandname">Pharma<em>Core</em></span>
        </div>

        {/* User */}
        <div className="sb-user">
          <div className="sb-avatar" style={avatarStyle}>{initials}</div>
          <div>
            <div className="sb-uname">{user?.name}</div>
            <div className="sb-urole">
              <span className={`rbadge rb-${user?.role}`}>{user?.role}</span>
            </div>
          </div>
        </div>

        {/* Nav */}
        <div className="sb-nav">
          <div className="sb-section">Overview</div>
          <NavItem to="/" icon='<path d="M3 3h8v8H3zm0 10h8v8H3zm10-10h8v8h-8zm0 10h8v8h-8z"/>' label="Dashboard" />

          <div className="sb-section">Inventory</div>
          <NavItem to="/medicines"  icon='<path d="M19 3H5a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2V5a2 2 0 00-2-2zM9 17H7v-7h2v7zm4 0h-2V7h2v10zm4 0h-2v-4h2v4z"/>' label="Medicine Inventory" />
          <NavItem to="/stock"      icon='<path d="M20 8h-2.81c-.45-.78-1.07-1.45-1.82-1.96L17 4.41 15.59 3l-2.17 2.17C13 5.06 12.51 5 12 5s-1-.06-1.41-.17L8.41 3 7 4.41l1.62 1.63C7.88 6.55 7.26 7.22 6.81 8H4v2h2.09c-.05.33-.09.66-.09 1v1H4v2h2v1c0 .34.04.67.09 1H4v2h2.81c1.04 1.79 2.97 3 5.19 3s4.15-1.21 5.19-3H20v-2h-2.09c.05-.33.09-.66.09-1v-1h2v-2h-2v-1c0-.34-.04-.67-.09-1H20V8z"/>' label="Stock Management" />
          <NavItem to="/expiry"     icon='<path d="M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zm.5-13H11v6l5.25 3.15.75-1.23-4.5-2.67z"/>' label="Expiry Tracking" />
          <NavItem to="/alerts"     icon='<path d="M12 22c1.1 0 2-.9 2-2h-4c0 1.1.9 2 2 2zm6-6v-5c0-3.07-1.64-5.64-4.5-6.32V4c0-.83-.67-1.5-1.5-1.5s-1.5.67-1.5 1.5v.68C7.63 5.36 6 7.92 6 11v5l-2 2v1h16v-1l-2-2z"/>' label="Smart Alerts" badge="!" />

          <div className="sb-section">Operations</div>
          <NavItem to="/billing"    icon='<path d="M20 4H4c-1.11 0-1.99.89-1.99 2L2 18c0 1.11.89 2 2 2h16c1.11 0 2-.89 2-2V6c0-1.11-.89-2-2-2zm0 14H4v-6h16v6zm0-10H4V6h16v2z"/>' label="Billing" />
          <NavItem to="/suppliers"  icon='<path d="M20 8h-3V4H3c-1.1 0-2 .9-2 2v11h2c0 1.66 1.34 3 3 3s3-1.34 3-3h6c0 1.66 1.34 3 3 3s3-1.34 3-3h2v-5l-3-4zm-.5 1.5l1.96 2.5H17V9.5h2.5zM6 18c-.55 0-1-.45-1-1s.45-1 1-1 1 .45 1 1-.45 1-1 1zm2.22-3c-.55-.61-1.33-1-2.22-1s-1.67.39-2.22 1H3V6h12v9H8.22zM18 18c-.55 0-1-.45-1-1s.45-1 1-1 1 .45 1 1-.45 1-1 1z"/>' label="Suppliers" />
          <NavItem to="/reminders"  icon='<path d="M20 2H4c-1.1 0-1.99.9-1.99 2L2 22l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm-2 12H6v-2h12v2zm0-3H6V9h12v2zm0-3H6V6h12v2z"/>' label="Patient Reminders" />

          <div className="sb-section">Marketplace</div>
          <NavItem to="/marketplace" icon='<path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4zm0 4l5 2.18V11c0 3.5-2.33 6.79-5 7.93C9.33 17.79 7 14.5 7 11V7.18L12 5z"/>' label="Expiry Marketplace" />
          <NavItem to="/shortage"    icon='<path d="M15.5 14h-.79l-.28-.27C15.41 12.59 16 11.11 16 9.5 16 5.91 13.09 3 9.5 3S3 5.91 3 9.5 5.91 16 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"/>' label="Shortage Network" />

          {isAdmin && (
            <>
              <div className="sb-section">Admin</div>
              <NavItem to="/users"     icon='<path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z"/>' label="User Management" />
              <NavItem to="/analytics" icon='<path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zM9 17H7v-7h2v7zm4 0h-2V7h2v10zm4 0h-2v-4h2v4z"/>' label="Analytics" />
            </>
          )}
        </div>

        <div className="sb-bottom">
          <button className="btn-logout" onClick={() => { logout(); navigate('/login'); }}>
            <svg viewBox="0 0 24 24" fill="currentColor" width="13" height="13"><path d="M17 7l-1.41 1.41L18.17 11H8v2h10.17l-2.58 2.58L17 17l5-5zM4 5h8V3H4c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h8v-2H4V5z"/></svg>
            Sign out
          </button>
        </div>
      </nav>

      {/* ── Main Content ── */}
      <main className="main">
        <Outlet />
      </main>
    </div>
  );
}
