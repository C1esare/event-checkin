import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { toast } from 'react-hot-toast'
import { FiArrowLeft, FiCopy, FiCheckCircle, FiUserPlus, FiUsers, FiRefreshCw } from 'react-icons/fi'
import QRCode from 'qrcode'
import { getAttendees, registerAttendee, checkInAttendee } from '../lib/store'
import type { Event, Attendee } from '../lib/supabase'

interface Props { event: Event; onBack: () => void; onRefresh: () => void }

export function EventDetail({ event, onBack }: Props) {
  const [attendees, setAttendees] = useState<Attendee[]>([])
  const [qrDataUrl, setQrDataUrl] = useState('')
  const [showRegister, setShowRegister] = useState(false)
  const [showQR, setShowQR] = useState(false)
  const [checkInCode, setCheckInCode] = useState('')
  const [form, setForm] = useState({ name: '', email: '', phone: '' })

  const loadAttendees = () => setAttendees(getAttendees(event.id))

  useEffect(() => {
    loadAttendees()
    QRCode.toDataURL(event.qr_code, { width: 256, margin: 2, color: { dark: '#ffffff', light: '#00000000' } })
      .then(setQrDataUrl)
  }, [event])

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.name) { toast.error('请输入姓名'); return }
    registerAttendee({ ...form, event_id: event.id })
    toast.success('报名成功！')
    setForm({ name: '', email: '', phone: '' })
    setShowRegister(false)
    loadAttendees()
  }

  const handleCheckIn = () => {
    const found = attendees.find(a => a.id === checkInCode || a.name === checkInCode || a.phone === checkInCode)
    if (!found) { toast.error('未找到该参与者'); return }
    if (found.checked_in) { toast.error('该参与者已签到'); return }
    checkInAttendee(found.id)
    toast.success(`${found.name} 签到成功！✓`)
    setCheckInCode('')
    loadAttendees()
  }

  const handleCopyQR = () => {
    navigator.clipboard.writeText(event.qr_code)
    toast.success('签到码已复制')
  }

  const checkedIn = attendees.filter(a => a.checked_in).length

  return (
    <div className="space-y-6 max-w-lg mx-auto">
      {/* Back button */}
      <button onClick={onBack} className="flex items-center gap-2 text-gray-500 hover:text-white transition-colors text-sm">
        <FiArrowLeft size={14} /> 返回列表
      </button>

      {/* Event Info */}
      <div className="card p-5">
        <div className="flex items-start justify-between mb-3">
          <div>
            <h2 className="text-xl font-bold">{event.title}</h2>
            {event.description && <p className="text-gray-500 text-sm mt-1">{event.description}</p>}
          </div>
          <button onClick={() => setShowQR(true)} className="btn-outline text-xs px-3 py-1.5">
            签到码
          </button>
        </div>
        <div className="flex gap-3 text-sm text-gray-400">
          <span>{new Date(event.date).toLocaleString('zh-CN')}</span>
          {event.location && <span>📍 {event.location}</span>}
        </div>
        <div className="flex gap-4 mt-4 pt-4 border-t border-white/[0.04]">
          <div className="text-center"><div className="text-2xl font-bold text-accent-cyan">{attendees.length}</div><div className="text-xs text-gray-600">报名</div></div>
          <div className="text-center"><div className="text-2xl font-bold text-accent-green">{checkedIn}</div><div className="text-xs text-gray-600">已签到</div></div>
          <div className="text-center"><div className="text-2xl font-bold text-accent-purple">{event.max_attendees}</div><div className="text-xs text-gray-600">上限</div></div>
        </div>
      </div>

      {/* Check-in input */}
      <div className="card p-4 flex gap-3">
        <input
          value={checkInCode}
          onChange={e => setCheckInCode(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && handleCheckIn()}
          placeholder="输入签到码 / 姓名 / 手机号签到"
          className="input flex-1"
        />
        <button onClick={handleCheckIn} className="btn-primary"><FiCheckCircle size={16} /></button>
      </div>

      {/* Action buttons */}
      <div className="flex gap-3">
        <button onClick={() => setShowRegister(!showRegister)} className="btn-outline flex-1 flex items-center justify-center gap-2">
          <FiUserPlus size={14} /> {showRegister ? '取消' : '手动报名'}
        </button>
        <button onClick={handleCopyQR} className="btn-outline flex-1 flex items-center justify-center gap-2">
          <FiCopy size={14} /> 复制签到码
        </button>
      </div>

      {/* Register Form */}
      <AnimatePresence>
        {showRegister && (
          <motion.form
            initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
            onSubmit={handleRegister} className="card p-4 space-y-3 overflow-hidden"
          >
            <input value={form.name} onChange={e => setForm({...form, name: e.target.value})} placeholder="姓名 *" className="input" />
            <input value={form.email} onChange={e => setForm({...form, email: e.target.value})} placeholder="邮箱（可选）" className="input" />
            <input value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} placeholder="手机号（可选）" className="input" />
            <button type="submit" className="btn-primary w-full">确认报名</button>
          </motion.form>
        )}
      </AnimatePresence>

      {/* Attendee List */}
      <div className="card p-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-semibold text-sm flex items-center gap-2"><FiUsers size={14} /> 参与者 ({attendees.length})</h3>
          <button onClick={loadAttendees} className="text-gray-600 hover:text-white"><FiRefreshCw size={12} /></button>
        </div>
        {attendees.length === 0 ? (
          <p className="text-gray-600 text-sm text-center py-6">暂无参与者</p>
        ) : (
          <div className="space-y-1.5 max-h-64 overflow-y-auto">
            {attendees.map(a => (
              <div key={a.id} className={`flex items-center justify-between p-2.5 rounded-lg text-sm ${a.checked_in ? 'bg-accent-green/5' : 'bg-white/[0.01]'}`}>
                <div>
                  <span className="text-white">{a.name}</span>
                  {a.phone && <span className="text-gray-600 ml-2 text-xs">{a.phone}</span>}
                </div>
                <span className={`badge ${a.checked_in ? 'bg-accent-green/15 text-accent-green' : 'bg-white/[0.04] text-gray-500'}`}>
                  {a.checked_in ? `✓ ${new Date(a.checked_in_at!).toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })}` : '未签到'}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* QR Code Modal */}
      <AnimatePresence>
        {showQR && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-5"
            onClick={() => setShowQR(false)}
          >
            <motion.div
              initial={{ scale: 0.9 }} animate={{ scale: 1 }} exit={{ scale: 0.9 }}
              onClick={e => e.stopPropagation()}
              className="bg-surface-800 rounded-2xl p-8 text-center max-w-sm w-full"
            >
              <h3 className="font-bold mb-2">活动签到码</h3>
              <p className="text-gray-500 text-sm mb-4">{event.title}</p>
              {qrDataUrl && <img src={qrDataUrl} alt="QR Code" className="mx-auto rounded-xl bg-white p-3 w-56 h-56" />}
              <p className="mt-4 font-mono text-sm text-accent-cyan break-all">{event.qr_code}</p>
              <button onClick={handleCopyQR} className="btn-outline mt-4 w-full">复制签到码</button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
