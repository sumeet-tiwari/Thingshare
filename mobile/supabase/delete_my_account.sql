-- PROPOSED migration (NOT applied). Required by Apple App Store guideline 5.1.1(v):
-- apps that create accounts must let users delete them inside the app.
-- Needs founder approval before applying (database migration).
-- Deletes the caller's booking requests received, their listings, then the auth user.
create or replace function public.delete_my_account()
returns void
language plpgsql
security definer
set search_path = public, auth
as $$
declare uid uuid := auth.uid();
begin
  if uid is null then raise exception 'not authenticated'; end if;
  delete from public.bookings where owner_id = uid;
  delete from public.bookings where listing_id in (select id from public.listings where user_id = uid);
  delete from public.listings where user_id = uid;
  delete from auth.users where id = uid;
end;
$$;
revoke all on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;
-- Note: photos in the listing-photos storage bucket are not removed by this function.
