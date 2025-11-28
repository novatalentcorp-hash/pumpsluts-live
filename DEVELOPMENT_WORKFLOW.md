# PumpSluts Development Workflow

## 🚀 Quick Start in Cursor

### 1. Open Project in Cursor
```bash
cursor /home/ubuntu/pumpsluts-live
```

### 2. Install Dependencies (if not already done)
```bash
pnpm install
```

### 3. Configure Environment
Edit `.env` file with your credentials:
- Database connection string
- Manus OAuth credentials
- Stripe keys (when ready)

### 4. Set Up Database

#### Option A: Using SQL Script
```bash
# Connect to your MySQL/TiDB database and run:
mysql -u username -p database_name < setup-database-schema.sql
```

#### Option B: Using Drizzle ORM
```bash
# 1. Copy schema additions from drizzle-schema-additions.ts to drizzle/schema.ts
# 2. Generate and run migrations
pnpm db:push
```

### 5. Start Development Server
```bash
pnpm dev
```

Server will start on `http://localhost:3000` with hot reload enabled.

---

## 📂 File Organization

### Adding New Features - Step by Step

#### Step 1: Define Database Schema
Add table definitions to `drizzle/schema.ts`:
```typescript
// Example: Adding a new table
export const newTable = mysqlTable('new_table', {
  id: serial('id').primaryKey(),
  // ... other fields
});
```

#### Step 2: Create tRPC Router
Create a new file in `server/routers/`:
```typescript
// server/routers/feature.ts
import { z } from 'zod';
import { publicProcedure, protectedProcedure, router } from '../_core/trpc';

export const featureRouter = router({
  // Your endpoints here
});
```

#### Step 3: Register Router
Add to `server/routers/index.ts`:
```typescript
import { featureRouter } from './feature';

export const appRouter = router({
  // ... existing routers
  feature: featureRouter,
});
```

#### Step 4: Use on Frontend
```typescript
// In your React component
import { trpc } from '@/lib/trpc';

function MyComponent() {
  const { data, isLoading } = trpc.feature.endpoint.useQuery();
  // ... use the data
}
```

---

## 🔧 Common Development Tasks

### Adding a New API Endpoint

1. **Define Input Schema**
```typescript
.input(z.object({
  field: z.string(),
  number: z.number().min(1),
}))
```

2. **Implement Query/Mutation**
```typescript
.query(async ({ input, ctx }) => {
  const db = await getDb();
  // ... your logic
  return result;
})
```

3. **Test in Frontend**
```typescript
const { data } = trpc.router.endpoint.useQuery({ field: 'value' });
```

### Adding Database Queries

```typescript
import { getDb } from '../db';
import { tableName } from '../../drizzle/schema';
import { eq, and, or, desc } from 'drizzle-orm';

const db = await getDb();

// Select
const results = await db
  .select()
  .from(tableName)
  .where(eq(tableName.field, value))
  .limit(10);

// Insert
await db.insert(tableName).values({
  field1: 'value1',
  field2: 'value2',
});

// Update
await db
  .update(tableName)
  .set({ field: newValue })
  .where(eq(tableName.id, id));

// Delete
await db
  .delete(tableName)
  .where(eq(tableName.id, id));
```

### Implementing XP Rewards

```typescript
import { xpTransactions, leaderboard } from '../../drizzle/schema';

// Grant XP
await db.insert(xpTransactions).values({
  userId: ctx.user.id,
  amount: xpAmount,
  source: 'source_name',
  metadata: { /* additional context */ },
});

// Update leaderboard
const entry = await db
  .select()
  .from(leaderboard)
  .where(eq(leaderboard.userId, ctx.user.id))
  .limit(1);

if (entry.length > 0) {
  const newXP = entry[0].xp + xpAmount;
  const newLevel = Math.floor(Math.sqrt(newXP / 100)) + 1;

  await db
    .update(leaderboard)
    .set({
      xp: newXP,
      level: newLevel,
      weeklyXP: entry[0].weeklyXP + xpAmount,
      updatedAt: new Date(),
    })
    .where(eq(leaderboard.userId, ctx.user.id));
}
```

### Deducting Credits

```typescript
import { userCredits } from '../../drizzle/schema';

// Check balance
const credits = await db
  .select()
  .from(userCredits)
  .where(eq(userCredits.userId, ctx.user.id))
  .limit(1);

if (credits.length === 0 || credits[0].balance < cost) {
  throw new Error('Insufficient credits');
}

// Deduct
await db
  .update(userCredits)
  .set({
    balance: credits[0].balance - cost,
    totalSpent: credits[0].totalSpent + cost,
    updatedAt: new Date(),
  })
  .where(eq(userCredits.userId, ctx.user.id));
```

---

## 🧪 Testing Your Changes

