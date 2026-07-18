import { useState } from 'react'
import { toast } from 'react-hot-toast'
import { FiCalendar, FiMapPin, FiUsers } from 'react-icons/fi'
import { createEvent } from '../lib/store'
import type { Event } from '../lib/supabase'

interface Props { onCreated: (e: Event) => void; onCancel: () => void }

export function EventCreate({ onCreated, onCancel }: Props) {
  const [form, setForm] = useState({ title: '', description: '', location: '', date: '', max_attendees: 50 })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.title || !form.date) { toast.error('请填写活动名称和日期'); return }
    const event = createEvent(form)
    toast.success('活动创建成功！')
    onCreated(event)
  }

  return (
    <form onSubmit={handleSubmit} className="card p-6 space-y-4 max-w-lg mx-auto">
      <h2 className="text-lg font-bold flex items-center gap-2"><FiCalendar className="text-accent-cyan" /> 创建新活动</h2>
      <input value={form.title} onChange={e => setForm({...form, title: e.target.value})} placeholder="活动名称" className="input" />
      <textarea value={form.description} onChange={e => setForm({...form, description: e.target.value})} placeholder="活动描述（可选）" className="input" rows={2} />
      <div className="grid grid-cols-2 gap-3">
        <div className="flex items-center gap-2 input"><FiMapPin size={14} className="text-gray-600 shrink-0" /><input value={form.location} onChange={e => setForm({...form, location: e.target.value})} placeholder="地点" className="bg-transparent flex-1 outline-none text-sm" /></div>
        <input type="datetime-local" value={form.date} onChange={e => setForm({...form, date: e.target.value})} className="input" />
      </div>
      <div className="flex items-center gap-2 input">
        <FiUsers size={14} className="text-gray-600" />
        <input type="number" value={form.max_attendees} onChange={e => setForm({...form, max_attendees: +e.target.value})} className="bg-transparent flex-1 outline-none text-sm" min={1} />
        <span className="text-xs text-gray-600">人上限</span>
      </div>
      <div className="flex gap-3">
        <button type="submit" className="btn-primary flex-1">创建活动</button>
        <button type="button" onClick={onCancel} className="btn-outline">取消</button>
      </div>
    </form>
  )
}
