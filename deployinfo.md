# VPS Deployment Guide for EAAC (Shikhon Academy)

This document outlines all the steps, configurations, and scripts we used to successfully deploy the EAAC website (Frontend + Backend + PostgreSQL) to an Ubuntu VPS. Keep this file safe for future reference or if you ever need to migrate to a new server.

---

## 1. Initial VPS Setup

### Accessing the VPS
We access the VPS via SSH as the `root` user:
```bash
ssh root@187.53.132.24
```

### GitHub Authentication
Instead of using Personal Access Tokens (PATs) which expire, we use the SSH deploy key in `/root/.ssh/id_ed25519` authorized on the `brainforge26-tech` GitHub account. 
This allows the server to pull code securely without passwords.
```bash
# Add github to known hosts
ssh-keyscan github.com >> /root/.ssh/known_hosts

# Clone the repository
cd /var/www
git clone git@github.com:brainforge26-tech/eaac.git eaac
```

---

## 2. Docker Deployment

The application runs containerized using Docker Compose:
- **Database:** PostgreSQL 16 Alpine (`eaac_postgres`)
- **Backend:** Express & Prisma API (`eaac_backend` mapped to `localhost:5002`)
- **Frontend:** Next.js Static Export + Nginx (`eaac_frontend` mapped to `localhost:3002`)

**Running / Updating:**
```bash
cd /var/www/eaac
docker compose down || true
docker compose up --build -d
```

---

## 3. Nginx & SSL Configuration

Nginx acts as a reverse proxy for both Frontend and Backend containers:
- **Frontend Domain:** `shikhonacademy.com` and `www.shikhonacademy.com` (Mapped to `localhost:3002`)
- **Backend Domain:** `api.shikhonacademy.com` (Mapped to `localhost:5002`)

Certbot secures these domains automatically once DNS A records point to `187.53.132.24`:
```bash
certbot --nginx -d shikhonacademy.com -d www.shikhonacademy.com -d api.shikhonacademy.com --non-interactive --agree-tos -m brainforge26@gmail.com --redirect
```

---

## 4. GitHub Actions CI/CD Pipeline

To ensure the VPS updates automatically whenever you push to the `main` branch, we configured GitHub Actions (`.github/workflows/deploy.yml`).

### Required GitHub Secrets
In your GitHub Repository (`Settings -> Secrets and variables -> Actions`):
- `HOST`: `187.53.132.24`
- `USERNAME`: `root`
- `PORT`: `22`
- `SSH_KEY`: The private key from `deploy_key.pem`

### Environment Variables (.env)
The deployment pipeline automatically generates the `backend/.env` file directly on the VPS. 
**Crucial Note:** We removed all quotes (`"`) around the string variables in `deploy.yml` because it was causing the `jsonwebtoken` library to crash with an expiration error (`"1d"` vs `1d`).

---

## 5. Critical Fixes Made During Deployment

### A. CORS & Cookie Fix (Cross-Subdomain Authentication)
Because the frontend (`dohsedu.com`) and backend (`api.dohsedu.com`) are on different subdomains, cookies (like `bf_access_token`) were being blocked.
**Fixes Applied:**
1. **Allowed Origins:** Updated `backend/src/app.ts` CORS configuration to dynamically allow `dohsedu.com`, `localhost`, and any Vercel deployments (`.vercel.app`).
2. **Cookie Domain:** Added `domain: '.dohsedu.com'` to the `cookieOptions` in `auth.controller.ts`. The leading dot `.` ensures the cookie is shared across the root domain and all subdomains.

### B. Next.js Middleware Token Access
Because the token cookie is marked `httpOnly: true`, frontend JavaScript (`document.cookie`) cannot read it for security reasons. However, Next.js Middleware runs on the server, so by fixing the Cookie Domain (see above), the Middleware is now successfully able to intercept and decode the `bf_access_token` cookie.

### C. Database Seeding
We added a `prisma/seed.ts` script to quickly inject test data (Admin, Student, and Course).
To run this on the VPS in the future:
```bash
cd /var/www/eaac/backend
npm run seed
```

---

## 6. How to Restart Apps Manually

If you ever need to manually restart the servers on the VPS, use PM2:

```bash
# List all running apps
pm2 list

# Restart Backend
pm2 restart project-api

# Restart Frontend
pm2 restart project-web

# View real-time logs
pm2 logs
```
