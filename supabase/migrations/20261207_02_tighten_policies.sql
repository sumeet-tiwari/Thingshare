-- STEP 2 of 2. APPLY ONLY AFTER the updated booking page is live on thingshare.ca.
-- Applying this earlier will break the old booking page (it inserts into bookings directly).

-- 1. No direct booking inserts: requests must go through create_booking_request().
drop policy if exists "Anyone can insert a booking" on public.bookings;

-- 2. Owners may change only the status column of a booking.
revoke update on public.bookings from anon, authenticated;
grant update (status) on public.bookings to authenticated;

-- 3. Listing counters are not client-writable.
revoke insert, update on public.listings from anon, authenticated;
grant insert (user_id, title, category, description, condition, location, price_day,
              price_week, price_month, item_value, deposit, rules, cancel_policy, photos)
  on public.listings to authenticated;
grant update (title, category, description, condition, location, price_day,
              price_week, price_month, item_value, deposit, rules, cancel_policy, photos)
  on public.listings to authenticated;

-- 4. Remove anonymous uploads to the listing-photos bucket.
drop policy if exists "Give anon users access to JPG images in folder 1l9i60a_0" on storage.objects;

-- 5. rls_auto_enable() should not be callable through the public API.
revoke execute on function public.rls_auto_enable() from public, anon, authenticated;

-- Manual (dashboard, not SQL): Auth > Providers > Email > enable "Leaked password protection".
