# CarePulse — Doctor Appointment & Patient Records System

A full-stack clinic management app: a public website where patients find doctors and request appointments, and a staff dashboard for managing patients, doctors, appointments and booking requests, with built-in analytics.

> **Demo project.** All doctors, patients and statistics are made-up sample data.

**Try the dashboard:** open the staff login and click **Try the demo**, or sign in with
`demo@example.com` / `demo12345`. The demo account is **read-only**: you can open every screen, chart and record, but saving, editing and deleting are switched off.

---

## Features

### Public website
- Modern landing page with services, how-it-works, testimonials and contact
- **Doctors directory** with search and specialty filters, loaded live from the database
- **Booking request form** (no account needed), with validation and spam protection

### Staff dashboard
- **Overview:** greeting banner, key numbers, upcoming appointments, latest booking requests
- **Analytics:** 7 charts on the dashboard, plus a chart strip on every list page (registrations per week, top cities, blood groups, insurance split, busiest doctors and hours, appointment status, request follow-up)
- **Patients:** full records (contact, emergency contact, medical history, allergies, medications, insurance, consent, documents), search and filters, allergy alerts, edit form that saves only changed fields
- **Doctors:** add with profile photo, view profiles, delete
- **Appointments:** create with a 30-minute slot picker that greys out booked times; confirm, cancel, restore, delete
- **Booking requests:** requests from the website with New / Contacted / Closed workflow and tap-to-call
- Responsive on phones, colour-blind-safe charts with hover tooltips and table views

### Security & data quality
- JWT login; every API route requires a login unless explicitly public
- Passwords hashed with bcrypt and never returned by the API
- **Read-only demo role** enforced on the server, not just hidden in the UI
- Patient files served only to logged-in staff; upload type and size limits; rejected uploads are cleaned up
- Input validation on every form with clear messages
- No double-booking: a doctor can't have two active visits within 30 minutes
- Rate limit on the public booking form
- Database errors (duplicates, missing records, records still in use) turned into clear messages

---

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS, TanStack Query, lucide-react |
| Charts | Hand-written SVG components (no chart library) |
| Backend | NestJS 11, TypeScript, Passport JWT, class-validator, Multer |
| Database | PostgreSQL with Prisma 7 (migrations included); works with a local server or Neon |

```
EHR/
├── backend/     NestJS API (src/), Prisma schema & migrations (prisma/), seed scripts (scripts/)
└── frontend/    Next.js app (app/): public pages, staff login, dashboard components
```

---

## Running it locally

**You need:** Node.js 20+ and a PostgreSQL database (local install, or a free Neon project).

### 1. Backend
```bash
cd backend
npm install
cp .env.example .env          # then put your DATABASE_URL and a random JWT_SECRET in it
npx prisma migrate deploy --config prisma7.config.ts
npx prisma generate --config prisma7.config.ts

# Sample data (optional, but makes the dashboard come alive)
npm run seed:doctors          # 15 doctors
npm run seed:appointments     # 20 patients with full records + 30 appointments
npm run seed:requests         # 18 booking requests
npm run create-demo           # read-only demo login: demo@example.com / demo12345

# Your own admin login (password at least 10 characters)
ADMIN_EMAIL=you@example.com ADMIN_PASSWORD='a-long-password' npm run create-admin

npm run start:dev             # API on http://localhost:4000
```

On Windows PowerShell, set the admin variables like this instead:
```powershell
$env:ADMIN_EMAIL='you@example.com'; $env:ADMIN_PASSWORD='a-long-password'; npm run create-admin
```

### 2. Frontend
```bash
cd frontend
npm install
cp .env.example .env.local    # points at http://localhost:4000 by default
npm run dev                   # http://localhost:3000
```

Staff login: http://localhost:3000/admin/login

---

## Roles

| Role | Can log in | Can view | Can change data |
|---|---|---|---|
| `ADMIN` | ✅ | everything | ✅ |
| `DEMO` | ✅ | everything except the staff user list | ❌ (blocked by the server) |

All seed scripts are safe to run more than once.
