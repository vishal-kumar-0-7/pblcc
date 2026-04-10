const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config();

const User     = require('./models/User');
const Medicine = require('./models/Medicine');
const Supplier = require('./models/Supplier');

const seed = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected to MongoDB');

  // Clear existing
  await User.deleteMany();
  await Supplier.deleteMany();
  await Medicine.deleteMany();
  console.log('Cleared existing data');

  // ── Users ──────────────────────────────────────────────────────────────
  const users = await User.create([
    { name: 'Admin User',       email: 'admin@pharmacore.in',  password: 'admin123',  role: 'admin' },
    { name: 'Dr. Rekha Sharma', email: 'pharma@pharmacore.in', password: 'pharm123',  role: 'pharmacist' },
    { name: 'Mohan Kumar',      email: 'staff@pharmacore.in',  password: 'staff123',  role: 'staff' },
  ]);
  console.log(`✅ Created ${users.length} users`);

  // ── Suppliers ──────────────────────────────────────────────────────────
  const suppliers = await Supplier.create([
    { name: 'MedLine Pharma Pvt. Ltd.', contactPerson: 'Rajesh Gupta',  phone: '+91 98201 45321', email: 'orders@medline.in',    city: 'Nashik' },
    { name: 'Apollo Pharmacies Supply', contactPerson: 'Sunita Verma',  phone: '+91 80401 55221', email: 'supply@apolloph.com',  city: 'Mumbai' },
    { name: 'Cipla Distribution',       contactPerson: 'Anil Joshi',    phone: '+91 22 2482 8888',email: 'dist@cipla.com',       city: 'Pune'   },
    { name: 'Sun Pharma Wholesaler',    contactPerson: 'Kavita Sharma', phone: '+91 22 4324 4324',email: 'wholesale@sunpharma.com', city: 'Mumbai', isActive: false },
  ]);
  console.log(`✅ Created ${suppliers.length} suppliers`);

  // ── Medicines ──────────────────────────────────────────────────────────
  const medicines = await Medicine.create([
    {
      name: 'Paracetamol 500mg', genericName: 'Paracetamol',
      category: 'Analgesic', sellingPrice: 8.5, mrp: 10, gstPercent: 5,
      shelfLocation: 'Row A, Shelf 1', minStockLevel: 50,
      batches: [{ batchNumber: 'P-2401', quantity: 425, expiryDate: '2026-08-15', purchasePrice: 6, supplier: suppliers[0]._id }],
    },
    {
      name: 'Amoxicillin 250mg', genericName: 'Amoxicillin',
      category: 'Antibiotic', sellingPrice: 22, mrp: 25, gstPercent: 5,
      shelfLocation: 'Row B, Shelf 2', minStockLevel: 50,
      batches: [{ batchNumber: 'A-2302', quantity: 8, expiryDate: '2025-12-10', purchasePrice: 18, supplier: suppliers[1]._id }],
    },
    {
      name: 'Cetirizine 10mg', genericName: 'Cetirizine',
      category: 'Antihistamine', sellingPrice: 9, mrp: 11, gstPercent: 5,
      shelfLocation: 'Row A, Shelf 4', minStockLevel: 30,
      batches: [{ batchNumber: 'C-2203', quantity: 120, expiryDate: '2026-03-20', purchasePrice: 7, supplier: suppliers[2]._id }],
    },
    {
      name: 'Metformin 500mg', genericName: 'Metformin',
      category: 'Antidiabetic', sellingPrice: 15, mrp: 18, gstPercent: 5,
      shelfLocation: 'Row C, Shelf 1', minStockLevel: 60,
      batches: [{ batchNumber: 'M-2308', quantity: 216, expiryDate: '2026-06-30', purchasePrice: 12, supplier: suppliers[2]._id }],
    },
    {
      name: 'Atorvastatin 10mg', genericName: 'Atorvastatin',
      category: 'Cardiac', sellingPrice: 25, mrp: 30, gstPercent: 12,
      shelfLocation: 'Row C, Shelf 3', minStockLevel: 40,
      batches: [{ batchNumber: 'AT-2210', quantity: 180, expiryDate: '2026-11-05', purchasePrice: 20, supplier: suppliers[0]._id }],
    },
    {
      name: 'Cephalexin 500mg', genericName: 'Cephalexin',
      category: 'Antibiotic', sellingPrice: 18, mrp: 22, gstPercent: 5,
      shelfLocation: 'Row B, Shelf 1', minStockLevel: 40,
      batches: [{ batchNumber: 'B-2201', quantity: 42, expiryDate: '2025-04-09', purchasePrice: 14, supplier: suppliers[0]._id }],
    },
    {
      name: 'Aspirin 75mg', genericName: 'Aspirin',
      category: 'Cardiac', sellingPrice: 6, mrp: 8, gstPercent: 5,
      shelfLocation: 'Row C, Shelf 2', minStockLevel: 50,
      batches: [{ batchNumber: 'AS-2209', quantity: 12, expiryDate: '2025-09-22', purchasePrice: 4, supplier: suppliers[2]._id }],
    },
    {
      name: 'Omeprazole 20mg', genericName: 'Omeprazole',
      category: 'Antacid', sellingPrice: 12, mrp: 15, gstPercent: 5,
      shelfLocation: 'Row D, Shelf 2', minStockLevel: 30,
      batches: [{ batchNumber: 'O-2405', quantity: 95, expiryDate: '2025-07-18', purchasePrice: 9, supplier: suppliers[1]._id }],
    },
    {
      name: 'Vitamin D3 60K', genericName: 'Cholecalciferol',
      category: 'Vitamin', sellingPrice: 35, mrp: 40, gstPercent: 0,
      shelfLocation: 'Row E, Shelf 1', minStockLevel: 20,
      batches: [{ batchNumber: 'VD-2401', quantity: 340, expiryDate: '2027-01-10', purchasePrice: 28, supplier: suppliers[3]._id }],
    },
    {
      name: 'Metronidazole 400mg', genericName: 'Metronidazole',
      category: 'Antibiotic', sellingPrice: 10, mrp: 12, gstPercent: 5,
      shelfLocation: 'Row B, Shelf 4', minStockLevel: 40,
      batches: [{ batchNumber: 'M-2205', quantity: 60, expiryDate: '2025-04-21', purchasePrice: 7, supplier: suppliers[2]._id }],
    },
  ]);
  console.log(`✅ Created ${medicines.length} medicines`);

  console.log('\n🎉 Seed complete! Login credentials:');
  console.log('   Admin:      admin@pharmacore.in   / admin123');
  console.log('   Pharmacist: pharma@pharmacore.in  / pharm123');
  console.log('   Staff:      staff@pharmacore.in   / staff123');

  process.exit(0);
};

seed().catch((err) => { console.error(err); process.exit(1); });
