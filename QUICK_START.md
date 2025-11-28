# PumpSluts.fun - Quick Start Guide

## Live Site
**URL:** https://3000-igf9ichcsgvfhz43znkno-6aef4354.manusvm.computer  
**Status:** Running  
**Location:** `/home/ubuntu/pumpsluts-live`

## Essential Commands
```bash
cd /home/ubuntu/pumpsluts-live    # Navigate to project
pnpm dev                          # Start dev server (hot reload)
pnpm build                        # Build for production
pnpm start                        # Start production server
pnpm check                        # TypeScript type checking
pnpm db:push                      # Run database migrations
```

## Open in Cursor
```bash
cursor /home/ubuntu/pumpsluts-live
```

## Key Documentation Files
1. **PROJECT_SUMMARY.md** - Start here for complete overview
2. **CURSOR_BACKEND_GUIDE.md** - Comprehensive backend development guide
3. **DEVELOPMENT_WORKFLOW.md** - Step-by-step development process
4. **server-router-templates.ts** - Ready-to-use API router code
5. **drizzle-schema-additions.ts** - Database schema definitions
6. **setup-database-schema.sql** - SQL setup script

## Required Configuration
Edit `.env` file with:
- `VITE_APP_ID` - Your Manus OAuth app ID
- `OWNER_OPEN_ID` - Your Manus user ID
- `JWT_SECRET` - Generate secure random string
- `DATABASE_URL` - MySQL connection string

## Database Setup
**Option 1:** Run SQL script
```bash
mysql -u user -p database < setup-database-schema.sql
```

**Option 2:** Use Drizzle migrations
```bash
# Add schemas from drizzle-schema-additions.ts to drizzle/schema.ts
pnpm db:push
```

## Next Steps
1. Configure environment variables in `.env`
2. Set up database using one of the options above
3. Open project in Cursor
4. Start implementing features using the router templates
5. Build out the gamified streaming platform!

## Technology Stack
- **Backend:** Express 4 + tRPC 11 + Drizzle ORM
- **Frontend:** React 19 + TypeScript + Tailwind CSS 4
- **Database:** MySQL/TiDB
- **Auth:** Manus OAuth
- **Payments:** Stripe
- **Real-time:** Socket.io

## Status
✅ Infrastructure complete  
✅ Database schema designed  
✅ API router templates ready  
✅ Documentation prepared  
⚠️ Pending: Configure .env + Set up database  
🚀 Ready for development in Cursor!
