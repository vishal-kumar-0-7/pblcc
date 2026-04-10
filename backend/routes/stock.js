const express = require('express');
const Medicine = require('../models/Medicine');
const { protect, authorise } = require('../middleware/auth');
const router = express.Router();

// GET /api/stock — full stock overview
router.get('/', protect, async (req, res) => {
  try {
    const medicines = await Medicine.find({ isArchived: false }, 'name totalStock minStockLevel batches');
    res.json(medicines);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/stock/in — add stock to existing medicine (new batch)
router.post('/in', protect, authorise('admin', 'pharmacist'), async (req, res) => {
  try {
    const { medicineId, batchNumber, quantity, expiryDate, purchasePrice, supplier } = req.body;

    if (!medicineId) return res.status(400).json({ message: 'medicineId is required' });

    const medicine = await Medicine.findById(medicineId);
    if (!medicine) return res.status(404).json({ message: 'Medicine not found' });

    // Check for existing batch number
    const existingBatch = medicine.batches.find((b) => b.batchNumber === batchNumber);
    if (existingBatch) {
      existingBatch.quantity += parseInt(quantity);
    } else {
      medicine.batches.push({ batchNumber, quantity, expiryDate, purchasePrice, supplier });
    }

    await medicine.save();
    res.json({ message: 'Stock updated', medicine });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// POST /api/stock/out — manual stock deduction (not via billing)
router.post('/out', protect, authorise('admin', 'pharmacist'), async (req, res) => {
  try {
    const { medicineId, batchNumber, quantity, reason } = req.body;

    const medicine = await Medicine.findById(medicineId);
    if (!medicine) return res.status(404).json({ message: 'Medicine not found' });

    const batch = medicine.batches.find((b) => b.batchNumber === batchNumber);
    if (!batch) return res.status(404).json({ message: 'Batch not found' });
    if (batch.quantity < quantity) return res.status(400).json({ message: 'Insufficient stock in batch' });

    batch.quantity -= quantity;
    await medicine.save();

    res.json({ message: `${quantity} units removed. Reason: ${reason || 'manual adjustment'}` });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

module.exports = router;
