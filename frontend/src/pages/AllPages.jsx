// ── Alerts.jsx ────────────────────────────────────────────────────────────
import { useEffect, useState } from 'react';
import api from '../utils/api';

export function Alerts() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => { api.get('/alerts').then(r => setData(r.data)).finally(() => setLoading(false)); }, []);
  const critical = data?.alerts?.filter(a => a.type === 'critical') || [];
  const warnings = data?.alerts?.filter(a => a.type === 'warning')  || [];
  return (
    <div className="page">
      <div className="ph"><h1>Smart Alerts</h1><p>Stock and expiry alerts with AI insights</p></div>
      {loading ? <div className="empty"><div className="spinner" /></div> : (
        <>
          <div className="stats">
            <div className="sc red"><div className="sc-label">Critical</div><div className="sc-val red">{data?.critical || 0}</div><div className="sc-sub">Immediate action</div></div>
            <div className="sc amber"><div className="sc-label">Warnings</div><div className="sc-val amber">{data?.warnings || 0}</div><div className="sc-sub">Monitor closely</div></div>
            <div className="sc blue"><div className="sc-label">Total Alerts</div><div className="sc-val blue">{data?.total || 0}</div><div className="sc-sub">All categories</div></div>
            <div className="sc green"><div className="sc-label">AI Insights</div><div className="sc-val green">2</div><div className="sc-sub">Demand predictions</div></div>
          </div>
          <div className="grid2">
            <div>
              {critical.length > 0 && <><div style={{ marginBottom: 8, fontSize: 11, fontWeight: 500, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Critical</div>{critical.map((a, i) => <div key={i} className="alert-item"><div className="alert-dot red" /><div style={{ flex: 1 }}><div className="alert-title">{a.title}</div><div className="alert-sub">{a.detail}</div></div><span className={`badge ${a.category === 'expiry' ? 'br' : 'br'}`}>{a.category}</span></div>)}</>}
              {warnings.length > 0 && <><div style={{ margin: '16px 0 8px', fontSize: 11, fontWeight: 500, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Warnings</div>{warnings.map((a, i) => <div key={i} className="alert-item"><div className="alert-dot amber" /><div style={{ flex: 1 }}><div className="alert-title">{a.title}</div><div className="alert-sub">{a.detail}</div></div><span className="badge ba">{a.category}</span></div>)}</>}
              {!critical.length && !warnings.length && <div className="empty">No active alerts — inventory looks healthy!</div>}
            </div>
            <div>
              <div style={{ marginBottom: 8, fontSize: 11, fontWeight: 500, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>AI Demand Insights</div>
              <div className="alert-item"><div className="alert-dot blue" /><div style={{ flex: 1 }}><div className="alert-title">Flu season approaching — stock up</div><div className="alert-sub">AI predicts 3× demand for Paracetamol, Cetirizine in next 2 weeks</div></div><span className="badge bb">AI</span></div>
              <div className="alert-item"><div className="alert-dot blue" /><div style={{ flex: 1 }}><div className="alert-title">Metformin demand rising</div><div className="alert-sub">25% increase in prescriptions this month — consider bulk order</div></div><span className="badge bb">AI</span></div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

// ── Expiry.jsx ─────────────────────────────────────────────────────────────
export function Expiry() {
  const [medicines, setMedicines] = useState([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => { api.get('/medicines/expiring?days=60').then(r => setMedicines(r.data)).finally(() => setLoading(false)); }, []);
  return (
    <div className="page">
      <div className="ph"><h1>Expiry Tracking</h1><p>Medicines approaching their expiry date</p></div>
      <div className="card">
        <div className="card-hdr"><span className="card-title">Expiring Within 60 Days</span></div>
        {loading ? <div className="empty"><div className="spinner" /></div> : medicines.length === 0 ? <div className="empty">No medicines expiring soon</div> : (
          <div className="tw"><table>
            <thead><tr><th>Medicine</th><th>Batch</th><th>Expiry</th><th>Days Left</th><th>Qty</th><th>Status</th><th>Action</th></tr></thead>
            <tbody>
              {medicines.flatMap(m => m.batches.filter(b => {
                const d = Math.ceil((new Date(b.expiryDate) - new Date()) / 86400000);
                return d <= 60 && d > 0 && b.quantity > 0;
              }).map((b, i) => {
                const d = Math.ceil((new Date(b.expiryDate) - new Date()) / 86400000);
                return (
                  <tr key={`${m._id}-${i}`}>
                    <td className="bold">{m.name}</td>
                    <td className="mono">{b.batchNumber}</td>
                    <td style={{ fontSize: 12 }}>{new Date(b.expiryDate).toLocaleDateString('en-IN')}</td>
                    <td className="mono" style={{ color: d <= 30 ? 'var(--red2)' : 'var(--amber2)' }}>{d} days</td>
                    <td className="mono">{b.quantity} strips</td>
                    <td><span className={`badge ${d <= 30 ? 'br' : 'ba'}`}>{d <= 30 ? 'Critical' : 'Warning'}</span></td>
                    <td><button className="btn btn-sm btn-ghost">List on Market</button></td>
                  </tr>
                );
              }))}
            </tbody>
          </table></div>
        )}
      </div>
    </div>
  );
}

// ── Stock.jsx ──────────────────────────────────────────────────────────────
export function Stock() {
  const [medicines, setMedicines] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [modal, setModal]       = useState(false);
  const [form, setForm]         = useState({ medicineId:'', batchNumber:'', quantity:'', expiryDate:'', purchasePrice:'', supplier:'' });
  const { showToast } = { showToast: (m,t) => alert(m) };
  useEffect(() => { api.get('/medicines/low-stock').then(r => setMedicines(r.data)).finally(() => setLoading(false)); }, []);
  const set = (k,v) => setForm(p => ({ ...p, [k]: v }));
  const save = async () => {
    try { await api.post('/stock/in', form); setModal(false); } catch(e) { alert(e.response?.data?.message); }
  };
  return (
    <div className="page">
      <div className="ph"><div className="ph-row"><div><h1>Stock Management</h1><p>Monitor and restock low inventory</p></div><button className="btn btn-acc" onClick={() => setModal(true)}>+ Stock In</button></div></div>
      <div className="card">
        <div className="card-hdr"><span className="card-title">Low Stock Medicines</span><span className="badge br">{medicines.length} items need reorder</span></div>
        {loading ? <div className="empty"><div className="spinner" /></div> : (
          <div className="tw"><table>
            <thead><tr><th>Medicine</th><th>Stock</th><th>Min Level</th><th>Status</th><th>Action</th></tr></thead>
            <tbody>
              {medicines.map(m => {
                const qty = m.totalStock ?? m.batches?.reduce((s,b) => s+b.quantity, 0) ?? 0;
                return (<tr key={m._id}><td className="bold">{m.name}</td><td className="mono" style={{ color: qty === 0 ? 'var(--red2)' : 'var(--amber2)' }}>{qty}</td><td className="mono">{m.minStockLevel}</td><td><span className={`badge ${qty === 0 ? 'br' : 'ba'}`}>{qty === 0 ? 'Out of Stock' : 'Low Stock'}</span></td><td><button className="btn btn-sm btn-acc" onClick={() => { setForm(p => ({ ...p, medicineId: m._id })); setModal(true); }}>Reorder</button></td></tr>);
              })}
            </tbody>
          </table></div>
        )}
      </div>
      {modal && (
        <div className="overlay" onClick={e => e.target === e.currentTarget && setModal(false)}>
          <div className="modal">
            <div className="modal-hdr"><h3>Stock In</h3><button className="modal-close" onClick={() => setModal(false)}>✕</button></div>
            <div className="modal-body">
              <div className="fg"><label>Medicine ID</label><input value={form.medicineId} onChange={e => set('medicineId', e.target.value)} placeholder="Medicine ID from inventory" /></div>
              <div className="mrow"><div className="fg"><label>Batch Number</label><input value={form.batchNumber} onChange={e => set('batchNumber', e.target.value)} /></div><div className="fg"><label>Quantity</label><input type="number" value={form.quantity} onChange={e => set('quantity', e.target.value)} /></div></div>
              <div className="mrow"><div className="fg"><label>Expiry Date</label><input type="date" value={form.expiryDate} onChange={e => set('expiryDate', e.target.value)} /></div><div className="fg"><label>Purchase Price</label><input type="number" value={form.purchasePrice} onChange={e => set('purchasePrice', e.target.value)} /></div></div>
            </div>
            <div className="modal-footer"><button className="btn btn-ghost" onClick={() => setModal(false)}>Cancel</button><button className="btn btn-acc" onClick={save}>Update Stock</button></div>
          </div>
        </div>
      )}
    </div>
  );
}

// ── Suppliers.jsx ─────────────────────────────────────────────────────────
export function Suppliers() {
  const [suppliers, setSuppliers] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [modal, setModal]       = useState(false);
  const [form, setForm]         = useState({ name:'', contactPerson:'', phone:'', email:'', city:'', gstNumber:'' });
  useEffect(() => { api.get('/suppliers').then(r => setSuppliers(r.data)).finally(() => setLoading(false)); }, []);
  const set = (k,v) => setForm(p => ({ ...p, [k]: v }));
  const save = async () => {
    try { const r = await api.post('/suppliers', form); setSuppliers(p => [r.data, ...p]); setModal(false); } catch(e) { alert(e.response?.data?.message); }
  };
  return (
    <div className="page">
      <div className="ph"><div className="ph-row"><div><h1>Supplier Management</h1><p>Manage all medicine suppliers</p></div><button className="btn btn-acc" onClick={() => setModal(true)}>+ Add Supplier</button></div></div>
      <div className="grid2">
        <div>
          {loading ? <div className="empty"><div className="spinner" /></div> : suppliers.map(s => (
            <div key={s._id} style={{ background: 'var(--bg3)', border: '1px solid var(--border)', borderRadius: 'var(--r)', padding: '14px 16px', marginBottom: 8 }}>
              <div style={{ fontSize: 13, fontWeight: 500, marginBottom: 4 }}>{s.name}</div>
              <div style={{ fontSize: 12, color: 'var(--text2)', display: 'flex', gap: 16, flexWrap: 'wrap', marginBottom: 8 }}>
                {s.phone && <span>{s.phone}</span>}{s.email && <span>{s.email}</span>}{s.city && <span>{s.city}</span>}
              </div>
              <span className={`badge ${s.isActive ? 'bg' : 'bgr'}`}>{s.isActive ? 'Active' : 'Inactive'}</span>
            </div>
          ))}
        </div>
        <div className="card">
          <div className="card-hdr"><span className="card-title">Quick Stats</span></div>
          <div className="card-body">
            <div style={{ fontSize: 13, color: 'var(--text2)', display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}><span>Total suppliers</span><span style={{ fontFamily: 'var(--mono)', color: 'var(--text)' }}>{suppliers.length}</span></div>
            <div style={{ fontSize: 13, color: 'var(--text2)', display: 'flex', justifyContent: 'space-between' }}><span>Active</span><span style={{ fontFamily: 'var(--mono)', color: 'var(--green2)' }}>{suppliers.filter(s => s.isActive).length}</span></div>
          </div>
        </div>
      </div>
      {modal && (
        <div className="overlay" onClick={e => e.target === e.currentTarget && setModal(false)}>
          <div className="modal">
            <div className="modal-hdr"><h3>Add Supplier</h3><button className="modal-close" onClick={() => setModal(false)}>✕</button></div>
            <div className="modal-body">
              <div className="fg"><label>Company Name *</label><input value={form.name} onChange={e => set('name', e.target.value)} /></div>
              <div className="mrow"><div className="fg"><label>Contact Person</label><input value={form.contactPerson} onChange={e => set('contactPerson', e.target.value)} /></div><div className="fg"><label>Phone</label><input value={form.phone} onChange={e => set('phone', e.target.value)} /></div></div>
              <div className="fg"><label>Email</label><input type="email" value={form.email} onChange={e => set('email', e.target.value)} /></div>
              <div className="mrow"><div className="fg"><label>City</label><input value={form.city} onChange={e => set('city', e.target.value)} /></div><div className="fg"><label>GST Number</label><input value={form.gstNumber} onChange={e => set('gstNumber', e.target.value)} /></div></div>
            </div>
            <div className="modal-footer"><button className="btn btn-ghost" onClick={() => setModal(false)}>Cancel</button><button className="btn btn-acc" onClick={save}>Save</button></div>
          </div>
        </div>
      )}
    </div>
  );
}

// ── Reminders.jsx ─────────────────────────────────────────────────────────
export function Reminders() {
  const [reminders, setReminders] = useState([]);
  const [modal, setModal] = useState(false);
  const [form, setForm]   = useState({ patientName:'', phone:'', medicine:'', frequency:'once', timings:['08:00'], condition:'' });
  useEffect(() => { api.get('/reminders').then(r => setReminders(r.data)).catch(() => {}); }, []);
  const set = (k,v) => setForm(p => ({ ...p, [k]: v }));
  const save = async () => {
    try { const r = await api.post('/reminders', form); setReminders(p => [r.data, ...p]); setModal(false); } catch(e) {}
  };
  const remove = async (id) => { await api.delete(`/reminders/${id}`); setReminders(p => p.filter(r => r._id !== id)); };
  return (
    <div className="page">
      <div className="ph"><div className="ph-row"><div><h1>Patient Reminders</h1><p>Medicine reminders for chronic and elderly patients</p></div><button className="btn btn-acc" onClick={() => setModal(true)}>+ Add Patient</button></div></div>
      <div className="grid2">
        <div className="card">
          <div className="card-hdr"><span className="card-title">Active Reminders</span><span className="badge bb">{reminders.length} patients</span></div>
          <div className="card-body" style={{ padding: '8px 16px' }}>
            {reminders.length === 0 ? <div className="empty">No reminders yet</div> : reminders.map(r => {
              const initials = r.patientName.split(' ').map(w=>w[0]).slice(0,2).join('').toUpperCase();
              return (
                <div key={r._id} style={{ display:'flex', alignItems:'center', gap:12, padding:'10px 0', borderBottom:'1px solid var(--border)' }}>
                  <div style={{ width:32, height:32, borderRadius:'50%', background:'var(--bg4)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:11, fontWeight:600, color:'var(--accent2)', flexShrink:0 }}>{initials}</div>
                  <div style={{ flex:1 }}>
                    <div style={{ fontSize:13, fontWeight:500 }}>{r.patientName}</div>
                    <div style={{ fontSize:11, color:'var(--text2)' }}>{r.medicine} · {r.frequency}</div>
                  </div>
                  <span className={`badge ${r.isElderly ? 'ba' : 'bg'}`}>{r.isElderly ? 'Elderly' : 'Active'}</span>
                  <button className="btn btn-sm btn-red" onClick={() => remove(r._id)}>✕</button>
                </div>
              );
            })}
          </div>
        </div>
        <div className="card">
          <div className="card-hdr"><span className="card-title">Add Reminder</span></div>
          <div className="card-body">
            <div className="fg"><label>Patient Name *</label><input value={form.patientName} onChange={e => set('patientName', e.target.value)} /></div>
            <div className="fg"><label>Phone *</label><input value={form.phone} onChange={e => set('phone', e.target.value)} /></div>
            <div className="fg"><label>Medicine + Dosage</label><input value={form.medicine} onChange={e => set('medicine', e.target.value)} placeholder="e.g. Metformin 500mg — 1 tablet" /></div>
            <div className="mrow">
              <div className="fg"><label>Frequency</label><select value={form.frequency} onChange={e => set('frequency', e.target.value)}><option value="once">Once daily</option><option value="twice">Twice daily</option><option value="thrice">Thrice daily</option><option value="every8h">Every 8 hours</option></select></div>
              <div className="fg"><label>Condition</label><input value={form.condition} onChange={e => set('condition', e.target.value)} placeholder="Diabetes / BP…" /></div>
            </div>
            <button className="btn btn-acc" style={{ width:'100%' }} onClick={save}>Save Reminder</button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Marketplace.jsx ───────────────────────────────────────────────────────
export function Marketplace() {
  const [listings, setListings] = useState([]);
  const [modal, setModal] = useState(false);
  const [form, setForm]   = useState({ medicineName:'', batchNumber:'', expiryDate:'', quantity:'', askingPrice:'', notes:'' });
  useEffect(() => { api.get('/marketplace').then(r => setListings(r.data)).catch(() => {}); }, []);
  const set = (k,v) => setForm(p => ({ ...p, [k]: v }));
  const save = async () => {
    try { const r = await api.post('/marketplace', form); setListings(p => [r.data, ...p]); setModal(false); } catch(e) {}
  };
  const request = async (id) => { await api.post(`/marketplace/${id}/request`, { pharmacyName: 'My Pharmacy' }); alert('Request sent!'); };
  return (
    <div className="page">
      <div className="ph"><div className="ph-row"><div><h1>Expiry Marketplace</h1><p>Buy and sell near-expiry medicines between pharmacies</p></div><button className="btn btn-acc" onClick={() => setModal(true)}>+ List Medicine</button></div></div>
      <div className="grid2">
        <div>
          <div style={{ marginBottom:10, fontSize:11, fontWeight:500, color:'var(--text3)', textTransform:'uppercase', letterSpacing:'0.5px' }}>Available Near Expiry</div>
          {listings.length === 0 ? <div className="empty">No listings yet</div> : listings.map(l => (
            <div key={l._id} style={{ background:'var(--bg3)', border:'1px solid var(--border)', borderRadius:'var(--r)', padding:'14px 16px', marginBottom:8, display:'flex', alignItems:'center', gap:12 }}>
              <div style={{ flex:1 }}>
                <div style={{ fontSize:13, fontWeight:500, marginBottom:2 }}>{l.medicineName} · {l.quantity} units</div>
                <div style={{ fontSize:11, color:'var(--text2)' }}>Batch {l.batchNumber} · Exp: {new Date(l.expiryDate).toLocaleDateString('en-IN')} · {l.pharmacyName || 'Your Pharmacy'}</div>
              </div>
              <div style={{ textAlign:'right' }}>
                <div style={{ fontFamily:'var(--mono)', fontSize:14, fontWeight:500, color:'var(--green2)', marginBottom:6 }}>₹{l.askingPrice}/unit</div>
                <button className="btn btn-sm btn-green" onClick={() => request(l._id)}>Buy</button>
              </div>
            </div>
          ))}
        </div>
        <div className="card">
          <div className="card-hdr"><span className="card-title">How it works</span></div>
          <div className="card-body" style={{ fontSize:13, color:'var(--text2)', lineHeight:1.9 }}>
            <div style={{ marginBottom:6 }}>① System detects medicines near expiry</div>
            <div style={{ marginBottom:6 }}>② List them on marketplace at discount</div>
            <div style={{ marginBottom:6 }}>③ Nearby pharmacies see and request</div>
            <div style={{ marginBottom:6 }}>④ Approve request → stock transfers</div>
            <div>⑤ Inventory updates automatically</div>
          </div>
        </div>
      </div>
      {modal && (
        <div className="overlay" onClick={e => e.target === e.currentTarget && setModal(false)}>
          <div className="modal">
            <div className="modal-hdr"><h3>List Medicine on Marketplace</h3><button className="modal-close" onClick={() => setModal(false)}>✕</button></div>
            <div className="modal-body">
              <div className="fg"><label>Medicine Name *</label><input value={form.medicineName} onChange={e => set('medicineName', e.target.value)} /></div>
              <div className="mrow"><div className="fg"><label>Batch Number</label><input value={form.batchNumber} onChange={e => set('batchNumber', e.target.value)} /></div><div className="fg"><label>Expiry Date</label><input type="date" value={form.expiryDate} onChange={e => set('expiryDate', e.target.value)} /></div></div>
              <div className="mrow"><div className="fg"><label>Quantity</label><input type="number" value={form.quantity} onChange={e => set('quantity', e.target.value)} /></div><div className="fg"><label>Asking Price (₹/unit)</label><input type="number" value={form.askingPrice} onChange={e => set('askingPrice', e.target.value)} /></div></div>
              <div className="fg"><label>Notes</label><textarea value={form.notes} onChange={e => set('notes', e.target.value)} /></div>
            </div>
            <div className="modal-footer"><button className="btn btn-ghost" onClick={() => setModal(false)}>Cancel</button><button className="btn btn-acc" onClick={save}>List Now</button></div>
          </div>
        </div>
      )}
    </div>
  );
}

// ── Shortage.jsx ──────────────────────────────────────────────────────────
export function Shortage() {
  const [search, setSearch] = useState('');
  const sampleData = [
    { pharmacy:'HealthPlus Pharmacy', distance:'1.2 km', medicine:'Amoxicillin 250mg', stock:120, price:22 },
    { pharmacy:'Arogya Medical',      distance:'2.4 km', medicine:'Aspirin 75mg',      stock:80,  price:8  },
    { pharmacy:'MedStore Nashik',     distance:'3.1 km', medicine:'Ibuprofen 400mg',   stock:25,  price:12 },
  ];
  const filtered = search ? sampleData.filter(r => r.medicine.toLowerCase().includes(search.toLowerCase()) || r.pharmacy.toLowerCase().includes(search.toLowerCase())) : sampleData;
  return (
    <div className="page">
      <div className="ph"><h1>Shortage Network</h1><p>Check real-time stock at nearby pharmacies</p></div>
      <div className="card" style={{ marginBottom:16 }}>
        <div className="card-body" style={{ padding:'14px 18px' }}>
          <div style={{ display:'flex', gap:8 }}>
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search medicine across nearby pharmacies…" style={{ flex:1, background:'var(--bg3)', border:'1px solid var(--border2)', borderRadius:'var(--r)', padding:'10px 14px', color:'var(--text)', fontSize:14, outline:'none' }} />
            <button className="btn btn-acc">Search Network</button>
          </div>
        </div>
      </div>
      <div className="card">
        <div className="card-hdr"><span className="card-title">Nearby Pharmacy Stock</span><span style={{ fontSize:11, color:'var(--text3)' }}>Nashik &amp; surrounding area</span></div>
        <div className="tw"><table>
          <thead><tr><th>Pharmacy</th><th>Distance</th><th>Medicine</th><th>Stock</th><th>Price</th><th>Action</th></tr></thead>
          <tbody>{filtered.map((r,i) => (
            <tr key={i}><td className="bold">{r.pharmacy}</td><td style={{ fontSize:12 }}>{r.distance}</td><td className="bold">{r.medicine}</td><td className="mono" style={{ color:'var(--green2)' }}>{r.stock} strips</td><td className="mono">₹{r.price}/strip</td><td><button className="btn btn-sm btn-acc">Request</button></td></tr>
          ))}</tbody>
        </table></div>
      </div>
    </div>
  );
}

// ── Users.jsx ─────────────────────────────────────────────────────────────
export function Users() {
  const [users, setUsers]   = useState([]);
  const [modal, setModal]   = useState(false);
  const [form, setForm]     = useState({ name:'', email:'', password:'', role:'staff' });
  useEffect(() => { api.get('/users').then(r => setUsers(r.data)).catch(() => {}); }, []);
  const set = (k,v) => setForm(p => ({ ...p, [k]: v }));
  const create = async () => {
    try { const r = await api.post('/auth/register', form); setUsers(p => [r.data.user, ...p]); setModal(false); } catch(e) { alert(e.response?.data?.message); }
  };
  return (
    <div className="page">
      <div className="ph"><div className="ph-row"><div><h1>User Management</h1><p>Manage staff accounts and permissions</p></div><button className="btn btn-acc" onClick={() => setModal(true)}>+ Add User</button></div></div>
      <div className="grid2">
        <div className="card">
          <div className="card-hdr"><span className="card-title">All Users</span></div>
          <div className="card-body" style={{ padding:'8px 16px' }}>
            {users.map(u => {
              const ini = u.name?.split(' ').map(w=>w[0]).slice(0,2).join('').toUpperCase() || 'U';
              const avStyle = { admin:{ background:'var(--purplebg)',color:'var(--purple2)' }, pharmacist:{ background:'var(--greenbg)',color:'var(--green2)' }, staff:{ background:'var(--amberbg)',color:'var(--amber2)' } }[u.role] || {};
              return (
                <div key={u._id || u.id} style={{ display:'flex', alignItems:'center', gap:12, padding:'12px 0', borderBottom:'1px solid var(--border)' }}>
                  <div style={{ width:32, height:32, borderRadius:'50%', display:'flex', alignItems:'center', justifyContent:'center', fontSize:12, fontWeight:600, flexShrink:0, ...avStyle }}>{ini}</div>
                  <div style={{ flex:1 }}><div style={{ fontSize:13, fontWeight:500 }}>{u.name}</div><div style={{ fontSize:11, color:'var(--text2)' }}>{u.email}</div></div>
                  <span className={`rbadge rb-${u.role}`}>{u.role}</span>
                </div>
              );
            })}
          </div>
        </div>
        <div className="card">
          <div className="card-hdr"><span className="card-title">Role Permissions</span></div>
          <div className="card-body">
            <table><thead><tr><th>Permission</th><th>Admin</th><th>Pharmacist</th><th>Staff</th></tr></thead>
            <tbody>
              {[['Add medicines','✅','✅','❌'],['Edit medicines','✅','✅','❌'],['Generate bills','✅','✅','✅'],['Manage suppliers','✅','✅','❌'],['View reports','✅','✅','❌'],['Manage users','✅','❌','❌'],['System settings','✅','❌','❌']].map(([p,...v]) => (
                <tr key={p}><td>{p}</td>{v.map((x,i) => <td key={i} style={{ textAlign:'center' }}>{x}</td>)}</tr>
              ))}
            </tbody></table>
          </div>
        </div>
      </div>
      {modal && (
        <div className="overlay" onClick={e => e.target === e.currentTarget && setModal(false)}>
          <div className="modal">
            <div className="modal-hdr"><h3>Add User</h3><button className="modal-close" onClick={() => setModal(false)}>✕</button></div>
            <div className="modal-body">
              <div className="mrow"><div className="fg"><label>Full Name</label><input value={form.name} onChange={e => set('name', e.target.value)} /></div><div className="fg"><label>Role</label><select value={form.role} onChange={e => set('role', e.target.value)}><option value="admin">Admin</option><option value="pharmacist">Pharmacist</option><option value="staff">Staff</option></select></div></div>
              <div className="fg"><label>Email</label><input type="email" value={form.email} onChange={e => set('email', e.target.value)} /></div>
              <div className="fg"><label>Password</label><input type="password" value={form.password} onChange={e => set('password', e.target.value)} /></div>
            </div>
            <div className="modal-footer"><button className="btn btn-ghost" onClick={() => setModal(false)}>Cancel</button><button className="btn btn-acc" onClick={create}>Create User</button></div>
          </div>
        </div>
      )}
    </div>
  );
}

// ── Analytics.jsx ─────────────────────────────────────────────────────────
export function Analytics() {
  const [data, setData]     = useState(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => { api.get('/analytics/dashboard').then(r => setData(r.data)).finally(() => setLoading(false)); }, []);
  const fmt = (n) => n >= 100000 ? `₹${(n/100000).toFixed(2)}L` : n >= 1000 ? `₹${(n/1000).toFixed(1)}K` : `₹${n?.toFixed(0)||0}`;
  return (
    <div className="page">
      <div className="ph"><h1>Analytics Dashboard</h1><p>Full pharmacy performance overview</p></div>
      {loading ? <div className="empty"><div className="spinner" /></div> : (
        <>
          <div className="stats">
            <div className="sc blue"><div className="sc-label">Month Revenue</div><div className="sc-val blue">{fmt(data?.month?.revenue)}</div><div className="sc-sub">{data?.month?.bills} bills</div></div>
            <div className="sc green"><div className="sc-label">Today Revenue</div><div className="sc-val green">{fmt(data?.today?.revenue)}</div><div className="sc-sub">{data?.today?.bills} bills today</div></div>
            <div className="sc amber"><div className="sc-label">Low Stock Items</div><div className="sc-val amber">{data?.inventory?.lowStock ?? '—'}</div><div className="sc-sub">Need reorder</div></div>
            <div className="sc red"><div className="sc-label">Expiring Soon</div><div className="sc-val red">{data?.inventory?.expiringSoon ?? '—'}</div><div className="sc-sub">Within 30 days</div></div>
          </div>
          <div className="grid2">
            <div className="card">
              <div className="card-hdr"><span className="card-title">Top Selling Medicines</span></div>
              <div className="card-body">
                {data?.topSelling?.length ? (
                  <div className="chart-bar-wrap">
                    {data.topSelling.map((m,i) => {
                      const colors = ['var(--accent)','var(--green)','var(--teal)','var(--purple)','var(--amber)'];
                      const max = data.topSelling[0].qty;
                      return <div key={i} className="cbar-row"><span className="cbar-label">{m.name.split(' ').slice(0,2).join(' ')}</span><div className="cbar-track"><div className="cbar-fill" style={{ width:`${(m.qty/max)*100}%`, background:colors[i%colors.length] }} /></div><span className="cbar-val">{m.qty} units</span></div>;
                    })}
                  </div>
                ) : <div className="empty">No sales data yet</div>}
              </div>
            </div>
            <div className="card">
              <div className="card-hdr"><span className="card-title">Revenue — Last 7 Days</span></div>
              <div className="card-body">
                {data?.last7Days && <>
                  <div style={{ display:'flex', alignItems:'flex-end', gap:6, height:100, marginBottom:10 }}>
                    {data.last7Days.map((d,i) => {
                      const max = Math.max(...data.last7Days.map(x=>x.revenue), 1);
                      const pct = (d.revenue/max)*100;
                      const last = i === data.last7Days.length - 1;
                      return <div key={i} style={{ flex:1, display:'flex', flexDirection:'column', alignItems:'center', gap:4, height:'100%' }}><div style={{ flex:1, width:'100%', display:'flex', alignItems:'flex-end' }}><div style={{ width:'100%', height:`${pct||2}%`, background:last?'var(--green)':'var(--accent)', borderRadius:'3px 3px 0 0', opacity:last?1:0.6 }} /></div><span style={{ fontSize:10, color:last?'var(--green2)':'var(--text3)' }}>{d.date}</span></div>;
                    })}
                  </div>
                  <div style={{ textAlign:'center', fontSize:12, color:'var(--green2)' }}>Weekly: {fmt(data.last7Days.reduce((s,d)=>s+d.revenue,0))}</div>
                </>}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