### Manual Testing
1. Start dev server: `pnpm dev`
2. Open browser: `http://localhost:3000`
3. Test the feature in the UI
4. Check browser console for errors
5. Check server terminal for logs

### Using tRPC Playground (Optional)
You can test endpoints directly by creating a test page or using the browser console:

```typescript
// In browser console (if trpc client is exposed)
await window.trpc.router.endpoint.query({ param: 'value' });
```

### Database Inspection
```bash
# Connect to database
mysql -u username -p database_name

# Check data
SELECT * FROM table_name LIMIT 10;
```

---

## 📦 Building for Production

### Build Steps
```bash
# 1. Build frontend and backend
pnpm build

# 2. Test production build locally
pnpm start

# 3. Check for errors
# Visit http://localhost:3000
```

### Deployment Checklist
- [ ] All environment variables set
- [ ] Database migrations run
- [ ] Stripe webhooks configured
- [ ] SSL/HTTPS enabled
- [ ] CORS configured for production domain
- [ ] Error logging set up
- [ ] Performance monitoring enabled

---

## 🐛 Debugging Tips

### Backend Errors
1. Check server terminal output
2. Add `console.log()` statements in routers
3. Verify database connection
4. Check environment variables

### Frontend Errors
1. Open browser DevTools (F12)
2. Check Console tab for errors
3. Check Network tab for failed requests
4. Use React DevTools for component inspection

### Database Issues
1. Verify DATABASE_URL is correct
2. Check database is running
3. Verify tables exist
4. Check for foreign key constraints

### tRPC Type Errors
1. Restart TypeScript server in Cursor
2. Check input/output schemas match
3. Verify router is registered in `server/routers/index.ts`
4. Run `pnpm check` for type checking

---

## 🔄 Git Workflow

### Committing Changes
```bash
# Stage changes
git add .

# Commit with descriptive message
git commit -m "Add loot box opening feature"

# Push to GitHub
git push origin main
```

### Best Practices
- Commit frequently with clear messages
- Test before committing
- Use descriptive branch names for features
- Keep commits focused on single features

---

## 📚 Reference Files

### Key Files to Know

**Backend:**
- `server/_core/index.ts` - Main server entry point
- `server/_core/trpc.ts` - tRPC configuration
- `server/routers/index.ts` - Router aggregator
- `server/db.ts` - Database connection
- `drizzle/schema.ts` - Database schema

**Frontend:**
- `client/src/main.tsx` - React entry point
- `client/src/lib/trpc.ts` - tRPC client setup
- `client/src/pages/` - Page components
- `client/src/components/` - Reusable components

**Configuration:**
- `.env` - Environment variables
- `package.json` - Dependencies and scripts
- `vite.config.ts` - Vite configuration
- `drizzle.config.ts` - Drizzle ORM configuration

---

## 🎯 Feature Implementation Priority

### Phase 1: Core Infrastructure
1. ✅ Database schema setup
2. ✅ Basic authentication
3. ✅ Stripe integration
4. [ ] Models CRUD operations
5. [ ] User credits system

### Phase 2: Gamification
1. [ ] Loot box system
2. [ ] Progressive unlocks
3. [ ] XP and leveling
4. [ ] Leaderboards
5. [ ] Daily login streaks

### Phase 3: Streaming & Social
1. [ ] Live streaming integration
2. [ ] Real-time donations
3. [ ] Watch time tracking
4. [ ] Social media link reveals
5. [ ] Model photo galleries

### Phase 4: Advanced Features
1. [ ] Referral system
2. [ ] Badges and achievements
3. [ ] Mini-games
4. [ ] NFT integration
5. [ ] Mobile app

---

## 💡 Tips for Cursor AI

### Effective Prompts
- "Add a new tRPC endpoint to get user's loot boxes"
- "Create a database query to find top 10 users by XP"
- "Implement credit deduction with balance check"
- "Add XP reward when user opens a loot box"

### Context Files to Reference
When asking Cursor for help, reference:
- `CURSOR_BACKEND_GUIDE.md` - Comprehensive backend guide
- `ARCHITECTURE.md` - Platform architecture
- `server-router-templates.ts` - Router code examples
- `drizzle-schema-additions.ts` - Schema examples

---

## 🚨 Common Pitfalls to Avoid

1. **Forgetting to check user authentication**
   - Always use `protectedProcedure` for user-specific endpoints

2. **Not validating input**
   - Always use Zod schemas for input validation

3. **Database connection errors**
   - Always check `if (!db)` before queries

4. **Credit balance issues**
   - Always check balance before deducting

5. **XP not updating**
   - Remember to update both `xpTransactions` and `leaderboard` tables

6. **Type errors**
   - Run `pnpm check` regularly to catch TypeScript errors

---

**Happy coding! Build something amazing!** 🚀
