"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import {
  ArrowRight, CheckCircle2, Star, Clock, Shield, Zap,
  TrendingUp, Target, Users, Award, ChevronDown, ChevronUp,
  Filter, Globe, Smartphone, BarChart3, RefreshCw, Layers
} from "lucide-react";
import { useState, useEffect } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import FloatingBookButton from "@/components/FloatingBookButton";
import { trackCustomPixelEvent, sendCapiEvent } from "@/lib/meta-tracking";

const BOOK_LINK = "/book?service=s1&direct=true";

const fadeUp = {
  hidden: { opacity: 0, y: 40 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.7 } }
};

const TESTIMONIALS = [
  {
    name: "Mark Chen",
    title: "VP of Marketing",
    company: "TechBoost Inc.",
    location: "San Francisco, CA — USA",
    flag: "🇺🇸",
    avatar: "MC",
    rating: 5,
    result: "290% more qualified leads",
    quote: "We were running aggressive paid search campaigns but our landing page was killing conversions. Crazy Turtle rebuilt it from scratch in 5 days — structured for the specific intent of each ad set. Our qualified lead volume jumped 290% with the same ad spend. One of the best ROI decisions we've made this year."
  },
  {
    name: "Sophie Williams",
    title: "Founder",
    company: "Lux Skincare Co.",
    location: "London — United Kingdom",
    flag: "🇬🇧",
    avatar: "SW",
    rating: 5,
    result: "2.4× ROAS within 30 days",
    quote: "Our Meta ads were performing decently but our landing page was generic — no real connection to our audience. The page Crazy Turtle designed speaks directly to our customers' pain points and desires. ROAS went from 1.1× to 2.4× in under a month. The copy and trust-signal layout made all the difference."
  },
  {
    name: "Faisal Al-Rashid",
    title: "CEO",
    company: "PropConnect",
    location: "Dubai — UAE",
    flag: "🇦🇪",
    avatar: "FA",
    rating: 5,
    result: "Doubled consultation bookings",
    quote: "Property enquiries from our digital campaigns were far below potential. Crazy Turtle designed a high-converting landing page that communicates our value proposition clearly and drives visitors to book. Consultation bookings doubled within two weeks of the new page going live. Excellent, professional work."
  }
];

const DELIVERABLES = [
  { icon: Layers, title: "Custom Conversion Architecture", desc: "Every section engineered for a specific psychological purpose — awareness, trust, desire, action." },
  { icon: Smartphone, title: "Fully Mobile Optimised", desc: "60%+ of your traffic is mobile. Your page is built mobile-first, tested across all screen sizes." },
  { icon: Zap, title: "Sub-3 Second Load Speed", desc: "Speed is a conversion factor. We optimise every asset so your page loads lightning fast." },
  { icon: Target, title: "Conversion Copywriting", desc: "Persuasive, benefit-focused copy written to speak directly to your ideal customer's pain points." },
  { icon: BarChart3, title: "Analytics & Tracking Setup", desc: "Google Analytics 4, Meta Pixel, and conversion events installed and verified on launch." },
  { icon: Globe, title: "Platform Integration", desc: "Built on Shopify, Webflow, WordPress, or ClickFunnels — whatever fits your stack." },
  { icon: RefreshCw, title: "2 Rounds of Revisions", desc: "We collaborate until you're 100% satisfied. Two full revision cycles included." },
  { icon: Shield, title: "30-Day Post-Launch Support", desc: "We monitor performance and fix any issues for 30 days after launch. No extra charge." }
];

const PROCESS_STEPS = [
  { number: "01", title: "Discovery Call", duration: "Day 1", desc: "We learn your offer, audience, and goals. No templates — every page is built around your specific customer." },
  { number: "02", title: "Strategy & Wireframe", duration: "Day 2", desc: "We map the entire page structure using proven conversion frameworks before a single line of code is written." },
  { number: "03", title: "Design & Build", duration: "Days 3–5", desc: "Your page is designed, developed, and tested. Copy, layout, and visuals are all conversion-optimised." },
  { number: "04", title: "Review & Launch", duration: "Days 6–7", desc: "You review, we refine. Once approved, we handle deployment, tracking setup, and speed optimisation." }
];

