-- Run once in Supabase SQL Editor to allow all 82 national language codes on customer profiles.
-- (All shipping_zones, exchange_rates, currencies, languages, and world_countries rows have been synced live.)

alter table public.profiles drop constraint if exists profiles_preferred_locale_check;
alter table public.profiles
  add constraint profiles_preferred_locale_check
  check (char_length(preferred_locale) between 2 and 10);
