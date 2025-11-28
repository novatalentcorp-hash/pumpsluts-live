# PumpSluts.fun - Permanent Deployment Guide

## Overview

This guide provides multiple options for deploying your PumpSluts.fun application permanently beyond the Manus sandbox environment.

---

## Recommended Deployment Options

### Option 1: Railway (Recommended - Easiest)

**Railway** is a modern PaaS that makes deploying Node.js apps extremely simple with built-in database support.

#### Advantages
- ✅ One-click deployment from GitHub
- ✅ Built-in MySQL/PostgreSQL database
- ✅ Automatic SSL certificates
- ✅ Environment variable management
- ✅ Automatic deployments on git push
- ✅ Free tier available ($5 credit/month)
- ✅ Excellent for full-stack apps

#### Deployment Steps

1. **Sign up for Railway**
   - Visit https://railway.app
   - Sign up with GitHub

2. **Create New Project**
   - Click "New Project"
   - Select "Deploy from GitHub repo"
   - Choose `novatalentcorp-hash/pumpsluts-live`

3. **Add Database**
   - Click "New" → "Database" → "Add MySQL"
   - Railway will provision a MySQL database
   - Copy the `DATABASE_URL` from the database settings

4. **Configure Environment Variables**
   - Go to your service settings
   - Add environment variables:
     ```
     NODE_ENV=production
     DATABASE_URL=<from_railway_mysql>
     VITE_APP_ID=<your_manus_oauth_app_id>
     OWNER_OPEN_ID=<your_manus_user_id>
     JWT_SECRET=<generate_secure_random_string>
     STRIPE_SECRET_KEY=<your_stripe_key>
     STRIPE_WEBHOOK_SECRET=<your_stripe_webhook_secret>
     VITE_STRIPE_PUBLISHABLE_KEY=<your_stripe_publishable_key>
     PORT=3000
     ```

5. **Configure Build Settings**
   - Build Command: `pnpm install && pnpm build`
   - Start Command: `pnpm start`
   - Root Directory: `/`

6. **Deploy**
   - Railway will automatically deploy
   - You'll get a URL like `https://pumpsluts-production.up.railway.app`

7. **Run Database Migrations**
   - Go to Railway dashboard
   - Open database shell
   - Run the SQL from `setup-database-schema.sql`

#### Cost
- Free tier: $5 credit/month (enough for small apps)
- Paid: ~$10-20/month for production apps

---

### Option 2: Render (Great Free Tier)

**Render** offers excellent free hosting for Node.js apps with PostgreSQL database.

#### Advantages
- ✅ Generous free tier
- ✅ Automatic SSL
- ✅ GitHub integration
- ✅ Free PostgreSQL database
- ✅ Zero-downtime deploys

#### Deployment Steps

1. **Sign up for Render**
   - Visit https://render.com
   - Sign up with GitHub

2. **Create Web Service**
   - Click "New +" → "Web Service"
   - Connect your GitHub repo: `novatalentcorp-hash/pumpsluts-live`

3. **Configure Service**
   - Name: `pumpsluts-fun`
   - Environment: `Node`
   - Build Command: `pnpm install && pnpm build`
   - Start Command: `pnpm start`
   - Plan: Free (or paid for better performance)

