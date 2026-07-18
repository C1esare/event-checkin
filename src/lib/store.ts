// Local mock store — replaces Supabase when no credentials
import type { Event, Attendee } from './supabase'

const EVENTS_KEY = 'event_checkin_events'
const ATTENDEES_KEY = 'event_checkin_attendees'

function load<T>(key: string): T[] {
  try { return JSON.parse(localStorage.getItem(key) || '[]') } catch { return [] }
}
function save<T>(key: string, data: T[]) { localStorage.setItem(key, JSON.stringify(data)) }

// --- Events ---
export function getEvents(): Event[] { return load<Event>(EVENTS_KEY) }
export function getEvent(id: string): Event | undefined { return getEvents().find(e => e.id === id) }

export function createEvent(data: Omit<Event, 'id' | 'qr_code'>): Event {
  const events = load<Event>(EVENTS_KEY)
  const event: Event = {
    ...data, id: Date.now().toString(36),
    qr_code: `EVENT:${Date.now().toString(36).toUpperCase()}`,
  }
  events.unshift(event); save(EVENTS_KEY, events)
  return event
}

export function deleteEvent(id: string) {
  save(EVENTS_KEY, getEvents().filter(e => e.id !== id))
  save(ATTENDEES_KEY, getAttendees().filter(a => a.event_id !== id))
}

// --- Attendees ---
export function getAttendees(eventId?: string): Attendee[] {
  const all = load<Attendee>(ATTENDEES_KEY)
  return eventId ? all.filter(a => a.event_id === eventId) : all
}

export function registerAttendee(data: Omit<Attendee, 'id' | 'checked_in' | 'checked_in_at' | 'created_at'>): Attendee {
  const attendees = load<Attendee>(ATTENDEES_KEY)
  const a: Attendee = {
    ...data, id: Date.now().toString(36),
    checked_in: false, checked_in_at: null, created_at: new Date().toISOString(),
  }
  attendees.unshift(a); save(ATTENDEES_KEY, attendees)
  return a
}

export function checkInAttendee(id: string): Attendee | null {
  const attendees = load<Attendee>(ATTENDEES_KEY)
  const idx = attendees.findIndex(a => a.id === id)
  if (idx === -1) return null
  attendees[idx] = { ...attendees[idx], checked_in: true, checked_in_at: new Date().toISOString() }
  save(ATTENDEES_KEY, attendees)
  return attendees[idx]
}