const FAQS = [
  { q: "What platforms do you build on?", a: "We build on Shopify, Webflow, WordPress, and ClickFunnels. We recommend Webflow for standalone pages and Shopify for e-commerce landing pages. If you use a different platform, reach out and we'll advise." },
  { q: "Do I need to provide copy and images?", a: "No. We handle copywriting as part of the service. We ask you questions about your offer and audience, then write persuasive, conversion-focused copy. For images, we use professional stock or your own brand assets — your choice." },
  { q: "How is a landing page different from a website?", a: "A landing page has one goal: convert visitors. Unlike a website with navigation and multiple pages, a landing page removes all distractions and guides the visitor toward a single action. That focus is what makes them convert 3–5× better than standard web pages for paid traffic." },
  { q: "What if I'm not happy with the result?", a: "You get two full rounds of revisions — we work until you love it. In the unlikely event you're still not satisfied, we offer a full refund. We've never had to issue one, but the guarantee exists because we stand behind our work." },
  { q: "Can you improve my existing landing page?", a: "Absolutely. We can audit and redesign an existing page rather than building from scratch. Book a call and we'll assess your current page for free." },
  { q: "What's included in the $800–$1,800 range?", a: "The investment depends on complexity: number of sections, integrations required, and the platform. A Webflow page starts at $800. A complex ClickFunnels funnel with custom integrations is at the higher end. You'll receive a fixed quote after the discovery call — no surprises." }
];

function FAQItem({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border border-white/10 rounded-2xl overflow-hidden cursor-pointer hover:border-[var(--color-primary)]/40 transition-colors duration-300" onClick={() => setOpen(!open)}>
      <div className="flex items-center justify-between p-6 md:p-8">
        <h4 className="text-base md:text-lg font-semibold text-white pr-4">{q}</h4>
        {open ? <ChevronUp size={20} className="text-[var(--color-primary)] shrink-0" /> : <ChevronDown size={20} className="text-white/50 shrink-0" />}
      </div>
      {open && <div className="px-6 md:px-8 pb-6 md:pb-8 text-[var(--color-text-muted)] leading-relaxed">{a}</div>}
    </div>
  );
}

