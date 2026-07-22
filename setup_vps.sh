#!/bin/bash
set -e

echo "Starting VPS Setup for Excellencebd..."

# 1. Update and Install Dependencies
echo "Updating packages and installing dependencies..."
apt-get update
apt-get upgrade -y
apt-get install -y curl git ufw nginx postgresql postgresql-contrib certbot python3-certbot-nginx cron

# Install Node.js LTS (20.x)
curl -fsSL https://deb.nodesource.com/setup_20.x | bash -
apt-get install -y nodejs
npm install -g pm2 pm2-logrotate

# 2. Configure UFW Firewall
echo "Configuring Firewall..."
ufw allow 22/tcp
ufw allow 80/tcp
ufw allow 443/tcp
ufw --force enable

# 3. Swap Configuration (if RAM < 4GB)
TOTAL_RAM=$(free -m | awk '/^Mem:/{print $2}')
if [ "$TOTAL_RAM" -lt 4096 ]; then
    echo "RAM is less than 4GB. Configuring swap..."
    fallocate -l 2G /swapfile
    chmod 600 /swapfile
    mkswap /swapfile
    swapon /swapfile
    echo '/swapfile none swap sw 0 0' | tee -a /etc/fstab
fi

# 4. PostgreSQL Database Setup
echo "Setting up PostgreSQL..."
sudo -u postgres psql -c "CREATE DATABASE eaac;" || true
sudo -u postgres psql -c "ALTER USER postgres WITH PASSWORD '123456';" || true

# 5. Clone Repository
echo "Cloning repository..."
mkdir -p /var/www
cd /var/www
if [ -d "eaac" ]; then
    rm -rf eaac
fi
git clone https://github.com/brainforge26-tech/eaac.git
cd eaac

# 6. Set up Environment Variables
echo "Setting up environment variables..."
cat <<EOF > backend/.env
DATABASE_URL=postgresql://postgres:123456@localhost:5432/eaac?schema=public
NODE_ENV=production
PORT=5000
JWT_SECRET=3fec547f4d7b9a6d9f71458a3b8b3b8b3b8b3b8b3b8b3b8b3b8b3b8b3b8b3b8b
CLOUDINARY_CLOUD_NAME=z80cuap2
CLOUDINARY_API_KEY=717959968257737
CLOUDINARY_API_SECRET=uYqRqnOlJ8ZWHurfAyp3EHcrMXc
EOF

cat <<EOF > frontend/.env.local
NEXT_PUBLIC_API_URL=https://api.dohsedu.com
EOF

# 7. Build Backend
echo "Building Backend..."
cd backend
npm install
npx prisma generate
npx prisma migrate deploy
npm run build
cd ..

# 8. Build Frontend
echo "Building Frontend..."
cd frontend
npm install
npm run build
cd ..

# 9. PM2 Setup
echo "Configuring PM2..."
cd backend
pm2 start dist/server.js --name project-api
cd ../frontend
pm2 start npm --name project-web -- start
cd ..

pm2 save
pm2 startup systemd -u root --hp /root | tail -n 1 | bash

# 10. Configure Nginx
echo "Configuring Nginx..."
cat <<'EOF' > /etc/nginx/sites-available/dohsedu
server {
    listen 80;
    server_name dohsedu.com www.dohsedu.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        
        # Security headers
        add_header X-Frame-Options "SAMEORIGIN" always;
        add_header X-XSS-Protection "1; mode=block" always;
        add_header X-Content-Type-Options "nosniff" always;
    }
}

server {
    listen 80;
    server_name api.dohsedu.com;
    
    client_max_body_size 50M;

    location / {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        
        proxy_connect_timeout 60s;
        proxy_send_timeout 60s;
        proxy_read_timeout 60s;
    }
}
EOF

ln -sf /etc/nginx/sites-available/dohsedu /etc/nginx/sites-enabled/
rm -f /etc/nginx/sites-enabled/default
nginx -t
systemctl reload nginx

# 11. Let's Encrypt SSL
echo "Setting up SSL..."
certbot --nginx -d dohsedu.com -d www.dohsedu.com -d api.dohsedu.com --non-interactive --agree-tos -m brainforge26@gmail.com --redirect

# 12. Backup Configuration
echo "Configuring PostgreSQL Backups..."
mkdir -p /backups
cat <<'EOF' > /usr/local/bin/pg_backup.sh
#!/bin/bash
BACKUP_DIR="/backups"
DB_NAME="eaac"
DATE=$(date +"%Y%m%d_%H%M%S")
pg_dump -U postgres $DB_NAME > $BACKUP_DIR/${DB_NAME}_$DATE.sql
# Keep last 7 backups
ls -1t $BACKUP_DIR/${DB_NAME}_*.sql | tail -n +8 | xargs -r rm -f
EOF
chmod +x /usr/local/bin/pg_backup.sh
(crontab -l 2>/dev/null; echo "0 2 * * * /usr/local/bin/pg_backup.sh") | crontab -

echo "================================================="
echo "VPS Setup Complete!"
echo "Please verify services are running using:"
echo "pm2 status"
echo "systemctl status nginx"
echo "systemctl status postgresql"
echo "================================================="
