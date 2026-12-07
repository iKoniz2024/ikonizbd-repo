# Ikoniz Retouch — Digital Photo Post-Production Platform

A modern, high-performance **Full-Stack Next.js (App Router)** website and client operations hub for **Ikoniz Limited**, modeled after high-standard production architectures.

---

## 🌟 Architecture Overview

- **Framework**: Next.js 16 (App Router) with React 19 & TypeScript
- **Styling**: Tailwind CSS with custom dark/light theme support (`next-themes`)
- **Database**: MongoDB Native Driver with connection pooling & GridFS capability
- **Authentication**: Secure JWT tokens & bcrypt password hashing (Salt rounds: 12)
- **Lead Capture & Quote Engine**: Interactive modal + direct contact form with MongoDB persistence and Nodemailer SMTP notifications
- **Interactive Before/After Slider**: Dynamic side-by-side retouching inspection
- **Protected Admin Hub**: `/admin` dashboard for viewing client leads and managing job statuses

---

## 🚀 Getting Started

### 1. Environment Configuration

Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

Set your MongoDB connection string and admin credentials:
```env
MONGODB_URI=mongodb://127.0.0.1:27017/ikoniz-retouch
ADMIN_EMAIL=admin@ikoniz.com
ADMIN_PASSWORD=admin123
JWT_SECRET=your_super_secret_jwt_random_key_here
```

### 2. Run the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### 3. Production Build

```bash
npm run build
npm run start
```

### 4. Admin Seeding

Seed default admin user into MongoDB:
```bash
npm run seed:admin
```

---

## 📂 Project Structure

```
├── public/                 # Static assets (logos, icons, favicons)
├── src/
│   ├── app/                # Next.js App Router (pages & API endpoints)
│   │   ├── about-us/       # About Ikoniz Limited page
│   │   ├── admin/          # Protected Admin Operations Portal
│   │   ├── api/            # Serverless API routes (quote, contact, admin auth)
│   │   ├── contact-us/     # Contact page & message submission
│   │   ├── portfolio/      # Portfolio showcase & interactive sliders
│   │   ├── services/       # Retouching services catalog
│   │   ├── globals.css     # Global styles & custom scrollbars
│   │   ├── layout.tsx      # Root layout with providers & modals
│   │   └── page.tsx        # High-conversion homepage
│   ├── components/         # Reusable UI components
│   │   ├── layout/         # Header, Footer, Floating buttons
│   │   ├── modals/         # Free Trial & Quote modal
│   │   ├── providers/      # ThemeProvider
│   │   └── sections/       # Hero, ServicesGrid, BeforeAfterSlider, WhyUs, etc.
│   ├── data/               # Services and projects data definitions
│   ├── lib/                # Database pooling, JWT auth, context, utils
│   └── scripts/            # Seed scripts (seedAdmin.ts)
├── next.config.mjs         # Next.js optimization configuration
├── tailwind.config.ts      # Tailwind CSS theme configuration
└── tsconfig.json           # TypeScript configuration with @/* path alias
```
