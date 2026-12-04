# TOXIC PREMIUM — Vercel + Supabase starter

This is a deployable full-stack starter, not a live hosted service. It includes:
- Login and registration (referral field appears only during registration)
- White UI with thick cyan/purple accent borders
- Nine line-wise plans with INR and approximate USD prices
- User key requests with custom prefixes
- Owner-only key generation and assignment to registered users
- Owner-only referral code creation
- Owner key block/unblock
- Supabase Auth + Postgres database
- Vercel API routes with server-side authorization

## Current limitations
- Payment gateway is NOT connected. Paid plans are requests/owner-approved, not automatically paid.
- Device brand/model/name are placeholders until a trusted Android client sends and verifies device data.
- Referral codes are created by the owner, but referral validation is performed by the database signup trigger.
- Owner must be promoted manually in Supabase SQL.
- Key activation is a panel-side access record; connect your actual app/client to a verification API before treating keys as game/app entitlements.

## 1. Create Supabase project
1. Create a project at https://supabase.com.
2. Open SQL Editor and run all of `supabase/schema.sql`.
3. In Project Settings → API, copy Project URL, anon/public key, and service_role key.
4. Add them to `.env.local` locally and to Vercel Project → Settings → Environment Variables:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
5. Never put the service role key in frontend code or share it publicly.

## 2. Install and run locally
```bash
npm install
cp .env.example .env.local
# Fill in the three Supabase values
npm run dev
```
Open http://localhost:3000.

## 3. Create the first owner
1. Register your own account through the app.
2. In Supabase → Authentication → Users, copy your user's UUID.
3. Run this in SQL Editor, replacing the UUID:
```sql
update public.profiles
set role = 'owner'
where id = 'YOUR_AUTH_USER_UUID';
```
4. Log out and log back in. The Owner Control Panel will appear.

## 4. Deploy to Vercel
1. Upload this project to a private GitHub repository.
2. Go to https://vercel.com/new and import the repository.
3. Framework: Next.js (auto-detected).
4. Add the three environment variables above.
5. Deploy.
6. In Supabase → Authentication → URL Configuration, set Site URL to your Vercel domain and add the Vercel domain to Redirect URLs.

## Important
- Configure Supabase email confirmation and password policies in Authentication settings.
- For production, add rate limiting, audit logs, stronger referral signup validation, pagination for owner user lookup, and a payment provider.
- USD values are estimates only and are not live exchange-rate conversions.
