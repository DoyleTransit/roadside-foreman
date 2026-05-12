# Roadside Foreman Deployment Checklist

## Before Deploy

- [ ] GitHub repo created: `roadside-foreman`
- [ ] `.env.local` not committed
- [ ] Vercel project created
- [ ] Environment variables added in Vercel
- [ ] Supabase schema applied
- [ ] Supabase service-role grants applied

## Vercel Environment Variables

```env
NEXT_PUBLIC_SUPABASE_URL=https://tjlhwkdiaqayithapwew.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
OPENAI_API_KEY=
```

## Supabase Auth Settings After Deploy

- Site URL: `https://YOUR-VERCEL-URL`
- Redirect URL: `https://YOUR-VERCEL-URL/auth/callback`

## MVP Smoke Test

- [ ] Home page loads
- [ ] Sign up works
- [ ] Sign in works
- [ ] Admin is blocked before owner role
- [ ] Owner SQL unlocks `/admin`
- [ ] Diagnosis returns an AI answer
- [ ] Case appears in admin queue
- [ ] Mechanic reply saves
- [ ] User-side chat shows mechanic reply
- [ ] Outcome note saves
- [ ] Saved cases page shows signed-in case history

