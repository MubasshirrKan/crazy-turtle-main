'use client'
import { useState, useEffect } from 'react'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'

export default function PrivacyPage() {
  const [content, setContent] = useState('')
  const fallback = "<h1>Privacy Policy</h1><p>Last Updated: April 2026</p><p>Welcome to Crazy Turtle ('we,' 'our,' or 'us'). We are committed to protecting your privacy.</p><h2>1. Information We Collect</h2><p>We collect information you provide directly to us when you request a meeting or use our AI services, including your name, email, and social media configuration details.</p><h2>2. Use of AI and Third Parties</h2><p>Our 'AI Poster Architect' uses Google Gemini. Prompts are shared with Google for content generation. We also integrate with Facebook, Instagram, LinkedIn, and Cloudinary to facilitate asset distribution.</p><h2>3. Data Security</h2><p>We implement industry-standard security measures to protect your tokens and personal information.</p>";

  useEffect(() => {
    fetch('/api/frontend')
      .then(r => r.json())
      .then(d => setContent(d.settings?.privacyPolicy || fallback))
      .catch(() => setContent(fallback))
  }, [])
  return (
    <main className="bg-[#05060F] min-h-screen text-white">
      <Navbar />
      <div className="max-w-4xl mx-auto px-6 py-32">
        <h1 className="text-4xl md:text-5xl font-bold mb-10 text-[#7C5CFF]">Privacy Policy</h1>
        <div className="prose prose-invert prose-purple max-w-none text-white/80 leading-relaxed" dangerouslySetInnerHTML={{ __html: content }} />
      </div>
      <Footer />
    </main>
  )
}
