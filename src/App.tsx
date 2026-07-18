import { useState, useEffect } from 'react'
import { Toaster } from 'react-hot-toast'
import { motion, AnimatePresence } from 'framer-motion'
import { FiPlus, FiCalendar, FiCheckCircle, FiUsers, FiLogOut } from 'react-icons/fi'
import { EventCreate } from './components/EventCreate'
import { EventDetail } from './components/EventDetail'
import { EventList } from './components/EventList'
import type { Event } from './lib/supabase'
import { getEvents } from './lib/store'

type View = 'list' | 'create' | 'detail'

export default function App() {
  const [view, setView] = useState<View>('list')
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null)
  const [events, setEvents] = useState<Event[]>([])
  const [refreshKey, setRefreshKey] = useState(0)

  useEffect(() => { setEvents(getEvents()) }, [refreshKey])

  const refresh = () => setRefreshKey(k => k + 1)

  const handleSelect = (event: Event) => {
    setSelectedEvent(event)
    setView('detail')
  }

  const handleBack = () => {
    setSelectedEvent(null)
    setView('list')
    refresh()
  }

  return (
    <div className="min-h-screen">
      <Toaster position="top-center" toastOptions={{ style: { background: '#1a1a24', color: '#fff', border: '1px solid #ffffff10' } }} />

      {/* Header */}
      <header className="sticky top-0 z-30 bg-surface-900/80 backdrop-blur-xl border-b border-white/[0.04]">
        <div className="max-w-4xl mx-auto px-5 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2 cursor-pointer" onClick={handleBack}>
            <FiCalendar className="text-accent-cyan" size={18} />
            <h1 className="font-bold">活动签到</h1>
          </div>
          <nav className="flex gap-1">
            <button onClick={handleBack} className={`px-3 py-1.5 text-xs rounded-lg transition-all ${view === 'list' ? 'bg-white/10 text-white' : 'text-gray-500 hover:text-gray-300'}`}>
              <FiCalendar size={14} className="inline mr-1" />活动
            </button>
            <button onClick={() => { setSelectedEvent(null); setView('create') }} className={`px-3 py-1.5 text-xs rounded-lg transition-all ${view === 'create' ? 'bg-white/10 text-white' : 'text-gray-500 hover:text-gray-300'}`}>
              <FiPlus size={14} className="inline mr-1" />创建
            </button>
          </nav>
        </div>
      </header>

      {/* Body */}
      <main className="max-w-4xl mx-auto px-5 py-6">
        <AnimatePresence mode="wait">
          {view === 'list' && (
            <motion.div key="list" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
              <EventList events={events} onSelect={handleSelect} onRefresh={refresh} />
            </motion.div>
          )}
          {view === 'create' && (
            <motion.div key="create" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
              <EventCreate onCreated={(e) => { setSelectedEvent(e); setView('detail'); refresh() }} onCancel={handleBack} />
            </motion.div>
          )}
          {view === 'detail' && selectedEvent && (
            <motion.div key="detail" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
              <EventDetail event={selectedEvent} onBack={handleBack} onRefresh={refresh} />
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  )
}
