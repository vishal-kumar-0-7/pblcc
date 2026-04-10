const express = require('express');
const Marketplace = require('../models/Marketplace');
const { protect } = require('../middleware/auth');
const router = express.Router();

// Get all active listings
router.get('/', protect, async (req, res) => {
  try {
    const listings = await Marketplace.find({ status: 'active' })
      .populate('listedBy', 'name')
      .sort({ expiryDate: 1 });
    res.json(listings);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// Create a new listing
router.post('/', protect, async (req, res) => {
  try {
    const listing = await Marketplace.create({
      ...req.body,
      listedBy: req.user._id,
    });
    res.status(201).json(listing);
  } catch (err) { res.status(400).json({ message: err.message }); }
});

// Send purchase request
router.post('/:id/request', protect, async (req, res) => {
  try {
    const listing = await Marketplace.findById(req.params.id);
    if (!listing) return res.status(404).json({ message: 'Listing not found' });
    listing.requests.push({ buyerUser: req.user._id, buyerPharmacy: req.body.pharmacyName });
    await listing.save();
    res.json({ message: 'Purchase request sent' });
  } catch (err) { res.status(400).json({ message: err.message }); }
});

// Approve / reject a request
router.put('/:id/request/:reqId', protect, async (req, res) => {
  try {
    const listing = await Marketplace.findById(req.params.id);
    if (!listing) return res.status(404).json({ message: 'Listing not found' });
    const request = listing.requests.id(req.params.reqId);
    if (!request) return res.status(404).json({ message: 'Request not found' });
    request.status = req.body.status; // 'approved' or 'rejected'
    if (req.body.status === 'approved') listing.status = 'sold';
    await listing.save();
    res.json(listing);
  } catch (err) { res.status(400).json({ message: err.message }); }
});

module.exports = router;
