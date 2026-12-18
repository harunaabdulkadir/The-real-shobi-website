-- SHOBI WEBSITE CONTENT DATABASE ONLY.
-- Never put operational inventory, POS, accounting or internal customer records here.

create extension if not exists pgcrypto;

create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text,
  image_url text,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text not null default '',
  category_id uuid references public.categories(id) on delete set null,
  image_url text,
  images text[] not null default '{}',
  specifications jsonb not null default '{}'::jsonb,
  published boolean not null default false,
  featured boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.gallery (
  id uuid primary key default gen_random_uuid(),
  image_url text not null,
  caption text,
  sort_order integer not null default 0,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create or replace function public.is_site_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from auth.users
    where id = auth.uid()
      and coalesce((raw_app_meta_data->>'site_admin')::boolean, false) = true
  );
$$;

alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.gallery enable row level security;

drop policy if exists "Public can read categories" on public.categories;
create policy "Public can read categories" on public.categories for select using (true);
drop policy if exists "Admins manage categories" on public.categories;
create policy "Admins manage categories" on public.categories for all to authenticated using (public.is_site_admin()) with check (public.is_site_admin());

drop policy if exists "Public can read published products" on public.products;
create policy "Public can read published products" on public.products for select using (published = true or public.is_site_admin());
drop policy if exists "Admins manage products" on public.products;
create policy "Admins manage products" on public.products for all to authenticated using (public.is_site_admin()) with check (public.is_site_admin());

drop policy if exists "Public can read active gallery" on public.gallery;
create policy "Public can read active gallery" on public.gallery for select using (active = true);
drop policy if exists "Admins manage gallery" on public.gallery;
create policy "Admins manage gallery" on public.gallery for all to authenticated using (public.is_site_admin()) with check (public.is_site_admin());

-- Public read-only bucket for website photographs.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('shobi-public-media', 'shobi-public-media', true, 5242880, array['image/jpeg','image/png','image/webp'])
on conflict (id) do nothing;


drop policy if exists "Site admins upload Shobi website images" on storage.objects;
create policy "Site admins upload Shobi website images"
on storage.objects for insert to authenticated
with check (bucket_id = 'shobi-public-media' and public.is_site_admin());

drop policy if exists "Site admins update Shobi website images" on storage.objects;
create policy "Site admins update Shobi website images"
on storage.objects for update to authenticated
using (bucket_id = 'shobi-public-media' and public.is_site_admin())
with check (bucket_id = 'shobi-public-media' and public.is_site_admin());

drop policy if exists "Site admins delete Shobi website images" on storage.objects;
create policy "Site admins delete Shobi website images"
on storage.objects for delete to authenticated
using (bucket_id = 'shobi-public-media' and public.is_site_admin());

-- Create your Auth user in Supabase first, then run:
-- update auth.users set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"site_admin": true}'::jsonb
-- where email = 'YOUR-ADMIN-EMAIL';
