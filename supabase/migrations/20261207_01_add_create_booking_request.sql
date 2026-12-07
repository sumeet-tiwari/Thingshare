-- STEP 1 of 2 (additive, safe to apply BEFORE the site change is deployed).
-- Adds a validated server-side booking-request function. Does not remove anything.

alter table public.bookings
  drop constraint if exists bookings_status_check;
alter table public.bookings
  add constraint bookings_status_check
  check (status in ('pending','approved','declined')) not valid;
-- not valid: existing rows are not re-checked; new rows are. (Table currently has 0 rows.)

create or replace function public.create_booking_request(
  p_listing_id   uuid,
  p_renter_name  text,
  p_renter_email text,
  p_renter_phone text,
  p_message      text,
  p_start        date,
  p_end          date
) returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_listing record;
  v_days    int;
  v_id      uuid;
  v_email   text := lower(trim(coalesce(p_renter_email, '')));
begin
  if length(trim(coalesce(p_renter_name,''))) < 2 or length(p_renter_name) > 100 then
    raise exception 'Please enter your name.';
  end if;
  if v_email !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' or length(v_email) > 254 then
    raise exception 'Please enter a valid email address.';
  end if;
  if length(coalesce(p_renter_phone,'')) > 30 or length(coalesce(p_message,'')) > 1000 then
    raise exception 'Phone or message is too long.';
  end if;
  if p_start is null or p_end is null or p_start < current_date or p_end <= p_start then
    raise exception 'Please choose valid dates.';
  end if;

  v_days := p_end - p_start;
  if v_days > 90 then
    raise exception 'Requests are limited to 90 days.';
  end if;

  select id, user_id, price_day into v_listing
  from public.listings where id = p_listing_id;
  if not found or v_listing.user_id is null then
    raise exception 'This listing is not available.';
  end if;
  if auth.uid() is not null and auth.uid() = v_listing.user_id then
    raise exception 'You cannot request your own listing.';
  end if;

  -- Basic abuse limit: max 5 requests per email per 24h
  if (select count(*) from public.bookings
      where lower(renter_email) = v_email
        and created_at > now() - interval '24 hours') >= 5 then
    raise exception 'Too many requests. Please try again tomorrow.';
  end if;

  -- Do not allow dates that overlap an already-approved booking
  if exists (select 1 from public.bookings b
             where b.listing_id = p_listing_id and b.status = 'approved'
               and b.start_date < p_end and b.end_date > p_start) then
    raise exception 'Those dates are no longer available.';
  end if;

  insert into public.bookings
    (listing_id, owner_id, renter_name, renter_email, renter_phone, message,
     start_date, end_date, days, total, status)
  values
    (p_listing_id, v_listing.user_id, trim(p_renter_name), v_email,
     nullif(trim(coalesce(p_renter_phone,'')),''), nullif(trim(coalesce(p_message,'')),''),
     p_start, p_end, v_days, coalesce(v_listing.price_day,0) * v_days, 'pending')
  returning id into v_id;

  return v_id;
end;
$$;

revoke all on function public.create_booking_request(uuid,text,text,text,text,date,date) from public;
grant execute on function public.create_booking_request(uuid,text,text,text,text,date,date) to anon, authenticated;
