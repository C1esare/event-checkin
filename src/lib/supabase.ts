import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL || ''
const key = import.meta.env.VITE_SUPABASE_ANON_KEY || ''
export const supabase = createClient(url, key)

export interface Event {
  id: string; title: string; description: string; location: string;
  date: string; max_attendees: number; created_by?: string; qr_code: string;
}
export interface Attendee {
  id: string; event_id: string; name: string; email: string; phone: string;
  checked_in: boolean; checked_in_at: string | null; created_at: string;
}
