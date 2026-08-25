-- ============================================================
-- Free Fire Tournament Platform — Initial Migration
-- Run this in: Supabase Dashboard → SQL Editor → Run
-- ============================================================

-- ==================== EXTENSIONS ====================
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ==================== PROFILES ====================
CREATE TABLE IF NOT EXISTS public.profiles (
  id           UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  username     TEXT UNIQUE NOT NULL,
  ff_ign       TEXT NOT NULL,         -- Free Fire In-Game Name (required)
  ff_uid       TEXT NOT NULL,         -- Free Fire UID (required)
  phone_number TEXT,                  -- WhatsApp number for contact
  role         TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin')),
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Auto-update updated_at
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

CREATE TRIGGER profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- Auto-create profile on auth signup (via trigger)
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.profiles (id, username, ff_ign, ff_uid, phone_number)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'username', 'user_' || substr(NEW.id::TEXT, 1, 8)),
    COALESCE(NEW.raw_user_meta_data->>'ff_ign', ''),
    COALESCE(NEW.raw_user_meta_data->>'ff_uid', ''),
    NEW.raw_user_meta_data->>'phone_number'
  );
  RETURN NEW;
END;
$$;

CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ==================== TOURNAMENTS ====================
CREATE TABLE IF NOT EXISTS public.tournaments (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title           TEXT NOT NULL,
  description     TEXT,
  mode            TEXT NOT NULL CHECK (mode IN ('solo', 'duo', 'squad')),
  map             TEXT NOT NULL DEFAULT 'Bermuda',
  entry_fee       NUMERIC(10,2) NOT NULL DEFAULT 0,
  prize_pool      NUMERIC(10,2) NOT NULL DEFAULT 0,
  prize_breakdown TEXT,               -- JSON string or markdown text
  rules           TEXT,               -- Full rules text
  max_slots       INTEGER NOT NULL DEFAULT 12,
  slots_filled    INTEGER NOT NULL DEFAULT 0,
  status          TEXT NOT NULL DEFAULT 'upcoming'
                    CHECK (status IN ('upcoming','open','live','completed','cancelled')),
  start_time      TIMESTAMPTZ NOT NULL,
  -- Sensitive room credentials — never exposed via direct REST
  room_id         TEXT,
  room_password   TEXT,
  room_visible_at TIMESTAMPTZ,        -- NULL = not visible yet
  created_by      UUID REFERENCES public.profiles(id),
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER tournaments_updated_at
  BEFORE UPDATE ON public.tournaments
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- A view that strips sensitive room columns for public access
CREATE OR REPLACE VIEW public.tournaments_public AS
  SELECT
    id, title, description, mode, map, entry_fee, prize_pool,
    prize_breakdown, rules, max_slots, slots_filled, status,
    start_time, created_by, created_at, updated_at
  FROM public.tournaments;

-- ==================== REGISTRATIONS ====================
CREATE TABLE IF NOT EXISTS public.registrations (
  id                     UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tournament_id          UUID NOT NULL REFERENCES public.tournaments(id) ON DELETE CASCADE,
  leader_id              UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  team_name              TEXT,           -- Optional for solo, used for duo/squad
  status                 TEXT NOT NULL DEFAULT 'pending_payment'
                           CHECK (status IN ('pending_payment','confirmed','rejected','cancelled')),
  payment_reference_note TEXT,           -- User's note (e.g., eSewa transaction reference)
  slot_number            INTEGER,        -- Assigned slot number
  created_at             TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at             TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  -- One active registration per user per tournament
  UNIQUE (tournament_id, leader_id)
);

CREATE TRIGGER registrations_updated_at
  BEFORE UPDATE ON public.registrations
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- ==================== TEAM MEMBERS ====================
CREATE TABLE IF NOT EXISTS public.team_members (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  registration_id UUID NOT NULL REFERENCES public.registrations(id) ON DELETE CASCADE,
  ign             TEXT NOT NULL,   -- In-game name
  uid             TEXT NOT NULL,   -- Game UID
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ==================== ADMIN SETTINGS ====================
CREATE TABLE IF NOT EXISTS public.admin_settings (
  id               UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  esewa_qr_url     TEXT DEFAULT '',        -- URL to eSewa QR image in Supabase Storage
  whatsapp_number  TEXT DEFAULT '',        -- WhatsApp number with country code
  platform_name    TEXT DEFAULT 'FF Arena',
  platform_tagline TEXT DEFAULT 'Nepal''s Premier Free Fire Tournament Platform',
  updated_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Seed default admin_settings row
INSERT INTO public.admin_settings (esewa_qr_url, whatsapp_number)
VALUES ('', '')
ON CONFLICT DO NOTHING;

-- ============================================================
-- SECURITY-DEFINER RPC: get room info only for confirmed participants
-- ============================================================
CREATE OR REPLACE FUNCTION public.get_tournament_room_info(p_tournament_id UUID)
RETURNS TABLE (room_id TEXT, room_password TEXT)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_room_id       TEXT;
  v_room_password TEXT;
  v_visible_at    TIMESTAMPTZ;
  v_is_confirmed  BOOLEAN;
BEGIN
  -- Fetch room credentials and visibility
  SELECT t.room_id, t.room_password, t.room_visible_at
  INTO v_room_id, v_room_password, v_visible_at
  FROM public.tournaments t
  WHERE t.id = p_tournament_id;

  -- Check visibility time
  IF v_visible_at IS NULL OR NOW() < v_visible_at THEN
    RETURN;  -- Room not yet revealed
  END IF;

  -- Check caller is a confirmed participant (leader) for this tournament
  SELECT EXISTS (
    SELECT 1
    FROM public.registrations r
    WHERE r.tournament_id = p_tournament_id
      AND r.leader_id = auth.uid()
      AND r.status = 'confirmed'
  ) INTO v_is_confirmed;

  IF NOT v_is_confirmed THEN
    RETURN;  -- Not a confirmed participant
  END IF;

  -- Return room credentials
  RETURN QUERY SELECT v_room_id, v_room_password;
END;
$$;

-- Grant execute to authenticated users only
REVOKE EXECUTE ON FUNCTION public.get_tournament_room_info(UUID) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_tournament_room_info(UUID) TO authenticated;

-- ============================================================
-- RLS POLICIES
-- ============================================================

ALTER TABLE public.profiles       ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tournaments     ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.registrations   ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.team_members    ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_settings  ENABLE ROW LEVEL SECURITY;

-- ---- PROFILES ----
-- Users can read only their own profile
CREATE POLICY "profiles_select_own" ON public.profiles
  FOR SELECT USING (auth.uid() = id);

-- Admins can read all profiles
CREATE POLICY "profiles_select_admin" ON public.profiles
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.profiles p2
      WHERE p2.id = auth.uid() AND p2.role = 'admin'
    )
  );

-- Users can update only their own profile
CREATE POLICY "profiles_update_own" ON public.profiles
  FOR UPDATE USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id AND role = (SELECT role FROM public.profiles WHERE id = auth.uid()));

