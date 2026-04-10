import { useState, useEffect } from 'react';
import api from '../utils/api';
import { useToast } from '../context/ToastContext';

export default function Billing() {
  const { showToast } = useToast();
  const [medicines,  setMedicines]  = useState([]);
  const [bills,      setBills]      = useState([]);
  const [cartItems,  setCartItems]  = useState([]);
  const [patient,    setPatient]    = useState('');
  const [phone,      setPhone]      = useState('');
  const [payMode,    setPayMode]    = useState('cash');
  const [discount,   setDiscount]   = useState(0);
  const [searchMed,  setSearchMed]  = useState('');
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    api.get('/medicines').then(r => setMedicines(r.data)).catch(() => {});
    api.get('/billing').then(r => setBills(r.data)).catch(() => {});
  }, []);

  const addToCart = () => {
    const med = medicines.find(m => m.name.toLowerCase().includes(searchMed.toLowerCase()));
    if (!med) return showToast('Medicine not found', 'error');
    const total = med.totalStock ?? med.batches?.reduce((s,b) => s+b.quantity, 0) ?? 0;
    if (total <= 0) return showToast(`${med.name} is out of stock`, 'error');
    const existing = cartItems.find(i => i.medicineId === med._id);
    if (existing) {
      setCartItems(prev => prev.map(i => i.medicineId === med._id ? { ...i, qty: i.qty + 1 } : i));
    } else {
      setCartItems(prev => [...prev, { medicineId: med._id, name: med.name, price: med.sellingPrice, gst: med.gstPercent || 5, qty: 1 }]);
    }
    setSearchMed('');
  };

  const changeQty = (id, delta) => {
    setCartItems(prev => prev.map(i => i.medicineId === id ? { ...i, qty: Math.max(1, i.qty + delta) } : i));
  };
  const removeItem = (id) => setCartItems(prev => prev.filter(i => i.medicineId !== id));
  const clearCart  = () => { setCartItems([]); setPatient(''); setPhone(''); setDiscount(0); };

  const subtotal   = cartItems.reduce((s,i) => s + i.price * i.qty, 0);
  const gstTotal   = cartItems.reduce((s,i) => s + (i.price * i.qty * i.gst / 100), 0);
  const grandTotal = subtotal + gstTotal - (parseFloat(discount) || 0);

  const generateBill = async () => {
    if (!patient.trim()) return showToast('Patient name is required', 'error');
    if (!cartItems.length) return showToast('Add at least one medicine', 'error');
    setGenerating(true);
    try {
      const res = await api.post('/billing', {
        patientName: patient, patientPhone: phone,
        items: cartItems.map(i => ({ medicineId: i.medicineId, quantity: i.qty })),
        discount: parseFloat(discount) || 0,
        paymentMode: payMode,
      });
      showToast(`Bill ${res.data.billNumber} generated — ₹${res.data.grandTotal.toFixed(2)}`, 'success');
      clearCart();
      api.get('/billing').then(r => setBills(r.data));
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to generate bill', 'error');
    } finally { setGenerating(false); }
  };

  return (
    <div className="page">
      <div className="ph"><h1>Billing</h1><p>Generate bills and manage sales</p></div>
      <div className="grid2">

        {/* New Bill */}
        <div className="card">
          <div className="card-hdr"><span className="card-title">New Bill</span></div>
          <div className="card-body">
            <div className="fg"><label>Patient Name *</label><input value={patient} onChange={e => setPatient(e.target.value)} placeholder="Patient full name" /></div>
            <div className="mrow">
              <div className="fg"><label>Phone</label><input value={phone} onChange={e => setPhone(e.target.value)} placeholder="+91 xxxxx xxxxx" /></div>
              <div className="fg"><label>Payment Mode</label>
                <select value={payMode} onChange={e => setPayMode(e.target.value)}>
                  <option value="cash">Cash</option><option value="card">Card</option>
                  <option value="upi">UPI</option><option value="credit">Credit</option>
                </select>
              </div>
            </div>

            {/* Add medicine */}
            <div className="fg">
              <label>Add Medicine</label>
              <div style={{ display: 'flex', gap: 8 }}>
                <input
                  value={searchMed}
                  onChange={e => setSearchMed(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && addToCart()}
                  placeholder="Type medicine name and press Enter…"
                  list="med-datalist"
                  style={{ flex: 1, background: 'var(--bg3)', border: '1px solid var(--border2)', borderRadius: 'var(--r)', padding: '9px 12px', color: 'var(--text)', fontSize: 13, outline: 'none' }}
                />
                <datalist id="med-datalist">
                  {medicines.map(m => <option key={m._id} value={m.name} />)}
                </datalist>
                <button className="btn btn-acc" onClick={addToCart}>Add</button>
              </div>
            </div>

            {/* Cart items */}
            {cartItems.length > 0 && (
              <div style={{ marginBottom: 12 }}>
                {cartItems.map(item => (
                  <div key={item.medicineId} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
                    <div style={{ flex: 1, fontSize: 13, fontWeight: 500 }}>{item.name}</div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <button style={{ width: 22, height: 22, background: 'var(--bg4)', border: '1px solid var(--border2)', borderRadius: 4, color: 'var(--text)', cursor: 'pointer', fontSize: 14, display: 'flex', alignItems: 'center', justifyContent: 'center' }} onClick={() => changeQty(item.medicineId, -1)}>−</button>
                      <span style={{ fontFamily: 'var(--mono)', minWidth: 24, textAlign: 'center' }}>{item.qty}</span>
                      <button style={{ width: 22, height: 22, background: 'var(--bg4)', border: '1px solid var(--border2)', borderRadius: 4, color: 'var(--text)', cursor: 'pointer', fontSize: 14, display: 'flex', alignItems: 'center', justifyContent: 'center' }} onClick={() => changeQty(item.medicineId, 1)}>+</button>
                    </div>
                    <div style={{ fontFamily: 'var(--mono)', fontSize: 13, color: 'var(--green2)', width: 70, textAlign: 'right' }}>₹{(item.price * item.qty).toFixed(2)}</div>
                    <button className="btn btn-sm btn-red" onClick={() => removeItem(item.medicineId)}>✕</button>
                  </div>
                ))}

                {/* Totals */}
                <div style={{ background: 'var(--bg3)', borderRadius: 'var(--r)', padding: '14px 16px', marginTop: 14 }}>
                  <div className="fg"><label>Discount (₹)</label><input type="number" value={discount} onChange={e => setDiscount(e.target.value)} placeholder="0" /></div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 6, color: 'var(--text2)' }}><span>Subtotal</span><span style={{ fontFamily: 'var(--mono)' }}>₹{subtotal.toFixed(2)}</span></div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 6, color: 'var(--text2)' }}><span>GST</span><span style={{ fontFamily: 'var(--mono)' }}>₹{gstTotal.toFixed(2)}</span></div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 15, fontWeight: 600, color: 'var(--text)', paddingTop: 8, borderTop: '1px solid var(--border)' }}><span>Total</span><span style={{ fontFamily: 'var(--mono)', color: 'var(--accent2)' }}>₹{grandTotal.toFixed(2)}</span></div>
                </div>
              </div>
            )}

            <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
              <button className="btn btn-acc" style={{ flex: 1 }} onClick={generateBill} disabled={generating}>{generating ? 'Generating…' : 'Generate Bill'}</button>
              <button className="btn btn-ghost" onClick={clearCart}>Clear</button>
            </div>
          </div>
        </div>

        {/* Today's bills */}
        <div className="card">
          <div className="card-hdr">
            <span className="card-title">Today's Bills</span>
            <span style={{ fontFamily: 'var(--mono)', fontSize: 13, color: 'var(--green2)' }}>
              ₹{bills.filter(b => b.status === 'paid').reduce((s,b) => s + b.grandTotal, 0).toFixed(0)}
            </span>
          </div>
          {bills.length === 0 ? (
            <div className="empty">No bills yet today</div>
          ) : (
            <div className="tw">
              <table>
                <thead><tr><th>Bill No</th><th>Patient</th><th>Amount</th><th>Mode</th><th>Status</th></tr></thead>
                <tbody>
                  {bills.slice(0, 15).map(b => (
                    <tr key={b._id}>
                      <td className="mono">{b.billNumber}</td>
                      <td className="bold">{b.patientName}</td>
                      <td className="mono" style={{ color: 'var(--green2)' }}>₹{b.grandTotal.toFixed(2)}</td>
                      <td style={{ fontSize: 12, textTransform: 'capitalize' }}>{b.paymentMode}</td>
                      <td><span className={`badge ${b.status === 'paid' ? 'bg' : b.status === 'pending' ? 'ba' : 'br'}`}>{b.status}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
