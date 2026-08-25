-- Add discord_link column to admin_settings table
ALTER TABLE public.admin_settings
ADD COLUMN discord_link TEXT DEFAULT '';
