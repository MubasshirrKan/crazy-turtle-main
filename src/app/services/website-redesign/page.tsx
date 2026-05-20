"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import {
  ArrowRight, CheckCircle2, Star, Clock, Shield, Zap,
  TrendingUp, Layout, Users, Award, ChevronDown, ChevronUp,
  Eye, Smartphone, Search, BarChart3, GitMerge, Layers, RefreshCw, Gauge
} from "lucide-react";
import { useState, useEffect } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import FloatingBookButton from "@/components/FloatingBookButton";
import { trackCustomPixelEvent, sendCapiEvent } from "@/lib/meta-tracking";

const BOOK_LINK = "/book?service=s3&direct=true";

const fadeUp = {
  hidden: { opacity: 0, y: 40 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.7 } }
};

const TESTIMONIALS = [
  {
    name: "Rafiqul Islam",
    title: "Managing Director",
    company: "Intech Solutions Ltd",
    rating: 5,
    result: "247% increase in consultation bookings",
    quote: "In professional services, your website is your first impression. Ours was losing us clients before we even spoke to them. The redesign Crazy Turtle delivered is sophisticated, authoritative, and built to convert visitors into consultation bookings. We saw a 247% increase in online bookings within 45 days of launching the new site."
  },
  {
    name: "Sadia Rahman",
    title: "Head of Operations",
    company: "Shohoz Digital",
    rating: 5,
    result: "300% more online enquiries",
    quote: "Our old website was embarrassing — it looked like it was from 2012 and clients were telling us they nearly didn't reach out because of it. Crazy Turtle rebuilt everything in 12 days. The new site is stunning, lightning fast, and our online enquiries have tripled. The booking form integration alone has transformed how we operate."
  },
  {
    name: "Tanvir Ahmed",
    title: "Founder",
    company: "Maya Technologies",
    rating: 5,
    result: "Page speed 10× faster, leads tripled",
    quote: "Our WordPress site was painfully slow — 14 seconds to load on mobile. Crazy Turtle migrated us to a fully optimised stack, rebuilt the design to be conversion-focused, and added proper lead capture throughout. Load time dropped to 1.1 seconds. Our monthly leads tripled within the first 30 days. Incredible ROI."
  }
];

const DELIVERABLES = [
  { icon: Eye, title: "Modern UI/UX Design", desc: "A complete visual overhaul using current design standards — clean, premium, and on-brand for your industry." },
  { icon: Smartphone, title: "Mobile-First Rebuild", desc: "Your new site is built for mobile performance first, with a flawless experience across all devices and screen sizes." },
  { icon: Gauge, title: "Performance Optimisation", desc: "Sub-2 second load times. Core Web Vitals optimised. Fast sites rank higher and convert better." },
  { icon: Search, title: "On-Page SEO Setup", desc: "Meta tags, structured data, site architecture, and XML sitemap configured for maximum search visibility." },
  { icon: GitMerge, title: "Lead Generation Integration", desc: "Smart contact forms, calendar booking, live chat, and lead capture optimised for your conversion goals." },
  { icon: BarChart3, title: "Analytics & Tracking", desc: "Google Analytics 4, Search Console, Meta Pixel, and conversion events fully installed and verified." },
  { icon: Layers, title: "CMS Training & Handover", desc: "We train your team to manage content themselves. You own the site. No ongoing dependency on us." },
  { icon: RefreshCw, title: "30-Day Post-Launch Support", desc: "We monitor, fix bugs, and optimise for 30 days post-launch — no additional charge." }
];

const PROCESS_STEPS = [
  {
    number: "01",
    title: "Discovery & Audit",
    duration: "Days 1–2",
    desc: "We audit your existing site for performance, UX issues, and missed opportunities. We define your new site's goals, structure, and conversion targets."
  },
  {
    number: "02",
    title: "Design & Content",
    duration: "Days 3–6",
    desc: "New visual design is created and approved. Content is restructured, copy refined, and all pages mapped to specific conversion goals."
  },
  {
    number: "03",
    title: "Build & Integrate",
    duration: "Days 7–10",
    desc: "Your new site is built on your chosen platform with all integrations: forms, booking, CRM, analytics, and social media connections."
  },
  {
    number: "04",
    title: "Review, Launch & Monitor",
    duration: "Days 11–14",
    desc: "Full testing across devices. Your approval. Clean launch with traffic redirects. 30 days of monitoring and optimisation included."
  }
];

