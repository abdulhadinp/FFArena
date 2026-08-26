// Database types matching the Supabase schema (0001_init.sql)
// Keep in sync with the migration file.

export type UserRole = 'user' | 'admin';
export type TournamentMode = 'solo' | 'duo' | 'squad';
export type TournamentStatus = 'upcoming' | 'open' | 'live' | 'completed' | 'cancelled';
export type RegistrationStatus = 'pending_payment' | 'confirmed' | 'rejected' | 'cancelled';

export interface Profile {
  id: string;
  username: string;
  ff_ign: string;
  ff_uid: string;
  phone_number: string | null;
  role: UserRole;
  created_at: string;
  updated_at: string;
}

export interface Tournament {
  id: string;
  title: string;
  description: string | null;
  mode: TournamentMode;
  map: string;
  entry_fee: number;
  prize_pool: number;
  prize_breakdown: string | null;
  rules: string | null;
  max_slots: number;
  slots_filled: number;
  status: TournamentStatus;
  start_time: string;
  banner_url?: string | null;
  announcement?: string | null;
  // Sensitive fields — only returned via get_tournament_room_info() RPC
  room_id?: string | null;
  room_password?: string | null;
  room_visible_at?: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
}

// Public-safe tournament type (room credentials stripped)
export type TournamentPublic = Omit<Tournament, 'room_id' | 'room_password' | 'room_visible_at'>;

export interface Registration {
  id: string;
  tournament_id: string;
  leader_id: string;
  team_name: string | null;
  status: RegistrationStatus;
  payment_reference_note: string | null;
  admin_note: string | null;
  slot_number: number | null;
  created_at: string;
  updated_at: string;
}

export interface RegistrationWithDetails extends Registration {
  tournament?: TournamentPublic;
  leader?: Profile;
  team_members?: TeamMember[];
}

export interface TeamMember {
  id: string;
  registration_id: string;
  ign: string;
  uid: string;
  created_at: string;
}

export interface AdminSettings {
  id: string;
  esewa_qr_url: string;
  whatsapp_number: string;
  discord_link: string;
  platform_name: string;
  platform_tagline: string;
  updated_at: string;
}

export interface RoomInfo {
  room_id: string | null;
  room_password: string | null;
}

export interface TournamentWinner {
  id: string;
  tournament_id: string;
  position: 1 | 2 | 3;
  team_name: string;
  leader_ign: string;
  prize_amount: number;
  created_at: string;
}

export interface AdminAuditLog {
  id: string;
  admin_id: string | null;
  action: string;
  target_table: string | null;
  target_id: string | null;
  details: Record<string, unknown> | null;
  created_at: string;
  admin?: Pick<Profile, 'username' | 'ff_ign'>;
}

// Form types
export interface SignupFormData {
  email: string;
  password: string;
  username: string;
  ff_ign: string;
  ff_uid: string;
  phone_number?: string;
}

export interface TournamentFormData {
  title: string;
  description?: string;
  mode: TournamentMode;
  map: string;
  entry_fee: number;
  prize_pool: number;
  prize_breakdown?: string;
  rules?: string;
  max_slots: number;
  status: TournamentStatus;
  start_time: string;
}

export interface RegistrationFormData {
  tournament_id: string;
  team_name?: string;
  payment_reference_note?: string;
  team_members?: Array<{ ign: string; uid: string }>;
}
