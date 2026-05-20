'use client'
import { useState, useEffect } from 'react'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'

export default function TermsPage() {
  const [content, setContent] = useState('')
  const fallback = "<h1>Terms and Conditions</h1><p>By using Crazy Turtle services, you agree to these terms.</p><h2>1. Creative Services</h2><p>Crazy Turtle provides 360-degree marketing consultation. All AI-generated assets are provided 'as-is' based on user prompts.</p><h2>2. Social Media Distribution</h2><p>You are responsible for ensuring that content published via our platform complies with the terms of Facebook, Instagram, and LinkedIn.</p><h2>3. Limitation of Liability</h2><p>Crazy Turtle is not liable for any account restrictions or content takedowns by third-party social networks.</p>";

  useEffect(() => {
    fetch('/api/frontend')
      .then(r => r.json())
      .then(d => setContent(d.settings?.termsConditions || fallback))
      .catch(() => setContent(fallback))
  }, [])
  return (
    <main className="bg-[#05060F] min-h-screen text-white">
      <Navbar />
      <div className="max-w-4xl mx-auto px-6 py-32">
        <h1 className="text-4xl md:text-5xl font-bold mb-10 text-[#7C5CFF]">Terms & Conditions</h1>
        <div className="prose prose-invert prose-purple max-w-none text-white/80 leading-relaxed" dangerouslySetInnerHTML={{ __html: content }} />
      </div>
      <Footer />
    </main>
  )
}
