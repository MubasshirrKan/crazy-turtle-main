'use client'

import { useState, useEffect } from 'react'
import { Trash2, Image as ImageIcon, UploadCloud, Edit2, X } from 'lucide-react'
import { CldUploadWidget } from 'next-cloudinary'
import Image from 'next/image'

type ExhibitionImage = {
  id: number
  publicId: string
  url: string
  title: string | null
  description: string | null
  tag: string | null
}

export default function ExhibitionsTab() {
  const [images, setImages] = useState<ExhibitionImage[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  // Edit State
  const [editingImage, setEditingImage] = useState<ExhibitionImage | null>(null)
  const [editForm, setEditForm] = useState({ title: '', description: '', tag: '' })

  // Filtering State
  const [filterTag, setFilterTag] = useState('All')

  const fetchImages = async () => {
    const res = await fetch('/api/admin/exhibitions')
    const data = await res.json()
    setImages(data)
    setLoading(false)
  }

  useEffect(() => {
    fetchImages()
  }, [])

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this image?')) return
    await fetch(`/api/admin/exhibitions/${id}`, { method: 'DELETE' })
    fetchImages()
  }

  const handleUploadSuccess = async (result: any) => {
    setSaving(true)
    const { public_id, secure_url } = result.info
    await fetch('/api/admin/exhibitions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ publicId: public_id, url: secure_url, title: 'New Upload', description: '', tag: 'Uncategorized' }),
    })
    setSaving(false)
    fetchImages()
  }

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editingImage) return

    setSaving(true)
    await fetch(`/api/admin/exhibitions/${editingImage.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(editForm),
    })
    setSaving(false)
    setEditingImage(null)
    fetchImages()
  }

  const startEdit = (img: ExhibitionImage) => {
    setEditingImage(img)
    setEditForm({
      title: img.title || '',
      description: img.description || '',
      tag: img.tag || ''
    })
  }

  // Generate unique tags for filtering
  const allTags = ['All', ...Array.from(new Set(images.map(img => img.tag).filter(Boolean) as string[]))]
  const displayedImages = filterTag === 'All' ? images : images.filter(img => img.tag === filterTag)

  if (loading) return <div>Loading...</div>

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-white">Exhibition Images</h2>
          <p className="text-[#A9ABCB]">Manage your portfolio images via Cloudinary.</p>
        </div>

        {/* Upload Widget */}
        {process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME ? (
          <CldUploadWidget uploadPreset="crazy_turtle_preset" onSuccess={handleUploadSuccess}>
            {({ open }) => {
              return (
                <button
                  onClick={() => open()}
                  disabled={saving}
                  className="flex items-center gap-2 rounded-lg bg-[#7C5CFF] px-4 py-2 font-semibold text-white transition-colors hover:bg-[#8F6BFF] disabled:opacity-50"
                >
                  <UploadCloud className="h-5 w-5" /> {saving ? 'Saving...' : 'Upload Image'}
                </button>
              )
            }}
          </CldUploadWidget>
        ) : (
          <div className="rounded-lg bg-yellow-500/10 p-3 text-sm text-yellow-500 border border-yellow-500/20">
            Cloudinary Cloud Name not set in .env
          </div>
        )}
      </div>

      {/* Tags Filter */}
      {images.length > 0 && (
        <div className="flex flex-wrap gap-2 pb-2">
            {allTags.map(tag => (
                <button
                    key={tag}
                    onClick={() => setFilterTag(tag)}
                    className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${
                        filterTag === tag 
                            ? 'bg-[#7C5CFF] text-white' 
                            : 'bg-[#1A1B3A] text-[#A9ABCB] hover:bg-[#2d2f5a] hover:text-white'
                    }`}
                >
                    {tag}
                </button>
            ))}
        </div>
      )}

      {/* Edit Form Modal Overlay */}
      {editingImage && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[#05060F]/80 backdrop-blur-sm p-4">
          <div className="w-full max-w-lg rounded-2xl border border-[#1A1B3A] bg-[#0A0B1A] shadow-2xl overflow-hidden flex flex-col">
            <div className="flex justify-between items-center p-6 border-b border-[#1A1B3A]">
              <h3 className="text-xl font-bold text-white">Edit Image Details</h3>
              <button onClick={() => setEditingImage(null)} className="text-[#A9ABCB] hover:text-white">
                <X className="w-6 h-6" />
              </button>
            </div>
            
            <div className="p-6 bg-[#05060F] flex justify-center border-b border-[#1A1B3A]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={editingImage.url} alt="Preview" className="h-32 rounded-lg object-contain" />
            </div>

            <form onSubmit={handleEditSubmit} className="p-6 space-y-4">
              <div>
                <label className="mb-1 block text-sm text-[#A9ABCB]">Title</label>
                <input required value={editForm.title} onChange={e => setEditForm({ ...editForm, title: e.target.value })} className="w-full rounded-lg border border-[#2d2f5a] bg-[#1A1B3A] p-3 text-white focus:border-[#7C5CFF] focus:outline-none" placeholder="Image Title" />
              </div>
              <div>
                <label className="mb-1 block text-sm text-[#A9ABCB]">Category / Tag</label>
                <input required value={editForm.tag} onChange={e => setEditForm({ ...editForm, tag: e.target.value })} className="w-full rounded-lg border border-[#2d2f5a] bg-[#1A1B3A] p-3 text-white focus:border-[#7C5CFF] focus:outline-none" placeholder="e.g. 3D Animation, Branding" />
              </div>
              <div>
                <label className="mb-1 block text-sm text-[#A9ABCB]">Short Description</label>
                <textarea rows={3} value={editForm.description} onChange={e => setEditForm({ ...editForm, description: e.target.value })} className="w-full rounded-lg border border-[#2d2f5a] bg-[#1A1B3A] p-3 text-white focus:border-[#7C5CFF] focus:outline-none" placeholder="Brief description of the artwork..." />
              </div>
              
              <div className="flex justify-end gap-3 pt-4 border-t border-[#1A1B3A]">
                <button type="button" onClick={() => setEditingImage(null)} className="rounded-lg border border-[#2d2f5a] px-4 py-2 text-white hover:bg-[#1A1B3A]">Cancel</button>
                <button type="submit" disabled={saving} className="rounded-lg bg-[#7C5CFF] px-4 py-2 font-semibold text-white hover:bg-[#8F6BFF] disabled:opacity-50">
                    {saving ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
        {displayedImages.map((img) => (
          <div key={img.id} className="group relative aspect-square overflow-hidden rounded-xl border border-[#1A1B3A] bg-[#0A0B1A]">
            <Image
              src={img.url}
              alt={img.title || "Exhibition"}
              fill
              className="object-cover transition-transform group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 transition-opacity group-hover:opacity-100 flex flex-col justify-end p-4">
               <div className="translate-y-4 group-hover:translate-y-0 transition-transform duration-300">
                   <h4 className="text-white font-bold text-sm truncate">{img.title || 'Untitled'}</h4>
                   <span className="text-xs text-[#7C5CFF] font-medium tracking-wider uppercase">{img.tag || 'Uncategorized'}</span>
               </div>
            </div>
            
            <div className="absolute top-2 right-2 flex gap-2 opacity-0 transition-opacity group-hover:opacity-100">
              <button
                onClick={() => startEdit(img)}
                className="rounded-full bg-blue-500/80 hover:bg-blue-500 p-2.5 text-white transition-transform hover:scale-110 shadow-lg backdrop-blur-sm"
                title="Edit Image Details"
              >
                <Edit2 className="h-4 w-4" />
              </button>
              <button
                onClick={() => handleDelete(img.id)}
                className="rounded-full bg-red-500/80 hover:bg-red-500 p-2.5 text-white transition-transform hover:scale-110 shadow-lg backdrop-blur-sm"
                title="Delete Image"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
      
      {images.length === 0 && (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#2d2f5a] py-16 text-center text-[#A9ABCB]">
          <ImageIcon className="mb-4 h-12 w-12 opacity-50" />
          <p>No images uploaded yet.</p>
        </div>
      )}
    </div>
  )
}