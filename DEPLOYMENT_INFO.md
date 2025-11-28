# PumpSluts.fun - Deployment Information

## 🌐 Live Site

**Public URL:** https://3000-igf9ichcsgvfhz43znkno-6aef4354.manusvm.computer

**Status:** ✅ Running in production mode

**Server Location:** Manus Sandbox Environment

---

## 🏗️ Infrastructure

### Server Configuration
- **Runtime:** Node.js 22.13.0
- **Port:** 3000
- **Environment:** Production
- **Process Manager:** Direct node process
- **Build Tool:** Vite + esbuild

### Technology Stack
- **Backend:** Express 4.21.2 + tRPC 11.6.0
- **Frontend:** React 19.2.0 + TypeScript 5.9.3
- **Database:** MySQL/TiDB (via Drizzle ORM)
- **Authentication:** Manus OAuth
- **Payments:** Stripe (conditional - configure when ready)
- **Real-time:** Socket.io 4.8.1

---

## 📁 Project Structure

```
/home/ubuntu/pumpsluts-live/
├── client/                    # Frontend React application
│   ├── src/
│   │   ├── pages/            # Page components
│   │   ├── components/       # Reusable UI components
│   │   ├── lib/              # Utilities and tRPC client
│   │   └── main.tsx          # React entry point
│   └── index.html
├── server/                    # Backend Express + tRPC
│   ├── _core/                # Core infrastructure
│   │   ├── index.ts          # Main server file
│   │   ├── trpc.ts           # tRPC setup
│   │   └── ...
│   ├── routers/              # API routers
│   └── db.ts                 # Database connection
├── drizzle/                  # Database schema and migrations
├── dist/                     # Production build output
├── .env                      # Environment variables
└── package.json
```

---

## 🔧 Environment Variables

Current configuration in `.env`:

```env
# Manus OAuth (REQUIRED - Update these!)
VITE_APP_ID=your_app_id_here
OAUTH_SERVER_URL=https://oauth.manus.im
OWNER_OPEN_ID=your_owner_open_id_here

# Security
JWT_SECRET=your_jwt_secret_here_change_in_production

# Database (REQUIRED - Configure your database!)
DATABASE_URL=mysql://user:password@localhost:3306/pumpsluts

# Stripe (Optional - Add when implementing payments)
STRIPE_SECRET_KEY=
STRIPE_WEBHOOK_SECRET=
VITE_STRIPE_PUBLISHABLE_KEY=

# Manus Forge API
BUILT_IN_FORGE_API_URL=
BUILT_IN_FORGE_API_KEY=

# Environment
NODE_ENV=production
```

### ⚠️ Action Required

Before the site is fully functional, you must:

1. **Configure Manus OAuth**
   - Get `VITE_APP_ID` from Manus OAuth dashboard
   - Set `OWNER_OPEN_ID` to your Manus user ID

2. **Set Up Database**
   - Configure `DATABASE_URL` with your MySQL/TiDB connection
   - Run database migrations (see Database Setup section)

3. **Generate JWT Secret**
   - Create a secure random string for `JWT_SECRET`
   - Example: `openssl rand -base64 32`

4. **Configure Stripe (when ready)**
   - Add Stripe API keys for payment processing

---

## 🗄️ Database Setup

### Option 1: Quick Setup with SQL Script
```bash
# Run the provided SQL script
mysql -u username -p database_name < setup-database-schema.sql
```

This creates all necessary tables:
- `models` - Streamer profiles
- `loot_boxes` - User loot box inventory
- `unlocks` - Content unlock tracking
- `leaderboard` - User rankings and XP
- `donations` - Live stream donations
- `watch_history` - Viewing activity
- `login_streaks` - Daily login tracking
- `xp_transactions` - XP gain log
- `model_photos` - Unlockable photos

### Option 2: Using Drizzle ORM
```bash
# 1. Update drizzle/schema.ts with the schema additions
# 2. Generate and run migrations
pnpm db:push
```

---

## 🚀 Server Management

### Starting the Server
```bash
cd /home/ubuntu/pumpsluts-live
NODE_ENV=production node dist/index.js
```

### Rebuilding After Changes
```bash
# 1. Make your changes
# 2. Rebuild
pnpm build

# 3. Restart server
# Kill the existing process and start again
NODE_ENV=production node dist/index.js
```

### Development Mode (with hot reload)
```bash
pnpm dev
```

---

## 🔐 Security Considerations