-- Trigger-based insert (handle_new_user) uses SECURITY DEFINER — no INSERT policy needed for users

-- ---- TOURNAMENTS (public view — no room columns) ----
-- Everyone (including anon) can read the public view
CREATE POLICY "tournaments_select_all" ON public.tournaments
  FOR SELECT USING (true);

-- Only admins can insert tournaments
CREATE POLICY "tournaments_insert_admin" ON public.tournaments
  FOR INSERT WITH CHECK (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );

-- Only admins can update tournaments
CREATE POLICY "tournaments_update_admin" ON public.tournaments
  FOR UPDATE USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );

-- Only admins can delete/cancel tournaments
CREATE POLICY "tournaments_delete_admin" ON public.tournaments
  FOR DELETE USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );

-- ---- REGISTRATIONS ----
-- Users see only their own registrations (as leader)
CREATE POLICY "registrations_select_own" ON public.registrations
  FOR SELECT USING (leader_id = auth.uid());

-- Admins see all registrations
CREATE POLICY "registrations_select_admin" ON public.registrations
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );

-- Authenticated users can insert their own registrations
CREATE POLICY "registrations_insert_own" ON public.registrations
  FOR INSERT WITH CHECK (leader_id = auth.uid());

-- Users can cancel their own pending registrations
CREATE POLICY "registrations_update_own" ON public.registrations
  FOR UPDATE USING (
    leader_id = auth.uid()
    AND status IN ('pending_payment', 'cancelled')
  )
  WITH CHECK (leader_id = auth.uid() AND status = 'cancelled');

-- Admins can update any registration status
CREATE POLICY "registrations_update_admin" ON public.registrations
  FOR UPDATE USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );

-- ---- TEAM MEMBERS ----
-- Users see team members for their own registrations
CREATE POLICY "team_members_select_own" ON public.team_members
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.registrations r
      WHERE r.id = registration_id AND r.leader_id = auth.uid()
    )
  );

-- Admins see all team members
CREATE POLICY "team_members_select_admin" ON public.team_members
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );

-- Users can insert team members for their own registrations
CREATE POLICY "team_members_insert_own" ON public.team_members
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.registrations r
      WHERE r.id = registration_id AND r.leader_id = auth.uid()
    )
  );

-- Users can delete team members for their own registrations
CREATE POLICY "team_members_delete_own" ON public.team_members
  FOR DELETE USING (
    EXISTS (
      SELECT 1 FROM public.registrations r
      WHERE r.id = registration_id AND r.leader_id = auth.uid()
    )
  );

-- ---- ADMIN SETTINGS ----
-- All authenticated users can read settings
CREATE POLICY "admin_settings_select_auth" ON public.admin_settings
  FOR SELECT USING (auth.role() = 'authenticated');

-- Only admins can update settings
CREATE POLICY "admin_settings_update_admin" ON public.admin_settings
  FOR UPDATE USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );

-- ============================================================
-- INDEXES for performance
-- ============================================================
CREATE INDEX IF NOT EXISTS idx_tournaments_status     ON public.tournaments(status);
CREATE INDEX IF NOT EXISTS idx_tournaments_start_time ON public.tournaments(start_time);
CREATE INDEX IF NOT EXISTS idx_registrations_leader   ON public.registrations(leader_id);
CREATE INDEX IF NOT EXISTS idx_registrations_tournament ON public.registrations(tournament_id);
CREATE INDEX IF NOT EXISTS idx_registrations_status   ON public.registrations(status);
CREATE INDEX IF NOT EXISTS idx_team_members_reg       ON public.team_members(registration_id);

-- ============================================================
-- HELPER: increment/decrement slots_filled atomically
-- ============================================================
CREATE OR REPLACE FUNCTION public.increment_slots_filled(p_tournament_id UUID)
RETURNS VOID LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  UPDATE public.tournaments
  SET slots_filled = slots_filled + 1
  WHERE id = p_tournament_id AND slots_filled < max_slots;
END;
$$;

CREATE OR REPLACE FUNCTION public.decrement_slots_filled(p_tournament_id UUID)
RETURNS VOID LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  UPDATE public.tournaments
  SET slots_filled = GREATEST(0, slots_filled - 1)
  WHERE id = p_tournament_id;
END;
$$;

GRANT EXECUTE ON FUNCTION public.increment_slots_filled(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.decrement_slots_filled(UUID) TO authenticated;
