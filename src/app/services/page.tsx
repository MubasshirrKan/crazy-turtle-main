"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import * as LucideIcons from "lucide-react";
import { ArrowRight } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

// Slug → individual sales page mapping for the three featured services
const SALES_PAGE_MAP: Record<string, string> = {
  "conversion-focused-landing-page": "/services/conversion-landing-page",
  "full-shopify-woocommerce-store-setup": "/services/shopify-woocommerce-store",
  "website-redesign": "/services/website-redesign",
};

const DEFAULT_SERVICES = [
  {
    bookId: "s1",
    title: "Conversion-Focused Landing Page",
    icon: "Filter",
    description: "High-converting landing pages designed to capture leads and drive sales.",
    bullets: [
        "Custom conversion-focused design",
        "Built on modern platforms",
        "Optimized page structure",
        "Mobile responsive design",
        "Fast performance optimization"
    ],
    platforms: ["Shopify", "Webflow", "WordPress", "ClickFunnels"],
    price: "$1,000 – $2,500",
    deliveryDay: "4–7 days"
  },
  {
    bookId: "s2",
    title: "Full Shopify / WooCommerce Store Setup",
    icon: "ShoppingCart",
    description: "Complete setup of a fully branded ecommerce store ready for selling.",
    bullets: [
        "Theme customization",
        "Server setup",
        "Product pages",
        "Payment gateway integration",
        "Conversion optimization",
        "Automated email flows"
    ],
    price: "$2,000 – $5,000",
    deliveryDay: "10–14 days"
  },
  {
    bookId: "s3",
    title: "Website Redesign",
    icon: "Layout",
    description: "Upgrade an existing website with modern UI/UX and improved performance.",
    bullets: [
        "Theme customization",
        "Server setup",
        "Custom page design",
        "Social media integration",
        "Lead generation forms",
        "Tracking integration"
    ],
    price: "$2,000 – $5,000",
    deliveryDay: "10–14 days"
  },
  {
    bookId: "s4",
    title: "Meta Ads Funnel Setup & Optimization",
    icon: "Megaphone",
    description: "Full-funnel advertising campaigns designed for scalable customer acquisition.",
    bullets: [
        "Tracking setup",
        "Campaign structure creation",
        "Creative direction",
        "Retargeting strategy",
        "Scaling plan"
    ],
    price: "$1,500 – $3,500",
    deliveryDay: "7–10 days"
  },
  {
    bookId: "s5",
    title: "Google Ads Lead Generation Setup",
    icon: "Search",
    description: "Search-based lead generation campaigns targeting high-intent customers.",
    bullets: [
        "Campaign setup",
        "Keyword targeting strategy",
        "Conversion tracking integration",
        "Performance optimization"
    ],
    price: "$1,200 – $3,000",
    deliveryDay: "5–10 days"
  },
  {
    bookId: "s5",
    title: "LinkedIn B2B Lead Generation System",
    icon: "Linkedin",
    description: "Automated outreach system for generating B2B leads.",
    bullets: [
        "Profile optimization",
        "Outreach messaging sequences",
        "Automation setup",
        "Lead generation strategy"
    ],
    price: "$1,500 – $3,000",
    deliveryDay: ""
  },
  {
    bookId: "s4",
    title: "Full Sales & Lead Funnel Build",
    icon: "GitMerge",
    description: "Complete funnel system from lead capture to conversion.",
    bullets: [
        "Funnel pages",
        "Email automation flows",
        "Advertising structure",
        "Lead tracking system"
    ],
    price: "$2,000 – $5,000",
    deliveryDay: ""
  },
  {
    bookId: "s7",
    title: "Video Ads Production",
    icon: "Video",
    description: "High-quality marketing video ads created with AI and motion graphics.",
    bullets: [
        "Script creation",
        "Professional editing",
        "Motion graphics",
        "Subtitles and formatting"
    ],
    price: "$2,000 – $4,000",
    deliveryDay: "10–14 days"
  },
  {
    bookId: "s8",
    title: "AI Content Generation & Auto Posting",
    icon: "Bot",
    description: "Automated system for generating and posting social media content.",
    bullets: [
        "AI image generation",
        "Automated scheduling",
        "Social media publishing integration"
    ],
    price: "$1,500",
    deliveryDay: "7 days"
  },
  {
    bookId: "s9",
    title: "CGI-Based Video Editing",
    icon: "Film",
    description: "High-end CGI visual editing for cinematic marketing visuals.",
    bullets: [
        "Advanced visual effects",
        "Professional CGI editing",
        "Cinematic transitions"
    ],
    platforms: ["5 videos (60s each)"],
    price: "$900",
    deliveryDay: ""
  },
  {
    bookId: "s6",
    title: "Marketing & Business Automation",
    icon: "Workflow",
    description: "Custom automation systems connecting marketing and operational workflows.",
    bullets: [
        "Automation workflow design",
        "Tool integration",
        "Lead flow automation",
        "System optimization"
    ],
    platforms: ["Zapier", "Make"],
    price: "Custom pricing",
    deliveryDay: ""
  }
];

