# PharmaCore — Pharmacy Management System

Full-stack pharmacy management system built with React + Node.js + Express + MongoDB.

---

## Project Structure

```
pharmacore/
├── backend/                  # Node.js + Express + MongoDB API
│   ├── server.js             # Entry point
│   ├── .env                  # Environment variables
│   ├── seed.js               # Database seeder
│   ├── config/
│   │   └── db.js             # MongoDB connection
│   ├── middleware/
│   │   └── auth.js           # JWT protect + role authorise
│   ├── models/
│   │   ├── User.js
│   │   ├── Medicine.js       # With batch tracking + virtuals
│   │   ├── Bill.js           # Auto bill number + stock deduction
│   │   ├── Supplier.js
│   │   ├── Reminder.js
│   │   └── Marketplace.js
│   └── routes/
│       ├── auth.js           # Login, register, /me
│       ├── medicines.js      # CRUD + expiring + low-stock
│       ├── billing.js        # Generate bill, validates stock & expiry
│       ├── stock.js          # Stock in / stock out
│       ├── suppliers.js
│       ├── reminders.js
│       ├── marketplace.js    # Listings + purchase requests
│       ├── users.js
│       ├── alerts.js         # Smart alerts engine
│       └── analytics.js      # Dashboard stats + 7-day revenue
│
└── frontend/                 # React 18 SPA
    └── src/
        ├── App.jsx           # Router setup
        ├── index.css         # All styles + CSS variables
        ├── utils/
        │   └── api.js        # Axios + JWT interceptor + 401 redirect
        ├── context/
        │   ├── AuthContext.jsx   # Global user state
        │   └── ToastContext.jsx  # Global toast notifications
        ├── components/
        │   └── Layout.jsx    # Sidebar + Outlet
        └── pages/
            ├── Login.jsx
            ├── Dashboard.jsx
            ├── Medicines.jsx
            ├── Billing.jsx
            └── AllPages.jsx  # Stock, Expiry, Alerts, Suppliers,
                              # Reminders, Marketplace, Shortage,
                              # Users, Analytics
```

---

## Quick Start

### Prerequisites

- Node.js v18+
- MongoDB (local or MongoDB Atlas)
- npm or yarn

---

### 1. Backend Setup

```bash
cd backend
npm install
```

Edit `.env` if needed:
```
PORT=5000
MONGO_URI=mongodb://localhost:27017/pharmacore
JWT_SECRET=pharmacore_super_secret_key_change_in_production
NODE_ENV=development
```

Seed the database with sample data:
```bash
node seed.js
```

Start the backend server:
```bash
# Development (auto-restart)
npm run dev

# Production
npm start
```

Server runs at: `http://localhost:5000`

---

### 2. Frontend Setup

```bash
cd frontend
npm install
npm start
```

Frontend runs at: `http://localhost:3000`

The `"proxy": "http://localhost:5000"` in `package.json` forwards all `/api` calls to the backend automatically.

---

### 3. Login Credentials

| Role        | Email                      | Password   |
|-------------|----------------------------|------------|
| Admin       | admin@pharmacore.in        | admin123   |
| Pharmacist  | pharma@pharmacore.in       | pharm123   |
| Staff       | staff@pharmacore.in        | staff123   |

---

## API Reference

### Auth
| Method | Endpoint                    | Access  | Description              |
|--------|-----------------------------|---------|--------------------------|
| POST   | `/api/auth/login`           | Public  | Login, returns JWT       |
| POST   | `/api/auth/register`        | Admin   | Create new user          |
| GET    | `/api/auth/me`              | Any     | Get current user profile |
| PUT    | `/api/auth/change-password` | Any     | Change own password      |

### Medicines
| Method | Endpoint                        | Access             | Description              |
|--------|---------------------------------|--------------------|--------------------------|
| GET    | `/api/medicines`                | Any                | List all (search/filter) |
| GET    | `/api/medicines/expiring?days=` | Any                | Expiring soon            |
| GET    | `/api/medicines/low-stock`      | Any                | Below min stock level    |
| GET    | `/api/medicines/:id`            | Any                | Single medicine          |
| POST   | `/api/medicines`                | Admin, Pharmacist  | Add medicine + batch     |
| PUT    | `/api/medicines/:id`            | Admin, Pharmacist  | Update medicine          |
| POST   | `/api/medicines/:id/batch`      | Admin, Pharmacist  | Add new batch (stock in) |
| DELETE | `/api/medicines/:id`            | Admin              | Archive medicine         |

### Billing
| Method | Endpoint               | Access | Description                         |
|--------|------------------------|--------|-------------------------------------|
| GET    | `/api/billing`         | Any    | List bills (filter by date, status) |
| GET    | `/api/billing/:id`     | Any    | Single bill                         |
| POST   | `/api/billing`         | Any    | Generate bill (deducts stock)       |
| PUT    | `/api/billing/:id/cancel` | Admin, Pharmacist | Cancel bill            |

