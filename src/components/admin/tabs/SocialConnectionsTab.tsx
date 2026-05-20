'use client'

import { useState, useEffect } from 'react'
import { 
  Save, 
  CheckCircle2, 
  Link2, 
  Cloud, 
  Facebook, 
  Instagram, 
  Linkedin,
  Key,
  Lock,
  Globe,
  Loader2
} from 'lucide-react'
import LoadingScreen from '@/components/admin/LoadingScreen'

export default function SocialConnectionsTab() {
  const [loading, setLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [saveSuccess, setSaveSuccess] = useState(false)
  const [socialConfigs, setSocialConfigs] = useState({
    facebook: { pageId: '', accessToken: '' },
    instagram: { userId: '', accessToken: '' },
    linkedin: { personId: '', accessToken: '' },
    cloudinary: { cloudName: '', uploadPreset: '' },
    telegram: { botToken: '', allowedUserId: '' }
  })

  useEffect(() => {
    const fetchConfigs = async () => {
      try {
        const res = await fetch('/api/admin/settings')
        const data = await res.json()
        if (data) {
          setSocialConfigs({
            facebook: { pageId: data.fbPageId || '', accessToken: data.fbAccessToken || '' },
            instagram: { userId: data.igUserId || '', accessToken: data.igAccessToken || '' },
            linkedin: { personId: data.liPersonId || '', accessToken: data.liAccessToken || '' },
            cloudinary: { cloudName: data.cloudinaryCloudName || 'dhwpo1sot', uploadPreset: data.cloudinaryUploadPreset || 'whackachandabaj' },
            telegram: { botToken: data.telegramBotToken || '', allowedUserId: data.telegramAllowedUserId || '' }
          })
        }
      } catch (e) {
        console.error("Failed to load configs", e)
      } finally {
        setLoading(false)
      }
    }
    fetchConfigs()
  }, [])

  const handleSave = async () => {
    setIsSaving(true)
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fbPageId: socialConfigs.facebook.pageId,
          fbAccessToken: socialConfigs.facebook.accessToken,
          igUserId: socialConfigs.instagram.userId,
          igAccessToken: socialConfigs.instagram.accessToken,
          liPersonId: socialConfigs.linkedin.personId,
          liAccessToken: socialConfigs.linkedin.accessToken,
          cloudinaryCloudName: socialConfigs.cloudinary.cloudName,
          cloudinaryUploadPreset: socialConfigs.cloudinary.uploadPreset,
          telegramBotToken: socialConfigs.telegram.botToken,
          telegramAllowedUserId: socialConfigs.telegram.allowedUserId,
        })
      })
      
      if (!res.ok) throw new Error('Failed to save settings')
      
      setSaveSuccess(true)
      setTimeout(() => setSaveSuccess(false), 3000)
    } catch (e) {
      console.error("Save failed", e)
      alert("Failed to save configuration")
    } finally {
      setIsSaving(false)
    }
  }

  if (loading) return <LoadingScreen fullScreen={false} message="Loading Connections" />

  return (
    <div className="space-y-10 max-w-5xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
            <h2 className="text-3xl font-bold text-white">Social Connections</h2>
            <p className="text-[#A9ABCB]">Manage your API keys and tokens for automated distribution and Telegram Bot.</p>
        </div>
        <button 
            onClick={handleSave}
            disabled={isSaving}
            className={`flex items-center gap-2 px-8 py-3 rounded-xl font-bold transition-all duration-300 ${
                saveSuccess ? 'bg-green-500 text-white' : 'bg-[#7C5CFF] hover:bg-[#8F6BFF] text-white shadow-lg shadow-[#7C5CFF]/20'
            } disabled:opacity-50 active:scale-[0.98]`}
        >
            {isSaving ? <Loader2 className="w-5 h-5 animate-spin" /> : 
             saveSuccess ? <><CheckCircle2 size={18} /> Configuration Saved</> : <><Save size={18} /> Save All Connections</>}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Telegram Bot */}
        <div className="bg-[#0A0B1A] border border-[#1A1B3A] rounded-3xl p-8 space-y-6 shadow-xl relative overflow-hidden group border-purple-500/30">
            <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                <Globe size={80} />
            </div>
            <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-purple-500/10 rounded-2xl flex items-center justify-center text-purple-400">
                    <Globe size={24} />
                </div>
                <div>
                    <h3 className="text-xl font-bold text-white">Telegram Control</h3>
                    <p className="text-xs text-[#A9ABCB]">Manage posters via Telegram</p>
                </div>
            </div>
            
            <div className="space-y-4">
                <div className="space-y-2">
                    <label className="text-[10px] font-bold text-[#A9ABCB] uppercase tracking-widest ml-1">Bot Token</label>
                    <div className="relative">
                        <input 
                            type="password" 
                            value={socialConfigs.telegram.botToken}
                            onChange={e => setSocialConfigs({...socialConfigs, telegram: {...socialConfigs.telegram, botToken: e.target.value}})}
                            className="w-full bg-[#1A1B3A] border border-[#2d2f5a] rounded-xl pl-4 pr-10 py-3 text-white focus:outline-none focus:border-purple-500/50 font-mono text-xs"
                        />
                        <Lock className="absolute right-3 top-1/2 -translate-y-1/2 text-white/10" size={16} />
                    </div>
                </div>
                <div className="space-y-2">
                    <label className="text-[10px] font-bold text-[#A9ABCB] uppercase tracking-widest ml-1">Allowed User ID (Optional)</label>
                    <input 
                        type="text" 
                        value={socialConfigs.telegram.allowedUserId}
                        onChange={e => setSocialConfigs({...socialConfigs, telegram: {...socialConfigs.telegram, allowedUserId: e.target.value}})}
                        placeholder="e.g. 123456789"
                        className="w-full bg-[#1A1B3A] border border-[#2d2f5a] rounded-xl px-4 py-3 text-white focus:outline-none focus:border-purple-500/50"
                    />
                </div>
            </div>
        </div>
        {/* Cloudinary */}
        <div className="bg-[#0A0B1A] border border-[#1A1B3A] rounded-3xl p-8 space-y-6 shadow-xl relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                <Cloud size={80} />
            </div>
            <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-emerald-500/10 rounded-2xl flex items-center justify-center text-emerald-400">
                    <Cloud size={24} />
                </div>
                <div>
                    <h3 className="text-xl font-bold text-white">Cloudinary Hosting</h3>
                    <p className="text-xs text-[#A9ABCB]">Required for Instagram & LinkedIn</p>
                </div>
            </div>
            
            <div className="space-y-4">
                <div className="space-y-2">
                    <label className="text-[10px] font-bold text-[#A9ABCB] uppercase tracking-widest ml-1">Cloud Name</label>
                    <input 
                        type="text" 
                        value={socialConfigs.cloudinary.cloudName}
                        onChange={e => setSocialConfigs({...socialConfigs, cloudinary: {...socialConfigs.cloudinary, cloudName: e.target.value}})}
                        className="w-full bg-[#1A1B3A] border border-[#2d2f5a] rounded-xl px-4 py-3 text-white focus:outline-none focus:border-emerald-500/50"
                    />
                </div>
                <div className="space-y-2">
                    <label className="text-[10px] font-bold text-[#A9ABCB] uppercase tracking-widest ml-1">Upload Preset (Unsigned)</label>
                    <input 
                        type="text" 
                        value={socialConfigs.cloudinary.uploadPreset}
                        onChange={e => setSocialConfigs({...socialConfigs, cloudinary: {...socialConfigs.cloudinary, uploadPreset: e.target.value}})}
                        className="w-full bg-[#1A1B3A] border border-[#2d2f5a] rounded-xl px-4 py-3 text-white focus:outline-none focus:border-emerald-500/50"
                    />
                </div>
            </div>
        </div>

        {/* Facebook */}
        <div className="bg-[#0A0B1A] border border-[#1A1B3A] rounded-3xl p-8 space-y-6 shadow-xl relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                <Facebook size={80} />
            </div>
            <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-blue-500/10 rounded-2xl flex items-center justify-center text-blue-400">
                    <Facebook size={24} />
                </div>
                <div>
                    <h3 className="text-xl font-bold text-white">Facebook Page</h3>
                    <p className="text-xs text-[#A9ABCB]">Direct Page Publishing</p>
                </div>
            </div>
            
            <div className="space-y-4">
                <div className="space-y-2">
                    <label className="text-[10px] font-bold text-[#A9ABCB] uppercase tracking-widest ml-1">Page ID</label>
                    <input 
                        type="text" 
                        value={socialConfigs.facebook.pageId}
                        onChange={e => setSocialConfigs({...socialConfigs, facebook: {...socialConfigs.facebook, pageId: e.target.value}})}
                        className="w-full bg-[#1A1B3A] border border-[#2d2f5a] rounded-xl px-4 py-3 text-white focus:outline-none focus:border-blue-500/50"
                    />
                </div>
                <div className="space-y-2">
                    <label className="text-[10px] font-bold text-[#A9ABCB] uppercase tracking-widest ml-1">Page Access Token</label>
                    <div className="relative">
                        <input 
                            type="password" 
                            value={socialConfigs.facebook.accessToken}
                            onChange={e => setSocialConfigs({...socialConfigs, facebook: {...socialConfigs.facebook, accessToken: e.target.value}})}
                            className="w-full bg-[#1A1B3A] border border-[#2d2f5a] rounded-xl pl-4 pr-10 py-3 text-white focus:outline-none focus:border-blue-500/50 font-mono text-xs"
                        />
                        <Lock className="absolute right-3 top-1/2 -translate-y-1/2 text-white/10" size={16} />
                    </div>
                </div>
            </div>
        </div>

        {/* Instagram */}
        <div className="bg-[#0A0B1A] border border-[#1A1B3A] rounded-3xl p-8 space-y-6 shadow-xl relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                <Instagram size={80} />
            </div>
            <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-pink-500/10 rounded-2xl flex items-center justify-center text-pink-400">
                    <Instagram size={24} />
                </div>
                <div>
                    <h3 className="text-xl font-bold text-white">Instagram Business</h3>
                    <p className="text-xs text-[#A9ABCB]">Media Container API</p>
                </div>
            </div>
            
            <div className="space-y-4">
                <div className="space-y-2">
                    <label className="text-[10px] font-bold text-[#A9ABCB] uppercase tracking-widest ml-1">Instagram User ID</label>
                    <input 
                        type="text" 
                        value={socialConfigs.instagram.userId}
                        onChange={e => setSocialConfigs({...socialConfigs, instagram: {...socialConfigs.instagram, userId: e.target.value}})}
                        className="w-full bg-[#1A1B3A] border border-[#2d2f5a] rounded-xl px-4 py-3 text-white focus:outline-none focus:border-pink-500/50"
                    />
                </div>
                <div className="space-y-2">
                    <label className="text-[10px] font-bold text-[#A9ABCB] uppercase tracking-widest ml-1">Access Token</label>
                    <div className="relative">
                        <input 
                            type="password" 
                            value={socialConfigs.instagram.accessToken}
                            onChange={e => setSocialConfigs({...socialConfigs, instagram: {...socialConfigs.instagram, accessToken: e.target.value}})}
                            className="w-full bg-[#1A1B3A] border border-[#2d2f5a] rounded-xl pl-4 pr-10 py-3 text-white focus:outline-none focus:border-pink-500/50 font-mono text-xs"
                        />
                        <Lock className="absolute right-3 top-1/2 -translate-y-1/2 text-white/10" size={16} />
                    </div>
                </div>
            </div>
        </div>

        {/* LinkedIn */}
        <div className="bg-[#0A0B1A] border border-[#1A1B3A] rounded-3xl p-8 space-y-6 shadow-xl relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                <Linkedin size={80} />
            </div>
            <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-blue-600/10 rounded-2xl flex items-center justify-center text-blue-500">
                    <Linkedin size={24} />
                </div>
                <div>
                    <h3 className="text-xl font-bold text-white">LinkedIn Profile</h3>
                    <p className="text-xs text-[#A9ABCB]">UGC Post API</p>
                </div>
            </div>
            
            <div className="space-y-4">
                <div className="space-y-2">
                    <label className="text-[10px] font-bold text-[#A9ABCB] uppercase tracking-widest ml-1">Person URN ID</label>
                    <input 
                        type="text" 
                        value={socialConfigs.linkedin.personId}
                        onChange={e => setSocialConfigs({...socialConfigs, linkedin: {...socialConfigs.linkedin, personId: e.target.value}})}
                        className="w-full bg-[#1A1B3A] border border-[#2d2f5a] rounded-xl px-4 py-3 text-white focus:outline-none focus:border-blue-600/50"
                    />
                </div>
                <div className="space-y-2">
                    <label className="text-[10px] font-bold text-[#A9ABCB] uppercase tracking-widest ml-1">OAuth Token</label>
                    <div className="relative">
                        <input 
                            type="password" 
                            value={socialConfigs.linkedin.accessToken}
                            onChange={e => setSocialConfigs({...socialConfigs, linkedin: {...socialConfigs.linkedin, accessToken: e.target.value}})}
                            className="w-full bg-[#1A1B3A] border border-[#2d2f5a] rounded-xl pl-4 pr-10 py-3 text-white focus:outline-none focus:border-blue-600/50 font-mono text-xs"
                        />
                        <Lock className="absolute right-3 top-1/2 -translate-y-1/2 text-white/10" size={16} />
                    </div>
                </div>
            </div>
        </div>
      </div>

      <div className="bg-[#1A1B3A] border border-[#2d2f5a] rounded-2xl p-6 flex items-start gap-4">
        <div className="p-3 bg-purple-500/10 rounded-xl text-purple-400">
          <Key size={24} />
        </div>
        <div>
          <h4 className="font-bold text-white mb-1">Security Warning</h4>
          <p className="text-sm text-[#A9ABCB] leading-relaxed">
            Tokens are stored in your local browser session for this prototype. In a production environment, ensure these sensitive credentials are encrypted and stored in a secure server-side database.
          </p>
        </div>
      </div>
    </div>
  )
}
