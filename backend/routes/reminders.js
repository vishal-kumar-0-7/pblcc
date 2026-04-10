const express = require('express');
const Reminder = require('../models/Reminder');
const { protect } = require('../middleware/auth');
const router = express.Router();

router.get('/', protect, async (req, res) => {
  try {
    const reminders = await Reminder.find({ isActive: true }).sort({ createdAt: -1 });
    res.json(reminders);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

router.post('/', protect, async (req, res) => {
  try {
    const reminder = await Reminder.create({ ...req.body, createdBy: req.user._id });
    res.status(201).json(reminder);
  } catch (err) { res.status(400).json({ message: err.message }); }
});

router.put('/:id', protect, async (req, res) => {
  try {
    const reminder = await Reminder.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!reminder) return res.status(404).json({ message: 'Reminder not found' });
    res.json(reminder);
  } catch (err) { res.status(400).json({ message: err.message }); }
});

router.delete('/:id', protect, async (req, res) => {
  try {
    await Reminder.findByIdAndUpdate(req.params.id, { isActive: false });
    res.json({ message: 'Reminder removed' });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

module.exports = router;
