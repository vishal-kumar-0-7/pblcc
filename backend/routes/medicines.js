const express = require('express');
const Medicine = require('../models/Medicine');
const { protect, authorise } = require('../middleware/auth');

const router = express.Router();

// ── GET /api/medicines — list all (with search & filter) ──────────────────
router.get('/', protect, async (req, res) => {
  try {
    const { search, category, status } = req.query;
    const query = { isArchived: false };

    if (search) query.name = { $regex: search, $options: 'i' };
    if (category) query.category = category;

    let medicines = await Medicine.find(query).populate('batches.supplier', 'name');

    // Filter by stock status (virtual field — done in JS)
    if (status) {
      medicines = medicines.filter((m) => m.stockStatus === status);
    }

    res.json(medicines);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ── GET /api/medicines/expiring — medicines expiring soon ──────────────────
router.get('/expiring', protect, async (req, res) => {
  try {
    const days = parseInt(req.query.days) || 30;
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() + days);

    const medicines = await Medicine.find({
      isArchived: false,
      'batches.expiryDate': { $lte: cutoff, $gte: new Date() },
    });

    res.json(medicines);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ── GET /api/medicines/low-stock ───────────────────────────────────────────
router.get('/low-stock', protect, async (req, res) => {
  try {
    const medicines = await Medicine.find({ isArchived: false });
    const lowStock = medicines.filter((m) => m.totalStock <= m.minStockLevel);
    res.json(lowStock);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ── GET /api/medicines/:id ─────────────────────────────────────────────────
router.get('/:id', protect, async (req, res) => {
  try {
    const medicine = await Medicine.findById(req.params.id).populate('batches.supplier', 'name');
    if (!medicine) return res.status(404).json({ message: 'Medicine not found' });
    res.json(medicine);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ── POST /api/medicines — add new medicine + first batch ──────────────────
router.post('/', protect, authorise('admin', 'pharmacist'), async (req, res) => {
  try {
    const {
      name, genericName, category, sellingPrice, mrp, gstPercent,
      shelfLocation, minStockLevel, barcode,
      batchNumber, quantity, expiryDate, purchasePrice, supplier,
    } = req.body;

    const medicine = await Medicine.create({
      name, genericName, category, sellingPrice, mrp,
      gstPercent: gstPercent || 5,
      shelfLocation, minStockLevel: minStockLevel || 50, barcode,
      batches: [{
        batchNumber, quantity, expiryDate, purchasePrice, supplier,
      }],
    });

    res.status(201).json(medicine);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// ── PUT /api/medicines/:id — update medicine details ──────────────────────
router.put('/:id', protect, authorise('admin', 'pharmacist'), async (req, res) => {
  try {
    const medicine = await Medicine.findByIdAndUpdate(req.params.id, req.body, {
      new: true, runValidators: true,
    });
    if (!medicine) return res.status(404).json({ message: 'Medicine not found' });
    res.json(medicine);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// ── POST /api/medicines/:id/batch — add new batch (stock in) ──────────────
router.post('/:id/batch', protect, authorise('admin', 'pharmacist'), async (req, res) => {
  try {
    const medicine = await Medicine.findById(req.params.id);
    if (!medicine) return res.status(404).json({ message: 'Medicine not found' });

    medicine.batches.push(req.body);
    await medicine.save();
    res.json(medicine);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// ── DELETE /api/medicines/:id — archive medicine ──────────────────────────
router.delete('/:id', protect, authorise('admin'), async (req, res) => {
  try {
    await Medicine.findByIdAndUpdate(req.params.id, { isArchived: true });
    res.json({ message: 'Medicine archived' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
