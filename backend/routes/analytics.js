const express = require('express');
const Bill = require('../models/Bill');
const Medicine = require('../models/Medicine');
const { protect, authorise } = require('../middleware/auth');
const router = express.Router();

// GET /api/analytics/dashboard
router.get('/dashboard', protect, authorise('admin', 'pharmacist'), async (req, res) => {
  try {
    const now = new Date();
    const todayStart = new Date(now); todayStart.setHours(0,0,0,0);
    const todayEnd   = new Date(now); todayEnd.setHours(23,59,59,999);
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

    // Today revenue
    const todayBills = await Bill.find({ createdAt: { $gte: todayStart, $lte: todayEnd }, status: 'paid' });
    const todayRevenue = todayBills.reduce((s, b) => s + b.grandTotal, 0);

    // Month revenue
    const monthBills = await Bill.find({ createdAt: { $gte: monthStart }, status: 'paid' });
    const monthRevenue = monthBills.reduce((s, b) => s + b.grandTotal, 0);

    // Total bills today
    const todayBillCount = todayBills.length;

    // Medicine stats
    const medicines = await Medicine.find({ isArchived: false });
    const totalMedicines = medicines.length;
    const lowStock = medicines.filter((m) => m.totalStock <= m.minStockLevel && m.totalStock > 0).length;
    const outOfStock = medicines.filter((m) => m.totalStock === 0).length;

    // Expiring within 30 days
    const cutoff30 = new Date(); cutoff30.setDate(cutoff30.getDate() + 30);
    const expiringSoon = medicines.filter((m) =>
      m.batches.some((b) => new Date(b.expiryDate) <= cutoff30 && new Date(b.expiryDate) > now && b.quantity > 0)
    ).length;

    // Top selling medicines this month
    const topSelling = {};
    monthBills.forEach((bill) => {
      bill.items.forEach((item) => {
        topSelling[item.name] = (topSelling[item.name] || 0) + item.quantity;
      });
    });
    const topSellingArr = Object.entries(topSelling)
      .map(([name, qty]) => ({ name, qty }))
      .sort((a, b) => b.qty - a.qty)
      .slice(0, 10);

    // Revenue last 7 days
    const last7 = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(); d.setDate(d.getDate() - i);
      const s = new Date(d); s.setHours(0,0,0,0);
      const e = new Date(d); e.setHours(23,59,59,999);
      const dayBills = await Bill.find({ createdAt: { $gte: s, $lte: e }, status: 'paid' });
      last7.push({
        date: d.toLocaleDateString('en-IN', { weekday: 'short' }),
        revenue: dayBills.reduce((sum, b) => sum + b.grandTotal, 0),
        bills: dayBills.length,
      });
    }

    res.json({
      today: { revenue: todayRevenue, bills: todayBillCount },
      month: { revenue: monthRevenue, bills: monthBills.length },
      inventory: { totalMedicines, lowStock, outOfStock, expiringSoon },
      topSelling: topSellingArr,
      last7Days: last7,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
