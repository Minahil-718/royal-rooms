# Royal Rooms — Hotel Management System

A real hotel management website with Supabase, role-based access, and live reservations.

**First time?** Open **[SETUP-GUIDE.md](./SETUP-GUIDE.md)** — step-by-step instructions in simple language.

## Features

- Login / Register with **email verification**
- Password **show/hide** toggle
- **Real data** — no fake data, you add rooms and bookings
- **Realtime** reservation updates
- **Roles**: Admin, Staff, Customer — each sees only what they should
- Admin: give **staff bonus**, **customer discount**, manage users
- Beautiful dark UI with gold accents

## Quick Start

```bash
npm install
cp .env.local.example .env.local   # fill in Supabase keys
npm run dev
```

Then follow `SETUP-GUIDE.md` for Supabase setup.

## Tech Stack

- Next.js 16 + TypeScript
- Supabase (Auth, Database, Realtime)
- Tailwind CSS
