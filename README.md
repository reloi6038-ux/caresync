# CareSync — Premium Clinic Booking & Management

CareSync is an enterprise-grade healthtech platform designed for the modern healthcare network. It allows patients to discover clinics, find doctors, and book appointments, while providing clinic administrators with a powerful dashboard to manage their operations.

> **Demo Project:** All clinics, doctors, and patients are fictional.

## 🚀 Technology Stack

- **Frontend:** React (Vite), Tailwind CSS, React Router, Axios, Framer Motion
- **Backend:** Node.js, Express.js, MongoDB, Mongoose
- **Architecture:** Monorepo (`client` + `server`)

## 📂 Project Structure

```text
caresync/
├── client/                 # React Frontend
│   ├── src/
│   │   ├── api/            # Axios configuration
│   │   ├── components/     # Reusable UI components (Navbar, ProtectedRoute)
│   │   ├── context/        # Auth Context
│   │   ├── pages/          # Page components (Home, Login, Clinics)
│   │   └── App.jsx         # Router setup
│   └── package.json
├── server/                 # Express Backend
│   ├── config/             # Database and constants
│   ├── controllers/        # Route logic
│   ├── middleware/         # Auth guards
│   ├── models/             # Mongoose schemas
│   ├── routes/             # API endpoints
│   ├── seed/               # Demo data scripts
│   ├── utils/              # Helpers
│   ├── app.js              # Express app setup
│   └── server.js           # Entry point
└── package.json            # Root package.json (concurrently)
```
