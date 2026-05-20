'use client'

import { useState, useEffect } from 'react'
import dynamic from 'next/dynamic'
import 'react-quill-new/dist/quill.snow.css'
import { Trash2, UploadCloud, Image as ImageIcon, Edit2, X } from 'lucide-react'
import { CldUploadWidget } from 'next-cloudinary'
import Image from 'next/image'

const ReactQuill = dynamic(() => import('react-quill-new'), { ssr: false })

type BrandLogo = {
  id: number
  publicId: string
  url: string
  name: string | null
}

export default function AboutTab() {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [logos, setLogos] = useState<BrandLogo[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')

  // Edit State for Logos
  const [editingLogo, setEditingLogo] = useState<BrandLogo | null>(null)
  const [editName, setEditName] = useState('')

  const fetchAbout = async () => {
    const res = await fetch('/api/admin/about')
    const data = await res.json()
    if (data) {
      setTitle(data.title || '')
      setDescription(data.description || '')
    }
  }

  const fetchLogos = async () => {
    const res = await fetch('/api/admin/about/logos')
    const data = await res.json()
    setLogos(data)
  }

  useEffect(() => {
    Promise.all([fetchAbout(), fetchLogos()]).then(() => setLoading(false))
  }, [])

  const handleSave = async () => {
    setSaving(true)
    setMessage('')
    const res = await fetch('/api/admin/about', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title, description }),
    })
    if (res.ok) {
      setMessage('About section saved successfully!')
    } else {
      setMessage('Failed to save.')
    }
    setSaving(false)
    setTimeout(() => setMessage(''), 3000)
  }

  const handleUploadSuccess = async (result: any) => {
    const { public_id, secure_url } = result.info
    await fetch('/api/admin/about/logos', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ publicId: public_id, url: secure_url, name: 'Brand Logo' }),
    })
    fetchLogos()
  }

  const handleDeleteLogo = async (id: number) => {
    if (!confirm('Are you sure you want to delete this logo?')) return
    await fetch(`/api/admin/about/logos/${id}`, { method: 'DELETE' })
    fetchLogos()
  }

  const handleEditLogoSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editingLogo) return
    
    setSaving(true)
    await fetch(`/api/admin/about/logos/${editingLogo.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: editName }),
    })
    setSaving(false)
    setEditingLogo(null)
    fetchLogos()
  }

  const startEditLogo = (logo: BrandLogo) => {
    setEditingLogo(logo)
    setEditName(logo.name || '')
  }

  if (loading) return <div className="text-white">Loading...</div>

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-bold text-white">About Section</h2>
        <p className="text-[#A9ABCB]">Edit the title and description for the about section.</p>
      </div>

      <div className="rounded-2xl border border-[#1A1B3A] bg-[#0A0B1A] p-6 shadow-xl">
        <div className="space-y-4">
          <div>
            <label className="mb-2 block text-sm font-medium text-[#A9ABCB]">Section Title</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full rounded-lg border border-[#2d2f5a] bg-[#1A1B3A] p-3 text-white focus:border-[#7C5CFF] focus:outline-none focus:ring-1 focus:ring-[#7C5CFF]"
              placeholder="e.g. About Our Agency"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-[#A9ABCB]">Description</label>
            <div className="rounded-lg border border-[#2d2f5a] bg-white text-black overflow-hidden">
              <ReactQuill
                theme="snow"
                value={description}
                onChange={setDescription}
                className="h-64 pb-12"
              />
            </div>
          </div>

          <div className="pt-4 flex items-center justify-between">
            {message && <span className="text-sm text-green-400">{message}</span>}
            <button
              onClick={handleSave}
              disabled={saving}
              className="ml-auto rounded-lg bg-[#7C5CFF] px-6 py-3 font-semibold text-white transition-colors hover:bg-[#8F6BFF] disabled:opacity-50"
            >
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </div>
      </div>

      {/* Brand Logos Management */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-2xl font-bold text-white">Brand Logos</h3>
            <p className="text-[#A9ABCB]">Manage logos displayed in the marquee slider. CMS logos override defaults.</p>
          </div>
          
          <CldUploadWidget uploadPreset="crazy_turtle_preset" onSuccess={handleUploadSuccess}>
            {({ open }) => (
              <button
                onClick={() => open()}
                className="flex items-center gap-2 rounded-lg bg-[#7C5CFF] px-4 py-2 font-semibold text-white transition-colors hover:bg-[#8F6BFF]"
              >
                <UploadCloud className="h-5 w-5" /> Upload Logo
              </button>
            )}
          </CldUploadWidget>
        </div>

        {/* Edit Modal */}
        {editingLogo && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[#05060F]/80 backdrop-blur-sm p-4">
            <div className="w-full max-w-lg rounded-2xl border border-[#1A1B3A] bg-[#0A0B1A] shadow-2xl overflow-hidden flex flex-col">
              <div className="flex justify-between items-center p-6 border-b border-[#1A1B3A]">
                <h3 className="text-xl font-bold text-white">Edit Logo Name</h3>
                <button onClick={() => setEditingLogo(null)} className="text-[#A9ABCB] hover:text-white">
                  <X className="w-6 h-6" />
                </button>
              </div>
              <div className="p-6 bg-[#05060F] flex justify-center border-b border-[#1A1B3A]">
                <img src={editingLogo.url} alt="Preview" className="h-24 object-contain" />
              </div>
              <form onSubmit={handleEditLogoSubmit} className="p-6 space-y-4">
                <div>
                  <label className="mb-1 block text-sm text-[#A9ABCB]">Logo Name</label>
                  <input required value={editName} onChange={e => setEditName(e.target.value)} className="w-full rounded-lg border border-[#2d2f5a] bg-[#1A1B3A] p-3 text-white focus:border-[#7C5CFF] focus:outline-none" />
                </div>
                <div className="flex justify-end gap-3 pt-4 border-t border-[#1A1B3A]">
                  <button type="button" onClick={() => setEditingLogo(null)} className="rounded-lg border border-[#2d2f5a] px-4 py-2 text-white hover:bg-[#1A1B3A]">Cancel</button>
                  <button type="submit" disabled={saving} className="rounded-lg bg-[#7C5CFF] px-4 py-2 font-semibold text-white hover:bg-[#8F6BFF] disabled:opacity-50">
                    {saving ? 'Saving...' : 'Save Changes'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        <div className="grid grid-cols-2 gap-4 md:grid-cols-4 lg:grid-cols-6">
          {logos.map((logo) => {
            const isStatic = logo.publicId?.startsWith('static-logo-');
            return (
              <div key={logo.id} className={`group relative aspect-square overflow-hidden rounded-xl border ${isStatic ? 'border-[#1A1B3A]' : 'border-[#7C5CFF]/30'} bg-[#0A0B1A] p-4 flex items-center justify-center`}>
                <Image src={logo.url} alt={logo.name || "Brand Logo"} width={120} height={120} className="object-contain transition-transform group-hover:scale-110" />
                <div className="absolute top-2 right-2 flex gap-2 opacity-0 transition-opacity group-hover:opacity-100">
                  <button 
                    onClick={() => startEditLogo(logo)} 
                    className="rounded-full bg-blue-500/80 p-2.5 text-white transition-transform hover:scale-110 shadow-lg backdrop-blur-sm hover:bg-blue-500"
                    title="Edit Logo Name"
                  >
                    <Edit2 className="h-4 w-4" />
                  </button>
                  <button 
                    onClick={() => handleDeleteLogo(logo.id)} 
                    className="rounded-full bg-red-500/80 p-2.5 text-white transition-transform hover:scale-110 shadow-lg backdrop-blur-sm hover:bg-red-500"
                    title="Delete Logo"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                <div className={`absolute bottom-2 left-2 text-[10px] ${isStatic ? 'text-[#A9ABCB]' : 'text-[#7C5CFF]'} font-bold uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-opacity`}>
                  {isStatic ? 'Default' : 'CMS'}
                </div>
              </div>
            );
          })}

          {logos.length === 0 && (
            <div className="col-span-full flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#2d2f5a] py-12 text-center text-[#A9ABCB]">
              <ImageIcon className="mb-2 h-10 w-10 opacity-50" />
              <p>No logos added yet.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}