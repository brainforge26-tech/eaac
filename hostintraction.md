# VPS Hosting Instructions, Auto-Deploy (CI/CD) & AI Prompt

This guide contains step-by-step instructions for hosting a full-stack Web Application (Next.js Frontend + Node.js/Express Backend + PostgreSQL + PM2 + Nginx + SSL + GitHub Actions CI/CD) on an Ubuntu VPS alongside existing websites.

---

## 📋 Part 1: Step-by-Step VPS Hosting Guide

### 1. Server Setup & Dependencies (Run once on new VPS)
If Node.js, PM2, Nginx, PostgreSQL, and Certbot are not yet installed on your VPS, run:
```bash
sudo apt update && sudo apt upgrade -y
sudo apt install -y curl git nginx certbot python3-certbot-nginx postgresql postgresql-contrib

# Install Node.js 20 LTS
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs

# Install PM2 globally
sudo npm install -g pm2
```

---

### 2. Prepare Database (PostgreSQL)
Create a database and user for your new project:
```bash
sudo -u postgres psql
```
Inside the PostgreSQL prompt (`postgres=#`), execute:
```sql
CREATE DATABASE new_project_db;
CREATE USER new_project_user WITH PASSWORD 'YourStrongPassword123!';
GRANT ALL PRIVILEGES ON DATABASE new_project_db TO new_project_user;
ALTER DATABASE new_project_db OWNER TO new_project_user;
\q
```

---

### 3. Clone and Setup Codebase on VPS
Navigate to `/var/www` or your user directory:
```bash
cd /var/www
sudo git clone https://github.com/your-username/your-new-repo.git new-website
sudo chown -R $USER:$USER /var/www/new-website
cd /var/www/new-website
```

#### A. Setup Backend:
```bash
cd backend
npm install
```
Create `.env` file (`nano .env`):
```env
PORT=5001
NODE_ENV=production
DATABASE_URL="postgresql://new_project_user:YourStrongPassword123!@localhost:5432/new_project_db?schema=public"
JWT_SECRET="YourSuperSecretJwtKey"
JWT_REFRESH_SECRET="YourSuperSecretRefreshKey"
CLOUDINARY_CLOUD_NAME="your_cloud_name"
CLOUDINARY_API_KEY="your_api_key"
CLOUDINARY_API_SECRET="your_api_secret"
```

Run database migrations & build backend:
```bash
npx prisma db push
# or npx prisma migrate deploy
npm run build
```

Start backend with PM2:
```bash
pm2 start dist/server.js --name "new-website-backend"
```

#### B. Setup Frontend:
```bash
cd ../frontend
npm install
```
Create `.env.production` file (`nano .env.production`):
```env
NEXT_PUBLIC_API_URL=https://api.yournewdomain.com/api
```

Build frontend:
```bash
npm run build
```

Start frontend with PM2:
```bash
pm2 start npm --name "new-website-frontend" -- run start -- -p 3001
```

Save PM2 processes so they restart automatically on server reboot:
```bash
pm2 save
pm2 startup
```

---

### 4. Nginx Reverse Proxy Setup (Multiple Domains Support)

