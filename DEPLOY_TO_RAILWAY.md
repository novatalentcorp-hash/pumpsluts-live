# Deploy PumpSluts.fun to Railway - Step-by-Step Guide

## Why Railway?

Railway is the **recommended hosting platform** for PumpSluts.fun because:
- ✅ **Easiest setup** - Deploy in under 10 minutes
- ✅ **Built-in MySQL database** - No external database needed
- ✅ **Automatic deployments** - Push to GitHub, auto-deploy
- ✅ **$5 free credit/month** - Perfect for testing
- ✅ **Affordable scaling** - ~$10-20/month for production
- ✅ **Zero configuration** - Works out of the box

---

## Step 1: Sign Up for Railway

1. Go to **https://railway.app**
2. Click **"Login"** or **"Start a New Project"**
3. Sign in with your **GitHub account**
4. Authorize Railway to access your repositories

---

## Step 2: Create New Project from GitHub

1. Click **"New Project"** button
2. Select **"Deploy from GitHub repo"**
3. Choose **`novatalentcorp-hash/pumpsluts-live`** from the list
4. Railway will automatically detect it's a Node.js project

---

## Step 3: Add MySQL Database

1. In your Railway project dashboard, click **"New"**
2. Select **"Database"**
3. Choose **"Add MySQL"**
4. Railway will provision a MySQL 8 database
5. Wait for the database to be ready (usually 30-60 seconds)

---

## Step 4: Get Database Connection String

1. Click on the **MySQL database** service in your project
2. Go to the **"Connect"** tab
3. Copy the **"MySQL Connection URL"** (starts with `mysql://`)
4. It will look like: `mysql://root:password@containers-us-west-xxx.railway.app:6379/railway`

---

## Step 5: Configure Environment Variables

1. Click on your **web service** (pumpsluts-live)
2. Go to the **"Variables"** tab
3. Click **"+ New Variable"** and add each of these:

### Required Variables

```
NODE_ENV=production
```

```
DATABASE_URL=<paste_the_mysql_url_from_step_4>
```

```
JWT_SECRET=<generate_a_secure_random_string>
```
**Generate JWT_SECRET:** Run this in your terminal:
```bash
openssl rand -base64 32
```

```
VITE_APP_ID=<your_manus_oauth_app_id>
```
**Get from:** Manus OAuth Dashboard

```
OWNER_OPEN_ID=<your_manus_user_id>
```
**Get from:** Your Manus account settings

```
OAUTH_SERVER_URL=https://oauth.manus.im
```

```
PORT=3000
```

### Optional (Add when ready for payments)

```
STRIPE_SECRET_KEY=<your_stripe_secret_key>
```

```
STRIPE_WEBHOOK_SECRET=<your_stripe_webhook_secret>
```

```
VITE_STRIPE_PUBLISHABLE_KEY=<your_stripe_publishable_key>
```

4. Click **"Add"** after entering each variable

---

## Step 6: Configure Build Settings (Optional)

Railway auto-detects the build configuration from `railway.json`, but you can verify:

1. Go to **"Settings"** tab
2. Under **"Build"** section:
   - **Build Command:** `pnpm install && pnpm build` (auto-detected)
   - **Start Command:** `pnpm start` (auto-detected)
3. Under **"Deploy"** section:
   - **Watch Paths:** Leave default (deploys on any change)

---

## Step 7: Deploy the Application

1. Railway will **automatically start deploying** after you add environment variables
2. Watch the **"Deployments"** tab for build progress
3. The build process takes about 2-3 minutes
4. Look for these log messages:
   ```
   ✓ Dependencies installed
   ✓ Frontend built
   ✓ Backend built
   ✓ Server running on http://localhost:3000/
   ```

---

## Step 8: Get Your Public URL

1. Once deployed, go to the **"Settings"** tab
2. Scroll to **"Networking"** section
3. Click **"Generate Domain"**
4. Railway will create a public URL like:
   ```
   https://pumpsluts-production.up.railway.app
   ```
5. Copy this URL - this is your permanent site!

---

## Step 9: Set Up Database Schema

You need to create the database tables. Choose one method:

### Method A: Using Railway MySQL Shell

1. Click on your **MySQL database** service
2. Go to the **"Data"** tab
3. Click **"Query"** button
4. Copy the contents of `setup-database-schema.sql` from your repo
5. Paste into the query editor
6. Click **"Run"** to execute

### Method B: Using MySQL Client (Local)

1. Get database credentials from Railway MySQL service
2. Connect from your local machine:
   ```bash
   mysql -h containers-us-west-xxx.railway.app -P 6379 -u root -p
   ```
3. Run the schema:
   ```bash
   mysql -h <host> -P <port> -u root -p railway < setup-database-schema.sql
   ```

---

## Step 10: Test Your Deployment

1. Visit your Railway URL (from Step 8)
2. The site should load successfully
3. Test key features:
   - ✅ Homepage loads
   - ✅ Navigation works
   - ✅ Login with Manus OAuth (if configured)
   - ✅ Check browser console for errors

