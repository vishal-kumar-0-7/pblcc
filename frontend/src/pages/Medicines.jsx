import { useEffect, useState } from 'react';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const CATS = ['Analgesic','Antibiotic','Antihistamine','Antidiabetic','Cardiac','Antacid','Vitamin','Antifungal','Other'];
const SUPS = ['MedLine Pharma','Apollo Supply','Cipla Dist.','Sun Pharma'];

const emptyForm = { name:'', genericName:'', category:'Analgesic', sellingPrice:'', mrp:'', gstPercent:5, shelfLocation:'', minStockLevel:50, barcode:'', batchNumber:'', quantity:'', expiryDate:'', purchasePrice:'', supplier:'' };

export default function Medicines() {
  const { canEdit } = useAuth();
  const { showToast } = useToast();
  const [medicines, setMedicines] = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [search,    setSearch]    = useState('');
  const [catFilter, setCatFilter] = useState('');
  const [statFilter,setStatFilter]= useState('');
  const [modal,     setModal]     = useState(false);
  const [form,      setForm]      = useState(emptyForm);
  const [saving,    setSaving]    = useState(false);

  const fetch = () => {
    setLoading(true);
    const params = {};
    if (search)    params.search   = search;
    if (catFilter) params.category = catFilter;
    if (statFilter)params.status   = statFilter;
    api.get('/medicines', { params })
      .then(r => setMedicines(r.data))
      .catch(() => showToast('Failed to load medicines', 'error'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetch(); }, [search, catFilter, statFilter]); // eslint-disable-line

  const getStatus = (m) => {
    const total = m.totalStock ?? m.batches?.reduce((s, b) => s + b.quantity, 0) ?? 0;
    if (total <= 0) return { label: 'Out of Stock', cls: 'br' };
    if (total <= (m.minStockLevel || 50)) return { label: 'Low Stock', cls: 'ba' };
    const exp = m.batches?.some(b => {
      const d = Math.ceil((new Date(b.expiryDate) - new Date()) / 86400000);
      return d <= 30 && b.quantity > 0;
    });
    if (exp) return { label: 'Expiring Soon', cls: 'br' };
    return { label: 'In Stock', cls: 'bg' };
  };

  const totalStock = (m) => m.totalStock ?? m.batches?.reduce((s, b) => s + b.quantity, 0) ?? 0;

  const save = async () => {
    if (!form.name) return showToast('Medicine name is required', 'error');
    setSaving(true);
    try {
      await api.post('/medicines', form);
      showToast(`${form.name} added successfully`, 'success');
      setModal(false); setForm(emptyForm); fetch();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to save', 'error');
    } finally { setSaving(false); }
  };

  const archive = async (id, name) => {
    if (!window.confirm(`Archive ${name}?`)) return;
    try {
      await api.delete(`/medicines/${id}`);
      showToast(`${name} archived`, 'success'); fetch();
    } catch { showToast('Failed to archive', 'error'); }
  };

  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));

  return (
    <div className="page">
      <div className="ph">
        <div className="ph-row">
          <div><h1>Medicine Inventory</h1><p>All medicines — add, edit, track</p></div>
          {canEdit && (
            <button className="btn btn-acc" onClick={() => { setForm(emptyForm); setModal(true); }}>
              + Add Medicine
            </button>
          )}
        </div>
      </div>

      <div className="card">
        <div className="card-hdr">
          <div className="toolbar" style={{ margin: 0, flex: 1 }}>
            <div className="search-wrap">
              <svg viewBox="0 0 24 24" fill="currentColor"><path d="M15.5 14h-.79l-.28-.27C15.41 12.59 16 11.11 16 9.5 16 5.91 13.09 3 9.5 3S3 5.91 3 9.5 5.91 16 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"/></svg>
              <input placeholder="Search by name, batch, category…" value={search} onChange={e => setSearch(e.target.value)} />
            </div>
            <select className="filter-sel" value={catFilter} onChange={e => setCatFilter(e.target.value)}>
              <option value="">All Categories</option>
              {CATS.map(c => <option key={c}>{c}</option>)}
            </select>
            <select className="filter-sel" value={statFilter} onChange={e => setStatFilter(e.target.value)}>
              <option value="">All Status</option>
              <option>In Stock</option><option>Low Stock</option><option>Out of Stock</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div className="empty"><div className="spinner" /></div>
        ) : medicines.length === 0 ? (
          <div className="empty">No medicines found</div>
        ) : (
          <div className="tw">
            <table>
              <thead>
                <tr><th>Medicine</th><th>Batch</th><th>Category</th><th>Stock</th><th>Nearest Expiry</th><th>MRP</th><th>Shelf</th><th>Status</th>{canEdit && <th>Actions</th>}</tr>
              </thead>
              <tbody>
                {medicines.map(m => {
                  const s = getStatus(m);
                  const qty = totalStock(m);
                  const exp = m.nearestExpiry || m.batches?.[0]?.expiryDate;
                  const daysLeft = exp ? Math.ceil((new Date(exp) - new Date()) / 86400000) : null;
                  const expColor = daysLeft !== null ? (daysLeft <= 30 ? 'var(--red2)' : daysLeft <= 60 ? 'var(--amber2)' : 'var(--text2)') : 'var(--text2)';
                  return (
                    <tr key={m._id}>
                      <td className="bold">{m.name}</td>
                      <td className="mono">{m.batches?.[0]?.batchNumber || '—'}</td>
                      <td><span className="badge bgr">{m.category}</span></td>
                      <td className="mono" style={{ color: qty <= (m.minStockLevel || 50) ? 'var(--amber2)' : 'var(--text2)' }}>{qty}</td>
                      <td style={{ color: expColor, fontSize: 12 }}>{exp ? new Date(exp).toLocaleDateString('en-IN') : '—'}</td>
                      <td className="mono">₹{m.mrp}</td>
                      <td style={{ fontSize: 12 }}>{m.shelfLocation || '—'}</td>
                      <td><span className={`badge ${s.cls}`}>{s.label}</span></td>
                      {canEdit && (
                        <td>
                          <div style={{ display: 'flex', gap: 6 }}>
                            <button className="btn btn-sm btn-red" onClick={() => archive(m._id, m.name)}>Archive</button>
                          </div>
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add Medicine Modal */}
      {modal && (
        <div className="overlay" onClick={e => e.target === e.currentTarget && setModal(false)}>
          <div className="modal">
            <div className="modal-hdr">
              <h3>Add Medicine</h3>
              <button className="modal-close" onClick={() => setModal(false)}>✕</button>
            </div>
            <div className="modal-body">
              <div className="mrow">
                <div className="fg"><label>Medicine Name *</label><input value={form.name} onChange={e => set('name', e.target.value)} placeholder="e.g. Paracetamol 500mg" /></div>
                <div className="fg"><label>Generic Name</label><input value={form.genericName} onChange={e => set('genericName', e.target.value)} placeholder="Generic name" /></div>
              </div>
              <div className="mrow">
                <div className="fg"><label>Category</label><select value={form.category} onChange={e => set('category', e.target.value)}>{CATS.map(c => <option key={c}>{c}</option>)}</select></div>
                <div className="fg"><label>GST %</label><input type="number" value={form.gstPercent} onChange={e => set('gstPercent', e.target.value)} /></div>
              </div>
              <div className="mrow">
                <div className="fg"><label>Selling Price (₹) *</label><input type="number" value={form.sellingPrice} onChange={e => set('sellingPrice', e.target.value)} /></div>
                <div className="fg"><label>MRP (₹) *</label><input type="number" value={form.mrp} onChange={e => set('mrp', e.target.value)} /></div>
              </div>
              <div className="mrow">
                <div className="fg"><label>Shelf Location</label><input value={form.shelfLocation} onChange={e => set('shelfLocation', e.target.value)} placeholder="Row A, Shelf 1" /></div>
                <div className="fg"><label>Min Stock Level</label><input type="number" value={form.minStockLevel} onChange={e => set('minStockLevel', e.target.value)} /></div>
              </div>
              <div style={{ borderTop: '1px solid var(--border)', margin: '14px 0', paddingTop: 14, fontSize: 12, color: 'var(--text3)', fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                First Batch
              </div>
              <div className="mrow">
                <div className="fg"><label>Batch Number</label><input value={form.batchNumber} onChange={e => set('batchNumber', e.target.value)} placeholder="P-2401" /></div>
                <div className="fg"><label>Quantity</label><input type="number" value={form.quantity} onChange={e => set('quantity', e.target.value)} /></div>
              </div>
              <div className="mrow">
                <div className="fg"><label>Expiry Date</label><input type="date" value={form.expiryDate} onChange={e => set('expiryDate', e.target.value)} /></div>
                <div className="fg"><label>Purchase Price (₹)</label><input type="number" value={form.purchasePrice} onChange={e => set('purchasePrice', e.target.value)} /></div>
              </div>
              <div className="fg"><label>Supplier</label><select value={form.supplier} onChange={e => set('supplier', e.target.value)}><option value="">Select supplier</option>{SUPS.map(s => <option key={s}>{s}</option>)}</select></div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-ghost" onClick={() => setModal(false)}>Cancel</button>
              <button className="btn btn-acc" onClick={save} disabled={saving}>{saving ? 'Saving…' : 'Save Medicine'}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
