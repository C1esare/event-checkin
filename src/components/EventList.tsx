import { useState } from 'react'
import { motion } from 'framer-motion'
import { FiCalendar, FiMapPin, FiUsers, FiTrash2, FiArrowRight } from 'react-icons/fi'
import { deleteEvent, getAttendees } from '../lib/store'
import type { Event } from '../lib/supabase'
import { toast } from 'react-hot-toast'

interface Props { events: Event[]; onSelect: (e: Event) => void; onRefresh: () => void }

export function EventList({ events, onSelect, onRefresh }: Props) {
  if (events.length === 0) {
    return (
      <div className="text-center py-20">
        <FiCalendar size={40} className="mx-auto text-gray-700 mb-4" />
        <p className="text-gray-500">还没有活动</p>
        <p className="text-gray-700 text-sm">点击右上角"创建"来发起第一个活动</p>
      </div>
    )
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {events.map((event, i) => {
        const count = getAttendees(event.id).length
        const checkedIn = getAttendees(event.id).filter(a => a.checked_in).length
        return (
          <motion.div
            key={event.id}
            initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            onClick={() => onSelect(event)}
            className="card p-5 cursor-pointer hover:border-accent-purple/30 transition-all duration-300 group"
          >
            <div className="flex items-start justify-between mb-3">
              <h3 className="font-semibold group-hover:text-accent-cyan transition-colors">{event.title}</h3>
              <button
                onClick={e => { e.stopPropagation(); deleteEvent(event.id); onRefresh(); toast.success('已删除') }}
                className="p-1.5 text-gray-700 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all rounded-lg hover:bg-red-400/10"
              >
                <FiTrash2 size={14} />
              </button>
            </div>
            <div className="space-y-1.5 text-xs text-gray-500">
              {event.location && <div className="flex items-center gap-1.5"><FiMapPin size={12} />{event.location}</div>}
              <div className="flex items-center gap-1.5"><FiCalendar size={12} />{new Date(event.date).toLocaleString('zh-CN')}</div>
              <div className="flex items-center gap-1.5"><FiUsers size={12} />{count}/{event.max_attendees} 报名 · {checkedIn} 已签到</div>
            </div>
            <div className="mt-3 pt-3 border-t border-white/[0.04] flex items-center justify-between">
              <span className="badge bg-accent-green/10 text-accent-green">{event.qr_code.slice(0, 10)}...</span>
              <FiArrowRight size={14} className="text-gray-600 group-hover:text-white transition-colors" />
            </div>
          </motion.div>
        )
      })}
    </div>
  )
}
