"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import {
  ArrowRight, CheckCircle2, Star, Clock, Shield, Zap,
  TrendingUp, ShoppingCart, Award, ChevronDown, ChevronUp,
  Package, CreditCard, Mail, BarChart3, Palette, RefreshCw, Globe, Lock
} from "lucide-react";
import { useState, useEffect } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import FloatingBookButton from "@/components/FloatingBookButton";
import { trackCustomPixelEvent, sendCapiEvent } from "@/lib/meta-tracking";

const BOOK_LINK = "/book?service=s2&direct=true";

const fadeUp = {
  hidden: { opacity: 0, y: 40 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.7 } }
};

const TESTIMONIALS = [
  {
    name: "Marcus Thompson",
    title: "Founder & CEO",
    company: "PureForm Supplements",
    location: "Austin, Texas 🇺🇸",
    avatar: "MT",
    rating: 5,
    result: "First $100K month in 45 days",
    quote: "We had a product that was ready to sell but no idea how to build a store that actually converts. Crazy Turtle built our entire Shopify store from scratch — custom theme, product pages, abandoned cart flows, everything. We hit our first six-figure month 45 days after launch. The ROI was insane."
  },
  {
    name: "Priya Nair",
    title: "Co-Founder",
    company: "LuxeHome Collective",
    location: "Toronto, Ontario 🇨🇦",
    avatar: "PN",
    rating: 5,
    result: "Cart abandonment cut from 76% to 28%",
    quote: "Our WooCommerce store was losing customers at checkout constantly. Crazy Turtle rebuilt the theme, restructured the product pages, and set up a proper abandoned cart sequence in Klaviyo. Cart abandonment dropped from 76% to 28% in the first month. That one change paid for the project three times over."
  },
  {
    name: "Wei Lin",
    title: "Director",
    company: "AsiaStyle Fashion",
    location: "Singapore 🇸🇬",
    avatar: "WL",
    rating: 5,
    result: "Revenue 3.8× in 60 days post-launch",
    quote: "We were selling manually through Instagram DMs — completely unsustainable. Crazy Turtle built a full Shopify store with product collections, payment gateways, shipping integrations, and automated email flows. Revenue grew 3.8× in 60 days. Now we're scaling to regional markets with confidence."
  }
];

const DELIVERABLES = [
  { icon: Palette, title: "Premium Theme Customisation", desc: "Your store built on a premium Shopify or WooCommerce theme, fully customised to your brand — not a generic template." },
  { icon: Package, title: "Product Page Optimisation", desc: "Up to 50 product listings with conversion-optimised descriptions, images, and upsell structures." },
  { icon: CreditCard, title: "Payment Gateway Setup", desc: "Shopify Payments, Afterpay, PayPal, Stripe — all configured and tested for your target market." },
  { icon: Mail, title: "Automated Email Flows", desc: "Welcome series, abandoned cart, post-purchase, and win-back sequences built in Klaviyo or Mailchimp." },
  { icon: Globe, title: "Shipping & Tax Configuration", desc: "Shipping zones, rates, and tax rules configured correctly for your market from day one." },
  { icon: BarChart3, title: "Analytics & Pixel Setup", desc: "Google Analytics 4, Meta Pixel, and conversion tracking installed and verified." },
  { icon: Lock, title: "Security & Performance", desc: "SSL certificates, speed optimisation, and security best practices built in from the start." },
  { icon: RefreshCw, title: "30-Day Post-Launch Support", desc: "We're on standby for 30 days after launch to fix issues, answer questions, and optimise." }
];

const PROCESS_STEPS = [
  {
    number: "01",
    title: "Strategy & Brand Workshop",
    duration: "Days 1–2",
    desc: "We understand your products, audience, brand identity, and business goals. We define the store architecture before touching a single theme."
  },
  {
    number: "02",
    title: "Design & Theme Setup",
    duration: "Days 3–6",
    desc: "Your store's visual identity comes to life — homepage, collection pages, product pages, cart, and checkout all customised to your brand standards."
  },
  {
    number: "03",
    title: "Products, Payments & Integrations",
    duration: "Days 7–10",
    desc: "Product catalogue uploaded, payment gateways connected, shipping rules configured, email automations built and activated."
  },
  {
    number: "04",
    title: "Testing, Revisions & Launch",
    duration: "Days 11–14",
    desc: "Full end-to-end testing across devices. Your review cycle. Then a smooth, monitored launch with post-live support."
  }
];

