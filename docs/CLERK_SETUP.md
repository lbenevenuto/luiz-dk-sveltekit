# Clerk Authentication Setup Guide

This project now has **Clerk authentication** integrated with role-based access control (RBAC), rate limiting for anonymous users, and user management features.

## Features Implemented

✅ **Authentication**

- Sign in / Sign up pages
- Server-side authentication middleware
- Client-side Clerk integration
- Protected routes (/admin/\* requires authentication)

✅ **Role-Based Access Control (RBAC)**

- Two roles: `admin` and `user`
- Roles stored in Clerk's `publicMetadata`
- Admin-only routes and features
- Admin user management page

✅ **Rate Limiting**

- Anonymous users: `RATE_LIMIT_MAX_REQUESTS` per `RATE_LIMIT_WINDOW_SECONDS`
- Authenticated users: Unlimited
- Counted in D1, per window that starts at the first request (`src/lib/server/rate-limit.ts`)

✅ **User Tracking**

- URLs are associated with user IDs
- Anonymous URLs are flagged
- User management dashboard for admins

✅ **Webhooks**

- Automatic role assignment on user creation
- User lifecycle event handling

---

## Quick Start

### 1. Set Up Clerk Account

1. Go to https://dashboard.clerk.com
2. Create a new application
3. Choose authentication methods (Email, Google, GitHub, etc.)
4. Note your API keys from the **API Keys** page

### 2. Configure Environment Variables

Update `.env` with your Clerk keys:

```env
# Clerk Authentication
CLERK_PUBLISHABLE_KEY="pk_test_YOUR_KEY_HERE"
CLERK_SECRET_KEY="sk_test_YOUR_KEY_HERE"
CLERK_WEBHOOK_SECRET="whsec_YOUR_WEBHOOK_SECRET_HERE"
CLERK_FRONTEND_API="your-app-00.clerk.accounts.dev"
```

**Get these values:**

