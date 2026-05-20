'use client'

import { useState, useEffect } from 'react'
import dynamic from 'next/dynamic'
import 'react-quill-new/dist/quill.snow.css'

const ReactQuill = dynamic(() => import('react-quill-new'), { ssr: false })

export default function SettingsTab() {
  const [formData, setFormData] = useState<any>({})
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')

  useEffect(() => {
    fetch('/api/admin/settings')
      .then((res) => res.json())
      .then((data) => {
        setFormData(data || {})
        setLoading(false)
      })
  }, [])

  const handleSave = async () => {
    setSaving(true)
    setMessage('')
    const res = await fetch('/api/admin/settings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(formData),
    })
    if (res.ok) {
      setMessage('Settings saved successfully!')
    } else {
      setMessage('Failed to save settings.')
    }
    setSaving(false)
    setTimeout(() => setMessage(''), 3000)
  }

  const loadDefaults = () => {
    const privacyPolicy = "<h1>Privacy Policy</h1><p>Last Updated: April 2026</p><p>Welcome to Crazy Turtle ('we,' 'our,' or 'us'). We are committed to protecting your privacy.</p><h2>1. Information We Collect</h2><p>We collect information you provide directly to us when you request a meeting or use our AI services, including your name, email, and social media configuration details.</p><h2>2. Use of AI and Third Parties</h2><p>Our 'AI Poster Architect' uses Google Gemini. Prompts are shared with Google for content generation. We also integrate with Facebook, Instagram, LinkedIn, and Cloudinary to facilitate asset distribution.</p><h2>3. Data Security</h2><p>We implement industry-standard security measures to protect your tokens and personal information.</p>";
    const termsConditions = "<h1>Terms and Conditions</h1><p>By using Crazy Turtle services, you agree to these terms.</p><h2>1. Creative Services</h2><p>Crazy Turtle provides 360-degree marketing consultation. All AI-generated assets are provided 'as-is' based on user prompts.</p><h2>2. Social Media Distribution</h2><p>You are responsible for ensuring that content published via our platform complies with the terms of Facebook, Instagram, and LinkedIn.</p><h2>3. Limitation of Liability</h2><p>Crazy Turtle is not liable for any account restrictions or content takedowns by third-party social networks.</p>";
    
    setFormData((prev: any) => ({
      ...prev,
      privacyPolicy,
      termsConditions
    }));
    setMessage('Defaults loaded. Click Save to persist to database.');
    setTimeout(() => setMessage(''), 5000);
  }

  const handleChange = (field: string, value: string) => {
    setFormData((prev: any) => ({ ...prev, [field]: value }))
  }

  if (loading) return <div>Loading...</div>

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold text-white">Footer & Page Settings</h2>
          <p className="text-[#A9ABCB]">Manage contact info, social links, and legal pages.</p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={loadDefaults}
            className="rounded-lg bg-emerald-500/10 border border-emerald-500/20 px-4 py-2 text-sm font-medium text-emerald-400 transition-colors hover:bg-emerald-500/20"
          >
            Load Standard Legal Text
          </button>
          <button
            onClick={handleSave}
            disabled={saving}
            className="rounded-lg bg-[#7C5CFF] px-6 py-2.5 font-semibold text-white transition-colors hover:bg-[#8F6BFF] disabled:opacity-50"
          >
            {saving ? 'Saving...' : 'Save Settings'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="space-y-6 rounded-2xl border border-[#1A1B3A] bg-[#0A0B1A] p-6 shadow-xl">
          <h3 className="text-xl font-semibold text-[#7C5CFF]">Contact Information</h3>
          
          <div>
            <label className="mb-2 block text-sm font-medium text-[#A9ABCB]">Contact Number</label>
            <input type="text" value={formData.contactNumber || ''} onChange={(e) => handleChange('contactNumber', e.target.value)} className="w-full rounded-lg border border-[#2d2f5a] bg-[#1A1B3A] p-3 text-white focus:border-[#7C5CFF] focus:outline-none" />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-[#A9ABCB]">Address</label>
            <input type="text" value={formData.address || ''} onChange={(e) => handleChange('address', e.target.value)} className="w-full rounded-lg border border-[#2d2f5a] bg-[#1A1B3A] p-3 text-white focus:border-[#7C5CFF] focus:outline-none" />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-[#A9ABCB]">Location Map URL</label>
            <input type="text" value={formData.locationUrl || ''} onChange={(e) => handleChange('locationUrl', e.target.value)} className="w-full rounded-lg border border-[#2d2f5a] bg-[#1A1B3A] p-3 text-white focus:border-[#7C5CFF] focus:outline-none" />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-[#A9ABCB]">Footer Short About</label>
            <textarea rows={4} value={formData.shortAbout || ''} onChange={(e) => handleChange('shortAbout', e.target.value)} className="w-full rounded-lg border border-[#2d2f5a] bg-[#1A1B3A] p-3 text-white focus:border-[#7C5CFF] focus:outline-none" />
          </div>
        </div>

        <div className="space-y-6 rounded-2xl border border-[#1A1B3A] bg-[#0A0B1A] p-6 shadow-xl">
          <h3 className="text-xl font-semibold text-[#7C5CFF]">Social Media Links</h3>
          
          <div>
            <label className="mb-2 block text-sm font-medium text-[#A9ABCB]">Facebook URL</label>
            <input type="url" value={formData.socialFacebook || ''} onChange={(e) => handleChange('socialFacebook', e.target.value)} className="w-full rounded-lg border border-[#2d2f5a] bg-[#1A1B3A] p-3 text-white focus:border-[#7C5CFF] focus:outline-none" />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-[#A9ABCB]">Instagram URL</label>
            <input type="url" value={formData.socialInstagram || ''} onChange={(e) => handleChange('socialInstagram', e.target.value)} className="w-full rounded-lg border border-[#2d2f5a] bg-[#1A1B3A] p-3 text-white focus:border-[#7C5CFF] focus:outline-none" />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-[#A9ABCB]">Twitter URL</label>
            <input type="url" value={formData.socialTwitter || ''} onChange={(e) => handleChange('socialTwitter', e.target.value)} className="w-full rounded-lg border border-[#2d2f5a] bg-[#1A1B3A] p-3 text-white focus:border-[#7C5CFF] focus:outline-none" />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-[#A9ABCB]">LinkedIn URL</label>
            <input type="url" value={formData.socialLinkedin || ''} onChange={(e) => handleChange('socialLinkedin', e.target.value)} className="w-full rounded-lg border border-[#2d2f5a] bg-[#1A1B3A] p-3 text-white focus:border-[#7C5CFF] focus:outline-none" />
          </div>
        </div>
      </div>

      <div className="space-y-6 rounded-2xl border border-[#1A1B3A] bg-[#0A0B1A] p-6 shadow-xl">
        <h3 className="text-xl font-semibold text-[#7C5CFF]">Legal Pages</h3>

        <div>
          <label className="mb-2 block text-sm font-medium text-[#A9ABCB]">Privacy Policy Content</label>
          <div className="rounded-lg border border-[#2d2f5a] bg-white text-black overflow-hidden">
            <ReactQuill theme="snow" value={formData.privacyPolicy || ''} onChange={(val) => handleChange('privacyPolicy', val)} className="h-64 pb-12" />
          </div>
        </div>

        <div className="mt-8">
          <label className="mb-2 block text-sm font-medium text-[#A9ABCB]">Terms and Conditions Content</label>
          <div className="rounded-lg border border-[#2d2f5a] bg-white text-black overflow-hidden">
            <ReactQuill theme="snow" value={formData.termsConditions || ''} onChange={(val) => handleChange('termsConditions', val)} className="h-64 pb-12" />
          </div>
        </div>

        <div className="pt-8 flex items-center justify-between">
          {message && <span className={`text-sm ${message.includes('successfully') || message.includes('Defaults') ? 'text-green-400' : 'text-red-400'}`}>{message}</span>}
        </div>
      </div>
    </div>
  )
}
