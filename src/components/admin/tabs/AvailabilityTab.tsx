'use client'

import { useState, useEffect } from 'react'
import { Calendar as CalendarIcon, Clock, AlertCircle, ToggleLeft, ToggleRight, Globe, Save, CheckCircle2 } from 'lucide-react'
import LoadingScreen from '@/components/admin/LoadingScreen'

type Schedule = {
  dayOfWeek: number
  startTime: string
  endTime: string
  isActive: boolean
}

const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

export default function AvailabilityTab() {
  const [schedule, setSchedule] = useState<Schedule[]>([])
  const [loading, setLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [saveSuccess, setSaveSuccess] = useState(false)
  const [userTimezone, setUserTimezone] = useState('UTC')
  const [gmtOffset, setGmtOffset] = useState('')

  const fetchSchedule = async () => {
    const res = await fetch('/api/admin/schedule')
    if (res.ok) {
        const data = await res.json()
        setSchedule(data)
    }
    setLoading(false)
  }

  useEffect(() => {
    fetchSchedule()
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone
    setUserTimezone(tz)
    
    const offset = new Date().getTimezoneOffset()
    const absOffset = Math.abs(offset)
    const hours = Math.floor(absOffset / 60)
    const mins = absOffset % 60
    const sign = offset <= 0 ? '+' : '-'
    setGmtOffset(`GMT${sign}${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')}`)
  }, [])

  const handleLocalUpdate = (dayOfWeek: number, updates: Partial<Schedule>) => {
    setSchedule(prev => prev.map(day => 
        day.dayOfWeek === dayOfWeek ? { ...day, ...updates } : day
    ))
    setSaveSuccess(false)
  }

  const handleSaveAll = async () => {
    setIsSaving(true)
    try {
        // Save each day in parallel
        await Promise.all(schedule.map(day => 
            fetch('/api/admin/schedule', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(day)
            })
        ))
        setSaveSuccess(true)
        setTimeout(() => setSaveSuccess(false), 3000)
    } catch (error) {
        console.error('Failed to save schedule:', error)
        alert('Failed to save some changes. Please try again.')
    } finally {
        setIsSaving(false)
    }
  }

  if (loading) return <LoadingScreen fullScreen={false} message="Loading Schedule" />

  return (
    <div className="space-y-10">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
            <h2 className="text-3xl font-bold text-white">Weekly Schedule</h2>
            <p className="text-[#A9ABCB]">Set your recurring work hours. Clients will book 30-min slots within these ranges.</p>
        </div>
        <div className="flex items-center gap-4">
            <div className="bg-[#1A1B3A] border border-[#2d2f5a] rounded-2xl p-4 flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-[#7C5CFF]/20 flex items-center justify-center text-[#7C5CFF]">
                    <Globe size={20} />
                </div>
                <div>
                    <p className="text-[10px] font-bold text-[#7C5CFF] uppercase tracking-wider">Your Timezone</p>
                    <p className="text-sm font-bold text-white">{userTimezone}</p>
                    <p className="text-xs text-[#A9ABCB] font-mono">{gmtOffset}</p>
                </div>
            </div>
        </div>
      </div>

      <div className="bg-[#0A0B1A] border border-[#1A1B3A] rounded-2xl p-8 shadow-xl relative overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
            <h3 className="text-xl font-bold text-white flex items-center gap-2">
                <CalendarIcon size={20} className="text-[#7C5CFF]" /> Weekly Recurring Hours
            </h3>
            
            <button 
                onClick={handleSaveAll}
                disabled={isSaving}
                className={`flex items-center gap-2 px-6 py-2.5 rounded-xl font-bold transition-all duration-300 ${
                    saveSuccess 
                    ? 'bg-green-500 text-white' 
                    : 'bg-[#7C5CFF] hover:bg-[#8F6BFF] text-white shadow-lg shadow-[#7C5CFF]/20'
                } disabled:opacity-50 disabled:cursor-not-allowed`}
            >
                {isSaving ? (
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : saveSuccess ? (
                    <>
                        <CheckCircle2 size={18} />
                        Saved Successfully
                    </>
                ) : (
                    <>
                        <Save size={18} />
                        Save All Changes
                    </>
                )}
            </button>
        </div>
        
        <div className="grid gap-4">
            {schedule.map((day) => (
                <div key={day.dayOfWeek} className="flex flex-col md:flex-row md:items-center justify-between p-4 rounded-xl bg-[#12142A] border border-[#1A1B3A] gap-4">
                    <div className="flex items-center gap-4 w-40">
                        <button 
                            onClick={() => handleLocalUpdate(day.dayOfWeek, { isActive: !day.isActive })}
                            className={`transition-colors ${day.isActive ? 'text-green-500' : 'text-gray-500'}`}
                        >
                            {day.isActive ? <ToggleRight size={32} /> : <ToggleLeft size={32} />}
                        </button>
                        <span className={`font-bold ${day.isActive ? 'text-white' : 'text-[#A9ABCB]'}`}>
                            {DAY_NAMES[day.dayOfWeek]}
                        </span>
                    </div>

                    {day.isActive ? (
                        <div className="flex flex-1 items-center gap-4 max-w-md">
                            <div className="flex flex-1 items-center gap-2">
                                <span className="text-xs text-[#A9ABCB] uppercase font-bold">From</span>
                                <input 
                                    type="time" 
                                    value={day.startTime}
                                    onChange={e => handleLocalUpdate(day.dayOfWeek, { startTime: e.target.value })}
                                    className="bg-[#0A0B1A] border border-[#2d2f5a] rounded-lg px-3 py-1.5 text-white focus:outline-none focus:border-[#7C5CFF]"
                                />
                            </div>
                            <div className="flex flex-1 items-center gap-2">
                                <span className="text-xs text-[#A9ABCB] uppercase font-bold">To</span>
                                <input 
                                    type="time" 
                                    value={day.endTime}
                                    onChange={e => handleLocalUpdate(day.dayOfWeek, { endTime: e.target.value })}
                                    className="bg-[#0A0B1A] border border-[#2d2f5a] rounded-lg px-3 py-1.5 text-white focus:outline-none focus:border-[#7C5CFF]"
                                />
                            </div>
                        </div>
                    ) : (
                        <span className="flex-1 italic text-white/20">Unavailable for bookings</span>
                    )}
                </div>
            ))}
        </div>
        
        <div className="mt-8 p-6 bg-[#7C5CFF]/5 border border-[#7C5CFF]/20 rounded-2xl">
            <p className="text-sm text-white/80 flex items-start gap-3 leading-relaxed">
                <AlertCircle size={20} className="text-[#7C5CFF] shrink-0 mt-0.5" />
                <span>
                    <strong>How it works for International Clients:</strong><br/>
                    All times you set above are in your local time (<strong>{gmtOffset}</strong>). When a client visits the booking page from another country, the system automatically detects their timezone and converts your availability to their local time with clear <strong>GMT</strong> specifications. They will only see slots that fall within your active hours.
                </span>
            </p>
        </div>
      </div>
    </div>
  )
}