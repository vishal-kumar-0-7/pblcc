const express = require('express');
const Bill = require('../models/Bill');
const Medicine = require('../models/Medicine');
const { protect, authorise } = require('../middleware/auth');

const router = express.Router();

// ── GET /api/billing — list bills ─────────────────────────────────────────
router.get('/', protect, async (req, res) => {
  try {
    const { date, status } = req.query;
    const query = {};

    if (status) query.status = status;
    if (date) {
      const start = new Date(date);
      start.setHours(0, 0, 0, 0);
      const end = new Date(date);
      end.setHours(23, 59, 59, 999);
      query.createdAt = { $gte: start, $lte: end };
    }

    const bills = await Bill.find(query)
      .populate('generatedBy', 'name')
      .sort({ createdAt: -1 });
    res.json(bills);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ── GET /api/billing/:id ──────────────────────────────────────────────────
router.get('/:id', protect, async (req, res) => {
  try {
    const bill = await Bill.findById(req.params.id).populate('generatedBy', 'name');
    if (!bill) return res.status(404).json({ message: 'Bill not found' });
    res.json(bill);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ── POST /api/billing — generate bill ────────────────────────────────────
router.post('/', protect, async (req, res) => {
  try {
    const { patientName, patientPhone, items, discount, paymentMode } = req.body;

    if (!items || !items.length)
      return res.status(400).json({ message: 'Bill must have at least one item' });

    const billItems = [];
    let subtotal = 0;
    let gstTotal = 0;

    for (const item of items) {
      const medicine = await Medicine.findById(item.medicineId);
      if (!medicine) return res.status(404).json({ message: `Medicine ${item.medicineId} not found` });

      // Validate stock — cannot go negative
      if (medicine.totalStock < item.quantity)
        return res.status(400).json({ message: `Insufficient stock for ${medicine.name}` });

      // Check no expired batch is being sold
      const validBatch = medicine.batches.find(
        (b) => b.quantity >= item.quantity && new Date(b.expiryDate) > new Date()
      );
      if (!validBatch)
        return res.status(400).json({ message: `No valid non-expired batch for ${medicine.name}` });

      // Deduct stock from batch
      validBatch.quantity -= item.quantity;
      await medicine.save();

      const itemTotal = medicine.sellingPrice * item.quantity;
      const itemGst = (itemTotal * medicine.gstPercent) / 100;
      subtotal += itemTotal;
      gstTotal += itemGst;

      billItems.push({
        medicine:  medicine._id,
        name:      medicine.name,
        batch:     validBatch.batchNumber,
        quantity:  item.quantity,
        unitPrice: medicine.sellingPrice,
        gstPercent:medicine.gstPercent,
        total:     itemTotal,
      });
    }

    const disc = discount || 0;
    const grandTotal = subtotal + gstTotal - disc;

    const bill = await Bill.create({
      patientName,
      patientPhone,
      items: billItems,
      subtotal,
      gstTotal,
      discount: disc,
      grandTotal,
      paymentMode: paymentMode || 'cash',
      generatedBy: req.user._id,
    });

    res.status(201).json(bill);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// ── PUT /api/billing/:id/cancel ───────────────────────────────────────────
router.put('/:id/cancel', protect, authorise('admin', 'pharmacist'), async (req, res) => {
  try {
    const bill = await Bill.findByIdAndUpdate(
      req.params.id, { status: 'cancelled' }, { new: true }
    );
    if (!bill) return res.status(404).json({ message: 'Bill not found' });
    res.json(bill);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