export default function ConversionLandingPageSalesPage() {
  useEffect(() => {
    trackCustomPixelEvent("conversion_landing_page_visit", { page: "conversion_landing_page" });
    sendCapiEvent("conversion_landing_page_visit", {}, { page: "conversion_landing_page", content_name: "Conversion Landing Page Service" });
  }, []);

  return (
    <main className="bg-[#05060F] min-h-screen text-white w-full relative overflow-x-hidden">
      <Navbar />
      <FloatingBookButton href={BOOK_LINK} label="Book a Free Strategy Call" />

      <div className="fixed top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-[var(--color-primary)]/8 blur-[200px] rounded-full pointer-events-none z-0" />
      <div className="fixed top-1/2 right-0 w-[500px] h-[500px] bg-[var(--color-glow-pink)]/5 blur-[200px] rounded-full pointer-events-none z-0" />

      {/* ── HERO ── */}
      <section className="relative z-10 pt-28 md:pt-36 pb-20 px-6 md:px-12 max-w-[1200px] mx-auto">
        <motion.div variants={fadeUp} initial="hidden" animate="visible">
          <div className="inline-flex items-center gap-2 bg-[var(--color-primary)]/10 border border-[var(--color-primary)]/20 rounded-full px-4 py-2 text-sm text-[var(--color-primary)] font-semibold tracking-wide mb-8">
            <Zap size={14} />
            DELIVERED IN 4–7 BUSINESS DAYS · WORLDWIDE
          </div>
        </motion.div>

        <motion.h1 variants={fadeUp} initial="hidden" animate="visible" transition={{ delay: 0.1 }}
          className="text-4xl md:text-6xl lg:text-7xl font-black text-white tracking-tighter leading-[1.05] mb-6 max-w-5xl">
          Turn Ad Clicks Into{" "}
          <span className="text-sweep-glow text-transparent bg-clip-text">Paying Customers</span>{" "}
          With a Page Built to Convert
        </motion.h1>

        <motion.p variants={fadeUp} initial="hidden" animate="visible" transition={{ delay: 0.2 }}
          className="text-lg md:text-2xl text-[var(--color-text-muted)] max-w-3xl mb-10 font-light leading-relaxed">
          We design and build high-converting landing pages for businesses running paid ads — on Shopify, Webflow, WordPress, or ClickFunnels. Delivered in 4–7 days.
        </motion.p>

        <motion.div variants={fadeUp} initial="hidden" animate="visible" transition={{ delay: 0.3 }}
          className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
          <Link href={BOOK_LINK}
            className="inline-flex items-center gap-3 bg-[var(--color-primary)] hover:bg-[var(--color-primary-highlight)] text-white font-bold text-lg px-10 py-5 rounded-full shadow-[0_0_40px_rgba(124,92,255,0.4)] hover:shadow-[0_0_60px_rgba(124,92,255,0.6)] hover:-translate-y-1 transition-all duration-300 group">
            Book Your Free Strategy Call
            <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
          </Link>
          <div className="flex items-center gap-2 text-sm text-[var(--color-text-muted)]">
            <Shield size={16} className="text-[var(--color-primary)]" />
            <span>No obligation · Free call · Results guaranteed</span>
          </div>
        </motion.div>

        <motion.div variants={fadeUp} initial="hidden" animate="visible" transition={{ delay: 0.4 }}
          className="mt-14 flex flex-wrap gap-8 md:gap-12">
          {[
            { stat: "150+", label: "Landing Pages Delivered" },
            { stat: "340%", label: "Avg. Conversion Lift" },
            { stat: "4–7", label: "Days to Live" },
            { stat: "100%", label: "Satisfaction Guaranteed" }
          ].map((item, i) => (
            <div key={i}>
              <p className="text-3xl md:text-4xl font-black text-white">{item.stat}</p>
              <p className="text-sm text-[var(--color-text-muted)] font-light mt-1">{item.label}</p>
            </div>
          ))}
        </motion.div>
      </section>

      {/* ── PROBLEM ── */}
      <section className="relative z-10 py-20 px-6 md:px-12">
        <div className="max-w-[1000px] mx-auto bg-white/5 backdrop-blur-xl border border-white/10 rounded-[32px] p-10 md:p-16">
          <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.7 }}>
            <h2 className="text-3xl md:text-5xl font-black text-white tracking-tight mb-8">
              Your ads are working. <span className="text-[var(--color-glow-pink)]">Your page isn't.</span>
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {[
                "Visitors bounce within seconds because nothing speaks to their specific problem",
                "Your page looks like a brochure, not a sales machine built to convert",
                "There's no clear reason to act now — no urgency, no compelling offer",
                "You're losing 90%+ of your ad spend to a page that wasn't designed to close"
              ].map((pain, i) => (
                <div key={i} className="flex items-start gap-3 text-[var(--color-text-muted)]">
                  <span className="w-2 h-2 rounded-full bg-[var(--color-glow-pink)] mt-2 shrink-0" />
                  <span className="leading-relaxed">{pain}</span>
                </div>
              ))}
            </div>
            <p className="text-white/70 mt-8 font-light leading-relaxed">
              A professionally built, conversion-focused landing page changes everything. It's not about aesthetics — it's engineering a journey that makes saying <em>yes</em> the obvious choice.
            </p>
          </motion.div>
        </div>
      </section>

      {/* ── DELIVERABLES ── */}
      <section className="relative z-10 py-24 px-6 md:px-12 max-w-[1400px] mx-auto">
        <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.7 }} className="text-center mb-16">
          <h2 className="text-3xl md:text-5xl font-black text-white tracking-tight mb-4">
            Everything Included, <span className="text-sweep-glow text-transparent bg-clip-text">Zero Extras</span>
          </h2>
          <p className="text-[var(--color-text-muted)] text-lg max-w-2xl mx-auto font-light">One fixed investment. Every element required for a high-converting page, included.</p>
        </motion.div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {DELIVERABLES.map((item, i) => {
            const Icon = item.icon;
            return (
              <motion.div key={i} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.5, delay: i * 0.07 }}
                className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-[20px] p-6 hover:border-[var(--color-primary)]/40 hover:-translate-y-1 transition-all duration-300 group">
                <div className="w-12 h-12 rounded-xl bg-[var(--color-primary)]/10 border border-[var(--color-primary)]/20 flex items-center justify-center mb-4 group-hover:bg-[var(--color-primary)]/20 transition-colors">
                  <Icon size={22} className="text-[var(--color-primary)]" />
                </div>
                <h3 className="text-white font-bold mb-2 leading-snug">{item.title}</h3>
                <p className="text-[var(--color-text-muted)] text-sm leading-relaxed">{item.desc}</p>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* ── PROCESS ── */}
      <section className="relative z-10 py-24 px-6 md:px-12 max-w-[1200px] mx-auto">
        <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.7 }} className="text-center mb-16">
          <h2 className="text-3xl md:text-5xl font-black text-white tracking-tight mb-4">
            From Strategy to Live in <span className="text-sweep-glow text-transparent bg-clip-text">7 Days</span>
          </h2>
          <p className="text-[var(--color-text-muted)] text-lg font-light">A clear, fast process with zero ambiguity.</p>
        </motion.div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {PROCESS_STEPS.map((step, i) => (
            <motion.div key={i} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.5, delay: i * 0.1 }}
              className="relative bg-white/5 border border-white/10 rounded-[24px] p-8">
              <div className="text-5xl font-black text-[var(--color-primary)]/20 mb-4 leading-none">{step.number}</div>
              <div className="text-xs font-bold text-[var(--color-primary)] tracking-widest uppercase mb-3">{step.duration}</div>
              <h3 className="text-white font-bold text-lg mb-3">{step.title}</h3>
              <p className="text-[var(--color-text-muted)] text-sm leading-relaxed">{step.desc}</p>
              {i < PROCESS_STEPS.length - 1 && <div className="hidden lg:block absolute top-1/2 -right-3 w-6 h-0.5 bg-[var(--color-primary)]/30" />}
            </motion.div>
          ))}
        </div>
      </section>

      {/* ── TESTIMONIALS ── */}
      <section className="relative z-10 py-24 px-6 md:px-12">
        <div className="max-w-[1400px] mx-auto">
          <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.7 }} className="text-center mb-16">
            <h2 className="text-3xl md:text-5xl font-black text-white tracking-tight mb-4">
              Real Results from <span className="text-sweep-glow text-transparent bg-clip-text">Clients Worldwide</span>
            </h2>
            <p className="text-[var(--color-text-muted)] text-lg font-light">Not theory. Actual outcomes from real businesses across the globe.</p>
          </motion.div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {TESTIMONIALS.map((t, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6, delay: i * 0.1 }}
                className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-[28px] p-8 flex flex-col hover:border-[var(--color-primary)]/30 transition-colors duration-300">
                <div className="flex gap-1 mb-6">
                  {Array.from({ length: t.rating }).map((_, s) => (
                    <Star key={s} size={16} className="text-[var(--color-glow-warm)] fill-[var(--color-glow-warm)]" />
                  ))}
                </div>
                <div className="inline-flex items-center gap-2 bg-[var(--color-primary)]/10 border border-[var(--color-primary)]/20 rounded-full px-4 py-2 text-sm text-[var(--color-primary)] font-bold mb-6 w-fit">
                  <TrendingUp size={14} />
                  {t.result}
                </div>
                <p className="text-[var(--color-text-muted)] leading-relaxed mb-8 flex-grow italic">"{t.quote}"</p>
                <div className="flex items-center gap-4 pt-6 border-t border-white/10">
                  <div className="w-12 h-12 rounded-full bg-[var(--color-primary)]/20 border border-[var(--color-primary)]/30 flex items-center justify-center text-[var(--color-primary)] font-black text-sm">
                    {t.avatar}
                  </div>
                  <div>
                    <p className="text-white font-bold text-sm">{t.name}</p>
                    <p className="text-[var(--color-text-muted)] text-xs">{t.title} · {t.company}</p>
                    <p className="text-[var(--color-text-muted)] text-xs">{t.flag} {t.location}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── PRICING ── */}
      <section className="relative z-10 py-24 px-6 md:px-12">
        <div className="max-w-[900px] mx-auto">
          <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.7 }}
            className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-[40px] p-10 md:p-16 text-center relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-[var(--color-primary)]/10 to-transparent pointer-events-none" />
            <div className="relative z-10">
              <div className="inline-flex items-center gap-2 bg-[var(--color-primary)]/10 border border-[var(--color-primary)]/20 rounded-full px-4 py-2 text-sm text-[var(--color-primary)] font-semibold tracking-wide mb-8">
                <Award size={14} />
                TRANSPARENT PRICING · NO HIDDEN FEES
              </div>
              <h2 className="text-4xl md:text-5xl font-black text-white tracking-tight mb-4">
                Starting from <span className="text-sweep-glow text-transparent bg-clip-text">$800 USD</span>
              </h2>
              <p className="text-[var(--color-text-muted)] text-lg mb-10 font-light max-w-xl mx-auto">
                Fixed-price delivery. No hourly surprises. Investment typically $800–$1,800 USD depending on complexity — confirmed before work begins.
              </p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-12 text-left">
                {[
                  { label: "Delivery Time", value: "4–7 Business Days" },
                  { label: "Revisions Included", value: "2 Full Rounds" },
                  { label: "Post-Launch Support", value: "30 Days Free" }
                ].map((item, i) => (
                  <div key={i} className="bg-white/5 border border-white/10 rounded-2xl p-5">
                    <p className="text-xs text-[var(--color-text-muted)] uppercase tracking-wider font-semibold mb-2">{item.label}</p>
                    <p className="text-white font-bold">{item.value}</p>
                  </div>
                ))}
              </div>
              <div className="flex items-center justify-center gap-3 mb-8 text-sm text-[var(--color-text-muted)]">
                <CheckCircle2 size={16} className="text-green-400" />
                <span>Satisfaction guarantee — love it or we make it right</span>
              </div>
              <Link href={BOOK_LINK}
                className="inline-flex items-center gap-3 bg-[var(--color-primary)] hover:bg-[var(--color-primary-highlight)] text-white font-bold text-lg px-12 py-5 rounded-full shadow-[0_0_40px_rgba(124,92,255,0.4)] hover:shadow-[0_0_60px_rgba(124,92,255,0.6)] hover:-translate-y-1 transition-all duration-300 group">
                Book Your Free Strategy Call
                <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
              </Link>
              <p className="text-xs text-white/40 mt-4">Free 30-min call · No commitment required</p>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ── FAQ ── */}
      <section className="relative z-10 py-24 px-6 md:px-12 max-w-[900px] mx-auto">
        <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.7 }} className="text-center mb-14">
          <h2 className="text-3xl md:text-5xl font-black text-white tracking-tight mb-4">
            Frequently Asked <span className="text-sweep-glow text-transparent bg-clip-text">Questions</span>
          </h2>
        </motion.div>
        <div className="space-y-4">
          {FAQS.map((faq, i) => (
            <motion.div key={i} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.4, delay: i * 0.06 }}>
              <FAQItem q={faq.q} a={faq.a} />
            </motion.div>
          ))}
        </div>
      </section>

      {/* ── FINAL CTA ── */}
      <section className="relative z-10 py-32 px-6 pb-40">
        <div className="max-w-[1000px] mx-auto">
          <motion.div initial={{ opacity: 0, y: 50 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.8 }}
            className="relative bg-white/5 backdrop-blur-xl border border-white/10 rounded-[40px] p-12 md:p-20 text-center overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-r from-[var(--color-primary)]/15 via-[var(--color-glow-pink)]/8 to-[var(--color-primary)]/15 pointer-events-none" />
            <div className="relative z-10">
              <div className="flex items-center justify-center gap-2 text-sm text-[var(--color-text-muted)] mb-8">
                <div className="flex -space-x-2">
                  {["🇺🇸", "🇬🇧", "🇦🇪"].map((f, i) => (
                    <div key={i} className="w-8 h-8 rounded-full bg-[var(--color-primary)]/20 border border-[var(--color-primary)]/30 flex items-center justify-center text-sm">{f}</div>
                  ))}
                </div>
                <span>Trusted by 150+ businesses across the globe</span>
              </div>
              <h2 className="text-4xl md:text-6xl font-black text-white tracking-tight mb-6">
                Ready to Stop Wasting<br /><span className="text-sweep-glow text-transparent bg-clip-text">Ad Budget?</span>
              </h2>
              <p className="text-[var(--color-text-muted)] text-lg md:text-xl max-w-2xl mx-auto mb-12 font-light leading-relaxed">
                Book a free 30-minute strategy call. We'll audit your current page, identify conversion leaks, and give you a clear plan — whether you hire us or not.
              </p>
              <Link href={BOOK_LINK}
                className="inline-flex items-center gap-4 bg-[var(--color-primary)] hover:bg-[var(--color-primary-highlight)] text-white font-bold text-xl px-14 py-6 rounded-full shadow-[0_0_50px_rgba(124,92,255,0.5)] hover:shadow-[0_0_70px_rgba(124,92,255,0.7)] hover:-translate-y-2 transition-all duration-300 group">
                Book Now — It's Free
                <ArrowRight size={24} className="group-hover:translate-x-2 transition-transform" />
              </Link>
              <div className="flex flex-wrap items-center justify-center gap-6 mt-8 text-sm text-[var(--color-text-muted)]">
                <div className="flex items-center gap-2"><Clock size={14} className="text-[var(--color-primary)]" /> 30 min call, no fluff</div>
                <div className="flex items-center gap-2"><Shield size={14} className="text-[var(--color-primary)]" /> 100% satisfaction guaranteed</div>
                <div className="flex items-center gap-2"><Users size={14} className="text-[var(--color-primary)]" /> Limited spots per month</div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      <Footer />
    </main>
  );
}