const FAQS = [
  {
    q: "Shopify or WooCommerce — which is right for me?",
    a: "Shopify is best for simplicity, speed, and if you want a fully hosted solution with minimal technical overhead. WooCommerce (WordPress) gives you more flexibility and is often more cost-effective long-term if you need custom functionality. We'll recommend the right platform after understanding your products and business model on the discovery call."
  },
  {
    q: "How many products can you upload?",
    a: "Our standard package includes up to 50 products with optimised descriptions, images, and tags. If you have more products, we offer extended packages. For large catalogues (500+ SKUs), we typically use bulk import tools and set up a system you can manage yourself going forward."
  },
  {
    q: "Do I need to have branding already?",
    a: "No. We can work with your existing brand assets (logo, colours, fonts) or help define your visual identity as part of the project. We'll ensure your store looks premium and professional regardless of where you start."
  },
  {
    q: "Can you migrate my existing store to Shopify?",
    a: "Yes. We handle full store migrations from WooCommerce to Shopify, or from other platforms. This includes product data, customer records, order history, and SEO URL redirects. Migration projects are quoted based on the size of your catalogue."
  },
  {
    q: "What email marketing platform do you use?",
    a: "We primarily set up flows in Klaviyo (the industry standard for Shopify stores) or Mailchimp. If you have an existing platform you want to stick with, we'll work with what you have. Email automation is included in all store packages."
  },
  {
    q: "What does the pricing range depend on?",
    a: "The investment varies based on catalogue size, the number of integrations required (loyalty programmes, subscription apps, etc.), whether we're building from scratch or migrating, and the level of custom design work. You'll receive a fixed quote before any work begins."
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

export default function ShopifyWooCommerceSalesPage() {
  useEffect(() => {
    trackCustomPixelEvent("shopify_woocommerce_store_visit", { page: "shopify_woocommerce_store" });
    sendCapiEvent("shopify_woocommerce_store_visit", {}, { page: "shopify_woocommerce_store", content_name: "Shopify WooCommerce Store Setup Service" });
  }, []);

  return (
    <main className="bg-[#05060F] min-h-screen text-white w-full relative overflow-x-hidden">
      <Navbar />

      {/* Ambient glows */}
      <div className="fixed top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-[var(--color-primary)]/8 blur-[200px] rounded-full pointer-events-none z-0" />
      <div className="fixed bottom-0 left-0 w-[500px] h-[500px] bg-[var(--color-glow-blue)]/5 blur-[200px] rounded-full pointer-events-none z-0" />

      {/* ── HERO ── */}
      <section className="relative z-10 pt-28 md:pt-36 pb-20 px-6 md:px-12 max-w-[1200px] mx-auto">
        <motion.div variants={fadeUp} initial="hidden" animate="visible">
          <div className="inline-flex items-center gap-2 bg-[var(--color-primary)]/10 border border-[var(--color-primary)]/20 rounded-full px-4 py-2 text-sm text-[var(--color-primary)] font-semibold tracking-wide mb-8">
            <ShoppingCart size={14} />
            FULL STORE SETUP — DELIVERED IN 10–14 DAYS
          </div>
        </motion.div>

        <motion.h1
          variants={fadeUp} initial="hidden" animate="visible"
          transition={{ delay: 0.1 }}
          className="text-4xl md:text-6xl lg:text-7xl font-black text-white tracking-tighter leading-[1.05] mb-6 max-w-5xl"
        >
          A Fully Branded Online Store,{" "}
          <span className="text-sweep-glow text-transparent bg-clip-text">
            Ready to Sell
          </span>{" "}
          in 14 Days
        </motion.h1>

        <motion.p
          variants={fadeUp} initial="hidden" animate="visible"
          transition={{ delay: 0.2 }}
          className="text-lg md:text-2xl text-[var(--color-text-muted)] max-w-3xl mb-10 font-light leading-relaxed"
        >
          We build complete Shopify and WooCommerce stores — from theme customisation and product setup to payment gateways and automated email flows. One team. Full delivery. Revenue-ready from day one.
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
            Book Your Free Store Strategy Call
            <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
          </Link>
          <div className="flex items-center gap-2 text-sm text-[var(--color-text-muted)]">
            <Shield size={16} className="text-[var(--color-primary)]" />
            <span>Free call · Fixed pricing · No surprises</span>
          </div>
        </motion.div>

        {/* Trust bar */}
        <motion.div
          variants={fadeUp} initial="hidden" animate="visible"
          transition={{ delay: 0.4 }}
          className="mt-14 flex flex-wrap gap-8 md:gap-12"
        >
          {[
            { stat: "80+", label: "Stores Launched" },
            { stat: "10–14", label: "Day Delivery" },
            { stat: "$2M+", label: "Revenue Generated" },
            { stat: "100%", label: "Satisfaction Rate" }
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
              Great products deserve a{" "}
              <span className="text-[var(--color-glow-blue)]">store that sells them.</span>
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {[
                "DIY store setups look amateurish and kill customer trust before a single purchase",
                "Disjointed checkout flows and missing payment options send shoppers to competitors",
                "No email automations means losing 70%+ of potential revenue from warm leads",
                "Poor mobile experience costs you the majority of your customers before they even see your products"
              ].map((pain, i) => (
                <div key={i} className="flex items-start gap-3 text-[var(--color-text-muted)]">
                  <span className="w-2 h-2 rounded-full bg-[var(--color-glow-blue)] mt-2 shrink-0" />
                  <span className="leading-relaxed">{pain}</span>
                </div>
              ))}
            </div>
            <p className="text-white/70 mt-8 font-light leading-relaxed">
              A professionally built e-commerce store isn't just about looking good — it's about every single element being designed to maximise revenue. That's exactly what we build.
            </p>
          </motion.div>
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
            Everything You Need to{" "}
            <span className="text-sweep-glow text-transparent bg-clip-text">Start Selling</span>
          </h2>
          <p className="text-[var(--color-text-muted)] text-lg max-w-2xl mx-auto font-light">
            A complete, revenue-ready store. Nothing left to "figure out later."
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

      {/* ── PLATFORMS ── */}
      <section className="relative z-10 py-12 px-6 md:px-12">
        <div className="max-w-[900px] mx-auto text-center">
          <p className="text-[var(--color-text-muted)] text-sm uppercase tracking-widest font-semibold mb-8">We build expert stores on</p>
          <div className="flex flex-wrap justify-center gap-4">
            {["Shopify", "WooCommerce", "Shopify Plus", "WordPress"].map((p, i) => (
              <span key={i} className="px-6 py-3 bg-white/5 border border-white/10 rounded-full text-white font-semibold text-sm">
                {p}
              </span>
            ))}
          </div>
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
            Store Live in <span className="text-sweep-glow text-transparent bg-clip-text">14 Days Flat</span>
          </h2>
          <p className="text-[var(--color-text-muted)] text-lg font-light">A structured, stress-free process that keeps you informed every step of the way.</p>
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
              Global Brands{" "}
              <span className="text-sweep-glow text-transparent bg-clip-text">Selling More</span>
            </h2>
            <p className="text-[var(--color-text-muted)] text-lg font-light">The proof is in the results, not the promises.</p>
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
                <div className="flex items-center gap-4 pt-6 border-t border-white/10">
                  <div className="w-12 h-12 rounded-full bg-[var(--color-primary)]/20 border border-[var(--color-primary)]/30 flex items-center justify-center text-[var(--color-primary)] font-black text-sm">
                    {t.avatar}
                  </div>
                  <div>
                    <p className="text-white font-bold text-sm">{t.name}</p>
                    <p className="text-[var(--color-text-muted)] text-xs">{t.title} · {t.company}</p>
                    <p className="text-[var(--color-text-muted)] text-xs">{t.location}</p>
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
                FIXED PRICE · FULL DELIVERY
              </div>
              <h2 className="text-4xl md:text-5xl font-black text-white tracking-tight mb-4">
                Starting from <span className="text-sweep-glow text-transparent bg-clip-text">$1,500 USD</span>
              </h2>
              <p className="text-[var(--color-text-muted)] text-lg mb-10 font-light max-w-xl mx-auto">
                Full store setup, all integrations, email automations, and 30 days of post-launch support. No monthly retainers unless you want one.
              </p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-12 text-left">
                {[
                  { label: "Delivery Time", value: "10–14 Business Days" },
                  { label: "Products Included", value: "Up to 50 Products" },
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
                <span>Fixed quote upfront — no surprises at the invoice stage</span>
              </div>
              <Link
                href={BOOK_LINK}
                className="inline-flex items-center gap-3 bg-[var(--color-primary)] hover:bg-[var(--color-primary-highlight)] text-white font-bold text-lg px-12 py-5 rounded-full shadow-[0_0_40px_rgba(124,92,255,0.4)] hover:shadow-[0_0_60px_rgba(124,92,255,0.6)] hover:-translate-y-1 transition-all duration-300 group"
              >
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
            <div className="absolute inset-0 bg-gradient-to-r from-[var(--color-primary)]/15 via-[var(--color-glow-blue)]/8 to-[var(--color-primary)]/15 pointer-events-none" />
            <div className="relative z-10">
              <div className="flex items-center justify-center gap-2 text-sm text-[var(--color-text-muted)] mb-8">
                <div className="flex -space-x-2">
                  {["MT", "PN", "WL"].map((a, i) => (
                    <div key={i} className="w-8 h-8 rounded-full bg-[var(--color-primary)]/30 border border-[var(--color-primary)]/40 flex items-center justify-center text-xs font-bold text-[var(--color-primary)]">{a}</div>
                  ))}
                </div>
                <span>Join 80+ e-commerce stores launched by our team worldwide</span>
              </div>
              <h2 className="text-4xl md:text-6xl font-black text-white tracking-tight mb-6">
                Your Products Deserve a{" "}
                <span className="text-sweep-glow text-transparent bg-clip-text">Store That Sells</span>
              </h2>
              <p className="text-[var(--color-text-muted)] text-lg md:text-xl max-w-2xl mx-auto mb-12 font-light leading-relaxed">
                Book a free strategy call. We'll review your product range, understand your goals, and give you a clear roadmap — whether you work with us or not.
              </p>
              <Link
                href={BOOK_LINK}
                className="inline-flex items-center gap-4 bg-[var(--color-primary)] hover:bg-[var(--color-primary-highlight)] text-white font-bold text-xl px-14 py-6 rounded-full shadow-[0_0_50px_rgba(124,92,255,0.5)] hover:shadow-[0_0_70px_rgba(124,92,255,0.7)] hover:-translate-y-2 transition-all duration-300 group"
              >
                Book Now — It's Free
                <ArrowRight size={24} className="group-hover:translate-x-2 transition-transform" />
              </Link>
              <div className="flex flex-wrap items-center justify-center gap-6 mt-8 text-sm text-[var(--color-text-muted)]">
                <div className="flex items-center gap-2"><Clock size={14} className="text-[var(--color-primary)]" /> 30 min strategy call</div>
                <div className="flex items-center gap-2"><Shield size={14} className="text-[var(--color-primary)]" /> 100% satisfaction guaranteed</div>
                <div className="flex items-center gap-2"><Zap size={14} className="text-[var(--color-primary)]" /> Store live in 14 days</div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      <Footer />
      <FloatingBookButton href={BOOK_LINK} label="Book a Free Strategy Call" />
    </main>
  );
}
