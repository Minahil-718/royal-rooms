-- ============================================================
-- PART 2 — Pehle wale project ki MISSING tables
-- Supabase SQL Editor mein ye POORA run karo (Part 1 ke baad)
-- ============================================================

-- 1) GUESTS table (hotel guests — alag se track)
create table if not exists public.guests (
  id uuid primary key default uuid_generate_v4(),
  profile_id uuid references public.profiles(id) on delete set null,
  full_name text not null,
  email text,
  phone text,
  national_id text,
  nationality text,
  address text,
  notes text,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2) SETTINGS table (hotel ki settings — 1 row)
create table if not exists public.settings (
  id int primary key default 1 check (id = 1),
  hotel_name text not null default 'Royal Rooms Hotel',
  min_nights int not null default 1,
  max_nights int not null default 30,
  max_guests_per_booking int not null default 4,
  breakfast_price numeric(10,2) not null default 500,
  tax_percent numeric(5,2) not null default 5,
  currency text not null default 'PKR',
  updated_at timestamptz not null default now()
);

insert into public.settings (id, hotel_name)
values (1, 'Royal Rooms Hotel')
on conflict (id) do nothing;

-- 3) PAYMENTS table
create table if not exists public.payments (
  id uuid primary key default uuid_generate_v4(),
  reservation_id uuid not null references public.reservations(id) on delete cascade,
  customer_id uuid not null references public.profiles(id) on delete cascade,
  amount numeric(10,2) not null,
  payment_method text not null default 'cash'
    check (payment_method in ('cash', 'card', 'bank_transfer', 'online')),
  status text not null default 'pending'
    check (status in ('pending', 'paid', 'refunded', 'failed')),
  paid_at timestamptz,
  notes text,
  created_at timestamptz not null default now()
);

-- 4) RESERVATIONS mein extra columns (pehle project jaisi)
alter table public.reservations add column if not exists has_breakfast boolean not null default false;
alter table public.reservations add column if not exists extras_price numeric(10,2) not null default 0;
alter table public.reservations add column if not exists is_paid boolean not null default false;
alter table public.reservations add column if not exists observations text;
alter table public.reservations add column if not exists guest_id uuid references public.guests(id) on delete set null;

-- 5) ROOMS mein image column
alter table public.rooms add column if not exists image_url text;

-- 6) Updated_at triggers
drop trigger if exists guests_updated on public.guests;
create trigger guests_updated before update on public.guests
  for each row execute function public.set_updated_at();

drop trigger if exists settings_updated on public.settings;
create trigger settings_updated before update on public.settings
  for each row execute function public.set_updated_at();

-- 7) RLS enable
alter table public.guests enable row level security;
alter table public.settings enable row level security;
alter table public.payments enable row level security;

-- GUESTS policies
drop policy if exists "Staff admin read guests" on public.guests;
create policy "Staff admin read guests" on public.guests
  for select using (public.get_my_role() in ('admin', 'staff'));

drop policy if exists "Customer read own guest profile" on public.guests;
create policy "Customer read own guest profile" on public.guests
  for select using (profile_id = auth.uid());

drop policy if exists "Staff admin manage guests" on public.guests;
create policy "Staff admin manage guests" on public.guests
  for all using (public.get_my_role() in ('admin', 'staff'));

-- SETTINGS policies (sab read, admin edit)
drop policy if exists "Authenticated read settings" on public.settings;
create policy "Authenticated read settings" on public.settings
  for select using (auth.uid() is not null);

drop policy if exists "Admin update settings" on public.settings;
create policy "Admin update settings" on public.settings
  for update using (public.get_my_role() = 'admin');

-- PAYMENTS policies
drop policy if exists "Customer read own payments" on public.payments;
create policy "Customer read own payments" on public.payments
  for select using (customer_id = auth.uid());

drop policy if exists "Staff admin read payments" on public.payments;
create policy "Staff admin read payments" on public.payments
  for select using (public.get_my_role() in ('admin', 'staff'));

drop policy if exists "Staff admin manage payments" on public.payments;
create policy "Staff admin manage payments" on public.payments
  for all using (public.get_my_role() in ('admin', 'staff'));

-- 8) Realtime
alter publication supabase_realtime add table public.guests;
alter publication supabase_realtime add table public.payments;

-- Done! Ab Table Editor mein ye tables dikhengi:
-- profiles, rooms, reservations, guests, settings, payments,
-- bonus_transactions, discount_grants
