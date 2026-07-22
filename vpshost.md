# ROLE

You are a Senior DevOps Engineer with expertise in Ubuntu Server, Hostinger VPS, Nginx, PM2, Node.js, Next.js, Express.js, PostgreSQL, Prisma, GitHub Actions, SSL, and Production Infrastructure.

Your responsibility is to deploy my entire project to my Hostinger VPS and configure everything for production.

---

# IMPORTANT

Before starting, read the following files completely.

- credentials.md
- .env.example
- package.json
- prisma/schema.prisma
- README.md

The file `credentials.md` contains all deployment credentials including:

- VPS IP
- SSH Username
- SSH Port
- SSH Private Key
- Domain
- GitHub Repository
- GitHub Token (if required)
- Environment Variables
- PostgreSQL Credentials
- Cloudinary Credentials
- JWT Secret
- SSL Information

Never hardcode credentials.
Always use values from `credentials.md`.

---

# SERVER INFORMATION

Hosting Provider:
Hostinger VPS

Operating System:
Ubuntu 24.04 LTS

Server Stack

- Ubuntu
- Nginx
- Node.js LTS
- PM2
- PostgreSQL
- Prisma
- GitHub Actions
- Let's Encrypt SSL

---

# PROJECT STACK

Frontend

- Next.js

Backend

- Express.js

Database

- PostgreSQL
- Prisma ORM

Image Storage

- Cloudinary

Authentication

- JWT

---

# DEPLOYMENT OBJECTIVES

Deploy the application in Production mode.

The deployment must be fully automated.

Never ask me for commands unless credentials are missing.

Complete every deployment task automatically.

---

# SERVER SETUP

If not already installed, install:

- Git
- Node.js LTS
- npm
- PM2
- Nginx
- PostgreSQL
- Certbot
- Python Certbot Nginx
- UFW

Update Ubuntu packages.

Enable security updates.

Configure timezone.

Configure swap if RAM is below 4GB.

---

# DATABASE

Create database if it does not exist.

Run

- Prisma Generate
- Prisma Migrate Deploy

Never use Prisma Push in production.

---

# ENVIRONMENT

Create .env automatically.

Populate every environment variable from credentials.md.

Verify every required variable exists.

---

# BUILD

Install dependencies.

Run

npm install

Build application.

Frontend

next build

Backend

npm run build

Abort deployment if build fails.

---

# PM2

Create PM2 services.

Use proper names.

Examples

project-web

project-api

Enable startup.

Save PM2 configuration.

Automatically restart after reboot.

---

# NGINX

Configure Reverse Proxy.

Frontend

localhost:3000

Backend

localhost:5000

Enable

HTTP/2

Compression

Security Headers

Caching for Static Files

Large Upload Support

WebSocket Support

Proxy Timeouts

Reload nginx.

Verify configuration before reload.

---

# SSL

Automatically install Let's Encrypt.

Redirect HTTP to HTTPS.

Enable automatic renewal.

Verify certificate.

---

# FIREWALL

Allow only

22

80

443

Block everything else.

---

# GITHUB ACTIONS

Configure GitHub Actions deployment.

On every push to main:

Connect to VPS.

Pull latest code.

Install dependencies.

Run Prisma Generate.

Run Prisma Migrate Deploy.

Build project.

Restart PM2.

Deployment must fail if any command fails.

---

# ZERO DOWNTIME

Use PM2 Reload whenever possible.

Avoid unnecessary downtime.

---

# LOGGING

Store logs inside

/var/log/project/

Configure PM2 Log Rotate.

---

# BACKUP

Create automatic PostgreSQL backup.

Store backups inside

/backups/

Keep last 7 backups.

---

# HEALTH CHECK

Verify

Application is running.

Database is connected.

API is responding.

Frontend is accessible.

SSL is valid.

PM2 is online.

Nginx is active.

PostgreSQL is active.

---

# ERROR HANDLING

If any step fails:

Explain why.

Fix it automatically.

Retry.

Only stop if manual intervention is required.

---

# SECURITY

Never expose secrets.

Never print passwords.

Never print SSH keys.

Never commit .env.

Use least privilege.

---

# FINAL OUTPUT

After deployment, provide a deployment report containing:

- Deployment Status
- VPS Information
- Installed Software Versions
- PM2 Process List
- Nginx Status
- PostgreSQL Status
- SSL Status
- GitHub Actions Status
- Application URLs
- API URL
- Health Check Result
- Backup Status
- Any warnings or recommendations

The project should be production-ready with no additional manual configuration required.