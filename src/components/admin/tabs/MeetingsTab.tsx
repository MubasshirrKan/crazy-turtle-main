'use client'

import { useState, useEffect } from 'react'
import {
  Calendar as CalendarIcon, Clock, User, Mail, Building, PhoneCall,
  FileText, CheckCircle2, XCircle, Trash2, X, MessageSquare, MapPin,
  DollarSign, ChevronDown,
} from 'lucide-react'
import LoadingScreen from '@/components/admin/LoadingScreen'
import { sendCapiEvent } from '@/lib/meta-tracking'

type MeetingRequest = {
  id: number
  name: string
  email: string
  company: string | null
  phone: string | null
  whatsapp: string | null
  address: string | null
  notes: string | null
  service: string
  date: string
  time: string
  timezone: string
  platform: string
  status: string
  createdAt: string
}

const CURRENCIES = ['USD', 'EUR', 'GBP', 'BDT', 'AED', 'SAR', 'INR', 'CAD', 'AUD']

function GoogleMeetLogo() {
  return (
    <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 shrink-0">
      <path d="M22 6L16 11V7C16 6.44772 15.5523 6 15 6H4C3.44772 6 3 6.44772 3 7V17C3 17.5523 3.44772 18 4 18H15C15.5523 18 16 17.5523 16 17V13L22 18V6Z" fill="#34A853" />
      <path d="M4 6H11V18H4C3.44772 18 3 17.5523 3 17V7C3 6.44772 3.44772 6 4 6Z" fill="#EA4335" />
      <path d="M15 6H11V18H15C15.5523 18 16 17.5523 16 17V7C16 6.44772 15.5523 6 15 6Z" fill="#FBBC05" />
      <path d="M22 6L16 11V13L22 18V6Z" fill="#4285F4" />
    </svg>
  )
}

function ZoomLogo() {
  return (
    <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 shrink-0">
      <rect width="24" height="24" rx="6" fill="#2D8CFF" />
      <path d="M16.5 14.5L13.5 12.5V15C13.5 15.5523 13.0523 16 12.5 16H5.5C4.94772 16 4.5 15.5523 4.5 15V9C4.5 8.44772 4.94772 8 5.5 8H12.5C13.0523 8 13.5 8.44772 13.5 9V11.5L16.5 9.5C17.3284 8.94772 18.5 9.54473 18.5 10.5V13.5C18.5 14.4553 17.3284 15.0523 16.5 14.5Z" fill="white" />
    </svg>
  )
}

