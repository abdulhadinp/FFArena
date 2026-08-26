-- ============================================================
-- Migration 0004: Winners, Audit Log, Banner URL
-- Run this in: Supabase Dashboard → SQL Editor → Run
-- ============================================================

-- ==================== TOURNAMENT WINNERS ====================
CREATE TABLE IF NOT EXISTS public.tournament_winners (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tournament_id UUID NOT NULL REFERENCES public.tournaments(id) ON DELETE CASCADE,
  position      INTEGER NOT NULL CHECK (position IN (1, 2, 3)),
  team_name     TEXT NOT NULL,
  leader_ign    TEXT NOT NULL,
  prize_amount  NUMERIC(10,2) NOT NULL DEFAULT 0,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (tournament_id, position)
);

ALTER TABLE public.tournament_winners ENABLE ROW LEVEL SECURITY;

-- Anyone can read winners
CREATE POLICY "winners_select_all" ON public.tournament_winners
  FOR SELECT USING (true);

-- Only admins can insert/update/delete winners
CREATE POLICY "winners_insert_admin" ON public.tournament_winners
  FOR INSERT WITH CHECK (public.is_admin());

CREATE POLICY "winners_update_admin" ON public.tournament_winners
  FOR UPDATE USING (public.is_admin());

CREATE POLICY "winners_delete_admin" ON public.tournament_winners
  FOR DELETE USING (public.is_admin());

CREATE INDEX IF NOT EXISTS idx_winners_tournament ON public.tournament_winners(tournament_id);

-- ==================== ADMIN AUDIT LOG ====================
CREATE TABLE IF NOT EXISTS public.admin_audit_log (
  id           UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  admin_id     UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  action       TEXT NOT NULL,        -- e.g. 'confirm_registration', 'set_winners'
  target_table TEXT,                 -- e.g. 'registrations'
  target_id    UUID,                 -- ID of the affected row
  details      JSONB,                -- Extra context (old status, new status, etc.)
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.admin_audit_log ENABLE ROW LEVEL SECURITY;

-- Only admins can read the audit log
CREATE POLICY "audit_select_admin" ON public.admin_audit_log
  FOR SELECT USING (public.is_admin());

-- Only service role can insert (via admin client)
CREATE POLICY "audit_insert_admin" ON public.admin_audit_log
  FOR INSERT WITH CHECK (public.is_admin());

CREATE INDEX IF NOT EXISTS idx_audit_log_admin   ON public.admin_audit_log(admin_id);
CREATE INDEX IF NOT EXISTS idx_audit_log_created ON public.admin_audit_log(created_at DESC);

-- ==================== BANNER URL ON TOURNAMENTS ====================
ALTER TABLE public.tournaments
  ADD COLUMN IF NOT EXISTS banner_url TEXT;

-- Drop and recreate the public view to include banner_url
-- (CREATE OR REPLACE VIEW cannot add columns in Postgres)
DROP VIEW IF EXISTS public.tournaments_public;

CREATE VIEW public.tournaments_public AS
  SELECT
    id, title, description, mode, map, entry_fee, prize_pool,
    prize_breakdown, rules, max_slots, slots_filled, status,
    start_time, banner_url, created_by, created_at, updated_at
  FROM public.tournaments;

