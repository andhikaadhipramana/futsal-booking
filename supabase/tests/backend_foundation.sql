-- Run only against a disposable database after applying the migration.
begin;

insert into auth.users (id, email) values
  ('00000000-0000-4000-8000-000000000001', 'customer-one@example.invalid'),
  ('00000000-0000-4000-8000-000000000002', 'customer-two@example.invalid'),
  ('00000000-0000-4000-8000-000000000003', 'admin@example.invalid');
update public.profiles set role = 'admin' where id = '00000000-0000-4000-8000-000000000003';
insert into public.courts (id, name, price_normal, price_peak, opening_time, closing_time, is_active) values
  ('00000000-0000-4000-8000-000000000010', 'Test court', 100000, 120000, '10:00', '23:00', true),
  ('00000000-0000-4000-8000-000000000011', 'Inactive test court', 100000, 120000, '10:00', '23:00', false);
insert into public.api_clients (id, project_name, api_key_hash, is_active) values
  ('00000000-0000-4000-8000-000000000020', 'Test integration', repeat('a', 64), true),
  ('00000000-0000-4000-8000-000000000021', 'Disabled integration', repeat('b', 64), false);

set local role service_role;
do $$
declare
  d date := (now() at time zone 'Asia/Jakarta')::date + 1;
  b public.bookings;
begin
  b := public.create_booking('00000000-0000-4000-8000-000000000001', null, '00000000-0000-4000-8000-000000000010', d, '16:00', '18:00');
  if b.total_price <> 220000 or b.status <> 'confirmed' then raise exception 'Unexpected booking price/status'; end if;

  begin
    perform public.create_booking('00000000-0000-4000-8000-000000000002', null, b.court_id, d, '17:00', '19:00');
    raise exception 'Overlap was accepted';
  exception when exclusion_violation then null;
  end;

  begin
    perform public.create_booking(null, '00000000-0000-4000-8000-000000000021', b.court_id, d, '18:00', '19:00');
    raise exception 'Disabled integration was accepted';
  exception when insufficient_privilege then null;
  end;

  begin
    perform public.create_booking(null, '00000000-0000-4000-8000-000000000020', b.court_id, d, '18:30', '19:00');
    raise exception 'Invalid schedule was accepted';
  exception when invalid_parameter_value then null;
  end;
  perform public.create_booking(null, '00000000-0000-4000-8000-000000000020', b.court_id, d, '18:00', '19:00');
end;
$$;
reset role;

insert into public.payments (booking_id, amount, payment_method)
select id, total_price, 'cash' from public.bookings where customer_id = '00000000-0000-4000-8000-000000000001';

set local role anon;
do $$
begin
  if (select count(*) from public.courts where id in ('00000000-0000-4000-8000-000000000010', '00000000-0000-4000-8000-000000000011')) <> 1 then raise exception 'Anonymous catalog visibility wrong'; end if;
end;
$$;
reset role;

set local role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-4000-8000-000000000001', true);
do $$
begin
  if (select count(*) from public.profiles) <> 1 or (select count(*) from public.bookings) <> 1 or
     (select count(*) from public.booking_slots) <> 2 or (select sum(price) from public.booking_slots) <> 220000 or
     (select count(*) from public.payments) <> 1 then raise exception 'Customer visibility or slot price wrong'; end if;
  if has_table_privilege(current_user, 'public.api_clients', 'select') or
     has_table_privilege(current_user, 'public.profiles', 'update') or
     has_table_privilege(current_user, 'public.courts', 'update') or
     has_function_privilege(current_user, 'public.create_booking(uuid,uuid,uuid,date,time,time)', 'execute') then
    raise exception 'Authenticated role has excessive privileges';
  end if;
end;
$$;

select set_config('request.jwt.claim.sub', '00000000-0000-4000-8000-000000000002', true);
do $$
begin
  if exists (select 1 from public.bookings) or exists (select 1 from public.booking_slots) or exists (select 1 from public.payments) then
    raise exception 'Another customer can see private data';
  end if;
end;
$$;

select set_config('request.jwt.claim.sub', '00000000-0000-4000-8000-000000000003', true);
do $$
begin
  if (select count(*) from public.bookings) <> 2 or (select count(*) from public.booking_slots) <> 3 or
     (select count(*) from public.courts where id in ('00000000-0000-4000-8000-000000000010', '00000000-0000-4000-8000-000000000011')) <> 2 then
    raise exception 'Admin visibility wrong';
  end if;
end;
$$;
reset role;

rollback;