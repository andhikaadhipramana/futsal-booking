begin;

create schema if not exists extensions;
create extension if not exists btree_gist with schema extensions;
set local search_path = public, extensions, pg_catalog;

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text check (full_name is null or char_length(trim(full_name)) between 1 and 120),
  email text check (email is null or char_length(email) between 3 and 320),
  phone text check (phone is null or phone ~ '^\+?[0-9]{7,15}$'),
  role text not null default 'customer' check (role in ('customer', 'admin')),
  created_at timestamptz not null default now()
);

create table public.courts (
  id uuid primary key default gen_random_uuid(),
  name text not null unique check (char_length(trim(name)) between 1 and 100),
  description text not null default '' check (char_length(description) <= 1000),
  price_normal integer not null check (price_normal between 1 and 100000000),
  price_peak integer not null check (price_peak between 1 and 100000000),
  opening_time time not null check (extract(minute from opening_time) = 0 and extract(second from opening_time) = 0),
  closing_time time not null check (closing_time < time '24:00' and extract(minute from closing_time) = 0 and extract(second from closing_time) = 0),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (opening_time < closing_time)
);

create table public.api_clients (
  id uuid primary key default gen_random_uuid(),
  project_name text not null unique check (char_length(trim(project_name)) between 1 and 120),
  api_key_hash text not null unique check (api_key_hash ~ '^[a-f0-9]{64}$'),
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.bookings (
  id uuid primary key default gen_random_uuid(),
  booking_code text not null unique default ('BF-' || upper(replace(gen_random_uuid()::text, '-', ''))),
  customer_id uuid references public.profiles(id),
  api_client_id uuid references public.api_clients(id),
  court_id uuid not null references public.courts(id),
  booking_date date not null,
  start_time time not null,
  end_time time not null,
  total_price bigint not null check (total_price between 1 and 2300000000),
  status text not null default 'confirmed' check (status in ('confirmed', 'cancelled')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (num_nonnulls(customer_id, api_client_id) = 1),
  check (start_time < end_time),
  unique (id, court_id, booking_date),
  constraint bookings_no_overlap exclude using gist (
    court_id with =,
    tsrange(booking_date + start_time, booking_date + end_time, '[)') with &&
  ) where (status = 'confirmed')
);

create table public.booking_slots (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null,
  court_id uuid not null,
  booking_date date not null,
  start_time time not null,
  end_time time not null,
  price integer not null check (price between 1 and 100000000),
  foreign key (booking_id, court_id, booking_date) references public.bookings(id, court_id, booking_date) on delete cascade,
  unique (booking_id, start_time),
  check (start_time < end_time and end_time - start_time = interval '1 hour')
);

create table public.payments (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references public.bookings(id),
  amount integer not null check (amount > 0),
  payment_method text not null check (payment_method in ('cash', 'bank_transfer', 'qris')),
  payment_status text not null default 'pending' check (payment_status in ('pending', 'paid', 'failed', 'refunded')),
  paid_at timestamptz,
  created_at timestamptz not null default now(),
  check ((paid_at is not null) = (payment_status in ('paid', 'refunded')))
);

create index bookings_customer_history on public.bookings (customer_id, created_at desc, id desc);
create index bookings_client_history on public.bookings (api_client_id, created_at desc, id desc);
create index bookings_court_date on public.bookings (court_id, booking_date);
create index bookings_recent on public.bookings (created_at desc, id desc);
create index payments_booking on public.payments (booking_id);

create function public.set_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create trigger courts_updated before update on public.courts
for each row execute function public.set_updated_at();
create trigger bookings_updated before update on public.bookings
for each row execute function public.set_updated_at();

create function public.create_customer_profile() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, email) values (new.id, new.email);
  return new;
end;
$$;

create trigger auth_user_created after insert on auth.users
for each row execute function public.create_customer_profile();

insert into public.profiles (id, email) select id, email from auth.users on conflict (id) do nothing;

-- Only the trusted backend can execute this SECURITY DEFINER function.
-- A successful RPC either commits the whole booking and all its slots or none of them.
create function public.create_booking(
  p_customer_id uuid, p_api_client_id uuid, p_court_id uuid, p_booking_date date,
  p_start_time time, p_end_time time
) returns public.bookings
language plpgsql security definer set search_path = '' as $$
declare
  venue_now timestamp := clock_timestamp() at time zone 'Asia/Jakarta';
  court public.courts;
  reservation public.bookings;
  total bigint;
begin
  if num_nonnulls(p_customer_id, p_api_client_id) <> 1 or p_court_id is null
    or p_booking_date is null or p_start_time is null or p_end_time is null
    or p_booking_date not between venue_now::date and venue_now::date + 90
    or p_booking_date + p_start_time <= venue_now
    or p_start_time >= p_end_time
    or extract(minute from p_start_time) <> 0 or extract(second from p_start_time) <> 0
    or extract(minute from p_end_time) <> 0 or extract(second from p_end_time) <> 0 then
    raise exception using errcode = '22023', message = 'Invalid booking schedule';
  end if;

  if p_api_client_id is not null then
    perform 1 from public.api_clients where id = p_api_client_id and is_active for share;
    if not found then
      raise exception using errcode = '42501', message = 'Inactive API client';
    end if;
  else
    perform 1 from public.profiles where id = p_customer_id for key share;
    if not found then
      raise exception using errcode = '42501', message = 'Customer profile missing';
    end if;
  end if;

  select * into court from public.courts where id = p_court_id and is_active for share;
  if not found then
    raise exception using errcode = 'P0002', message = 'Active court not found';
  end if;
  if p_start_time < court.opening_time or p_end_time > court.closing_time then
    raise exception using errcode = '22023', message = 'Outside opening hours';
  end if;

  select sum(case when h >= 17 and h < 22 then court.price_peak else court.price_normal end)
    into total from generate_series(extract(hour from p_start_time)::int, extract(hour from p_end_time)::int - 1) as g(h);

  insert into public.bookings (customer_id, api_client_id, court_id, booking_date, start_time, end_time, total_price)
  values (p_customer_id, p_api_client_id, court.id, p_booking_date, p_start_time, p_end_time, total)
  returning * into reservation;

  insert into public.booking_slots (booking_id, court_id, booking_date, start_time, end_time, price)
  select reservation.id, court.id, p_booking_date, make_time(h, 0, 0), make_time(h + 1, 0, 0),
    case when h >= 17 and h < 22 then court.price_peak else court.price_normal end
  from generate_series(extract(hour from p_start_time)::int, extract(hour from p_end_time)::int - 1) as g(h);
  return reservation;
end;
$$;

alter table public.profiles enable row level security;
alter table public.courts enable row level security;
alter table public.bookings enable row level security;
alter table public.booking_slots enable row level security;
alter table public.payments enable row level security;
alter table public.api_clients enable row level security;

revoke all on table public.profiles, public.courts, public.bookings, public.booking_slots, public.payments, public.api_clients
from public, anon, authenticated, service_role;
grant select on public.courts to anon;
grant select on public.profiles, public.courts, public.bookings, public.booking_slots, public.payments to authenticated;
grant select on public.api_clients, public.courts, public.bookings to service_role;
grant insert, update on public.courts to service_role;

create policy profiles_self on public.profiles for select to authenticated using (id = (select auth.uid()));
create policy courts_public on public.courts for select to anon, authenticated using (is_active);
create policy courts_admin on public.courts for select to authenticated using (
  exists (select 1 from public.profiles where id = (select auth.uid()) and role = 'admin')
);
create policy bookings_owner_or_admin on public.bookings for select to authenticated using (
  customer_id = (select auth.uid()) or
  exists (select 1 from public.profiles where id = (select auth.uid()) and role = 'admin')
);
create policy slots_visible_booking on public.booking_slots for select to authenticated using (
  exists (select 1 from public.bookings where id = booking_slots.booking_id)
);
create policy payments_visible_booking on public.payments for select to authenticated using (
  exists (select 1 from public.bookings where id = payments.booking_id)
);

revoke all on function public.set_updated_at(), public.create_customer_profile(),
  public.create_booking(uuid, uuid, uuid, date, time, time) from public, anon, authenticated, service_role;
grant execute on function public.create_booking(uuid, uuid, uuid, date, time, time) to service_role;

commit;