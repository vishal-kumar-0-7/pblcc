import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [data,    setData]    = useState(null);
  const [loading, setLoading] = useState(true);

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  useEffect(() => {
    api.get('/analytics/dashboard')
      .then(r => setData(r.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const fmt = (n) => n >= 1000 ? `₹${(n/1000).toFixed(1)}K` : `₹${n?.toFixed(0) || 0}`;

  return (
    <div className="page">
      <div className="ph">
        <div className="ph-row">
          <div>
            <h1>Dashboard</h1>
            <p>{greeting}, {user?.name?.split(' ')[0]} — here's your pharmacy overview</p>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button className="btn btn-ghost btn-sm" onClick={() => navigate('/alerts')}>View Alerts</button>
            <button className="btn btn-acc btn-sm"   onClick={() => navigate('/medicines')}>+ Add Medicine</button>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="empty"><div className="spinner" style={{ width: 24, height: 24 }} /></div>
      ) : (
        <>
          <div className="stats">
            <div className="sc blue">
              <div className="sc-label">Total Medicines</div>
              <div className="sc-val blue">{data?.inventory?.totalMedicines ?? '—'}</div>
              <div className="sc-sub">{data?.inventory?.outOfStock} out of stock</div>
            </div>
            <div className="sc green">
              <div className="sc-label">Today's Revenue</div>
              <div className="sc-val green">{fmt(data?.today?.revenue)}</div>
              <div className="sc-sub">{data?.today?.bills} bills today</div>
            </div>
            <div className="sc amber">
              <div className="sc-label">Low Stock</div>
              <div className="sc-val amber">{data?.inventory?.lowStock ?? '—'}</div>
              <div className="sc-sub">Needs reorder</div>
            </div>
            <div className="sc red">
              <div className="sc-label">Expiring Soon</div>
              <div className="sc-val red">{data?.inventory?.expiringSoon ?? '—'}</div>
              <div className="sc-sub">Within 30 days</div>
            </div>
          </div>

          <div className="grid2">
            {/* Top Selling */}
            <div className="card">
              <div className="card-hdr"><span className="card-title">Top Selling Medicines</span><span style={{ fontSize: 11, color: 'var(--text3)' }}>This Month</span></div>
              <div className="card-body">
                {data?.topSelling?.length ? (
                  <div className="chart-bar-wrap">
                    {data.topSelling.map((m, i) => {
                      const colors = ['var(--accent)','var(--green)','var(--teal)','var(--purple)','var(--amber)','var(--red)'];
                      const max = data.topSelling[0].qty;
                      return (
                        <div key={i} className="cbar-row">
                          <span className="cbar-label">{m.name.split(' ').slice(0,2).join(' ')}</span>
                          <div className="cbar-track"><div className="cbar-fill" style={{ width: `${(m.qty/max)*100}%`, background: colors[i % colors.length] }} /></div>
                          <span className="cbar-val">{m.qty} units</span>
                        </div>
                      );
                    })}
                  </div>
                ) : <div className="empty">No sales data yet</div>}
              </div>
            </div>

            {/* Revenue 7 days */}
            <div className="card">
              <div className="card-hdr"><span className="card-title">Revenue — Last 7 Days</span></div>
              <div className="card-body">
                {data?.last7Days && (
                  <>
                    <div style={{ display: 'flex', alignItems: 'flex-end', gap: 6, height: 80, marginBottom: 10 }}>
                      {data.last7Days.map((d, i) => {
                        const max = Math.max(...data.last7Days.map(x => x.revenue), 1);
                        const pct = (d.revenue / max) * 100;
                        const isLast = i === data.last7Days.length - 1;
                        return (
                          <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, height: '100%' }}>
                            <div style={{ flex: 1, width: '100%', display: 'flex', alignItems: 'flex-end' }}>
                              <div style={{ width: '100%', height: `${pct || 2}%`, background: isLast ? 'var(--green)' : 'var(--accent)', borderRadius: '3px 3px 0 0', opacity: isLast ? 1 : 0.6 }} />
                            </div>
                            <span style={{ fontSize: 10, color: isLast ? 'var(--green2)' : 'var(--text3)' }}>{d.date}</span>
                          </div>
                        );
                      })}
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: 'var(--text2)' }}>
                      <span>Weekly total</span>
                      <span style={{ fontFamily: 'var(--mono)', color: 'var(--green2)' }}>
                        {fmt(data.last7Days.reduce((s, d) => s + d.revenue, 0))}
                      </span>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Quick actions */}
          <div className="grid3">
            {[
              { label: 'Add Medicine',  to: '/medicines', color: 'var(--accent)' },
              { label: 'New Bill',      to: '/billing',   color: 'var(--green)'  },
              { label: 'View Alerts',   to: '/alerts',    color: 'var(--amber)'  },
              { label: 'Check Expiry',  to: '/expiry',    color: 'var(--red)'    },
              { label: 'Marketplace',   to: '/marketplace', color: 'var(--purple)'},
              { label: 'Analytics',     to: '/analytics', color: 'var(--teal)'   },
            ].map((a) => (
              <div key={a.to} className="card" style={{ cursor: 'pointer', borderColor: 'var(--border)' }} onClick={() => navigate(a.to)}>
                <div className="card-body" style={{ padding: '14px 18px', display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div style={{ width: 6, height: 28, background: a.color, borderRadius: 3 }} />
                  <span style={{ fontSize: 13, fontWeight: 500 }}>{a.label}</span>
                  <span style={{ marginLeft: 'auto', color: 'var(--text3)', fontSize: 16 }}>→</span>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
