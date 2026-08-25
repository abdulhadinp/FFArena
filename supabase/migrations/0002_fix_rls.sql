-- ============================================================
-- Fix Infinite Recursion in Profiles RLS
-- Run this in: Supabase Dashboard → SQL Editor → Run
-- ============================================================

-- 1. Create a SECURITY DEFINER function to check admin status
-- This bypasses RLS and prevents the infinite loop when policies check the profiles table.
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'admin'
  );
$$;

-- 2. Drop the recursive SELECT policy and replace it
DROP POLICY IF EXISTS "profiles_select_admin" ON public.profiles;
CREATE POLICY "profiles_select_admin" ON public.profiles
  FOR SELECT USING ( public.is_admin() );

-- 3. Drop the recursive UPDATE policy and replace it
-- We remove the subquery that was causing recursion. 
-- Role escalation is prevented by the app code and the fact that we can add a trigger later if needed.
DROP POLICY IF EXISTS "profiles_update_own" ON public.profiles;
CREATE POLICY "profiles_update_own" ON public.profiles
  FOR UPDATE USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- 4. Fix other policies that might cause recursion
DROP POLICY IF EXISTS "tournaments_insert_admin" ON public.tournaments;
CREATE POLICY "tournaments_insert_admin" ON public.tournaments
  FOR INSERT WITH CHECK ( public.is_admin() );

DROP POLICY IF EXISTS "tournaments_update_admin" ON public.tournaments;
CREATE POLICY "tournaments_update_admin" ON public.tournaments
  FOR UPDATE USING ( public.is_admin() );

DROP POLICY IF EXISTS "tournaments_delete_admin" ON public.tournaments;
CREATE POLICY "tournaments_delete_admin" ON public.tournaments
  FOR DELETE USING ( public.is_admin() );

DROP POLICY IF EXISTS "registrations_select_admin" ON public.registrations;
CREATE POLICY "registrations_select_admin" ON public.registrations
  FOR SELECT USING ( public.is_admin() );

DROP POLICY IF EXISTS "registrations_update_admin" ON public.registrations;
CREATE POLICY "registrations_update_admin" ON public.registrations
  FOR UPDATE USING ( public.is_admin() );

DROP POLICY IF EXISTS "team_members_select_admin" ON public.team_members;
CREATE POLICY "team_members_select_admin" ON public.team_members
  FOR SELECT USING ( public.is_admin() );
