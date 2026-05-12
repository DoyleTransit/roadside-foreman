-- Run this in the Roadside Foreman Supabase SQL Editor after you create your account.
-- Replace the email with your login email.

insert into public.profiles (id, display_name, role, accepted_terms_version, accepted_terms_at)
select
  id,
  'Nick',
  'owner',
  'roadside-foreman-v1',
  now()
from auth.users
where email = 'YOUR_EMAIL_HERE'
on conflict (id) do update
set
  display_name = excluded.display_name,
  role = excluded.role,
  updated_at = now();

