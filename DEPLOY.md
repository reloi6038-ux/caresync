# Deploying CareSync to Render

## Prerequisites
- GitHub repo pushed
- MongoDB Atlas cluster running
- Render account

## Step 1 — Deploy API (Backend)

1. Render Dashboard → **New +** → **Web Service**
2. Connect your GitHub repo
3. Configure:
   - **Name:** `caresync-api`
   - **Root Directory:** *(leave blank)*
   - **Build Command:** `cd server && npm install`
   - **Start Command:** `cd server && npm start`
   - **Environment:** Node
   - **Region:** Frankfurt (or closest to Nigeria)
4. Add environment variables:
   - `NODE_ENV=production`
   - `PORT=10000`
   - `MONGODB_URI=<your-atlas-uri>`
   - `JWT_SECRET=<long-random-string>`
   - `CLIENT_URL=https://caresync-client.onrender.com`
5. Click **Create Web Service**
6. Wait for the deploy → copy the API URL (e.g., `https://caresync-api.onrender.com`)

## Step 2 — Deploy Frontend (Static)

1. Render Dashboard → **New +** → **Static Site**
2. Connect your GitHub repo
3. Configure:
   - **Name:** `caresync-client`
   - **Build Command:** `cd client && npm install && npm run build`
   - **Publish Directory:** `./client/dist`
4. Add environment variable:
   - `VITE_API_URL=https://caresync-api.onrender.com/api`
5. Add rewrite rule:
   - Source: `/*`
   - Destination: `/index.html`
6. Click **Create Static Site**

## Step 3 — Verify

- Visit `https://caresync-api.onrender.com/api/health` → should return `"status": "ok"`
- Visit `https://caresync-client.onrender.com` → homepage should load
- Sign in with `demo.patient@caresync.test` / `PatientDemo123!`

## Post-Deploy Checklist

- [ ] Health endpoint returns OK
- [ ] Homepage loads without CORS errors
- [ ] Login works
- [ ] Booking works
- [ ] Admin dashboard loads for admin accounts
- [ ] PWA installs (open in Chrome → install icon in URL bar)