---

## Step 11: Configure Manus OAuth (If Not Done)

1. Go to **Manus OAuth Dashboard**
2. Update your OAuth application settings:
   - **Redirect URI:** `https://your-railway-url.up.railway.app/api/oauth/callback`
   - **Allowed Origins:** `https://your-railway-url.up.railway.app`
3. Copy your **App ID** and add to Railway environment variables

---

## Step 12: Set Up Stripe Webhooks (When Ready)

1. Go to **Stripe Dashboard** → **Developers** → **Webhooks**
2. Click **"Add endpoint"**
3. Enter webhook URL:
   ```
   https://your-railway-url.up.railway.app/api/stripe/webhook
   ```
4. Select events to listen for:
   - `checkout.session.completed`
   - `payment_intent.succeeded`
   - `payment_intent.payment_failed`
5. Copy the **Webhook signing secret**
6. Add to Railway environment variables as `STRIPE_WEBHOOK_SECRET`

---

## Step 13: Enable Custom Domain (Optional)

1. Purchase a domain (Namecheap, Google Domains, etc.)
2. In Railway, go to **"Settings"** → **"Networking"**
3. Click **"Custom Domain"**
4. Enter your domain: `pumpsluts.fun`
5. Railway will provide DNS records to add:
   - **CNAME:** `pumpsluts.fun` → `your-app.up.railway.app`
6. Add the CNAME record in your domain registrar's DNS settings
7. Wait for DNS propagation (5-30 minutes)
8. Railway will automatically provision SSL certificate

---

## Step 14: Set Up Monitoring (Optional)

### Enable Railway Metrics
1. Go to **"Metrics"** tab in Railway
2. Monitor:
   - CPU usage
   - Memory usage
   - Network traffic
   - Request count

### Add External Monitoring
- **Uptime Robot** (free): https://uptimerobot.com
  - Monitor your Railway URL
  - Get alerts if site goes down
- **Sentry** (error tracking): https://sentry.io
  - Track JavaScript errors
  - Monitor backend exceptions

---

## Automatic Deployments

Railway is now configured for **automatic deployments**:

1. Every time you push to `main` branch on GitHub
2. Railway automatically:
   - Pulls latest code
   - Runs `pnpm install && pnpm build`
   - Deploys new version
   - Zero downtime deployment

To deploy changes:
```bash
git add .
git commit -m "Your changes"
git push origin main
```

Railway will deploy automatically in 2-3 minutes!

---

## Troubleshooting

### Build Fails
- Check **"Deployments"** tab for error logs
- Verify all environment variables are set
- Ensure `railway.json` is in the repo root

### Database Connection Error
- Verify `DATABASE_URL` is correct
- Check database is running in Railway dashboard
- Ensure database schema is created (Step 9)

### Site Not Loading
- Check deployment logs for errors
- Verify `PORT=3000` environment variable is set
- Check if service is running in Railway dashboard

### OAuth Not Working
- Verify `VITE_APP_ID` and `OWNER_OPEN_ID` are set
- Update OAuth redirect URL in Manus dashboard
- Check OAuth callback URL: `https://your-url/api/oauth/callback`

### Stripe Webhooks Failing
- Verify `STRIPE_WEBHOOK_SECRET` is set correctly
- Check webhook URL in Stripe dashboard
- Test webhook with Stripe CLI: `stripe listen --forward-to your-url/api/stripe/webhook`

---

## Cost Breakdown

### Free Tier
- **$5 credit/month** included
- Good for:
  - Development
  - Testing
  - Low-traffic sites (~10k requests/month)

### Production Pricing
- **Web Service:** ~$5-10/month
- **MySQL Database:** ~$5-10/month
- **Total:** ~$10-20/month for production app

### Scaling
- Railway charges based on usage
- Automatically scales with traffic
- No surprise bills - predictable pricing

---

## Next Steps After Deployment

1. ✅ **Test thoroughly** - All features working?
2. ✅ **Add custom domain** - Professional appearance
3. ✅ **Set up monitoring** - Know when issues occur
4. ✅ **Configure Stripe** - Enable payments
5. ✅ **Build features** - Start implementing loot boxes, unlocks, etc.
6. ✅ **Optimize performance** - Monitor and improve
7. ✅ **Add analytics** - Track user behavior

---

## Support Resources

- **Railway Docs:** https://docs.railway.app
- **Railway Discord:** https://discord.gg/railway
- **Railway Status:** https://status.railway.app
- **Project Docs:** See `CURSOR_BACKEND_GUIDE.md` and `DEVELOPMENT_WORKFLOW.md`

---

## Summary

You now have:
- ✅ **Permanent hosting** on Railway
- ✅ **Automatic deployments** from GitHub
- ✅ **MySQL database** provisioned
- ✅ **Public URL** with SSL
- ✅ **Environment variables** configured
- ✅ **Database schema** created

**Your PumpSluts.fun site is permanently deployed and ready for development!** 🚀

Every time you push to GitHub, Railway will automatically deploy your changes. No manual intervention needed!