4. **Add PostgreSQL Database** (Note: You'll need to convert MySQL schema)
   - Click "New +" → "PostgreSQL"
   - Name: `pumpsluts-db`
   - Copy the `Internal Database URL`

5. **Set Environment Variables**
   - In web service settings, add:
     ```
     NODE_ENV=production
     DATABASE_URL=<from_render_postgresql>
     VITE_APP_ID=<your_manus_oauth_app_id>
     OWNER_OPEN_ID=<your_manus_user_id>
     JWT_SECRET=<generate_secure_random_string>
     STRIPE_SECRET_KEY=<your_stripe_key>
     STRIPE_WEBHOOK_SECRET=<your_stripe_webhook_secret>
     VITE_STRIPE_PUBLISHABLE_KEY=<your_stripe_publishable_key>
     ```

6. **Deploy**
   - Render will automatically deploy
   - You'll get a URL like `https://pumpsluts-fun.onrender.com`

#### Cost
- Free tier: Available (with some limitations)
- Paid: $7/month for web service + $7/month for database

---

### Option 3: Vercel + External Database (Serverless)

**Vercel** is excellent for frontend but can also host the backend as serverless functions.

#### Advantages
- ✅ Excellent free tier
- ✅ Global CDN
- ✅ Automatic deployments
- ✅ Great for React apps

#### Limitations
- ⚠️ Serverless functions have 10s timeout on free tier
- ⚠️ Need external database (Railway, PlanetScale, etc.)

#### Deployment Steps

1. **Sign up for Vercel**
   - Visit https://vercel.com
   - Sign up with GitHub

2. **Import Project**
   - Click "Add New" → "Project"
   - Import `novatalentcorp-hash/pumpsluts-live`

3. **Configure Build Settings**
   - Framework Preset: Other
   - Build Command: `pnpm build`
   - Output Directory: `dist/public`

4. **Add Environment Variables**
   - Add all required environment variables

5. **Set Up External Database**
   - Use Railway, PlanetScale, or TiDB Cloud for MySQL
   - Or use Supabase/Neon for PostgreSQL

6. **Deploy**
   - Vercel will deploy automatically
   - You'll get a URL like `https://pumpsluts-fun.vercel.app`

#### Cost
- Free tier: Very generous
- Pro: $20/month

---

### Option 4: DigitalOcean App Platform

**DigitalOcean** provides a managed platform with full control.

#### Advantages
- ✅ Full Node.js support
- ✅ Managed databases
- ✅ Predictable pricing
- ✅ Easy scaling

#### Deployment Steps

1. **Sign up for DigitalOcean**
   - Visit https://www.digitalocean.com
   - Create account

2. **Create App**
   - Go to Apps → Create App
   - Connect GitHub repo

3. **Configure App**
   - Detect Node.js
   - Build Command: `pnpm install && pnpm build`
   - Run Command: `pnpm start`

4. **Add Managed Database**
   - Add MySQL database component
   - Configure connection

5. **Set Environment Variables**
   - Add all required variables

6. **Deploy**
   - DigitalOcean will deploy
   - You'll get a URL like `https://pumpsluts-fun-xxxxx.ondigitalocean.app`

#### Cost
- Basic: $5/month for app + $15/month for database
- Total: ~$20/month

---

### Option 5: VPS (Most Control) - DigitalOcean/Linode/Vultr

For maximum control, deploy to a VPS with PM2 process manager.

#### Advantages
- ✅ Full control
- ✅ Can host multiple apps
- ✅ Predictable costs
- ✅ Root access

#### Deployment Steps

1. **Create VPS**
   - DigitalOcean Droplet ($6/month)
   - Linode ($5/month)
   - Vultr ($6/month)
   - Choose Ubuntu 22.04

2. **SSH into Server**
   ```bash
   ssh root@your-server-ip
   ```

3. **Install Dependencies**
   ```bash
   # Update system
   apt update && apt upgrade -y
   
   # Install Node.js 22
   curl -fsSL https://deb.nodesource.com/setup_22.x | bash -
   apt install -y nodejs
   
   # Install pnpm
   npm install -g pnpm
   
   # Install PM2
   npm install -g pm2
   
   # Install MySQL
   apt install -y mysql-server
   mysql_secure_installation
   ```

4. **Clone Repository**
   ```bash
   cd /var/www
   git clone https://github.com/novatalentcorp-hash/pumpsluts-live.git
   cd pumpsluts-live
   ```

5. **Configure Environment**
   ```bash
   nano .env
   # Add all environment variables
   ```

6. **Build and Start**
   ```bash
   pnpm install
   pnpm build
   pm2 start dist/index.js --name pumpsluts
   pm2 save
   pm2 startup
   ```

7. **Set Up Nginx Reverse Proxy**
   ```bash
   apt install -y nginx
   nano /etc/nginx/sites-available/pumpsluts
   ```
   
   Add configuration:
   ```nginx
   server {
       listen 80;
       server_name your-domain.com;
       
       location / {
           proxy_pass http://localhost:3000;
           proxy_http_version 1.1;
           proxy_set_header Upgrade $http_upgrade;
           proxy_set_header Connection 'upgrade';
           proxy_set_header Host $host;
           proxy_cache_bypass $http_upgrade;
       }
   }
   ```
   
   Enable site:
   ```bash
   ln -s /etc/nginx/sites-available/pumpsluts /etc/nginx/sites-enabled/
   nginx -t
   systemctl restart nginx
   ```

8. **Set Up SSL with Let's Encrypt**
   ```bash
   apt install -y certbot python3-certbot-nginx
   certbot --nginx -d your-domain.com
   ```

9. **Set Up Database**
   ```bash
   mysql -u root -p
   CREATE DATABASE pumpsluts;
   CREATE USER 'pumpsluts'@'localhost' IDENTIFIED BY 'secure_password';
   GRANT ALL PRIVILEGES ON pumpsluts.* TO 'pumpsluts'@'localhost';
   FLUSH PRIVILEGES;
   EXIT;
   
   # Import schema
   mysql -u pumpsluts -p pumpsluts < setup-database-schema.sql
   ```

#### Cost
- VPS: $5-10/month
- Domain: $10-15/year

---

## Recommended Choice: Railway

For your use case, **Railway** is the best option because:

1. **Easiest setup** - Deploy in minutes
2. **Built-in MySQL** - No need to configure external database
3. **Automatic deployments** - Push to GitHub, auto-deploy
4. **Environment management** - Easy to manage secrets
5. **Affordable** - $5 free credit/month, then ~$10-20/month
6. **Perfect for full-stack** - Handles both frontend and backend seamlessly

---

## Pre-Deployment Checklist

Before deploying to any platform:

- [ ] Configure all environment variables
- [ ] Set secure JWT_SECRET
- [ ] Add Stripe API keys
- [ ] Set up Manus OAuth application
- [ ] Prepare database (schema ready in `setup-database-schema.sql`)
- [ ] Test build locally: `pnpm build && pnpm start`
- [ ] Update CORS settings for production domain
- [ ] Configure Stripe webhook URL
- [ ] Set up error logging (optional: Sentry)
- [ ] Set up monitoring (optional: Uptime Robot)

---

## Post-Deployment Steps

After deploying:

1. **Test the Site**
   - Visit your deployment URL
   - Test authentication
   - Test all major features

2. **Set Up Stripe Webhooks**
   - Go to Stripe Dashboard
   - Add webhook endpoint: `https://your-domain.com/api/stripe/webhook`
   - Select events: `checkout.session.completed`, `payment_intent.succeeded`
   - Copy webhook secret to environment variables

3. **Configure Manus OAuth**
   - Update OAuth callback URL to your production domain
   - Update allowed origins

4. **Set Up Custom Domain** (Optional)
   - Purchase domain from Namecheap, Google Domains, etc.
   - Add CNAME record pointing to your hosting provider
   - Configure SSL certificate

5. **Monitor Performance**
   - Set up Uptime Robot for uptime monitoring
   - Configure error logging (Sentry, LogRocket, etc.)
   - Set up analytics (Google Analytics, Plausible, etc.)

---

## Deployment from Current Sandbox

To deploy from the current sandbox to Railway:

```bash
# 1. Push to GitHub (if not already done)
cd /home/ubuntu/pumpsluts-live
git add .
git commit -m "Prepare for production deployment"
git push origin main

# 2. Go to Railway dashboard
# 3. Create new project from GitHub repo
# 4. Add MySQL database
# 5. Configure environment variables
# 6. Deploy!
```

---

## Environment Variables Reference

Complete list of environment variables needed:

```env
# Required
NODE_ENV=production
DATABASE_URL=mysql://user:password@host:3306/pumpsluts
VITE_APP_ID=your_manus_oauth_app_id
OWNER_OPEN_ID=your_manus_user_id
JWT_SECRET=generate_secure_random_string_here
PORT=3000

# Stripe (required for payments)
STRIPE_SECRET_KEY=sk_live_...
STRIPE_WEBHOOK_SECRET=whsec_...
VITE_STRIPE_PUBLISHABLE_KEY=pk_live_...

# Optional
BUILT_IN_FORGE_API_URL=
BUILT_IN_FORGE_API_KEY=
OAUTH_SERVER_URL=https://oauth.manus.im
```

---

## Support & Resources

- **Railway Docs:** https://docs.railway.app
- **Render Docs:** https://render.com/docs
- **Vercel Docs:** https://vercel.com/docs
- **DigitalOcean Docs:** https://docs.digitalocean.com
- **PM2 Docs:** https://pm2.keymetrics.io/docs

---

## Next Steps

1. Choose your deployment platform (Railway recommended)
2. Sign up for the platform
3. Connect your GitHub repository
4. Configure environment variables
5. Add database
6. Deploy!
7. Run database migrations
8. Test thoroughly
9. Configure custom domain (optional)
10. Set up monitoring

Your PumpSluts.fun app is ready for permanent deployment! 🚀
