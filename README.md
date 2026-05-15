# BuildProConnect

**Integrated Property Listing & CRM Platform for Real Estate Agents in Ghana**

A production-ready, full-stack SaaS application built with React, Node.js, Express, and MongoDB.

---

## Features

### For Real Estate Agents
- Property listing management (CRUD with image uploads)
- CRM dashboard with lead tracking and pipeline management
- Inquiry management and client communication
- Follow-up reminders and notifications
- Performance analytics and reporting

### For Clients
- Browse and search properties with advanced filters
- Save favorite properties
- Send inquiries directly to agents
- Track inquiry responses

### For Admins
- Platform-wide analytics dashboard
- User management (activate/suspend accounts)
- Property approval workflow
- Activity monitoring

---

## Tech Stack

**Frontend:** React 18, Vite, TailwindCSS, Framer Motion, Zustand, React Router DOM, React Hook Form, Zod, Recharts, Lucide React, TanStack Table

**Backend:** Node.js, Express.js, MongoDB/Mongoose, JWT Auth, bcryptjs, Multer, Cloudinary, Nodemailer, Socket.io, node-cron

**Security:** JWT access/refresh tokens, RBAC, HTTP-only cookies, rate limiting, Helmet, input validation

---

## Project Structure

```
BuildProConnect/
├── src/                    # React frontend
│   ├── animations/         # Framer Motion variants
│   ├── components/         # Reusable UI components
│   ├── constants/          # App-wide constants
│   ├── hooks/              # Custom React hooks
│   ├── layouts/            # Page layout components
│   ├── lib/                # Axios instance, utilities
│   ├── pages/              # Page components
│   │   ├── auth/           # Login, Register, etc.
│   │   ├── dashboard/      # Dashboard pages
│   │   └── public/         # Public pages
│   ├── routes/             # React Router configuration
│   ├── store/              # Zustand state stores
│   └── styles/             # Global CSS
├── server/                 # Express backend
│   ├── config/             # DB & Cloudinary config
│   ├── controllers/        # Route handlers
│   ├── middleware/          # Auth, error, upload middleware
│   ├── models/             # Mongoose schemas
│   ├── routes/             # API route definitions
│   ├── services/           # Email, Cloudinary, notification
│   ├── validations/        # Express-validator rules
│   ├── utils/              # Helpers, constants
│   ├── jobs/               # Cron jobs
│   ├── sockets/            # Socket.io setup
│   ├── scripts/            # DB seed script
│   └── server.js           # Express entry point
├── index.html
├── vite.config.js
├── tailwind.config.js
└── package.json
```

---

## Getting Started

### Prerequisites
- Node.js >= 18
- MongoDB Atlas account (or local MongoDB)
- Cloudinary account
- Gmail account (for SMTP)

### Installation

1. **Clone and install frontend dependencies:**
```bash
cd BuildProConnect
npm install
```

2. **Install backend dependencies:**
```bash
cd server
npm install
```

3. **Configure environment variables:**

Copy `.env.example` to `.env` in both root and `server/` directories and fill in your values.

4. **Seed the database:**
```bash
cd server
npm run seed
```

Default accounts:
- **Admin:** admin@buildproconnect.com / Admin123
- **Agent:** kwame@buildproconnect.com / Agent123
- **Client:** kofi@gmail.com / Client123

5. **Start development servers:**

From the root directory:
```bash
npm run dev:full
```

Or separately:
```bash
# Terminal 1 - Frontend
npm run dev

# Terminal 2 - Backend
cd server && npm run dev
```

Frontend: http://localhost:5173
Backend: http://localhost:5000

---

## API Endpoints

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/register | Register new user |
| POST | /api/auth/login | Login |
| POST | /api/auth/logout | Logout |
| POST | /api/auth/refresh | Refresh access token |
| GET | /api/auth/me | Get current user |
| GET | /api/auth/verify-email/:token | Verify email |
| POST | /api/auth/forgot-password | Request password reset |
| POST | /api/auth/reset-password | Reset password |

### Properties
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/properties | List (public, filtered) |
| GET | /api/properties/featured | Featured properties |
| GET | /api/properties/:id | Single property |
| POST | /api/properties | Create (agent) |
| PUT | /api/properties/:id | Update (owner/admin) |
| DELETE | /api/properties/:id | Delete (owner/admin) |
| PUT | /api/properties/:id/approve | Approve (admin) |
| GET | /api/properties/my-listings | Agent's properties |

### Leads (Agent/Admin)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/leads | List leads |
| POST | /api/leads | Create lead |
| PUT | /api/leads/:id | Update lead |
| DELETE | /api/leads/:id | Delete lead |
| POST | /api/leads/:id/notes | Add note |
| GET | /api/leads/pipeline/stats | Pipeline stats |

### Inquiries
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/inquiries | Send inquiry (client) |
| GET | /api/inquiries/agent | Agent's inquiries |
| GET | /api/inquiries/client | Client's inquiries |
| PUT | /api/inquiries/:id/respond | Respond (agent) |

### Users, Notifications, Analytics, Uploads, Favorites
All follow RESTful patterns. See route files for full details.

---

## Deployment

### Frontend (Vercel)
1. Push to GitHub
2. Connect repo to Vercel
3. Set build command: `npm run build`
4. Set output directory: `dist`
5. Add env variable: `VITE_API_URL=https://your-api.onrender.com/api`

### Backend (Render)
1. Create new Web Service
2. Root directory: `server`
3. Build command: `npm install`
4. Start command: `npm start`
5. Add all environment variables from `.env.example`

### Database (MongoDB Atlas)
1. Create a free cluster
2. Add connection string to `MONGO_URI`
3. Whitelist IP addresses

---

## License
MIT