Create an Nginx server block for the Frontend (`/etc/nginx/sites-available/new-website-frontend`):
```nginx
server {
    server_name yournewdomain.com www.yournewdomain.com;

    location / {
        proxy_pass http://localhost:3001; # Next.js frontend port
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

Create an Nginx server block for the Backend (`/etc/nginx/sites-available/new-website-backend`):
```nginx
server {
    server_name api.yournewdomain.com;

    client_max_body_size 50M;

    location / {
        proxy_pass http://localhost:5001; # Express backend port
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

Enable the site configurations and reload Nginx:
```bash
sudo ln -s /etc/nginx/sites-available/new-website-frontend /etc/nginx/sites-enabled/
sudo ln -s /etc/nginx/sites-available/new-website-backend /etc/nginx/sites-enabled/

sudo nginx -t
sudo systemctl reload nginx
```

---

### 5. SSL Certificate with Certbot (Free HTTPS)
Make sure DNS `A` records for `yournewdomain.com`, `www.yournewdomain.com`, and `api.yournewdomain.com` point to your VPS IP address, then run:
```bash
sudo certbot --nginx -d yournewdomain.com -d www.yournewdomain.com -d api.yournewdomain.com
```

---

### 🚀 6. Automated Auto-Deployment on `git push` (GitHub Actions CI/CD)

Whenever you push new code to GitHub (`git push origin main`), GitHub Actions will automatically log into your VPS and update the server without manual effort!

#### Step A: Configure GitHub Secrets
Go to your GitHub Repository -> **Settings** -> **Secrets and variables** -> **Actions** -> **New repository secret** and add:
1. `VPS_HOST`: Your VPS IP address (e.g. `123.45.67.89`)
2. `VPS_USERNAME`: Your SSH username (e.g. `root` or `ubuntu`)
3. `VPS_SSH_KEY`: Your SSH Private Key (`cat ~/.ssh/id_rsa`)
4. `VPS_PORT`: `22` (or your custom SSH port)

#### Step B: Create GitHub Actions Workflow file in Project
Create a file at `.github/workflows/deploy.yml` in your project repository:

```yaml
name: Production Auto Deploy to VPS

on:
  push:
    branches:
      - main

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - name: Deploy to VPS via SSH
        uses: appleboy/ssh-action@v1.0.3
        with:
          host: ${{ secrets.VPS_HOST }}
          username: ${{ secrets.VPS_USERNAME }}
          key: ${{ secrets.VPS_SSH_KEY }}
          port: ${{ secrets.VPS_PORT }}
          script: |
            set -e
            echo "🚀 Starting Automated Deployment..."
            
            cd /var/www/new-website
            git pull origin main
            
            # Update Backend
            echo "📦 Updating Backend..."
            cd backend
            npm install
            npx prisma db push
            npm run build
            pm2 reload new-website-backend --update-env || pm2 restart new-website-backend
            
            # Update Frontend
            echo "🎨 Updating Frontend..."
            cd ../frontend
            npm install
            npm run build
            pm2 reload new-website-frontend --update-env || pm2 restart new-website-frontend
            
            echo "✅ Auto-Deployment Successfully Completed!"
```

Now, every time you run `git push origin main`, your website will update on VPS automatically! 🎉

---

## 🤖 Part 2: Prompt to Copy & Paste for AI Assistant Next Time

Copy the prompt below into the AI chat whenever you start hosting a new project on VPS!

```text
======================= COPY PROMPT BELOW THIS LINE =======================
I want to host a new full-stack project on my existing Ubuntu VPS alongside my existing websites with AUTOMATED CI/CD (Auto-Deploy on git push).

Here are the details for the new website:
- Domain Name: [YOUR_DOMAIN_NAME.com (e.g. mynewsite.com)]
- Backend API Domain: [api.YOUR_DOMAIN_NAME.com (e.g. api.mynewsite.com)]
- Repository URL: [YOUR_GITHUB_REPO_URL]
- Preferred Backend Port: [5001 or 5002]
- Preferred Frontend Port: [3001 or 3002]
- Database Name: [new_db_name]
- Database User: [new_db_user]

Please guide me step-by-step and inspect the current project codebase:
1. Verify package.json, environment variables, build scripts, and CORS setup for production.
2. Check Prisma schema, database connection configuration, and migration commands.
3. Generate exact bash commands to clone, install, configure .env, build, and run both Backend and Frontend via PM2.
4. Generate the complete Nginx server block configurations for both Frontend and Backend API domains.
5. Create the `.github/workflows/deploy.yml` workflow file for GitHub Actions Auto-Deployment on `git push origin main`.
6. Provide exact GitHub Secrets setup instructions (VPS_HOST, VPS_USERNAME, VPS_SSH_KEY, VPS_PORT) and Certbot SSL commands.

Please start by reading the repository files, checking build requirements, and giving me the exact step-by-step setup to make it auto-deploy on git push!
======================= COPY PROMPT ABOVE THIS LINE =======================
```
