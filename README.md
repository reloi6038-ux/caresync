# CareSync — Premium Clinic Management Platform

**Live Demo:** [Frontend](https://caresync-client.onrender.com) | [API](https://caresync-api-zgyq.onrender.com)

CareSync is a production-ready, full-stack healthtech platform designed for the modern healthcare network. Built as a robust monorepo, it provides a seamless, premium booking experience for patients and a powerful management dashboard for clinic administrators.

## ✨ Core Features

- **Public Directory:** Browse and search for clinics by city, specialty, or name.
- **Doctor Profiles:** View verified doctor details, bios, and dynamic availability.
- **Appointment Booking:** Select a slot and book with instant confirmation and a unique reference code.
- **Patient Dashboard:** Manage upcoming and past appointments, cancel visits, and view non-clinical notes from the clinic.
- **Admin Portal:** Clinic admins can manage doctors, configure recurring weekly schedules, oversee clinic appointments, update statuses, and add logistics notes.
- **Secure & Robust:** Role-based access control, HTTP-only cookies, and database-level unique indexes to prevent double-booking.
- **PWA Ready:** Installable web app with offline fallback support for static assets.

## 🛠 Technology Stack

- **Frontend:** React (Vite), Tailwind CSS, React Router, Framer Motion, Axios.
- **Backend:** Node.js, Express.js, MongoDB, Mongoose, JWT, bcrypt.
- **Deployment:** Render (Static Site & Web Service), MongoDB Atlas.

## 🚀 Local Setup

1. Clone the repo: `git clone https://github.com/reloi6038-ux/caresync.git`
2. Install dependencies:
   `npm install && cd server && npm install && cd ../client && npm install`
3. Create `server/.env` with `MONGODB_URI`, `JWT_SECRET`, `CLIENT_URL`, and `PORT`.
4. Seed the database: `cd server && npm run seed`
5. Start the app: `npm run dev` (from the root directory)

## 🔑 Demo Credentials

- **Patient:** `demo.patient@caresync.test` / `PatientDemo123!`
- **Clinic Admin:** `lekki.admin@caresync.test` / `AdminDemo123!`
- **Super Admin:** `super@caresync.test` / `SuperAdmin123!`

> **Demo Project:** All clinics, doctors, and patients are fictional. No real medical records, diagnoses, or prescriptions are stored in this application.