const FAQS = [
  {
    q: "Will I lose my Google ranking if we redesign?",
    a: "Not if done correctly. We handle all URL redirects (301 redirects), maintain your existing URL structure where possible, and implement proper on-page SEO from day one. We've never had a client lose significant ranking from a redesign we handled. In most cases, rankings improve within 60–90 days due to the improved page speed and site structure."
  },
  {
    q: "What platforms do you redesign on?",
    a: "We work primarily on WordPress (with Elementor or custom themes), Webflow, and Shopify. If you're currently on an outdated platform, we may recommend migrating to a better one as part of the redesign — we'll advise based on your needs and future growth plans."
  },
  {
    q: "Can I keep my existing content?",
    a: "Yes. We can migrate your existing content, pages, and blog posts into the new design. We'll review all content during the audit phase and identify what to keep, update, or retire based on your goals and SEO performance."
  },
  {
    q: "Do you write new copy for the redesign?",
    a: "Copywriting is available as an add-on. Our base package includes restructuring and refining your existing copy for conversion. If you want full copy rewrites for your core pages, we can include that — just mention it on the strategy call."
  },
  {
    q: "How much input do I have in the design?",
    a: "As much or as little as you want. We'll share design concepts for your feedback before building anything. You get two full rounds of revisions on the design and one round on the built site. We want you to love it — and we keep working until you do."
  },
  {
    q: "What does the pricing range depend on?",
    a: "Scope and complexity. A 5-page brochure site for a service business starts at $1,500 USD. A complex multi-department site with custom functionality, e-commerce integration, membership areas, or large content migration sits at the higher end. You'll receive a fixed quote on the strategy call — typically within 24 hours."
  }
];

function FAQItem({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div
      className="border border-white/10 rounded-2xl overflow-hidden cursor-pointer hover:border-[var(--color-primary)]/40 transition-colors duration-300"
      onClick={() => setOpen(!open)}
    >
      <div className="flex items-center justify-between p-6 md:p-8">
        <h4 className="text-base md:text-lg font-semibold text-white pr-4">{q}</h4>
        {open ? <ChevronUp size={20} className="text-[var(--color-primary)] shrink-0" /> : <ChevronDown size={20} className="text-white/50 shrink-0" />}
      </div>
      {open && (
        <div className="px-6 md:px-8 pb-6 md:pb-8 text-[var(--color-text-muted)] leading-relaxed">
          {a}
        </div>
      )}
    </div>
  );
}

