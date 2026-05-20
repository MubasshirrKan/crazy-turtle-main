'use client'

import { useState, useEffect } from 'react'
import { Save, CheckCircle2, Megaphone, ShieldCheck, HelpCircle } from 'lucide-react'
import LoadingScreen from '@/components/admin/LoadingScreen'

export default function MarketingTab() {
  const [loading, setLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [saveSuccess, setSaveSuccess] = useState(false)
  const [marketingData, setMarketingData] = useState({
    metaPixelId: '',
    metaAccessToken: '',
    metaTestEventCode: ''
  })

  useEffect(() => {
    fetch('/api/admin/marketing')
      .then(res => res.json())
      .then(data => {
        setMarketingData(data)
        setLoading(false)
      })
      .catch(console.error)
  }, [])

  const handleSave = async () => {
    setIsSaving(true)
    try {
        const res = await fetch('/api/admin/marketing', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(marketingData)
        })
        if (res.ok) {
            setSaveSuccess(true)
            setTimeout(() => setSaveSuccess(false), 3000)
        }
    } catch (error) {
        console.error('Failed to save marketing settings:', error)
    } finally {
        setIsSaving(false)
    }
  }

  if (loading) return <LoadingScreen fullScreen={false} message="Loading Marketing" />

  return (
    <div className="space-y-10">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
            <h2 className="text-3xl font-bold text-white">Marketing & Tracking</h2>
            <p className="text-[#A9ABCB]">Configure Meta Pixel and Conversions API (CAPI) for lead tracking.</p>
        </div>
        <button 
            onClick={handleSave}
            disabled={isSaving}
            className={`flex items-center gap-2 px-6 py-2.5 rounded-xl font-bold transition-all duration-300 ${
                saveSuccess ? 'bg-green-500 text-white' : 'bg-[#7C5CFF] hover:bg-[#8F6BFF] text-white'
            } disabled:opacity-50`}
        >
            {isSaving ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : 
             saveSuccess ? <><CheckCircle2 size={18} /> Saved</> : <><Save size={18} /> Save Marketing</>}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_350px] gap-8">
        <div className="space-y-6">
            <div className="bg-[#0A0B1A] border border-[#1A1B3A] rounded-2xl p-8 shadow-xl">
                <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                    <Megaphone size={20} className="text-[#7C5CFF]" /> Meta Pixel Setup
                </h3>
                
                <div className="space-y-6">
                    <div className="space-y-2">
                        <label className="text-xs font-bold text-[#A9ABCB] uppercase tracking-wider">Meta Pixel ID</label>
                        <input 
                            type="text" 
                            placeholder="e.g. 123456789012345"
                            value={marketingData.metaPixelId}
                            onChange={e => setMarketingData({...marketingData, metaPixelId: e.target.value})}
                            className="w-full bg-[#1A1B3A] border border-[#2d2f5a] rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#7C5CFF]"
                        />
                    </div>

                    <div className="space-y-2">
                        <div className="flex items-center justify-between">
                            <label className="text-xs font-bold text-[#A9ABCB] uppercase tracking-wider">CAPI Access Token</label>
                            <span className="text-[10px] text-[#7C5CFF] font-bold bg-[#7C5CFF]/10 px-2 py-0.5 rounded uppercase tracking-tighter">Highly Recommended</span>
                        </div>
                        <textarea 
                            rows={4}
                            placeholder="EAAB..."
                            value={marketingData.metaAccessToken}
                            onChange={e => setMarketingData({...marketingData, metaAccessToken: e.target.value})}
                            className="w-full bg-[#1A1B3A] border border-[#2d2f5a] rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#7C5CFF] font-mono text-xs"
                        />
                    </div>

                    <div className="space-y-2">
                        <label className="text-xs font-bold text-[#A9ABCB] uppercase tracking-wider">Test Event Code (Optional)</label>
                        <input 
                            type="text" 
                            placeholder="TEST12345"
                            value={marketingData.metaTestEventCode}
                            onChange={e => setMarketingData({...marketingData, metaTestEventCode: e.target.value})}
                            className="w-full bg-[#1A1B3A] border border-[#2d2f5a] rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#7C5CFF]"
                        />
                        <p className="text-[10px] text-white/40 italic">Only use this while testing events in Meta Events Manager.</p>
                    </div>
                </div>
            </div>
        </div>

        <div className="space-y-6">
            <div className="bg-[#1A1B3A] border border-[#2d2f5a] rounded-2xl p-6">
                <h4 className="font-bold text-white mb-4 flex items-center gap-2">
                    <ShieldCheck size={18} className="text-green-500" /> Tracked Events
                </h4>
                <ul className="space-y-3">
                    {['Button Clicks', 'Service Selections', 'Step Navigations', 'Lead Submissions', 'Lead Conversions'].map(event => (
                        <li key={event} className="flex items-center gap-3 text-sm text-[#A9ABCB]">
                            <div className="w-1.5 h-1.5 bg-[#7C5CFF] rounded-full shadow-[0_0_5px_#7C5CFF]" />
                            {event}
                        </li>
                    ))}
                </ul>
            </div>

            <div className="bg-[#0A0B1A] border border-[#1A1B3A] rounded-2xl p-6">
                <h4 className="font-bold text-white mb-3 flex items-center gap-2 text-sm">
                    <HelpCircle size={16} className="text-[#7C5CFF]" /> Pro Tip
                </h4>
                <p className="text-xs text-[#A9ABCB] leading-relaxed">
                    CAPI (Server-side) events help recover tracking lost due to ad blockers or iOS privacy changes. We send <strong className="text-white">Lead</strong> and <strong className="text-white">Conversion</strong> events via both Pixel and CAPI.
                </p>
            </div>
        </div>
      </div>
    </div>
  )
}
