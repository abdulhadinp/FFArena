-- ============================================================
-- Free Fire Tournament Platform — Feature Expansion
-- Run this in: Supabase Dashboard → SQL Editor → Run
-- ============================================================

-- 1. Add announcement to tournaments
ALTER TABLE public.tournaments
  ADD COLUMN IF NOT EXISTS announcement TEXT;

-- Drop and recreate public view to include announcement
DROP VIEW IF EXISTS public.tournaments_public;

CREATE VIEW public.tournaments_public AS
  SELECT
    id, title, description, mode, map, entry_fee, prize_pool,
    prize_breakdown, rules, max_slots, slots_filled, status,
    start_time, banner_url, announcement, created_by, created_at, updated_at
  FROM public.tournaments;

-- 2. Add admin_note to registrations
ALTER TABLE public.registrations
  ADD COLUMN IF NOT EXISTS admin_note TEXT;

-- 3. Enable Supabase Realtime for tournaments table (to live-update slot counters)
-- Note: Requires `supabase_realtime` publication, which we alter here.
BEGIN;
  DROP PUBLICATION IF EXISTS supabase_realtime;
  CREATE PUBLICATION supabase_realtime;
COMMIT;
ALTER PUBLICATION supabase_realtime ADD TABLE public.tournaments;

-- Ensure read access to public schema for realtime
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT SELECT ON public.tournaments TO anon, authenticated;
