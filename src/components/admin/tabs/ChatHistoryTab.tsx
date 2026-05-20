'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  MessageSquare, 
  Trash2, 
  Calendar, 
  User, 
  ChevronDown, 
  ChevronUp, 
  FileText, 
  ExternalLink,
  Target,
  BadgeCheck,
  AlertCircle,
  Briefcase,
  Mail,
  Phone
} from 'lucide-react'
import LoadingScreen from '@/components/admin/LoadingScreen'

interface ChatHistoryItem {
  id: number
  userId: string
  userName?: string
  userEmail?: string
  userPhone?: string
  userGoal: string
  analysisResult: string
  files: string[]
  isMeaningful: boolean
  createdAt: string
}

export default function ChatHistoryTab() {
  const [history, setHistory] = useState<ChatHistoryItem[]>([])
  const [loading, setLoading] = useState(true)
  const [expandedId, setExpandedId] = useState<number | null>(null)

  const fetchHistory = async () => {
    try {
      const res = await fetch('/api/admin/chat-history')
      if (res.ok) {
        const data = await res.json()
        setHistory(data)
      }
    } catch (err) {
      console.error('Error fetching chat history:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchHistory()
  }, [])

  const deleteHistory = async (id: number) => {
    if (!confirm('Are you sure you want to delete this chat entry?')) return
    try {
      const res = await fetch('/api/admin/chat-history', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id })
      })
      if (res.ok) {
        setHistory(history.filter(h => h.id !== id))
      }
    } catch (err) {
      console.error('Error deleting chat entry:', err)
    }
  }

    if (loading) return <LoadingScreen message="Loading Chat History..." />

  

    return (

      <div className="space-y-8 min-h-[60vh]">

        <div className="flex items-center justify-between">

          <div>

            <h2 className="text-3xl font-black uppercase tracking-tighter text-white">Chat History</h2>

            <p className="text-[var(--color-text-muted)] text-sm">Review meaningful AI interactions and project inquiries.</p>

          </div>

          <div className="bg-[#1A1B3A] border border-[#2d2f5a] px-4 py-2 rounded-xl text-xs font-bold text-[#7C5CFF]">

            {history.length} Meaningful Leads

          </div>

        </div>

  

        {history.length === 0 ? (

          <div className="bg-[#0A0B1A] border border-[#1A1B3A] rounded-2xl p-12 text-center space-y-4 min-h-[40vh] flex flex-col items-center justify-center">

            <div className="w-16 h-16 bg-[#1A1B3A] rounded-full flex items-center justify-center mx-auto text-[var(--color-text-muted)]">

              <MessageSquare size={32} />

            </div>

            <h3 className="text-xl font-bold">No chat history found</h3>

            <p className="text-[var(--color-text-muted)] max-w-md mx-auto">When users interact with our AI and provide meaningful project goals, those conversations will appear here.</p>

          </div>

        ) : (

          <div className="space-y-6 pb-20">

            {history.map((item) => {

              const isExpanded = expandedId === item.id

              let analysis;
              try {
                analysis = JSON.parse(item.analysisResult);
              } catch (e) {
                analysis = { clientGoal: "Error parsing result", suggestedServices: [] };
              }

              

              return (

                <motion.div 

                  key={item.id}

                  initial={{ opacity: 0, y: 10 }}

                  animate={{ opacity: 1, y: 0 }}

                  className={`bg-[#0A0B1A] border transition-all duration-300 rounded-3xl overflow-hidden ${

                    isExpanded ? 'border-[#7C5CFF] shadow-[0_0_40px_rgba(124,92,255,0.15)]' : 'border-[#1A1B3A] hover:border-[#2d2f5a]'

                  }`}

                >

                  {/* Header */}

                  <div 

                    onClick={() => setExpandedId(isExpanded ? null : item.id)}

                    className="p-6 cursor-pointer flex items-center gap-6"

                  >

                    <div className={`w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 transition-colors ${

                      isExpanded ? 'bg-[#7C5CFF] text-white shadow-[0_0_20px_rgba(124,92,255,0.4)]' : 'bg-[#1A1B3A] text-[#A9ABCB]'

                    }`}>

                      <User size={28} />

                    </div>

                    

                                      <div className="flex-1 min-w-0">

                    

                                        <div className="flex items-center gap-2">

                    

                                            <h3 className="text-xl font-bold text-white truncate">

                    

                                            {item.userName || item.userGoal}

                    

                                            </h3>

                    

                                            {item.userName && <span className="text-xs text-[var(--color-text-muted)] font-light mt-1">({item.userGoal.substring(0, 30)}...)</span>}

                    

                                        </div>

                    

                                        <div className="flex items-center gap-6 text-xs text-[var(--color-text-muted)] mt-2">

                    

                                          {item.userEmail && <span className="flex items-center gap-1.5"><Mail size={14} className="text-[#7C5CFF]" /> {item.userEmail}</span>}

                    

                                          {item.userPhone && <span className="flex items-center gap-1.5"><Phone size={14} className="text-[#7C5CFF]" /> {item.userPhone}</span>}

                    

                                          <span className="flex items-center gap-1.5 font-medium"><Calendar size={14} /> {new Date(item.createdAt).toLocaleDateString(undefined, { dateStyle: 'long' })}</span>

                    

                                        </div>

                    

                                      </div>

                    

                    

  

                    <div className="flex items-center gap-2">

                      <button 

                        onClick={(e) => {

                          e.stopPropagation()

                          deleteHistory(item.id)

                        }}

                        className="p-3 text-red-400/30 hover:text-red-400 hover:bg-red-500/10 rounded-xl transition-all"

                      >

                        <Trash2 size={20} />

                      </button>

                      <div className={`p-3 transition-transform duration-300 ${isExpanded ? 'rotate-180 text-[#7C5CFF]' : 'text-[#A9ABCB]'}`}>

                        <ChevronDown size={24} />

                      </div>

                    </div>

                  </div>

  

                  {/* Expanded Content */}

                  <AnimatePresence>

                    {isExpanded && (

                      <motion.div 

                        initial={{ height: 0, opacity: 0 }}

                        animate={{ height: 'auto', opacity: 1 }}

                        exit={{ height: 0, opacity: 0 }}

                        className="border-t border-[#1A1B3A] bg-[#0d0e24]/50"

                      >

                        <div className="p-8 md:p-10 space-y-10">

                          {/* Summary Grid */}

                          <div className="grid md:grid-cols-2 gap-10">

                            <div className="space-y-4">

                              <h4 className="text-[11px] font-black text-[#7C5CFF] uppercase tracking-[0.25em] flex items-center gap-2 border-l-2 border-[#7C5CFF] pl-3">

                                  <BadgeCheck size={16} /> Lead Analysis

                              </h4>

                              <div className="bg-[#1A1B3A]/80 p-6 rounded-[24px] border border-white/5 space-y-6 shadow-inner">

                                  <div className="space-y-2">

                                      <p className="text-[10px] font-black text-white/20 uppercase tracking-widest">Client's Core Objective</p>

                                      <p className="text-base text-white/90 leading-relaxed font-medium italic">"{analysis.clientGoal}"</p>

                                  </div>

                                  <div className="space-y-2">

                                      <p className="text-[10px] font-black text-white/20 uppercase tracking-widest">Our Strategic Approach</p>

                                      <p className="text-sm text-[#A9ABCB] leading-relaxed font-light">{analysis.whatWeServe}</p>

                                  </div>

                              </div>

                            </div>

  

                            <div className="space-y-4">

                              <h4 className="text-[11px] font-black text-[#FF5C8E] uppercase tracking-[0.25em] flex items-center gap-2 border-l-2 border-[#FF5C8E] pl-3">

                                  <AlertCircle size={16} /> Why They Need Us

                              </h4>

                              <div className="bg-[#1A1B3A]/80 p-6 rounded-[24px] border border-white/5 h-full shadow-inner">

                                  <p className="text-sm text-[#A9ABCB] leading-relaxed font-light">{analysis.whyUs}</p>

                              </div>

                            </div>

                          </div>

  

                          {/* Suggested Services */}

                          <div className="space-y-5">

                              <h4 className="text-[11px] font-black text-white/40 uppercase tracking-[0.25em] flex items-center gap-2">

                                  <Briefcase size={16} className="text-white/20" /> Matching Service Packages

                              </h4>

                              <div className="grid lg:grid-cols-3 gap-6">

                                  {analysis.suggestedServices?.map((service: any, idx: number) => (

                                      <div key={idx} className="bg-[#05060F] p-6 rounded-[28px] border border-[#1A1B3A] flex flex-col justify-between gap-6 hover:bg-[#0A0B1A] transition-colors group">

                                          <div>

                                              <div className="flex items-start justify-between">

                                                  <h5 className="font-bold text-white text-lg group-hover:text-[#7C5CFF] transition-colors">{service.name}</h5>

                                                  <div className="p-1.5 rounded-lg bg-white/5 text-white/20 group-hover:bg-[#7C5CFF]/20 group-hover:text-[#7C5CFF] transition-all">

                                                      <Target size={14} />

                                                  </div>

                                              </div>

                                              <p className="text-[10px] text-[#7C5CFF] font-black uppercase tracking-widest mt-1">{service.category}</p>

                                              <ul className="mt-5 space-y-3">

                                                  {service.features?.map((f: string, i: number) => (

                                                      <li key={i} className="text-xs text-white/50 flex items-start gap-3 leading-tight">

                                                          <div className="w-1.5 h-1.5 rounded-full bg-[#7C5CFF] mt-1 shrink-0 shadow-[0_0_5px_rgba(124,92,255,0.8)]" />

                                                          {f}

                                                      </li>

                                                  ))}

                                              </ul>

                                          </div>

                                          <div className="pt-5 border-t border-white/5 flex items-center justify-between">

                                              <span className="text-[10px] text-white/30 uppercase font-bold tracking-tighter">Est. Value</span>

                                              <span className="text-lg font-black text-white group-hover:scale-110 transition-transform origin-right">{service.estimatedCost}</span>

                                          </div>

                                      </div>

                                  ))}

                              </div>

                          </div>

  

                          {/* Files */}

                          {item.files.length > 0 && (

                              <div className="space-y-4">

                                  <h4 className="text-[11px] font-black text-white/40 uppercase tracking-[0.25em]">Shared Assets</h4>

                                  <div className="flex flex-wrap gap-3">

                                      {item.files.map((file, idx) => (

                                          <div key={idx} className="flex items-center gap-3 bg-[#1A1B3A] px-5 py-2.5 rounded-2xl text-xs border border-white/5 hover:border-[#7C5CFF]/30 transition-colors cursor-default">

                                              <FileText size={16} className="text-[#7C5CFF]" />

                                              <span className="text-white/80 font-medium">{file}</span>

                                          </div>

                                      ))}

                                  </div>

                              </div>

                          )}

  

                          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pt-6 border-t border-white/5 text-[10px] text-white/20 uppercase tracking-widest font-black">

                              <div className="flex items-center gap-4">

                                  <span>Visitor IP: <span className="text-white/40">{item.userId}</span></span>

                                  <div className="w-1 h-1 rounded-full bg-white/20" />

                                  <span>Record ID: <span className="text-white/40">#CTX-{item.id.toString().padStart(4, '0')}</span></span>

                              </div>

                              <div className="flex items-center gap-2">

                                  <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />

                                  AI Analyzed Successfully

                              </div>

                          </div>

                        </div>

                      </motion.div>

                    )}

                  </AnimatePresence>

                </motion.div>

              )

            })}

          </div>

        )}

      </div>

    )

  }

  