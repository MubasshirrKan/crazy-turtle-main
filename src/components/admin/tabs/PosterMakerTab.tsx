'use client'

import { useState, useEffect } from 'react'
import { 
  Wand2, 
  Image as ImageIcon, 
  Share2, 
  ChevronRight, 
  ChevronLeft,
  Layout,
  Maximize,
  Monitor,
  Smartphone,
  CheckCircle2,
  AlertCircle,
  Copy,
  Facebook,
  Instagram,
  Linkedin,
  Download,
  Loader2,
  Upload,
  Type,
  X,
  Sparkles,
  Info
} from 'lucide-react'
import { 
  AspectRatio, 
  Resolution, 
  PosterSettings, 
  PosterVersion,
  Language 
} from '@/lib/poster-maker/types'
import { generatePosters, generateCaption, analyzeStyleFromImage } from '@/lib/poster-maker/geminiService'
import { postSingleImageToFacebook } from '@/lib/poster-maker/facebookService'
import { postToInstagram } from '@/lib/poster-maker/instagramService'
import { postToLinkedIn } from '@/lib/poster-maker/linkedinService'
import { AnimatePresence, motion } from 'framer-motion'

export default function PosterMakerTab() {
  const [step, setStep] = useState(1)
  const [isGenerating, setIsGenerating] = useState(false)
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [isPosting, setIsPosting] = useState(false)
  const [generatedVersion, setGeneratedVersion] = useState<PosterVersion | null>(null)
  const [editableCaption, setEditableCaption] = useState('')
  const [selectedPlatforms, setSelectedPlatforms] = useState<string[]>(['facebook'])
  const [modal, setModal] = useState<{show: boolean, title: string, message: string, type: 'success' | 'error' | 'info'}>({
    show: false,
    title: '',
    message: '',
    type: 'success'
  })
  
  const [settings, setSettings] = useState<PosterSettings>({
    prompt: '',
    negativePrompt: 'low quality, blurry, pixelated, distorted faces, bad anatomy, overcrowding, messy text',
    styleDescription: '',
    colorTheme: 'Professional & High-Contrast',
    ratio: AspectRatio.PORTRAIT,
    resolution: Resolution.STANDARD,
    posterCount: 1,
    autoEnhance: true,
    referenceImages: [],
    socialConfigs: {
      cloudinary: {
        cloudName: 'dhwpo1sot',
        uploadPreset: 'whackachandabaj'
      }
    },
    language: Language.ENGLISH,
    styleReferenceText: '',
    extractedStylePrompt: ''
  })

  useEffect(() => {
    const fetchConfigs = async () => {
      try {
        const res = await fetch('/api/admin/settings')
        const data = await res.json()
        if (data) {
          const configs = {
            facebook: { pageId: data.fbPageId, accessToken: data.fbAccessToken },
            instagram: { userId: data.igUserId, accessToken: data.igAccessToken },
            linkedin: { personId: data.liPersonId, accessToken: data.liAccessToken },
            cloudinary: { cloudName: data.cloudinaryCloudName || 'dhwpo1sot', uploadPreset: data.cloudinaryUploadPreset || 'whackachandabaj' }
          }
          setSettings(prev => ({ ...prev, socialConfigs: configs }))
        }
      } catch (e) {
        console.error("Failed to load configs", e)
      }
    }
    fetchConfigs()
  }, [])

  const showAlert = (title: string, message: string, type: 'success' | 'error' | 'info' = 'success') => {
    setModal({ show: true, title, message, type })
  }

  const handleStyleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onloadend = async () => {
      const base64 = reader.result as string
      setSettings(prev => ({ ...prev, styleReferenceImage: base64 }))
      
      setIsAnalyzing(true)
      try {
        const stylePrompt = await analyzeStyleFromImage(base64)
        setSettings(prev => ({ ...prev, extractedStylePrompt: stylePrompt }))
        showAlert("Style Extracted", "AI has successfully analyzed the visual DNA of the reference image.", "success")
      } catch (err) {
        showAlert("Analysis Failed", "Could not analyze image style. Please try again or use text style.", "error")
      } finally {
        setIsAnalyzing(false)
      }
    }
    reader.readAsDataURL(file)
  }

  const handleGenerate = async () => {
    setIsGenerating(true)
    try {
      // Run poster generation and caption generation in parallel for speed
      const [version] = await Promise.all([
        generatePosters(settings),
        // Pre-generate a draft caption while the image is being architected
        generateCaption({ 
          id: 'temp', 
          images: [], 
          settings: { ...settings }, 
          timestamp: Date.now() 
        }, 0).then(cap => setEditableCaption(cap))
      ])

      setGeneratedVersion(version)
      setStep(2)
    } catch (error: any) {
      const parts = error.message.split(': ')
      const code = parts.length > 1 ? parts[0] : "ERR_GENERATION_FAILED"
      const detail = parts.length > 1 ? parts.slice(1).join(': ') : error.message
      showAlert(`Generation Error (${code})`, detail, "error")
    } finally {
      setIsGenerating(false)
    }
  }

  const handlePost = async () => {
    if (!generatedVersion) return
    setIsPosting(true)
    
    const results: string[] = []
    const errors: string[] = []

    try {
      const imgUrl = generatedVersion.images[0]
      
      if (selectedPlatforms.includes('facebook')) {
        if (!settings.socialConfigs.facebook?.pageId) {
            errors.push("Facebook: Credentials missing")
        } else {
            try {
              const id = await postSingleImageToFacebook(imgUrl, editableCaption, settings.socialConfigs.facebook!)
              results.push(`Facebook: Success (ID: ${id})`)
            } catch (e: any) {
              errors.push(`Facebook: ${e.message}`)
            }
        }
      }

      if (selectedPlatforms.includes('instagram')) {
        if (!settings.socialConfigs.instagram?.userId) {
            errors.push("Instagram: Credentials missing")
        } else {
            try {
              const id = await postToInstagram(imgUrl, editableCaption, settings.socialConfigs.instagram!, settings.socialConfigs.cloudinary)
              results.push(`Instagram: Success (ID: ${id})`)
            } catch (e: any) {
              errors.push(`Instagram: ${e.message}`)
            }
        }
      }

      if (selectedPlatforms.includes('linkedin')) {
        if (!settings.socialConfigs.linkedin?.personId) {
            errors.push("LinkedIn: Credentials missing")
        } else {
            try {
              const id = await postToLinkedIn(imgUrl, editableCaption, settings.socialConfigs.linkedin!)
              results.push(`LinkedIn: Success (ID: ${id})`)
            } catch (e: any) {
              errors.push(`LinkedIn: ${e.message}`)
            }
        }
      }

      if (errors.length === 0) {
          showAlert("Campaign Published", "Your content has been distributed to all selected platforms.", "success")
          setStep(1)
      } else {
          showAlert("Partial Success", `Errors encountered:\n${errors.join('\n')}`, "error")
      }
    } catch (error: any) {
      showAlert("Publishing Failed", error.message, "error")
    } finally {
      setIsPosting(false)
    }
  }

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      <AnimatePresence>
        {modal.show && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="w-full max-w-md bg-[#0A0B1A] border border-[#1A1B3A] rounded-[32px] p-8 shadow-[0_0_50px_rgba(0,0,0,0.5)] relative"
            >
              <button 
                onClick={() => setModal(prev => ({...prev, show: false}))}
                className="absolute top-6 right-6 text-[#A9ABCB] hover:text-white transition-colors"
              >
                <X size={20} />
              </button>
              
              <div className="flex flex-col items-center text-center gap-4">
                <div className={`w-16 h-16 rounded-2xl flex items-center justify-center ${
                  modal.type === 'success' ? 'bg-green-500/10 text-green-500' :
                  modal.type === 'error' ? 'bg-red-500/10 text-red-500' : 'bg-blue-500/10 text-blue-500'
                }`}>
                  {modal.type === 'success' ? <CheckCircle2 size={32} /> : 
                   modal.type === 'error' ? <AlertCircle size={32} /> : <Info size={32} />}
                </div>
                
                <h3 className="text-2xl font-bold text-white">{modal.title}</h3>
                <p className="text-[#A9ABCB] whitespace-pre-line">{modal.message}</p>
                
                <button 
                  onClick={() => setModal(prev => ({...prev, show: false}))}
                  className="w-full bg-[#1A1B3A] hover:bg-[#232545] border border-[#2d2f5a] text-white py-4 rounded-2xl font-bold transition-all mt-4"
                >
                  Dismiss
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-white">AI Poster Architect</h2>
          <p className="text-[#A9ABCB]">Generate and distribute professional social media assets.</p>
        </div>
        
        <div className="flex items-center gap-2 bg-[#0A0B1A] border border-[#1A1B3A] rounded-xl p-1">
          {[1, 2, 3].map((s) => (
            <div 
              key={s}
              className={`w-10 h-10 rounded-lg flex items-center justify-center font-bold transition-all ${
                step === s ? 'bg-[#7C5CFF] text-white' : 
                step > s ? 'bg-green-500/20 text-green-500' : 'text-[#A9ABCB]'
              }`}
            >
              {step > s ? <CheckCircle2 size={18} /> : s}
            </div>
          ))}
        </div>
      </div>

      <div className="bg-[#0A0B1A] border border-[#1A1B3A] rounded-3xl p-8 shadow-2xl min-h-[500px] flex flex-col">
        {step === 1 && (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 flex-1">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="space-y-6">
                <div className="space-y-4">
                  <label className="text-sm font-bold text-[#A9ABCB] uppercase tracking-wider flex items-center gap-2">
                    <Wand2 size={16} className="text-[#7C5CFF]" /> Content Prompt
                  </label>
                  <textarea 
                    rows={4}
                    placeholder="Describe what the poster is about..."
                    value={settings.prompt}
                    onChange={(e) => setSettings({...settings, prompt: e.target.value})}
                    className="w-full bg-[#1A1B3A] border border-[#2d2f5a] rounded-2xl px-6 py-4 text-white focus:outline-none focus:border-[#7C5CFF] resize-none text-lg placeholder:text-white/10"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-4">
                    <label className="text-sm font-bold text-[#A9ABCB] uppercase tracking-wider flex items-center gap-2">
                      <Maximize size={16} className="text-[#7C5CFF]" /> Resolution
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {[Resolution.STANDARD, Resolution.HIGH, Resolution.ULTRA].map((res) => (
                        <button
                          key={res}
                          onClick={() => setSettings({...settings, resolution: res})}
                          className={`py-3 rounded-xl border text-[10px] font-bold transition-all ${
                            settings.resolution === res 
                              ? 'bg-[#7C5CFF] border-[#7C5CFF] text-white' 
                              : 'bg-[#1A1B3A] border-[#2d2f5a] text-[#A9ABCB]'
                          }`}
                        >
                          {res}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-4">
                    <label className="text-sm font-bold text-[#A9ABCB] uppercase tracking-wider flex items-center gap-2">
                      <Layout size={16} className="text-[#7C5CFF]" /> Aspect
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {[
                        { id: AspectRatio.PORTRAIT, label: '4:5' },
                        { id: AspectRatio.SQUARE, label: '1:1' },
                        { id: AspectRatio.STORY, label: '9:16' },
                      ].map((ratio) => (
                        <button
                          key={ratio.id}
                          onClick={() => setSettings({...settings, ratio: ratio.id})}
                          className={`py-3 rounded-xl border text-[10px] font-bold transition-all ${
                            settings.ratio === ratio.id 
                              ? 'bg-[#7C5CFF] border-[#7C5CFF] text-white' 
                              : 'bg-[#1A1B3A] border-[#2d2f5a] text-[#A9ABCB]'
                          }`}
                        >
                          {ratio.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-6">
                <div className="space-y-4">
                  <label className="text-sm font-bold text-[#A9ABCB] uppercase tracking-wider flex items-center gap-2">
                    <Sparkles size={16} className="text-[#7C5CFF]" /> Design Style Guide
                  </label>
                  
                  <div className="flex flex-col gap-4">
                    {/* Image Upload */}
                    <div className="relative group h-32 bg-[#1A1B3A] border-2 border-dashed border-[#2d2f5a] hover:border-[#7C5CFF]/50 rounded-2xl transition-all overflow-hidden">
                      {isAnalyzing ? (
                        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-[#0A0B1A]/80 backdrop-blur-sm z-10">
                          <Loader2 className="animate-spin text-[#7C5CFF]" size={24} />
                          <span className="text-xs font-bold text-[#7C5CFF]">Analyzing DNA...</span>
                        </div>
                      ) : settings.styleReferenceImage ? (
                        <div className="relative w-full h-full">
                          <img src={settings.styleReferenceImage} className="w-full h-full object-cover opacity-40" alt="Style reference" />
                          <div className="absolute inset-0 flex items-center justify-center gap-3">
                            <button 
                              onClick={() => setSettings(prev => ({...prev, styleReferenceImage: '', extractedStylePrompt: ''}))}
                              className="p-2 bg-red-500/20 text-red-500 rounded-lg hover:bg-red-500 hover:text-white transition-all"
                            >
                              <X size={16} />
                            </button>
                          </div>
                        </div>
                      ) : (
                        <label className="absolute inset-0 flex flex-col items-center justify-center cursor-pointer">
                          <Upload className="mb-2 text-[#A9ABCB] group-hover:text-[#7C5CFF] transition-colors" size={24} />
                          <span className="text-[10px] font-bold text-[#A9ABCB] uppercase tracking-widest">Upload Reference Image</span>
                          <input type="file" className="hidden" accept="image/*" onChange={handleStyleImageUpload} />
                        </label>
                      )}
                    </div>

                    {/* Extracted Style Prompt View */}
                    {settings.extractedStylePrompt && (
                      <motion.div 
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        className="p-4 bg-[#7C5CFF]/10 border border-[#7C5CFF]/20 rounded-xl"
                      >
                        <div className="flex items-center gap-2 text-[10px] font-black text-[#7C5CFF] uppercase mb-2">
                          <Sparkles size={12} /> Extracted Visual DNA
                        </div>
                        <p className="text-xs text-[#A9ABCB] italic leading-relaxed">
                          "{settings.extractedStylePrompt}"
                        </p>
                      </motion.div>
                    )}

                    {/* Text Style */}
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-[10px] font-bold text-[#A9ABCB] uppercase">
                        <Type size={12} /> Or Paste Style Context
                      </div>
                      <textarea 
                        rows={2}
                        placeholder="e.g., Bauhaus industrial, 3D claymorphism, or retro synthwave..."
                        value={settings.styleReferenceText}
                        onChange={(e) => setSettings({...settings, styleReferenceText: e.target.value})}
                        className="w-full bg-[#1A1B3A] border border-[#2d2f5a] rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-[#7C5CFF] placeholder:text-white/5"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-4 mt-auto">
              <button
                onClick={handleGenerate}
                disabled={isGenerating || isAnalyzing || !settings.prompt}
                className="w-full bg-[#7C5CFF] hover:bg-[#8F6BFF] disabled:opacity-50 disabled:cursor-not-allowed text-white py-5 rounded-2xl font-bold text-lg flex items-center justify-center gap-3 transition-all shadow-xl shadow-[#7C5CFF]/20 active:scale-[0.98]"
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="animate-spin" />
                    Architecting Your Vision...
                  </>
                ) : (
                  <>
                    <Wand2 size={20} />
                    Generate Masterpiece
                  </>
                )}
              </button>
            </div>
          </div>
        )}

        {step === 2 && generatedVersion && (
          <div className="space-y-8 animate-in fade-in slide-in-from-right-4 duration-500 flex-1">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 h-full">
              <div className="relative group rounded-2xl overflow-hidden border border-[#1A1B3A] bg-black h-[400px]">
                <img 
                  src={generatedVersion.images[0]} 
                  className="w-full h-full object-contain"
                  alt="Generated poster" 
                />
                <div className="absolute top-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <a 
                    href={generatedVersion.images[0]} 
                    download="poster.png"
                    className="p-2 bg-black/60 backdrop-blur-md rounded-lg text-white hover:text-[#7C5CFF]"
                  >
                    <Download size={20} />
                  </a>
                </div>
              </div>

              <div className="space-y-6 flex flex-col">
                <div className="space-y-2 flex-1">
                  <label className="text-sm font-bold text-[#A9ABCB] uppercase tracking-wider flex items-center justify-between">
                    <span>Generated Caption</span>
                    <button 
                      onClick={() => {
                        navigator.clipboard.writeText(editableCaption)
                        showAlert("Copied", "Caption copied to clipboard", "info")
                      }}
                      className="text-[#7C5CFF] hover:text-[#8F6BFF] flex items-center gap-1 normal-case text-xs font-bold"
                    >
                      <Copy size={14} /> Copy
                    </button>
                  </label>
                  <textarea 
                    rows={10}
                    value={editableCaption}
                    onChange={(e) => setEditableCaption(e.target.value)}
                    className="w-full h-full bg-[#1A1B3A] border border-[#2d2f5a] rounded-2xl px-6 py-4 text-white focus:outline-none focus:border-[#7C5CFF] resize-none text-sm leading-relaxed"
                  />
                </div>

                <div className="flex gap-4 pt-4">
                  <button
                    onClick={() => setStep(1)}
                    className="flex-1 bg-[#1A1B3A] border border-[#2d2f5a] text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-[#232545] transition-all"
                  >
                    <ChevronLeft size={20} /> Back
                  </button>
                  <button
                    onClick={() => setStep(3)}
                    className="flex-[2] bg-[#7C5CFF] text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-[#8F6BFF] transition-all shadow-xl shadow-[#7C5CFF]/20"
                  >
                    Next Step <ChevronRight size={20} />
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-8 animate-in fade-in slide-in-from-right-4 duration-500 flex-1 flex flex-col justify-center">
            <div className="text-center space-y-4 mb-8">
              <div className="w-20 h-20 bg-green-500/10 rounded-full flex items-center justify-center mx-auto text-green-500 border border-green-500/20 shadow-[0_0_20px_rgba(34,197,94,0.1)]">
                <Share2 size={40} />
              </div>
              <h3 className="text-2xl font-bold text-white tracking-tight">Final Step: Distribution</h3>
              <p className="text-[#A9ABCB]">Choose where you want to publish your design.</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-2xl mx-auto w-full">
              {[
                { id: 'facebook', label: 'Facebook', icon: Facebook, color: 'bg-[#1877F2]' },
                { id: 'instagram', label: 'Instagram', icon: Instagram, color: 'bg-gradient-to-tr from-[#f09433] via-[#e6683c] to-[#bc1888]' },
                { id: 'linkedin', label: 'LinkedIn', icon: Linkedin, color: 'bg-[#0077b5]' },
              ].map((platform) => (
                <button
                  key={platform.id}
                  onClick={() => {
                    setSelectedPlatforms(prev => 
                      prev.includes(platform.id) 
                        ? prev.filter(p => p !== platform.id) 
                        : [...prev, platform.id]
                    )
                  }}
                  className={`relative flex flex-col items-center justify-center p-8 rounded-3xl border transition-all ${
                    selectedPlatforms.includes(platform.id)
                      ? 'border-[#7C5CFF] bg-[#7C5CFF]/10'
                      : 'border-[#2d2f5a] bg-[#1A1B3A] grayscale'
                  }`}
                >
                  <div className={`w-12 h-12 ${platform.color} rounded-2xl flex items-center justify-center text-white mb-4 shadow-lg`}>
                    <platform.icon size={24} />
                  </div>
                  <span className="font-bold text-white">{platform.label}</span>
                  
                  {selectedPlatforms.includes(platform.id) && (
                    <div className="absolute top-3 right-3 text-[#7C5CFF]">
                      <CheckCircle2 size={20} fill="currentColor" className="text-[#0A0B1A]" />
                    </div>
                  )}
                </button>
              ))}
            </div>

            <div className="max-w-2xl mx-auto w-full pt-8 space-y-4">
              <button
                onClick={handlePost}
                disabled={isPosting || selectedPlatforms.length === 0}
                className="w-full bg-[#7C5CFF] hover:bg-[#8F6BFF] disabled:opacity-50 text-white py-5 rounded-2xl font-bold text-lg flex items-center justify-center gap-3 transition-all shadow-xl shadow-[#7C5CFF]/20"
              >
                {isPosting ? (
                  <>
                    <Loader2 className="animate-spin w-6 h-6" />
                    Distributing to Socials...
                  </>
                ) : (
                  <>
                    <Share2 size={20} />
                    Publish to {selectedPlatforms.length} {selectedPlatforms.length === 1 ? 'Platform' : 'Platforms'}
                  </>
                )}
              </button>
              
              <button
                onClick={() => setStep(2)}
                disabled={isPosting}
                className="w-full text-[#A9ABCB] hover:text-white transition-colors py-2 text-sm font-medium"
              >
                Go back to refine design
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="bg-[#1A1B3A] border border-[#2d2f5a] rounded-2xl p-6 flex items-start gap-4">
        <div className="p-3 bg-blue-500/10 rounded-xl text-blue-400">
          <AlertCircle size={24} />
        </div>
        <div>
          <h4 className="font-bold text-white mb-1">Configuration Note</h4>
          <p className="text-sm text-[#A9ABCB] leading-relaxed text-balance">
            Ensure your social credentials (Facebook Token, Cloudinary, etc.) are correctly configured in the <strong>Social Connections</strong> section. Instagram posting requires active Cloudinary hosting for temporary asset storage.
          </p>
        </div>
      </div>
    </div>
  )
}
