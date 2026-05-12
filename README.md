# Roadside Foreman

Roadside Foreman is a roadside-first diesel diagnostic MVP for owner operators, young techs, and small shops.

## Current MVP Loop

- Guest diagnostic chat with server-side usage limits.
- OpenAI diagnostic route with safety-first mechanic voice.
- Supabase case and message persistence.
- Admin/mechanic queue protected by profile role.
- Mechanic message composer.
- User-visible mechanic replies.
- Messy outcome note capture.
- Saved case history for signed-in users.

## Required Environment Variables

Set these in Vercel Project Settings → Environment Variables:

```env
NEXT_PUBLIC_SUPABASE_URL=https://tjlhwkdiaqayithapwew.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
OPENAI_API_KEY=
```

Do not commit `.env.local`.

## Supabase Setup

The Roadside Foreman Supabase project is:

```text
https://tjlhwkdiaqayithapwew.supabase.co
```

The core schema lives here:

```text
supabase/migrations/0001_roadside_foreman_core.sql
```

The owner/admin helper lives here:

```text
supabase/admin_role_setup.sql
```

Run that helper after creating your account and replace `YOUR_EMAIL_HERE` with your login email.

## Vercel Deployment Steps

1. Push this folder to a GitHub repo named `roadside-foreman`.
2. Import the repo into Vercel.
3. Add the required environment variables.
4. Deploy.
5. Copy the Vercel production URL.
6. In Supabase Authentication settings:
   - Set Site URL to the Vercel URL.
   - Add redirect URL: `https://YOUR-VERCEL-URL/auth/callback`
7. Create/sign in to your account.
8. Run `supabase/admin_role_setup.sql` with your email.
9. Test `/admin`.

## Local Commands

This project uses `pnpm`.

```bash
pnpm install
pnpm dev
pnpm build
pnpm lint
```

In this Codex workspace, we used a local `pnpm` binary under the parent `.tools` folder because the system shell did not have npm/pnpm installed.