### Stock
| Method | Endpoint         | Access            | Description              |
|--------|------------------|-------------------|--------------------------|
| GET    | `/api/stock`     | Any               | Full stock overview      |
| POST   | `/api/stock/in`  | Admin, Pharmacist | Add stock (new batch)    |
| POST   | `/api/stock/out` | Admin, Pharmacist | Manual stock deduction   |

### Alerts
| Method | Endpoint      | Access | Description                        |
|--------|---------------|--------|------------------------------------|
| GET    | `/api/alerts` | Any    | Smart alerts (stock + expiry scan) |

### Analytics
| Method | Endpoint                    | Access            | Description              |
|--------|-----------------------------|-------------------|--------------------------|
| GET    | `/api/analytics/dashboard`  | Admin, Pharmacist | Full dashboard stats     |

### Suppliers
| Method | Endpoint              | Access            | Description    |
|--------|-----------------------|-------------------|----------------|
| GET    | `/api/suppliers`      | Any               | List suppliers |
| POST   | `/api/suppliers`      | Admin, Pharmacist | Add supplier   |
| PUT    | `/api/suppliers/:id`  | Admin, Pharmacist | Update         |
| DELETE | `/api/suppliers/:id`  | Admin             | Deactivate     |

### Reminders
| Method | Endpoint              | Access | Description        |
|--------|-----------------------|--------|--------------------|
| GET    | `/api/reminders`      | Any    | List reminders     |
| POST   | `/api/reminders`      | Any    | Create reminder    |
| PUT    | `/api/reminders/:id`  | Any    | Update reminder    |
| DELETE | `/api/reminders/:id`  | Any    | Remove reminder    |

### Marketplace
| Method | Endpoint                               | Access | Description               |
|--------|----------------------------------------|--------|---------------------------|
| GET    | `/api/marketplace`                     | Any    | Active listings           |
| POST   | `/api/marketplace`                     | Any    | Create listing            |
| POST   | `/api/marketplace/:id/request`         | Any    | Send purchase request     |
| PUT    | `/api/marketplace/:id/request/:reqId`  | Any    | Approve / reject request  |

### Users (Admin only)
| Method | Endpoint          | Access | Description       |
|--------|-------------------|--------|-------------------|
| GET    | `/api/users`      | Admin  | List all users    |
| PUT    | `/api/users/:id`  | Admin  | Update user       |
| DELETE | `/api/users/:id`  | Admin  | Deactivate user   |

---

## Role Permissions

| Feature             | Admin | Pharmacist | Staff |
|---------------------|-------|------------|-------|
| Add / edit medicines| ✅    | ✅         | ❌    |
| Generate bills      | ✅    | ✅         | ✅    |
| Manage suppliers    | ✅    | ✅         | ❌    |
| View reports        | ✅    | ✅         | ❌    |
| Manage users        | ✅    | ❌         | ❌    |
| Analytics dashboard | ✅    | ✅         | ❌    |
| System settings     | ✅    | ❌         | ❌    |

---

## Key Technical Decisions

### Backend
- **Medicines archived, never deleted** — preserves billing history
- **Stock cannot go negative** — enforced in billing route before save
- **Expired medicine cannot be sold** — billing route checks batch expiry
- **Batch-level tracking** — each medicine can have multiple batches with different expiry dates
- **JWT in Authorization header** — `Bearer <token>`, 8-hour expiry
- **bcrypt with salt 10** — passwords hashed before saving

### Frontend
- **Axios interceptor** — attaches JWT to every request automatically
- **401 auto-redirect** — expired token sends user to login
- **React Context** — auth state and toasts available everywhere
- **proxy in package.json** — no CORS issues in development
- **Protected routes** — unauthenticated users redirected to `/login`

---

## Deployment

### Backend (e.g. Render / Railway)
1. Set environment variables: `MONGO_URI`, `JWT_SECRET`, `PORT`
2. Build command: `npm install`
3. Start command: `node server.js`

### Frontend (e.g. Vercel / Netlify)
1. Build command: `npm run build`
2. Output directory: `build`
3. Set `REACT_APP_API_URL` if backend is on a different domain
4. Update `api.js` baseURL to use the env variable

---

## Next Steps (Phase 3 Features)

- [ ] AI demand prediction (integrate with Python ML model)
- [ ] Medicine locator with shelf map
- [ ] SMS/WhatsApp reminders via Twilio
- [ ] Barcode scanner integration
- [ ] PDF bill generation and printing
- [ ] Multi-pharmacy support
- [ ] Offline mode with service workers


