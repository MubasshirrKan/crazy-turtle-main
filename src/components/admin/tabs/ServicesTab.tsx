'use client'

import { useState, useEffect } from 'react'
import { Plus, Edit2, Trash2, Power, PowerOff, Filter, ShoppingCart, Layout, Megaphone, Search, Linkedin, GitMerge, Video, Bot, Film, Workflow, Puzzle, Briefcase } from 'lucide-react'

type Service = {
  id: number
  title: string
  description: string
  isActive: boolean
  price: string
  icon: string
  deliveryDay: string
  bullets: string[]
  platforms: string[]
  bookId: string
}

// Icon mapper from lucide-react names to components
const IconMap: Record<string, any> = {
  Filter, ShoppingCart, Layout, Megaphone, Search, Linkedin,
  GitMerge, Video, Bot, Film, Workflow, Puzzle, Target: Megaphone, Box: Film, Sparkles: Bot, Settings: Workflow, Briefcase
}

export default function ServicesTab() {
  const [services, setServices] = useState<Service[]>([])
  const [loading, setLoading] = useState(true)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [formData, setFormData] = useState<Partial<Service>>({})
  
  // Local state for array inputs
  const [bulletsText, setBulletsText] = useState('')
  const [platformsText, setPlatformsText] = useState('')

  const fetchServices = async () => {
    const res = await fetch('/api/admin/services')
    const data = await res.json()
    setServices(data)
    setLoading(false)
  }

  useEffect(() => {
    fetchServices()
  }, [])

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    
    // Parse the text areas back into arrays
    const payload = {
        ...formData,
        bullets: bulletsText.split('\n').map(s => s.trim()).filter(Boolean),
        platforms: platformsText.split(',').map(s => s.trim()).filter(Boolean)
    }
    
    if (editingId === -1) {
      await fetch('/api/admin/services', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
    } else {
      await fetch(`/api/admin/services/${editingId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
    }
    setEditingId(null)
    setFormData({})
    fetchServices()
  }

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this service?')) return
    await fetch(`/api/admin/services/${id}`, { method: 'DELETE' })
    fetchServices()
  }

  const toggleActive = async (service: Service) => {
    await fetch(`/api/admin/services/${service.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...service, isActive: !service.isActive }),
    })
    fetchServices()
  }

  const startEdit = (service: Service | null) => {
      if (service) {
          setEditingId(service.id)
          setFormData(service)
          setBulletsText(service.bullets?.join('\n') || '')
          setPlatformsText(service.platforms?.join(', ') || '')
      } else {
          setEditingId(-1)
          setFormData({ title: '', description: '', isActive: true, price: '', icon: 'Briefcase', deliveryDay: '', bookId: 's1' })
          setBulletsText('')
          setPlatformsText('')
      }
  }

  if (loading) return <div>Loading...</div>

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-white">Our Services</h2>
          <p className="text-[#A9ABCB]">Manage your services, features, pricing, and visibility.</p>
        </div>
        <button
          onClick={() => startEdit(null)}
          className="flex items-center gap-2 rounded-lg bg-[#7C5CFF] px-4 py-2 font-semibold text-white transition-colors hover:bg-[#8F6BFF]"
        >
          <Plus className="h-5 w-5" /> Add Service
        </button>
      </div>

      {editingId !== null && (
        <form onSubmit={handleSave} className="rounded-2xl border border-[#1A1B3A] bg-[#0A0B1A] p-6 shadow-xl space-y-4 relative z-50">
          <h3 className="text-xl font-semibold text-[#7C5CFF] mb-4">
            {editingId === -1 ? 'New Service' : 'Edit Service'}
          </h3>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm text-[#A9ABCB]">Title</label>
              <input required value={formData.title || ''} onChange={e => setFormData({ ...formData, title: e.target.value })} className="w-full rounded-lg border border-[#2d2f5a] bg-[#1A1B3A] p-3 text-white focus:border-[#7C5CFF] focus:outline-none" />
            </div>
            <div>
              <label className="mb-1 block text-sm text-[#A9ABCB]">Icon (Lucide React Name)</label>
              <input value={formData.icon || ''} onChange={e => setFormData({ ...formData, icon: e.target.value })} className="w-full rounded-lg border border-[#2d2f5a] bg-[#1A1B3A] p-3 text-white focus:border-[#7C5CFF] focus:outline-none" placeholder="e.g. ShoppingCart, Layout, Filter" />
            </div>
            <div>
              <label className="mb-1 block text-sm text-[#A9ABCB]">Price Range</label>
              <input value={formData.price || ''} onChange={e => setFormData({ ...formData, price: e.target.value })} className="w-full rounded-lg border border-[#2d2f5a] bg-[#1A1B3A] p-3 text-white focus:border-[#7C5CFF] focus:outline-none" placeholder="$1,000 - $2,500" />
            </div>
            <div>
              <label className="mb-1 block text-sm text-[#A9ABCB]">Delivery Time</label>
              <input value={formData.deliveryDay || ''} onChange={e => setFormData({ ...formData, deliveryDay: e.target.value })} className="w-full rounded-lg border border-[#2d2f5a] bg-[#1A1B3A] p-3 text-white focus:border-[#7C5CFF] focus:outline-none" placeholder="4-7 days" />
            </div>
            <div>
              <label className="mb-1 block text-sm text-[#A9ABCB]">Book ID / Value (e.g., s1)</label>
              <input value={formData.bookId || ''} onChange={e => setFormData({ ...formData, bookId: e.target.value })} className="w-full rounded-lg border border-[#2d2f5a] bg-[#1A1B3A] p-3 text-white focus:border-[#7C5CFF] focus:outline-none" />
            </div>
            <div>
              <label className="mb-1 block text-sm text-[#A9ABCB]">Platforms / Tags (Comma separated)</label>
              <input value={platformsText} onChange={e => setPlatformsText(e.target.value)} className="w-full rounded-lg border border-[#2d2f5a] bg-[#1A1B3A] p-3 text-white focus:border-[#7C5CFF] focus:outline-none" placeholder="Shopify, Webflow, WordPress" />
            </div>
            <div className="col-span-1 md:col-span-2">
              <label className="mb-1 block text-sm text-[#A9ABCB]">Short Description</label>
              <textarea rows={2} value={formData.description || ''} onChange={e => setFormData({ ...formData, description: e.target.value })} className="w-full rounded-lg border border-[#2d2f5a] bg-[#1A1B3A] p-3 text-white focus:border-[#7C5CFF] focus:outline-none" />
            </div>
            <div className="col-span-1 md:col-span-2">
              <label className="mb-1 block text-sm text-[#A9ABCB]">Features / Bullet Points (One per line)</label>
              <textarea rows={5} value={bulletsText} onChange={e => setBulletsText(e.target.value)} className="w-full rounded-lg border border-[#2d2f5a] bg-[#1A1B3A] p-3 text-white focus:border-[#7C5CFF] focus:outline-none" placeholder="- Custom design&#10;- Fast performance" />
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-4">
            <button type="button" onClick={() => setEditingId(null)} className="rounded-lg border border-[#2d2f5a] px-4 py-2 text-white hover:bg-[#1A1B3A]">Cancel</button>
            <button type="submit" className="rounded-lg bg-[#7C5CFF] px-4 py-2 font-semibold text-white hover:bg-[#8F6BFF]">Save Service</button>
          </div>
        </form>
      )}

      {/* Styled like the frontend cards! */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 md:gap-10">
        {services.map(service => {
            const Icon = IconMap[service.icon] || Briefcase;
            return (
              <div
                  key={service.id}
                  className={`group relative w-full h-full flex flex-col bg-white/5 backdrop-blur-xl border border-white/10 rounded-[24px] md:rounded-[28px] p-8 md:p-10 shadow-xl transition-all duration-500 overflow-hidden ${!service.isActive ? 'opacity-50 grayscale hover:grayscale-0' : 'hover:border-[#7C5CFF]/40 hover:-translate-y-2'}`}
              >
                  {/* Inner Glow */}
                  <div className="absolute inset-0 bg-gradient-to-br from-[#7C5CFF]/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none" />
                  
                  {/* Admin Toolbar (Overlay) */}
                  <div className="absolute top-4 right-4 z-50 flex gap-2 bg-[#0A0B1A]/80 backdrop-blur-sm p-2 rounded-xl border border-white/10 shadow-lg">
                    <button onClick={() => toggleActive(service)} className={`p-1.5 rounded-lg transition-colors ${service.isActive ? 'text-green-400 hover:bg-green-400/10' : 'text-red-400 hover:bg-red-400/10'}`} title="Toggle Visibility">
                      {service.isActive ? <Power className="h-4 w-4" /> : <PowerOff className="h-4 w-4" />}
                    </button>
                    <button onClick={() => startEdit(service)} className="p-1.5 text-blue-400 hover:bg-blue-400/10 rounded-lg transition-colors" title="Edit">
                      <Edit2 className="h-4 w-4" />
                    </button>
                    <button onClick={() => handleDelete(service.id)} className="p-1.5 text-red-400 hover:bg-red-400/10 rounded-lg transition-colors" title="Delete">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  {/* Top Area */}
                  <div className="relative z-10 mb-8 pt-4">
                      <div className="w-14 h-14 md:w-16 md:h-16 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-[#7C5CFF] mb-6 transition-all duration-500">
                          <Icon size={32} strokeWidth={1.5} />
                      </div>
                      <h3 className="text-2xl font-bold text-white tracking-tight leading-snug">
                          {service.title}
                      </h3>
                  </div>

                  {/* Middle Area */}
                  <div className="relative z-10 flex-grow mb-8">
                      <p className="text-[#A9ABCB] text-sm md:text-base font-light leading-relaxed mb-6">
                          {service.description}
                      </p>
                      <ul className="space-y-3">
                          {service.bullets?.map((bullet, i) => (
                              <li key={i} className="flex items-start gap-3 text-sm text-white/80 font-light leading-snug">
                                  <span className="w-1.5 h-1.5 rounded-full bg-[#7C5CFF] mt-1.5 shrink-0" />
                                  {bullet}
                              </li>
                          ))}
                      </ul>
                  </div>

                  {/* Bottom Area */}
                  <div className="relative z-10 mt-auto pt-6 border-t border-white/10">
                      <div className="flex flex-wrap items-center gap-2 mb-6">
                          {service.platforms?.map((tag, i) => (
                              <span key={i} className="px-3 py-1 text-xs font-semibold tracking-wider text-blue-400 bg-blue-400/10 border border-blue-400/20 rounded-full">
                                  {tag}
                              </span>
                          ))}
                      </div>
                      <div className="flex justify-between items-end mb-4">
                          <div>
                              <p className="text-xs text-white/50 uppercase tracking-widest font-semibold mb-1">Investment</p>
                              <p className="text-xl font-bold text-white">{service.price || 'N/A'}</p>
                          </div>
                          {service.deliveryDay && (
                              <div className="text-right">
                                  <p className="text-xs text-white/50 uppercase tracking-widest font-semibold mb-1">Delivery</p>
                                  <p className="text-sm font-medium text-white/90">{service.deliveryDay}</p>
                              </div>
                          )}
                      </div>
                  </div>
              </div>
          );
        })}
      </div>
    </div>
  )
}