export default function MeetingsTab() {
  const [meetings, setMeetings] = useState<MeetingRequest[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedMeeting, setSelectedMeeting] = useState<MeetingRequest | null>(null)
  const [calendarClicked, setCalendarClicked] = useState<Record<number, boolean>>({})

  // Purchase value state — shown when admin is about to approve
  const [confirmingApproval, setConfirmingApproval] = useState(false)
  const [purchaseValue, setPurchaseValue] = useState('')
  const [purchaseCurrency, setPurchaseCurrency] = useState('USD')
  const [isApproving, setIsApproving] = useState(false)

  const fetchMeetings = async () => {
    try {
      const res = await fetch('/api/admin/meetings')
      if (!res.ok) return
      const data = await res.json()
      setMeetings(data)
    } catch (err) {
      console.error('Failed to fetch meetings:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchMeetings()
  }, [])

  const updateStatus = async (id: number, status: string) => {
    const res = await fetch(`/api/admin/meetings/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    })
    if (!res.ok) {
      console.error('Failed to update meeting status')
      return
    }
    await fetchMeetings()
    if (selectedMeeting?.id === id) {
      setSelectedMeeting(prev => prev ? { ...prev, status } : null)
    }
  }

  // Fires after admin enters a deal value and clicks Confirm.
  const handleApproveWithValue = async () => {
    if (!selectedMeeting) return
    setIsApproving(true)

    const value = parseFloat(purchaseValue) || 0

    // Fire CAPI Purchase event — admin panel never loads fbq so CAPI-only is correct.
    const eventId = `purchase_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`
    sendCapiEvent(
      'Purchase',
      {
        email: selectedMeeting.email,
        phone: selectedMeeting.phone ?? '',
        fn: selectedMeeting.name.split(' ')[0],
        ln: selectedMeeting.name.split(' ').slice(1).join(' '),
      },
      {
        value,
        currency: purchaseCurrency,
        content_name: selectedMeeting.service,
        content_category: 'Consulting',
        event_id: eventId,
        status: 'CONVERTED',
      }
    )

    await updateStatus(selectedMeeting.id, 'APPROVED')

    // Reset purchase form
    setConfirmingApproval(false)
    setPurchaseValue('')
    setPurchaseCurrency('USD')
    setIsApproving(false)
  }

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this meeting request?')) return
    await fetch(`/api/admin/meetings/${id}`, { method: 'DELETE' })
    setSelectedMeeting(null)
    await fetchMeetings()
  }

  // Reset purchase form whenever the modal is closed or a different meeting is opened.
  const openMeeting = (m: MeetingRequest) => {
    setSelectedMeeting(m)
    setConfirmingApproval(false)
    setPurchaseValue('')
    setPurchaseCurrency('USD')
  }

  const generateGoogleCalendarLink = (m: MeetingRequest) => {
    const dateParts = m.date.split('-')
    const timeParts = m.time.split(':')
    if (dateParts.length !== 3 || timeParts.length !== 2)
      return 'https://calendar.google.com/calendar/r/eventedit'

    const [year, month, day] = dateParts.map(Number)
    const [hours, minutes] = timeParts.map(Number)
    const d = new Date(year, month - 1, day, hours, minutes)
    if (isNaN(d.getTime())) return 'https://calendar.google.com/calendar/r/eventedit'

    const start = d.toISOString().replace(/-|:|\.\d+/g, '')
    const dEnd = new Date(d.getTime() + 45 * 60000)
    const end = dEnd.toISOString().replace(/-|:|\.\d+/g, '')

    const subject = `Meeting: ${m.service} — Crazy Turtle`
    const body = `Hi ${m.name},\n\nMeeting Details:\n- Service: ${m.service}\n- Date & Time: ${m.date} at ${m.time} (${m.timezone})\n- Platform: ${m.platform}\n\nNotes: ${m.notes || 'None'}`

    const url = new URL('https://calendar.google.com/calendar/render')
    url.searchParams.append('action', 'TEMPLATE')
    url.searchParams.append('text', subject)
    url.searchParams.append('dates', `${start}/${end}`)
    url.searchParams.append('details', body)
    url.searchParams.append('location', m.platform)
    url.searchParams.append('add', m.email)
    return url.toString()
  }

  if (loading) return <LoadingScreen fullScreen={false} message="Fetching Meetings" />

  const canApprove =
    selectedMeeting &&
    selectedMeeting.status === 'PENDING' &&
    calendarClicked[selectedMeeting.id]

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold text-white">Meeting Requests</h2>
        <p className="text-[#A9ABCB]">Review and manage your incoming consultation bookings.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {meetings.length === 0 ? (
          <div className="col-span-full py-12 text-center text-[#A9ABCB] border border-dashed border-[#2d2f5a] rounded-2xl">
            No meeting requests found.
          </div>
        ) : (
          meetings.map((m) => (
            <div
              key={m.id}
              onClick={() => openMeeting(m)}
              className={`group relative flex flex-col cursor-pointer bg-[#0A0B1A] border rounded-2xl p-6 transition-all duration-300 overflow-hidden shadow-lg ${
                m.status === 'PENDING'
                  ? 'border-[#7C5CFF]/50 hover:shadow-[0_0_30px_rgba(124,92,255,0.15)] hover:-translate-y-1 hover:border-[#7C5CFF]'
                  : 'border-[#1A1B3A] hover:border-[#2d2f5a] opacity-80 hover:opacity-100 hover:-translate-y-1'
              }`}
            >
              <div className="flex justify-between items-start mb-4 relative z-10">
                <span className={`text-xs font-bold px-2.5 py-1 rounded-full tracking-wider ${
                  m.status === 'PENDING' ? 'bg-yellow-500/10 text-yellow-500 border border-yellow-500/20' :
                  m.status === 'APPROVED' ? 'bg-green-500/10 text-green-500 border border-green-500/20' :
                  'bg-red-500/10 text-red-500 border border-red-500/20'
                }`}>
                  {m.status}
                </span>
                <div title={m.platform}>
                  {m.platform === 'Google Meet' ? <GoogleMeetLogo /> : <ZoomLogo />}
                </div>
              </div>

              <h3 className="text-xl font-bold text-white mb-1 truncate relative z-10">{m.name}</h3>
              <p className="text-sm text-[#A9ABCB] mb-4 truncate relative z-10">{m.service}</p>

              <div className="mt-auto space-y-2 relative z-10 pt-4 border-t border-[#1A1B3A]">
                <div className="flex items-center gap-2 text-sm text-white/80 font-medium">
                  <CalendarIcon size={16} className="text-[#7C5CFF]" />
                  {m.date}
                </div>
                <div className="flex justify-between items-center text-sm text-white/80 font-medium">
                  <div className="flex items-center gap-2">
                    <Clock size={16} className="text-[#7C5CFF]" />
                    {m.time}
                  </div>
                  <span className="text-xs text-white/40 truncate max-w-[100px]">{m.timezone}</span>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* ── Detail Modal ─────────────────────────────────────────────────────── */}
      {selectedMeeting && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-[#05060F]/80 backdrop-blur-sm p-4"
          onClick={() => setSelectedMeeting(null)}
        >
          <div
            className="w-full max-w-2xl rounded-3xl border border-[#1A1B3A] bg-[#0A0B1A] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
            onClick={e => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex justify-between items-center p-6 border-b border-[#1A1B3A] bg-[#12142A]">
              <h3 className="text-xl font-bold text-white flex items-center gap-3">
                Meeting Details
                <span className={`text-xs font-bold px-2.5 py-1 rounded-full tracking-wider ${
                  selectedMeeting.status === 'PENDING' ? 'bg-yellow-500/10 text-yellow-500' :
                  selectedMeeting.status === 'APPROVED' ? 'bg-green-500/10 text-green-500' :
                  'bg-red-500/10 text-red-500'
                }`}>
                  {selectedMeeting.status}
                </span>
              </h3>
              <button
                onClick={() => setSelectedMeeting(null)}
                className="text-[#A9ABCB] hover:text-white p-2 hover:bg-white/5 rounded-full transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            {/* Body */}
            <div className="p-8 overflow-y-auto custom-scrollbar flex-grow space-y-8">
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <p className="text-xs font-bold text-[#A9ABCB] uppercase tracking-wider mb-2">Client Info</p>
                  <div className="space-y-3">
                    <p className="flex items-center gap-3 text-white"><User size={18} className="text-[#7C5CFF]" /> {selectedMeeting.name}</p>
                    <p className="flex items-center gap-3 text-white"><Mail size={18} className="text-[#7C5CFF]" /> <a href={`mailto:${selectedMeeting.email}`} className="hover:underline">{selectedMeeting.email}</a></p>
                    <p className="flex items-center gap-3 text-white"><PhoneCall size={18} className="text-[#7C5CFF]" /> {selectedMeeting.phone}</p>
                    {selectedMeeting.whatsapp && (
                      <p className="flex items-center gap-3 text-white"><MessageSquare size={18} className="text-[#7C5CFF]" /> {selectedMeeting.whatsapp}</p>
                    )}
                    <p className="flex items-start gap-3 text-white"><MapPin size={18} className="text-[#7C5CFF] mt-1" /> {selectedMeeting.address}</p>
                  </div>
                </div>

                <div>
                  <p className="text-xs font-bold text-[#A9ABCB] uppercase tracking-wider mb-2">Schedule</p>
                  <div className="space-y-3">
                    <p className="flex items-center gap-3 text-white"><CalendarIcon size={18} className="text-[#7C5CFF]" /> {selectedMeeting.date}</p>
                    <p className="flex items-center gap-3 text-white">
                      <Clock size={18} className="text-[#7C5CFF]" /> {selectedMeeting.time}
                      <span className="text-xs text-white/50">({selectedMeeting.timezone})</span>
                    </p>
                    <div className="flex items-center gap-3 text-white">
                      {selectedMeeting.platform === 'Google Meet' ? <GoogleMeetLogo /> : <ZoomLogo />}
                      {selectedMeeting.platform}
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <p className="text-xs font-bold text-[#A9ABCB] uppercase tracking-wider mb-2">Service Requested</p>
                <div className="bg-[#1A1B3A] border border-[#2d2f5a] p-4 rounded-xl text-white font-medium">
                  {selectedMeeting.service}
                </div>
              </div>

              {selectedMeeting.notes && (
                <div>
                  <p className="text-xs font-bold text-[#A9ABCB] uppercase tracking-wider mb-2 flex items-center gap-2">
                    <FileText size={14} /> Notes
                  </p>
                  <div className="bg-[#1A1B3A] border border-[#2d2f5a] p-4 rounded-xl text-white/80 text-sm whitespace-pre-wrap leading-relaxed">
                    {selectedMeeting.notes}
                  </div>
                </div>
              )}

              {/* ── Purchase Value Input — shown when confirming approval ── */}
              {confirmingApproval && (
                <div className="bg-green-500/5 border border-green-500/20 rounded-2xl p-6 space-y-4">
                  <p className="text-xs font-bold text-green-400 uppercase tracking-wider flex items-center gap-2">
                    <DollarSign size={14} /> Record Deal Value
                  </p>
                  <p className="text-sm text-white/60 leading-relaxed">
                    Enter the deal value to send an accurate <strong className="text-white">Purchase</strong> conversion event to Meta.
                    This improves your campaign optimization and ROAS reporting.
                  </p>

                  <div className="flex gap-3">
                    {/* Currency selector */}
                    <div className="relative">
                      <select
                        value={purchaseCurrency}
                        onChange={e => setPurchaseCurrency(e.target.value)}
                        className="appearance-none bg-[#1A1B3A] border border-[#2d2f5a] rounded-xl px-4 py-3 pr-8 text-white focus:outline-none focus:border-green-500/50 font-mono text-sm"
                      >
                        {CURRENCIES.map(c => <option key={c} value={c}>{c}</option>)}
                      </select>
                      <ChevronDown size={14} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-white/40 pointer-events-none" />
                    </div>

                    {/* Value input */}
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      placeholder="0.00"
                      value={purchaseValue}
                      onChange={e => setPurchaseValue(e.target.value)}
                      className="flex-grow bg-[#1A1B3A] border border-[#2d2f5a] rounded-xl px-4 py-3 text-white focus:outline-none focus:border-green-500/50 font-mono text-sm"
                      autoFocus
                    />
                  </div>

                  <div className="flex gap-3 pt-1">
                    <button
                      onClick={() => setConfirmingApproval(false)}
                      className="flex-1 py-2.5 rounded-xl border border-white/10 text-white/60 hover:text-white hover:bg-white/5 transition-colors text-sm font-medium"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={handleApproveWithValue}
                      disabled={isApproving}
                      className="flex-1 py-2.5 rounded-xl bg-green-500 hover:bg-green-600 text-white font-bold transition-colors text-sm disabled:opacity-50 flex items-center justify-center gap-2"
                    >
                      {isApproving ? (
                        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      ) : (
                        <><CheckCircle2 size={16} /> Confirm Approval</>
                      )}
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* ── Footer Actions ───────────────────────────────────────────── */}
            <div className="p-6 border-t border-[#1A1B3A] bg-[#12142A] flex justify-between items-center gap-3">
              <button
                onClick={() => handleDelete(selectedMeeting.id)}
                className="text-red-500 hover:bg-red-500/10 p-2 rounded-lg transition-colors"
                title="Delete Request"
              >
                <Trash2 className="w-5 h-5" />
              </button>

              <div className="flex gap-3 flex-wrap justify-end">
                {selectedMeeting.status !== 'DECLINED' && (
                  <button
                    onClick={e => { e.stopPropagation(); updateStatus(selectedMeeting.id, 'DECLINED') }}
                    className="flex items-center gap-2 px-4 py-2 rounded-lg border border-red-500/50 text-red-400 hover:bg-red-500/10 transition-colors font-medium text-sm"
                  >
                    <XCircle size={18} /> Decline
                  </button>
                )}

                {selectedMeeting.status === 'PENDING' && (
                  <a
                    href={generateGoogleCalendarLink(selectedMeeting)}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => setCalendarClicked(prev => ({ ...prev, [selectedMeeting.id]: true }))}
                    className="flex items-center gap-2 px-5 py-2 rounded-lg bg-[#7C5CFF] text-white hover:bg-[#8F6BFF] transition-colors font-medium shadow-lg shadow-[#7C5CFF]/30 text-sm"
                  >
                    <CalendarIcon size={18} /> Add to Calendar
                  </a>
                )}

                {/* Approve button — visible once calendar is clicked or already approved */}
                {(canApprove || selectedMeeting.status === 'APPROVED') && (
                  <button
                    disabled={selectedMeeting.status === 'APPROVED' || isApproving}
                    onClick={e => {
                      e.stopPropagation()
                      if (selectedMeeting.status !== 'APPROVED') setConfirmingApproval(true)
                    }}
                    className={`flex items-center gap-2 px-5 py-2 rounded-lg transition-colors font-medium shadow-lg text-sm ${
                      selectedMeeting.status === 'APPROVED'
                        ? 'bg-green-500/50 text-white cursor-default'
                        : confirmingApproval
                          ? 'bg-green-600 text-white shadow-green-500/20 ring-2 ring-green-400/30'
                          : 'bg-green-500 text-white hover:bg-green-600 shadow-green-500/20'
                    }`}
                  >
                    <CheckCircle2 size={18} />
                    {selectedMeeting.status === 'APPROVED' ? 'Approved' : 'Approve & Send RSVP'}
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
