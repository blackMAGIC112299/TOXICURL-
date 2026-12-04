-- Run this entire file in Supabase SQL Editor.
create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  role text not null default 'user' check (role in ('user','owner')),
  device_brand text,
  device_model text,
  device_name text,
  created_at timestamptz not null default now()
);

create table if not exists public.referral_codes (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  active boolean not null default true,
  max_uses integer,
  uses integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.key_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  plan_name text not null,
  custom_prefix text not null default 'TOXIC',
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  created_at timestamptz not null default now()
);

create table if not exists public.access_keys (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  key_code text not null unique,
  plan_name text not null,
  status text not null default 'active' check (status in ('active','blocked','expired')),
  expires_at timestamptz,
  created_at timestamptz not null default now()
);

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  entered_code text;
  ref_id uuid;
begin
  insert into public.profiles (id, full_name)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)));

  entered_code := upper(trim(coalesce(new.raw_user_meta_data->>'referral_code', '')));
  if entered_code <> '' then
    select id into ref_id from public.referral_codes
      where code = entered_code and active = true
      and (max_uses is null or uses < max_uses)
      limit 1;
    if ref_id is null then
      raise exception 'Invalid or inactive referral code';
    end if;
    update public.referral_codes set uses = uses + 1 where id = ref_id;
  end if;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
for each row execute procedure public.handle_new_user();

alter table public.profiles enable row level security;
alter table public.referral_codes enable row level security;
alter table public.key_requests enable row level security;
alter table public.access_keys enable row level security;

create policy "profile owner can read own profile" on public.profiles
for select to authenticated using (auth.uid() = id);
create policy "users can read own keys" on public.access_keys
for select to authenticated using (auth.uid() = user_id);
create policy "users can read own key requests" on public.key_requests
for select to authenticated using (auth.uid() = user_id);
create policy "owner can read all access keys" on public.access_keys
for select to authenticated using (
  exists (select 1 from public.profiles where id = auth.uid() and role = 'owner')
);
create policy "owner can read referral codes" on public.referral_codes
for select to authenticated using (
  exists (select 1 from public.profiles where id = auth.uid() and role = 'owner')
);
-- Writes and owner operations are performed by server routes using the service role key.
-- Never expose SUPABASE_SERVICE_ROLE_KEY in browser code.

-- After registering your own account, promote it to owner:
-- update public.profiles set role = 'owner' where id = 'YOUR_AUTH_USER_UUID';