export default function WebsiteRedesignSalesPage() {
  useEffect(() => {
    trackCustomPixelEvent("website_redesign_visit", { page: "website_redesign" });
    sendCapiEvent("website_redesign_visit", {}, { page: "website_redesign", content_name: "Website Redesign Service" });
  }, []);

  return (
    <main className="bg-[#05060F] min-h-screen text-white w-full relative overflow-x-hidden">
      <Navbar />

      {/* Ambient glows */}
      <div className="fixed top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-[var(--color-primary)]/8 blur-[200px] rounded-full pointer-events-none z-0" />
      <div className="fixed top-1/2 left-0 w-[500px] h-[500px] bg-[var(--color-glow-violet)]/5 blur-[200px] rounded-full pointer-events-none z-0" />

      {/* ── HERO ── */}
      <section className="relative z-10 pt-28 md:pt-36 pb-20 px-6 md:px-12 max-w-[1200px] mx-auto">
        <motion.div variants={fadeUp} initial="hidden" animate="visible">
          <div className="inline-flex items-center gap-2 bg-[var(--color-primary)]/10 border border-[var(--color-primary)]/20 rounded-full px-4 py-2 text-sm text-[var(--color-primary)] font-semibold tracking-wide mb-8">
            <Layout size={14} />
            COMPLETE WEBSITE REDESIGN — DELIVERED IN 10–14 DAYS
          </div>
        </motion.div>

        <motion.h1
          variants={fadeUp} initial="hidden" animate="visible"
          transition={{ delay: 0.1 }}
          className="text-4xl md:text-6xl lg:text-7xl font-black text-white tracking-tighter leading-[1.05] mb-6 max-w-5xl"
        >
          Transform Your Outdated Website Into a{" "}
          <span className="text-sweep-glow text-transparent bg-clip-text">
            Lead-Generating Machine
          </span>
        </motion.h1>

        <motion.p
          variants={fadeUp} initial="hidden" animate="visible"
          transition={{ delay: 0.2 }}
          className="text-lg md:text-2xl text-[var(--color-text-muted)] max-w-3xl mb-10 font-light leading-relaxed"
        >
          We rebuild existing websites for businesses worldwide — modernising design, boosting performance, and engineering every page to generate more enquiries, bookings, and revenue.
        </motion.p>

        <motion.div
          variants={fadeUp} initial="hidden" animate="visible"
          transition={{ delay: 0.3 }}
          className="flex flex-col sm:flex-row items-start sm:items-center gap-4"
        >
          <Link
            href={BOOK_LINK}
            className="inline-flex items-center gap-3 bg-[var(--color-primary)] hover:bg-[var(--color-primary-highlight)] text-white font-bold text-lg px-10 py-5 rounded-full shadow-[0_0_40px_rgba(124,92,255,0.4)] hover:shadow-[0_0_60px_rgba(124,92,255,0.6)] hover:-translate-y-1 transition-all duration-300 group"
          >
            Book Your Free Website Audit
            <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
          </Link>
          <div className="flex items-center gap-2 text-sm text-[var(--color-text-muted)]">
            <Shield size={16} className="text-[var(--color-primary)]" />
            <span>Free audit call · Fixed pricing · No ranking risk</span>
          </div>
        </motion.div>

        {/* Trust bar */}
        <motion.div
          variants={fadeUp} initial="hidden" animate="visible"
          transition={{ delay: 0.4 }}
          className="mt-14 flex flex-wrap gap-8 md:gap-12"
        >
          {[
            { stat: "120+", label: "Sites Redesigned" },
            { stat: "3.2×", label: "Avg. Lead Increase" },
            { stat: "10–14", label: "Day Delivery" },
            { stat: "Zero", label: "SEO Ranking Loss" }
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
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
          >
            <h2 className="text-3xl md:text-5xl font-black text-white tracking-tight mb-8">
              Your website is costing you{" "}
              <span className="text-[var(--color-glow-violet)]">more than you think.</span>
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {[
                "Slow load times are costing you 40% of mobile visitors before they even see your offer",
                "An outdated design signals to prospects that your business is behind the times",
                "No clear calls to action mean visitors leave without enquiring — and they don't come back",
                "Poor SEO structure means you're invisible to potential customers actively searching for you"
              ].map((pain, i) => (
                <div key={i} className="flex items-start gap-3 text-[var(--color-text-muted)]">
                  <span className="w-2 h-2 rounded-full bg-[var(--color-glow-violet)] mt-2 shrink-0" />
                  <span className="leading-relaxed">{pain}</span>
                </div>
              ))}
            </div>
            <p className="text-white/70 mt-8 font-light leading-relaxed">
              A strategic website redesign doesn't just make your business look better — it fixes the systems that are silently costing you customers every single day.
            </p>
          </motion.div>
        </div>
      </section>

      {/* ── BEFORE / AFTER ── */}
      <section className="relative z-10 py-24 px-6 md:px-12 max-w-[1000px] mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          className="text-center mb-14"
        >
          <h2 className="text-3xl md:text-5xl font-black text-white tracking-tight mb-4">
            Before vs.{" "}
            <span className="text-sweep-glow text-transparent bg-clip-text">After</span>
          </h2>
          <p className="text-[var(--color-text-muted)] text-lg font-light">What changes when we redesign your website.</p>
        </motion.div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Before */}
          <div className="bg-white/5 border border-white/10 rounded-[24px] p-8">
            <h3 className="text-[var(--color-glow-pink)] font-bold text-lg mb-6 flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-[var(--color-glow-pink)]/20 flex items-center justify-center text-xs">✗</span>
              Before Redesign
            </h3>
            <ul className="space-y-4">
              {[
                "Loads in 8–15 seconds on mobile",
                "Outdated design that looks unprofessional",
                "No clear CTAs or conversion pathways",
                "Not ranking on Google for key terms",
                "High bounce rate, low time-on-site",
                "Losing customers to competitors with better sites"
              ].map((item, i) => (
                <li key={i} className="flex items-start gap-3 text-[var(--color-text-muted)] text-sm">
                  <span className="text-[var(--color-glow-pink)] mt-0.5 shrink-0">✗</span>
                  {item}
                </li>
              ))}
            </ul>
          </div>
          {/* After */}
          <div className="bg-[var(--color-primary)]/5 border border-[var(--color-primary)]/20 rounded-[24px] p-8">
            <h3 className="text-[var(--color-primary)] font-bold text-lg mb-6 flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-[var(--color-primary)]/20 flex items-center justify-center text-xs">✓</span>
              After Redesign
            </h3>
            <ul className="space-y-4">
              {[
                "Loads in under 2 seconds on all devices",
                "Premium modern design that builds instant trust",
                "Clear conversion pathways guiding visitors to enquire",
                "On-page SEO optimised for your target keywords",
                "Engaging layout that keeps visitors on-site longer",
                "A competitive advantage over similar businesses in your market"
              ].map((item, i) => (
                <li key={i} className="flex items-start gap-3 text-[var(--color-text-muted)] text-sm">
                  <CheckCircle2 size={16} className="text-green-400 mt-0.5 shrink-0" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* ── DELIVERABLES ── */}
      <section className="relative z-10 py-24 px-6 md:px-12 max-w-[1400px] mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          className="text-center mb-16"
        >
          <h2 className="text-3xl md:text-5xl font-black text-white tracking-tight mb-4">
            What's Included in Your{" "}
            <span className="text-sweep-glow text-transparent bg-clip-text">Redesign</span>
          </h2>
          <p className="text-[var(--color-text-muted)] text-lg max-w-2xl mx-auto font-light">
            Every element rebuilt for modern performance and maximum conversion.
          </p>
        </motion.div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {DELIVERABLES.map((item, i) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.07 }}
                className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-[20px] p-6 hover:border-[var(--color-primary)]/40 hover:-translate-y-1 transition-all duration-300 group"
              >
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
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          className="text-center mb-16"
        >
          <h2 className="text-3xl md:text-5xl font-black text-white tracking-tight mb-4">
            New Site Live in <span className="text-sweep-glow text-transparent bg-clip-text">14 Days</span>
          </h2>
          <p className="text-[var(--color-text-muted)] text-lg font-light">Structured, transparent, and completely managed by our team.</p>
        </motion.div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {PROCESS_STEPS.map((step, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              className="relative bg-white/5 border border-white/10 rounded-[24px] p-8"
            >
              <div className="text-5xl font-black text-[var(--color-primary)]/20 mb-4 leading-none">{step.number}</div>
              <div className="text-xs font-bold text-[var(--color-primary)] tracking-widest uppercase mb-3">{step.duration}</div>
              <h3 className="text-white font-bold text-lg mb-3">{step.title}</h3>
              <p className="text-[var(--color-text-muted)] text-sm leading-relaxed">{step.desc}</p>
              {i < PROCESS_STEPS.length - 1 && (
                <div className="hidden lg:block absolute top-1/2 -right-3 w-6 h-0.5 bg-[var(--color-primary)]/30" />
              )}
            </motion.div>
          ))}
        </div>
      </section>

      {/* ── TESTIMONIALS ── */}
      <section className="relative z-10 py-24 px-6 md:px-12">
        <div className="max-w-[1400px] mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl md:text-5xl font-black text-white tracking-tight mb-4">
              Businesses Worldwide{" "}
              <span className="text-sweep-glow text-transparent bg-clip-text">Transformed</span>
            </h2>
            <p className="text-[var(--color-text-muted)] text-lg font-light">Real results. Real clients. From across the globe.</p>
          </motion.div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {TESTIMONIALS.map((t, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: i * 0.1 }}
                className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-[28px] p-8 flex flex-col hover:border-[var(--color-primary)]/30 transition-colors duration-300"
              >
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
                <div className="pt-6 border-t border-white/10">
                  <p className="text-white font-bold text-sm">{t.name}</p>
                  <p className="text-[var(--color-text-muted)] text-xs mt-0.5">{t.title} · {t.company}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── PRICING ── */}
      <section className="relative z-10 py-24 px-6 md:px-12">
        <div className="max-w-[900px] mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
            className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-[40px] p-10 md:p-16 text-center relative overflow-hidden"
          >
            <div className="absolute inset-0 bg-gradient-to-br from-[var(--color-primary)]/10 to-transparent pointer-events-none" />
            <div className="relative z-10">
              <div className="inline-flex items-center gap-2 bg-[var(--color-primary)]/10 border border-[var(--color-primary)]/20 rounded-full px-4 py-2 text-sm text-[var(--color-primary)] font-semibold tracking-wide mb-8">
                <Award size={14} />
                FIXED QUOTE · NO ONGOING FEES · FULL OWNERSHIP
              </div>
              <h2 className="text-4xl md:text-5xl font-black text-white tracking-tight mb-4">
                Starting from <span className="text-sweep-glow text-transparent bg-clip-text">$1,500 USD</span>
              </h2>
              <p className="text-[var(--color-text-muted)] text-lg mb-10 font-light max-w-xl mx-auto">
                Your complete website redesign: design, build, SEO setup, integrations, and post-launch monitoring. You own the site outright.
              </p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-12 text-left">
                {[
                  { label: "Delivery Time", value: "10–14 Business Days" },
                  { label: "Revisions Included", value: "2 Full Design Rounds" },
                  { label: "Post-Launch Support", value: "30 Days Monitoring" }
                ].map((item, i) => (
                  <div key={i} className="bg-white/5 border border-white/10 rounded-2xl p-5">
                    <p className="text-xs text-[var(--color-text-muted)] uppercase tracking-wider font-semibold mb-2">{item.label}</p>
                    <p className="text-white font-bold">{item.value}</p>
                  </div>
                ))}
              </div>
              <div className="flex items-center justify-center gap-3 mb-8 text-sm text-[var(--color-text-muted)]">
                <CheckCircle2 size={16} className="text-green-400" />
                <span>Zero SEO ranking risk · We handle all redirects and migration</span>
              </div>
              <Link
                href={BOOK_LINK}
                className="inline-flex items-center gap-3 bg-[var(--color-primary)] hover:bg-[var(--color-primary-highlight)] text-white font-bold text-lg px-12 py-5 rounded-full shadow-[0_0_40px_rgba(124,92,255,0.4)] hover:shadow-[0_0_60px_rgba(124,92,255,0.6)] hover:-translate-y-1 transition-all duration-300 group"
              >
                Book Your Free Website Audit
                <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
              </Link>
              <p className="text-xs text-white/40 mt-4">Free 30-min audit call · No commitment required</p>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ── FAQ ── */}
      <section className="relative z-10 py-24 px-6 md:px-12 max-w-[900px] mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          className="text-center mb-14"
        >
          <h2 className="text-3xl md:text-5xl font-black text-white tracking-tight mb-4">
            Frequently Asked <span className="text-sweep-glow text-transparent bg-clip-text">Questions</span>
          </h2>
        </motion.div>
        <div className="space-y-4">
          {FAQS.map((faq, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: i * 0.06 }}
            >
              <FAQItem q={faq.q} a={faq.a} />
            </motion.div>
          ))}
        </div>
      </section>

      {/* ── FINAL CTA ── */}
      <section className="relative z-10 py-32 px-6 pb-40">
        <div className="max-w-[1000px] mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="relative bg-white/5 backdrop-blur-xl border border-white/10 rounded-[40px] p-12 md:p-20 text-center overflow-hidden"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-[var(--color-primary)]/15 via-[var(--color-glow-violet)]/8 to-[var(--color-primary)]/15 pointer-events-none" />
            <div className="relative z-10">
              <Link
                href={BOOK_LINK}
                className="inline-flex items-center gap-4 bg-[var(--color-primary)] hover:bg-[var(--color-primary-highlight)] text-white font-bold text-xl px-14 py-6 rounded-full shadow-[0_0_50px_rgba(124,92,255,0.5)] hover:shadow-[0_0_70px_rgba(124,92,255,0.7)] hover:-translate-y-2 transition-all duration-300 group"
              >
                Book Now — It's Free
                <ArrowRight size={24} className="group-hover:translate-x-2 transition-transform" />
              </Link>
              <div className="flex flex-wrap items-center justify-center gap-6 mt-8 text-sm text-[var(--color-text-muted)]">
                <div className="flex items-center gap-2"><Clock size={14} className="text-[var(--color-primary)]" /> Free 30 min audit</div>
                <div className="flex items-center gap-2"><Shield size={14} className="text-[var(--color-primary)]" /> Zero SEO ranking risk</div>
                <div className="flex items-center gap-2"><Users size={14} className="text-[var(--color-primary)]" /> Limited spots per month</div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      <Footer />
      <FloatingBookButton href={BOOK_LINK} label="Book a Free Website Audit" />
    </main>
  );
}
