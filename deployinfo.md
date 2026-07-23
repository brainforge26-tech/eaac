# VPS Deployment Guide for EAAC

This document outlines all the steps, configurations, and scripts we used to successfully deploy the EAAC website (Frontend + Backend + PostgreSQL) to an Ubuntu VPS. Keep this file safe for future reference or if you ever need to migrate to a new server.

---

## 1. Initial VPS Setup

### Accessing the VPS
We accessed the VPS via SSH as the `root` user:
```bash
ssh root@187.127.209.69
```

### GitHub Authentication
Instead of using Personal Access Tokens (PATs) which expire, we generated an SSH key on the VPS and added it to the `brainforge26-tech` GitHub account. 
This allows the server to pull code securely without passwords.
```bash
# Add github to known hosts
ssh-keyscan github.com >> /root/.ssh/known_hosts

# Clone the repository
cd /var/www
git clone git@github.com:brainforge26-tech/eaac.git
```

---

## 2. Server Configuration Script (`setup_vps.sh`)

We created a fully automated bash script on the VPS (`/root/setup_vps.sh`) that installs and configures everything. 

**What the script does:**
1. Installs Node.js (v20) and NPM
2. Installs PostgreSQL and creates the `eaac` database
3. Installs PM2 for keeping the Node.js apps running forever
4. Installs Nginx for routing web traffic
5. Installs Certbot for generating free SSL certificates (HTTPS)
6. Sets up the Firewall (UFW) to allow SSH, HTTP, and HTTPS

**Running the setup manually (if needed):**
```bash
cd /root
chmod +x setup_vps.sh
./setup_vps.sh
```

---

## 3. Nginx & SSL Configuration

We configured Nginx to act as a reverse proxy for both the Next.js Frontend and the Express Backend. 

- **Frontend Domain:** `dohsedu.com` and `www.dohsedu.com` (Mapped to `localhost:3000`)
- **Backend Domain:** `api.dohsedu.com` (Mapped to `localhost:5000`)

Certbot was used to secure these domains automatically:
```bash
certbot --nginx -d dohsedu.com -d www.dohsedu.com
certbot --nginx -d api.dohsedu.com
```

---

## 4. GitHub Actions CI/CD Pipeline

To ensure the VPS updates automatically whenever you push to the `main` branch, we configured GitHub Actions (`.github/workflows/deploy.yml`).

### Required GitHub Secrets
In your GitHub Repository (`Settings -> Secrets and variables -> Actions`), we added:
- `HOST`: `187.127.209.69`
- `USERNAME`: `root`
- `PORT`: `22`
- `SSH_KEY`: The private key used by GitHub Actions to log into the VPS. *(Note: This key must also be authorized in `/root/.ssh/authorized_keys` on the VPS).*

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
