const express = require('express');
const Medicine = require('../models/Medicine');
const { protect } = require('../middleware/auth');
const router = express.Router();

// GET /api/alerts — smart alerts based on stock + expiry
router.get('/', protect, async (req, res) => {
  try {
    const medicines = await Medicine.find({ isArchived: false });
    const now = new Date();
    const alerts = [];

    medicines.forEach((m) => {
      const total = m.totalStock;

      // Out of stock
      if (total === 0) {
        alerts.push({
          type: 'critical',
          category: 'stock',
          title: `${m.name} — Out of stock`,
          detail: `No stock remaining. Minimum level: ${m.minStockLevel}`,
          medicineId: m._id,
        });
      }
      // Low stock
      else if (total <= m.minStockLevel) {
        alerts.push({
          type: total < m.minStockLevel * 0.3 ? 'critical' : 'warning',
          category: 'stock',
          title: `${m.name} — Low stock`,
          detail: `${total} units remaining. Minimum level: ${m.minStockLevel}`,
          medicineId: m._id,
        });
      }

      // Expiry checks per batch
      m.batches.forEach((b) => {
        if (b.quantity <= 0) return;
        const daysLeft = Math.ceil((new Date(b.expiryDate) - now) / (1000 * 60 * 60 * 24));
        if (daysLeft <= 0) {
          alerts.push({
            type: 'critical',
            category: 'expiry',
            title: `${m.name} — EXPIRED`,
            detail: `Batch ${b.batchNumber} expired. Remove from stock immediately.`,
            medicineId: m._id,
          });
        } else if (daysLeft <= 30) {
          alerts.push({
            type: 'critical',
            category: 'expiry',
            title: `${m.name} — Expiring in ${daysLeft} days`,
            detail: `Batch ${b.batchNumber} · ${b.quantity} units · Exp: ${new Date(b.expiryDate).toDateString()}`,
            medicineId: m._id,
          });
        } else if (daysLeft <= 60) {
          alerts.push({
            type: 'warning',
            category: 'expiry',
            title: `${m.name} — Expiring in ${daysLeft} days`,
            detail: `Batch ${b.batchNumber} · ${b.quantity} units`,
            medicineId: m._id,
          });
        }
      });
    });

    // Sort: critical first
    alerts.sort((a, b) => (a.type === 'critical' ? -1 : 1));

    res.json({
      total: alerts.length,
      critical: alerts.filter((a) => a.type === 'critical').length,
      warnings: alerts.filter((a) => a.type === 'warning').length,
      alerts,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