// Fallback mapper for icon names
const IconMap: Record<string, any> = { ...LucideIcons, Target: LucideIcons.Megaphone, Box: LucideIcons.Film, Sparkles: LucideIcons.Bot, Settings: LucideIcons.Workflow }

export default function ServicesPage() {
    const [services, setServices] = useState(DEFAULT_SERVICES);

    useEffect(() => {
        fetch('/api/frontend')
          .then(res => res.json())
          .then(data => {
            if (data.services && data.services.length > 0) {
              setServices(data.services);
            }
          })
          .catch(err => console.error("Error loading services:", err));
    }, []);

    useEffect(() => {
        if (window.location.hash && services.length > 0) {
            setTimeout(() => {
                const el = document.getElementById(window.location.hash.substring(1));
                if (el) {
                    const yOffset = -100; // Account for sticky navbar
                    const y = el.getBoundingClientRect().top + window.scrollY + yOffset;
                    window.scrollTo({ top: y, behavior: 'smooth' });
                    
                    // Add a brief glow effect to highlight the selected service
                    el.classList.add('shadow-[0_0_50px_rgba(124,92,255,0.6)]', 'border-[var(--color-primary)]');
                    setTimeout(() => {
                        el.classList.remove('shadow-[0_0_50px_rgba(124,92,255,0.6)]', 'border-[var(--color-primary)]');
                    }, 2000);
                }
            }, 500);
        }
    }, [services]);

    return (
        <main className="bg-[#05060F] min-h-screen text-white w-full relative">
            <Navbar />
            
            {/* Ambient Backgrounds */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-[1200px] h-[500px] bg-[var(--color-primary)]/10 blur-[150px] rounded-full pointer-events-none z-0" />
            <div className="absolute top-[40%] right-0 w-[500px] h-[500px] bg-[var(--color-glow-blue)]/5 blur-[150px] rounded-full pointer-events-none z-0" />
            
            {/* Hero Section */}
            <section className="relative z-10 pt-32 pb-20 px-6 md:px-12 max-w-[1400px] mx-auto text-center md:text-left flex flex-col md:items-start items-center">
                <motion.h1 
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8 }}
                    className="text-5xl md:text-7xl lg:text-8xl font-black text-white mb-6 tracking-tighter leading-tight"
                >
                    Digital Services That <br className="hidden md:block"/>
                    <span className="text-sweep-glow tracking-tight text-transparent bg-clip-text">Build, Scale, and Automate</span><br className="hidden md:block"/>
                    Online Growth
                </motion.h1>
                <motion.p 
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, delay: 0.2 }}
                    className="text-lg md:text-2xl text-[var(--color-text-muted)] max-w-3xl font-light leading-relaxed"
                >
                    Expertise in building digital systems, marketing funnels, advertising campaigns, and automation solutions that help businesses grow online.
                </motion.p>
            </section>

            {/* Services Grid */}
            <section className="relative z-10 py-16 px-6 md:px-12 max-w-[1400px] mx-auto">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 md:gap-10">
                    {services.map((service, index) => {
                        const Icon = IconMap[service.icon] || LucideIcons.Briefcase;
                        const slug = service.title.toLowerCase().replace(/ /g, '-').replace(/[^\w-]+/g, '');
                        return (
                            <motion.div
                                key={index}
                                id={slug}
                                initial={{ opacity: 0, y: 50, scale: 0.95 }}
                                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                                viewport={{ once: true, margin: "-50px" }}
                                transition={{ duration: 0.6, delay: (index % 3) * 0.1 }}
                                className="group relative w-full h-full flex flex-col bg-white/5 backdrop-blur-xl border border-white/10 rounded-[24px] md:rounded-[28px] p-8 md:p-10 shadow-[0_20px_50px_rgba(0,0,0,0.3)] hover:shadow-[0_0_50px_rgba(255,107,107,0.15)] hover:border-[var(--color-primary)]/40 hover:-translate-y-2 transition-all duration-500 overflow-hidden"
                            >
                                {/* Inner Glow on Hover */}
                                <div className="absolute inset-0 bg-gradient-to-br from-[var(--color-primary)]/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none" />
                                
                                {/* Top Area */}
                                <div className="relative z-10 mb-8">
                                    <div className="w-14 h-14 md:w-16 md:h-16 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-[var(--color-primary)] mb-6 group-hover:scale-110 group-hover:shadow-[0_0_20px_rgba(255,107,107,0.4)] transition-all duration-500">
                                        <Icon size={32} className="group-hover:text-white transition-colors duration-500" strokeWidth={1.5} />
                                    </div>
                                    <h3 className="text-2xl md:text-3xl font-bold text-white tracking-tight leading-snug">
                                        {service.title}
                                    </h3>
                                </div>

                                {/* Middle Area */}
                                <div className="relative z-10 flex-grow mb-8">
                                    <p className="text-[var(--color-text-muted)] text-base md:text-lg font-light leading-relaxed mb-6">
                                        {service.description}
                                    </p>
                                    <ul className="space-y-3">
                                        {service.bullets?.map((bullet, i) => (
                                            <li key={i} className="flex items-start gap-3 text-sm md:text-base text-white/80 font-light leading-snug">
                                                <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-primary)] mt-2 shrink-0 shadow-[0_0_8px_rgba(255,107,107,0.8)]" />
                                                {bullet}
                                            </li>
                                        ))}
                                    </ul>
                                </div>

                                {/* Bottom Area */}
                                <div className="relative z-10 mt-auto pt-6 border-t border-white/10">
                                    <div className="flex flex-wrap items-center gap-2 mb-6">
                                        {service.platforms && service.platforms.map((tag, i) => (
                                            <span key={i} className="px-3 py-1 text-xs font-semibold tracking-wider text-[var(--color-glow-blue)] bg-[var(--color-glow-blue)]/10 border border-[var(--color-glow-blue)]/20 rounded-full">
                                                {tag}
                                            </span>
                                        ))}
                                    </div>
                                    <div className="flex justify-between items-end mb-8">
                                        <div>
                                            <p className="text-xs text-white/50 uppercase tracking-widest font-semibold mb-1">Investment</p>
                                            <p className="text-xl md:text-2xl font-bold text-white">{service.price || 'N/A'}</p>
                                        </div>
                                        {service.deliveryDay && (
                                            <div className="text-right">
                                                <p className="text-xs text-white/50 uppercase tracking-widest font-semibold mb-1">Delivery</p>
                                                <p className="text-sm font-medium text-white/90">{service.deliveryDay}</p>
                                            </div>
                                        )}
                                    </div>
                                    <div className="flex flex-col gap-3">
                                        {SALES_PAGE_MAP[slug] && (
                                            <Link href={SALES_PAGE_MAP[slug]}
                                                className="w-full inline-flex justify-center items-center gap-2 bg-[var(--color-primary)] hover:bg-[var(--color-primary-highlight)] text-white transition-all duration-300 rounded-full px-6 py-4 font-bold tracking-wide group/learn shadow-[0_0_20px_rgba(124,92,255,0.3)] hover:shadow-[0_0_40px_rgba(124,92,255,0.5)] hover:-translate-y-0.5"
                                            >
                                                View Full Details
                                                <ArrowRight size={18} className="group-hover/learn:translate-x-1 transition-transform" />
                                            </Link>
                                        )}
                                        <Link href={`/book?service=${service.bookId || 's1'}`}
                                            className="w-full inline-flex justify-center items-center gap-3 bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/20 text-white transition-all duration-300 rounded-full px-6 py-4 font-bold tracking-wide group/btn"
                                        >
                                            Book a Meeting
                                            <ArrowRight size={18} className="group-hover/btn:translate-x-1 transition-transform" />
                                        </Link>
                                    </div>
                                </div>
                            </motion.div>
                        );
                    })}
                </div>
            </section>

            {/* Bottom Conversion Section */}
            <section className="relative z-10 py-32 px-6">
                <div className="max-w-[1000px] mx-auto text-center relative">
                    <div className="absolute inset-0 bg-gradient-to-r from-[var(--color-primary)]/20 via-[#ff8c8c]/10 to-[var(--color-primary)]/20 blur-[100px] rounded-full pointer-events-none" />
                    
                    <motion.div 
                        initial={{ opacity: 0, y: 50 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, margin: "-50px" }}
                        transition={{ duration: 0.8 }}
                        className="relative z-10 bg-white/5 backdrop-blur-xl border border-white/10 rounded-[40px] p-12 md:p-20 shadow-[0_40px_80px_rgba(0,0,0,0.5)]"
                    >
                        <h2 className="text-4xl md:text-6xl font-black text-white mb-6 tracking-tighter">
                            Ready to Build Your <span className="text-transparent bg-clip-text bg-gradient-to-r from-[var(--color-primary)] to-[#ff8c8c]">Digital Growth System?</span>
                        </h2>
                        <p className="text-lg md:text-xl text-[var(--color-text-muted)] max-w-2xl mx-auto mb-12 font-light leading-relaxed">
                            Schedule a consultation with our experts to discuss your project, uncover growth opportunities, and scale your brand.
                        </p>
                        <Link href="/book"
                            className="inline-flex items-center gap-4 bg-[var(--color-primary)] hover:bg-[#ff5555] text-white transition-all duration-300 rounded-full px-12 py-6 font-bold text-xl shadow-[0_0_40px_rgba(255,107,107,0.4)] hover:shadow-[0_0_60px_rgba(255,107,107,0.6)] hover:-translate-y-2 group"
                        >
                            Book a Strategy Meeting
                            <ArrowRight size={24} className="group-hover:translate-x-2 transition-transform" />
                        </Link>
                    </motion.div>
                </div>
            </section>

            <Footer />
        </main>
    );
}