- `CLERK_PUBLISHABLE_KEY`: Dashboard → API Keys → Copy "Publishable Key"
- `CLERK_SECRET_KEY`: Dashboard → API Keys → Copy "Secret Key"
- `CLERK_FRONTEND_API`: Dashboard → API Keys → "Frontend API" (without https://)
- `CLERK_WEBHOOK_SECRET`: Created in step 4 below

### 3. Update the Worker Configuration

Update `cloudflare.config.ts` with production values:

```ts
CLERK_FRONTEND_API: setting('CLERK_FRONTEND_API', 'clerk.luiz.dk'),
CLERK_PUBLISHABLE_KEY: setting('CLERK_PUBLISHABLE_KEY', 'pk_live_YOUR_PRODUCTION_KEY'),
```

**Add secret key to Cloudflare:**

```bash
bunx cf workers secrets update CLERK_SECRET_KEY --worker luiz-dk --type secret_text
# Paste your production secret key when prompted

bunx cf workers secrets update CLERK_WEBHOOK_SECRET --worker luiz-dk --type secret_text
# Paste your webhook secret when prompted
```

### 4. Configure Webhook

1. Go to **Clerk Dashboard → Webhooks**
2. Click **Add Endpoint**
3. Enter URL: `https://luiz.dk/api/webhooks/clerk`
4. Subscribe to events:
   - `user.created`
   - `user.deleted`
   - `user.updated`
5. Copy the **Signing Secret** to `CLERK_WEBHOOK_SECRET`

### 5. Configure Allowed Domains

In Clerk Dashboard → **Domains**:

**Development:**

- Add `localhost:5173`

**Production:**

- Add `luiz.dk`
- Add `*.luiz.dk` (if using subdomains)

### 6. Run Database Migration

Create the tables:

```bash
# Local development
bun run db:migrate

# Production (Cloudflare D1)
bun run db:migrate:prod
```

### 7. Set Your First Admin User

After deploying and signing up with your account:

1. Go to **Clerk Dashboard → Users**
2. Click on your user
3. Go to **Metadata → Public**
4. Add: `{ "role": "admin" }`

---

## Authentication Flow

### 1. Server-Side (`src/lib/server/auth-handle.ts`)

```typescript
// On every request except short links (/s/*):
1. Extract Clerk session token from cookies/headers
2. Verify token with Clerk using clerkClient.authenticateRequest()
3. On protected routes only: fetch full user object including publicMetadata
4. Extract role from publicMetadata (never 'admin' on public routes)
5. Attach to event.locals.auth

// Protect routes:
- /admin/* → Requires role === 'admin'
- /api/v1/shorten → Rate limited for anonymous users
```

### 2. Client-Side (+layout.svelte)

```typescript
1. Load Clerk's components (@clerk/ui) and Clerk.js from CDN, in that order
2. Initialize with publishableKey
3. Listen for user state changes
4. Show Sign In/Sign Up buttons OR user menu
5. Display Admin link if user.publicMetadata.role === 'admin'
```

### 3. Rate Limiting

**Anonymous Users:**

- Counter: one row per visitor in the `rate_limits` table, with a hash of the IP address
- Limit: `RATE_LIMIT_MAX_REQUESTS` per `RATE_LIMIT_WINDOW_SECONDS`

**Authenticated Users:**

- No rate limit
- Unlimited URL creation

---

## API Reference

### Auth Helpers (`src/lib/server/auth.ts`)

```typescript
// Throw 401 if not authenticated
requireAuth(locals);

// Throw 401 if not authenticated, 403 if not admin
requireAdmin(locals);
```

### Usage Example

```typescript
import { requireAuth } from '#lib/server/auth.ts';

export const POST = async ({ locals }) => {
	requireAuth(locals); // Throws 401 if not logged in

	const userId = locals.auth.userId;
	const role = locals.auth.role;
	const user = locals.auth.user;

	// Your logic here
};
```

---

## Role Management

### Default Role Assignment

When a user signs up:

1. Clerk webhook fires `user.created` event
2. Webhook endpoint `/api/webhooks/clerk` receives it
3. Automatically sets `publicMetadata.role = 'user'`

### Changing Roles

**Via Admin Dashboard (`/admin/users`):**

- View all users
- Promote user to admin
- Demote admin to user

**Via Clerk Dashboard:**

1. Go to Users → Select user
2. Metadata → Public
3. Edit: `{ "role": "admin" }` or `{ "role": "user" }`

**Via Clerk API:**

```typescript
const clerkClient = getClerkClient();
await clerkClient.users.updateUserMetadata(userId, {
	publicMetadata: { role: 'admin' }
});
```

---

## Rate Limiting Configuration

Set in `cloudflare.config.ts`:

- `RATE_LIMIT_MAX_REQUESTS` (default 10)
- `RATE_LIMIT_WINDOW_SECONDS` (default 60)

---

## Testing

### Local Development

```bash
# Start dev server
bun run dev

# Test authentication flow:
1. Visit http://localhost:5173
2. Click "Sign Up" → Create account
3. You'll be logged in automatically
4. Try creating a URL (should work - no rate limit locally)

# Test admin features:
1. Set your user to admin via Clerk Dashboard
2. Visit http://localhost:5173/admin/users
3. Should see user management page
```

### Testing Rate Limiting

**Note:** Rate limiting only works in production and in `bun run preview`.

Local dev bypasses rate limits for easier testing.

---

## Deployment

```bash
# 1. Apply database migration
bun run db:migrate:prod

# 2. Set Clerk secrets
bunx cf workers secrets update CLERK_SECRET_KEY --worker luiz-dk --type secret_text
bunx cf workers secrets update CLERK_WEBHOOK_SECRET --worker luiz-dk --type secret_text

# 3. Deploy: merge a conventional commit to main. The release deploys it.

# 4. Configure webhook URL in Clerk Dashboard
# URL: https://luiz.dk/api/webhooks/clerk

# 5. Test in production
# - Sign up at https://luiz.dk/register
# - Create URLs (rate limited as anonymous)
# - Sign in and create more (unlimited)
```

---

## Troubleshooting

### "Clerk is not defined" errors

**Cause:** Clerk.js hasn't loaded yet

**Fix:** The code already handles this with loading states. If you see this error:

1. Check browser console for network errors
2. Verify `CLERK_FRONTEND_API` is correct
3. Check Clerk Dashboard → Domains for allowed domains

### Webhook not receiving events

1. Check webhook URL is correct: `https://luiz.dk/api/webhooks/clerk`
2. Verify `CLERK_WEBHOOK_SECRET` matches Clerk Dashboard
3. Check Cloudflare logs: `bun run tail`
4. Test webhook in Clerk Dashboard → Webhooks → Test

### Rate limiting not working

Rate limiting needs the `rate_limits` table with its unique index (production or `bun run preview`). Without it, every request is allowed and `rate_limit.check_failed` is logged. Run the migrations: `bun run db:migrate:prod` for production, `bunx cf d1 migrations apply f3811db7-7a47-4476-af34-8bb5d8ad7358 --local` for the preview.

Local dev allows all requests.

To test:

1. Deploy to Cloudflare
2. Create 10 URLs without signing in, within 60 seconds (`RATE_LIMIT_WINDOW_SECONDS`)
3. 11th request should return 429

### Admin routes return 403

1. Verify your user has `role: "admin"` in Clerk metadata
2. Check Clerk Dashboard → Your User → Metadata → Public
3. Should see: `{ "role": "admin" }`

---

## Security Best Practices

✅ **Secrets Management**

- Never commit `.env` to git
- Use `cf workers secrets` for production
- Rotate keys periodically

✅ **Webhook Verification**

- Webhook signature is always verified using Svix
- Invalid signatures are rejected with 400

✅ **Rate Limiting**

- Anonymous users are rate limited by IP

✅ **Role Verification**

- Roles are verified server-side on every request to a protected route
- Client-side role checks are UI-only, not security

✅ **HTTPS Only**

- Clerk requires HTTPS in production
- Cloudflare provides TLS automatically

---

## Next Steps

**Optional Enhancements:**

1. **User Dashboard** (`/dashboard/urls`)
   - List user's created URLs
   - Edit/delete own URLs
   - View click totals per link

2. **Analytics per User**
   - Track which user's URLs get the most clicks

3. **Organizations/Teams**
   - Clerk supports organizations out of the box
   - Share URLs within a team
   - Team-level analytics

4. **Custom Claims**
   - Add more metadata (plan, quota, etc.)
   - Implement tiered pricing

5. **Email Notifications**
   - Send email when URL expires
   - Weekly usage reports

---

## Resources

- [Clerk Documentation](https://clerk.com/docs)
- [Clerk JS Backend SDK](https://clerk.com/docs/reference/backend/overview)
- [Drizzle ORM](https://orm.drizzle.team/)

---

## Support

If you encounter issues:

1. Check the troubleshooting section above
2. Review Cloudflare logs: `bun run tail`
3. Check browser console for client-side errors
4. Verify all environment variables are set correctly

---

**Clerk Integration Complete!** 🎉

Your URL shortener now has:

- ✅ User authentication
- ✅ Admin/User roles
- ✅ Rate limiting for anonymous users
- ✅ User management dashboard
- ✅ Webhook integration
- ✅ User-owned URLs
