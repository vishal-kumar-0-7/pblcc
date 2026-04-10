// routes/suppliers.js
const express = require('express');
const Supplier = require('../models/Supplier');
const { protect, authorise } = require('../middleware/auth');
const router = express.Router();

router.get('/', protect, async (req, res) => {
  try {
    const suppliers = await Supplier.find().sort({ name: 1 });
    res.json(suppliers);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

router.post('/', protect, authorise('admin', 'pharmacist'), async (req, res) => {
  try {
    const supplier = await Supplier.create(req.body);
    res.status(201).json(supplier);
  } catch (err) { res.status(400).json({ message: err.message }); }
});

router.put('/:id', protect, authorise('admin', 'pharmacist'), async (req, res) => {
  try {
    const supplier = await Supplier.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!supplier) return res.status(404).json({ message: 'Supplier not found' });
    res.json(supplier);
  } catch (err) { res.status(400).json({ message: err.message }); }
});

router.delete('/:id', protect, authorise('admin'), async (req, res) => {
  try {
    await Supplier.findByIdAndUpdate(req.params.id, { isActive: false });
    res.json({ message: 'Supplier deactivated' });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

module.exports = router;