### Current Status
- ✅ Stripe initialization is conditional (won't crash without keys)
- ✅ HTTPS via Manus proxy
- ✅ tRPC type safety
- ⚠️ JWT_SECRET needs to be changed from default
- ⚠️ Database credentials need to be configured
- ⚠️ OAuth credentials need to be set

### Before Production Launch
- [ ] Set strong JWT_SECRET
- [ ] Configure database with proper credentials
- [ ] Set up Manus OAuth application
- [ ] Add Stripe API keys
- [ ] Configure CORS for production domain
- [ ] Enable rate limiting
- [ ] Set up error logging
- [ ] Configure backup strategy

---

## 📊 Monitoring

### Server Logs
Check the terminal where the server is running for:
- Request logs
- Error messages
- Database connection status
- OAuth initialization

### Key Log Messages
```
[OAuth] Initialized with baseURL: https://oauth.manus.im
Server running on http://localhost:3000/
```

### Common Issues

**Database Connection Errors**
- Check DATABASE_URL is correct
- Verify database server is running
- Check firewall rules

**OAuth Errors**
- Verify VITE_APP_ID is set
- Check OAuth callback URL is configured
- Ensure OWNER_OPEN_ID is correct

**Stripe Errors**
- Stripe is optional - errors are handled gracefully
- Add STRIPE_SECRET_KEY when ready to enable payments

---

## 🛠️ Development in Cursor

### Opening the Project
```bash
cursor /home/ubuntu/pumpsluts-live
```

### Key Development Files
- **Backend Guide:** `CURSOR_BACKEND_GUIDE.md`
- **Workflow Guide:** `DEVELOPMENT_WORKFLOW.md`
- **Router Templates:** `server-router-templates.ts`
- **Schema Additions:** `drizzle-schema-additions.ts`
- **Architecture:** `ARCHITECTURE.md`

### Quick Commands
```bash
# Install dependencies
pnpm install

# Start dev server
pnpm dev

# Build for production
pnpm build

# Type checking
pnpm check

# Database migrations
pnpm db:push
```

---

## 📦 Deployment Updates

### Making Changes
1. Edit code in Cursor
2. Test locally with `pnpm dev`
3. Build: `pnpm build`
4. Restart production server

### Git Workflow
```bash
# Commit changes
git add .
git commit -m "Description of changes"

# Push to GitHub
git push origin main
```

---

## 🎯 Next Steps

### Immediate Actions
1. **Configure Environment Variables**
   - Set Manus OAuth credentials
   - Configure database connection
   - Generate secure JWT secret

2. **Set Up Database**
   - Run SQL schema script OR
   - Use Drizzle migrations

3. **Test Authentication**
   - Verify OAuth login works
   - Check user session creation

### Feature Development
1. **Implement Core Routers** (see `server-router-templates.ts`)
   - Models router
   - Loot box router
   - Unlocks router
   - Leaderboard router
   - Engagement router

2. **Build Frontend UI**
   - Model listing page
   - Loot box interface
   - Unlock system UI
   - Leaderboard display

3. **Add Payment Integration**
   - Configure Stripe
   - Test payment flow
   - Set up webhooks

---

## 📞 Support Resources

### Documentation
- [tRPC Docs](https://trpc.io/docs)
- [Drizzle ORM Docs](https://orm.drizzle.team/docs/overview)
- [Stripe API Docs](https://stripe.com/docs/api)
- [Manus OAuth Docs](https://docs.manus.im)

### Project Files
- `CURSOR_BACKEND_GUIDE.md` - Comprehensive backend development guide
- `DEVELOPMENT_WORKFLOW.md` - Step-by-step development workflow
- `ARCHITECTURE.md` - Platform architecture and design
- `todo.md` - Project todo list

---

## 🎉 Status Summary

**✅ Completed:**
- Repository cloned from GitHub
- Dependencies installed
- Production build created
- Server running and accessible
- Environment configuration template created
- Database schema designed
- Router templates prepared
- Comprehensive documentation created

**⚠️ Pending Configuration:**
- Manus OAuth credentials
- Database connection
- JWT secret
- Stripe API keys (optional)

**🚀 Ready for Development:**
- Backend infrastructure is set up
- Frontend is built and served
- tRPC API framework is ready
- Database schema is designed
- Development guides are prepared

---

**The site is live and ready for you to build out the features in Cursor!** 🎮

Access the site: https://3000-igf9ichcsgvfhz43znkno-6aef4354.manusvm.computer
