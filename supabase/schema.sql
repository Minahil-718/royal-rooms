-- Royal Rooms Hotel - Database Setup
-- Copy-paste this ENTIRE file in Supabase → SQL Editor → Run

-- 1) Tables
create extension if not exists "uuid-ossp";

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  full_name text not null,
  role text not null default 'customer' check (role in ('admin', 'staff', 'customer')),
  bonus_balance numeric(10,2) not null default 0,
  discount_percent numeric(5,2) not null default 0,
  phone text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.rooms (
  id uuid primary key default uuid_generate_v4(),
  room_number text not null unique,
  room_type text not null,
  price_per_night numeric(10,2) not null,
  status text not null default 'available' check (status in ('available', 'occupied', 'maintenance')),
  description text,
  max_guests int not null default 2,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.reservations (
  id uuid primary key default uuid_generate_v4(),
  room_id uuid not null references public.rooms(id) on delete restrict,
  customer_id uuid not null references public.profiles(id) on delete cascade,
  staff_id uuid references public.profiles(id) on delete set null,
  check_in date not null,
  check_out date not null,
  status text not null default 'pending' check (status in ('pending', 'confirmed', 'checked_in', 'checked_out', 'cancelled')),
  guests_count int not null default 1,
  discount_percent numeric(5,2) not null default 0,
  total_amount numeric(10,2) not null default 0,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint reservation_dates check (check_out > check_in)
);

create table if not exists public.bonus_transactions (
  id uuid primary key default uuid_generate_v4(),
  employee_id uuid not null references public.profiles(id) on delete cascade,
  amount numeric(10,2) not null check (amount > 0),
  reason text,
  given_by uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.discount_grants (
  id uuid primary key default uuid_generate_v4(),
  customer_id uuid not null references public.profiles(id) on delete cascade,
  discount_percent numeric(5,2) not null check (discount_percent >= 0 and discount_percent <= 100),
  reason text,
  given_by uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now()
);

-- 2) Helper: get current user's role
create or replace function public.get_my_role()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select role from public.profiles where id = auth.uid();
$$;

-- 3) Auto-create profile on signup (ALWAYS customer — safe!)
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, role)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', 'Guest'),
    'customer'
  );
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 4) Updated_at trigger
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists profiles_updated on public.profiles;
create trigger profiles_updated before update on public.profiles
  for each row execute function public.set_updated_at();

drop trigger if exists rooms_updated on public.rooms;
create trigger rooms_updated before update on public.rooms
  for each row execute function public.set_updated_at();

drop trigger if exists reservations_updated on public.reservations;
create trigger reservations_updated before update on public.reservations
  for each row execute function public.set_updated_at();

-- 5) Row Level Security
alter table public.profiles enable row level security;
alter table public.rooms enable row level security;
alter table public.reservations enable row level security;
alter table public.bonus_transactions enable row level security;
alter table public.discount_grants enable row level security;

-- PROFILES
drop policy if exists "Users read own profile" on public.profiles;
create policy "Users read own profile" on public.profiles
  for select using (auth.uid() = id);

drop policy if exists "Admin read all profiles" on public.profiles;
create policy "Admin read all profiles" on public.profiles
  for select using (public.get_my_role() = 'admin');

drop policy if exists "Users update own profile" on public.profiles;
create policy "Users update own profile" on public.profiles
  for update using (auth.uid() = id)
  with check (auth.uid() = id and role = (select role from public.profiles where id = auth.uid()));

drop policy if exists "Admin manage profiles" on public.profiles;
create policy "Admin manage profiles" on public.profiles
  for all using (public.get_my_role() = 'admin');

-- ROOMS (everyone logged in can see, staff+admin can edit)
drop policy if exists "Authenticated read rooms" on public.rooms;
create policy "Authenticated read rooms" on public.rooms
  for select using (auth.uid() is not null);

drop policy if exists "Staff admin manage rooms" on public.rooms;
create policy "Staff admin manage rooms" on public.rooms
  for all using (public.get_my_role() in ('admin', 'staff'));

-- RESERVATIONS
drop policy if exists "Customer read own reservations" on public.reservations;
create policy "Customer read own reservations" on public.reservations
  for select using (customer_id = auth.uid());

drop policy if exists "Staff read all reservations" on public.reservations;
create policy "Staff read all reservations" on public.reservations
  for select using (public.get_my_role() in ('admin', 'staff'));

drop policy if exists "Customer create own reservation" on public.reservations;
create policy "Customer create own reservation" on public.reservations
  for insert with check (customer_id = auth.uid() and public.get_my_role() = 'customer');

drop policy if exists "Staff admin manage reservations" on public.reservations;
create policy "Staff admin manage reservations" on public.reservations
  for all using (public.get_my_role() in ('admin', 'staff'));

-- BONUS
drop policy if exists "Employee read own bonus" on public.bonus_transactions;
create policy "Employee read own bonus" on public.bonus_transactions
  for select using (employee_id = auth.uid());

drop policy if exists "Admin manage bonus" on public.bonus_transactions;
create policy "Admin manage bonus" on public.bonus_transactions
  for all using (public.get_my_role() = 'admin');

-- DISCOUNTS
drop policy if exists "Customer read own discounts" on public.discount_grants;
create policy "Customer read own discounts" on public.discount_grants
  for select using (customer_id = auth.uid());

drop policy if exists "Admin manage discounts" on public.discount_grants;
create policy "Admin manage discounts" on public.discount_grants
  for all using (public.get_my_role() = 'admin');

-- 6) Realtime for reservations
alter publication supabase_realtime add table public.reservations;

-- 7) Sample rooms (optional — delete if you want empty start)
insert into public.rooms (room_number, room_type, price_per_night, description, max_guests)
values
  ('101', 'Standard', 5000, 'Cozy room with city view', 2),
  ('102', 'Standard', 5000, 'Quiet room near garden', 2),
  ('201', 'Deluxe', 8000, 'Spacious deluxe with balcony', 3),
  ('301', 'Suite', 15000, 'Luxury suite with living area', 4)
on conflict (room_number) do nothing;
