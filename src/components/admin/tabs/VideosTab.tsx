'use client'

import { useState, useEffect } from 'react'
import { Plus, Edit2, Trash2, Video as VideoIcon } from 'lucide-react'

type Video = {
  id: number
  title: string | null
  description: string | null
  category: string | null
  youtubeId: string
}

export default function VideosTab() {
  const [videos, setVideos] = useState<Video[]>([])
  const [loading, setLoading] = useState(true)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [formData, setFormData] = useState<Partial<Video>>({})

  const fetchVideos = async () => {
    const res = await fetch('/api/admin/videos')
    const data = await res.json()
    setVideos(data)
    setLoading(false)
  }

  useEffect(() => {
    fetchVideos()
  }, [])

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    if (editingId === -1) {
      await fetch('/api/admin/videos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      })
    } else {
      await fetch(`/api/admin/videos/${editingId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      })
    }
    setEditingId(null)
    setFormData({})
    fetchVideos()
  }

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this video?')) return
    await fetch(`/api/admin/videos/${id}`, { method: 'DELETE' })
    fetchVideos()
  }

  // Extract YouTube ID helper
  const getYoutubeId = (url: string) => {
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/
    const match = url.match(regExp)
    return (match && match[2].length === 11) ? match[2] : url
  }

  if (loading) return <div>Loading...</div>

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-white">TVC/OCV Videos</h2>
          <p className="text-[#A9ABCB]">Manage embedded YouTube videos.</p>
        </div>
        <button
          onClick={() => {
            setEditingId(-1)
            setFormData({ title: '', description: '', category: 'TVC', youtubeId: '' })
          }}
          className="flex items-center gap-2 rounded-lg bg-[#7C5CFF] px-4 py-2 font-semibold text-white transition-colors hover:bg-[#8F6BFF]"
        >
          <Plus className="h-5 w-5" /> Add Video
        </button>
      </div>

      {editingId !== null && (
        <form onSubmit={handleSave} className="rounded-2xl border border-[#1A1B3A] bg-[#0A0B1A] p-6 shadow-xl space-y-4">
          <h3 className="text-xl font-semibold text-[#7C5CFF] mb-4">
            {editingId === -1 ? 'New Video' : 'Edit Video'}
          </h3>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm text-[#A9ABCB]">YouTube URL or ID</label>
              <input required value={formData.youtubeId || ''} onChange={e => setFormData({ ...formData, youtubeId: getYoutubeId(e.target.value) })} className="w-full rounded-lg border border-[#2d2f5a] bg-[#1A1B3A] p-3 text-white focus:border-[#7C5CFF] focus:outline-none" placeholder="e.g. dQw4w9WgXcQ" />
            </div>
            <div>
              <label className="mb-1 block text-sm text-[#A9ABCB]">Category (e.g., TVC, OCV)</label>
              <input value={formData.category || ''} onChange={e => setFormData({ ...formData, category: e.target.value })} className="w-full rounded-lg border border-[#2d2f5a] bg-[#1A1B3A] p-3 text-white focus:border-[#7C5CFF] focus:outline-none" />
            </div>
            <div className="col-span-1 md:col-span-2">
              <label className="mb-1 block text-sm text-[#A9ABCB]">Title</label>
              <input value={formData.title || ''} onChange={e => setFormData({ ...formData, title: e.target.value })} className="w-full rounded-lg border border-[#2d2f5a] bg-[#1A1B3A] p-3 text-white focus:border-[#7C5CFF] focus:outline-none" />
            </div>
            <div className="col-span-1 md:col-span-2">
              <label className="mb-1 block text-sm text-[#A9ABCB]">Description</label>
              <textarea rows={3} value={formData.description || ''} onChange={e => setFormData({ ...formData, description: e.target.value })} className="w-full rounded-lg border border-[#2d2f5a] bg-[#1A1B3A] p-3 text-white focus:border-[#7C5CFF] focus:outline-none" />
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-4">
            <button type="button" onClick={() => setEditingId(null)} className="rounded-lg border border-[#2d2f5a] px-4 py-2 text-white hover:bg-[#1A1B3A]">Cancel</button>
            <button type="submit" className="rounded-lg bg-[#7C5CFF] px-4 py-2 font-semibold text-white hover:bg-[#8F6BFF]">Save</button>
          </div>
        </form>
      )}

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {videos.map(video => (
          <div key={video.id} className="overflow-hidden rounded-xl border border-[#1A1B3A] bg-[#0A0B1A] shadow-lg flex flex-col">
            <div className="aspect-video w-full bg-[#1A1B3A]">
              <iframe
                className="h-full w-full"
                src={`https://www.youtube.com/embed/${video.youtubeId}`}
                title={video.title || 'YouTube video'}
                allowFullScreen
              ></iframe>
            </div>
            <div className="p-4 flex-1 flex flex-col">
              <div className="mb-2 inline-block rounded-full bg-[#7C5CFF]/20 px-3 py-1 text-xs font-semibold text-[#7C5CFF] self-start">
                {video.category || 'Uncategorized'}
              </div>
              <h3 className="text-lg font-bold text-white line-clamp-1" title={video.title || ''}>{video.title || 'Untitled'}</h3>
              <p className="mt-1 text-sm text-[#A9ABCB] line-clamp-2 flex-1">{video.description}</p>
              
              <div className="mt-4 flex gap-2 border-t border-[#1A1B3A] pt-4 justify-end">
                <button onClick={() => { setEditingId(video.id); setFormData(video); }} className="p-2 text-blue-400 hover:bg-blue-400/10 rounded-lg transition-colors" title="Edit">
                  <Edit2 className="h-5 w-5" />
                </button>
                <button onClick={() => handleDelete(video.id)} className="p-2 text-red-400 hover:bg-red-400/10 rounded-lg transition-colors" title="Delete">
                  <Trash2 className="h-5 w-5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}