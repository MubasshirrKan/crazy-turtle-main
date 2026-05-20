"use client";

import { motion, useScroll, useTransform, MotionValue } from "framer-motion";
import Link from "next/link";
import { useRef, useState, useEffect, useMemo } from "react";
import * as LucideIcons from "lucide-react";
import { trackCustomPixelEvent } from "@/lib/meta-tracking";

const DEFAULT_SERVICES = [
  {
    slug: "conversion-focused-landing-page",
    title: "Conversion-Focused Landing Pages",
    description: "Building high-converting funnels using platforms like Shopify, Webflow, WordPress, and ClickFunnels.",
    icon: "Filter"
  },
  {
    slug: "full-shopify-woocommerce-store-setup",
    title: "Full Shopify / WooCommerce Store Setup",
    description: "Creating premium branded online stores including theme customization, server and payment setup, product pages, email flows, and conversion optimization.",
    icon: "ShoppingCart"
  },
  {
    slug: "website-redesign",
    title: "Website Redesign / SharePoint Development",
    description: "Modern UI/UX redesign with custom pages, server setup, social media integration, lead forms, and Pixel + CAPI integration.",
    icon: "Layout"
  },
  {
    slug: "meta-ads-funnel-setup-optimization",
    title: "Meta Ads Funnel Setup & Optimization",
    description: "Structuring ad campaigns, creative direction, retargeting systems, scaling strategy, and full Pixel + CAPI tracking setup.",
    icon: "Target"
  },
  {
    slug: "google-ads-lead-generation-setup",
    title: "Google Ads Lead Generation",
    description: "Building high-performing search campaigns with precise conversion tracking.",
    icon: "Search"
  },
  {
    slug: "linkedin-b2b-lead-generation-system",
    title: "LinkedIn B2B Lead Generation",
    description: "Profile optimization, outreach automation, lead nurturing systems, and a structured 30-day B2B lead generation strategy.",
    icon: "Linkedin"
  },
  {
    slug: "full-sales-lead-funnel-build",
    title: "Full Sales & Lead Funnel Build on Meta",
    description: "Complete funnel journey from lead magnet to conversion including funnel pages, email flows, ad structure, and tracking with CAPI and Privyr.",
    icon: "GitMerge"
  },
  {
    slug: "video-ads-production",
    title: "High-Quality Video Ads Production",
    description: "AI-powered video ad creation including scripting, motion graphics, editing, and subtitles.",
    icon: "Video"
  },
  {
    slug: "ai-content-generation-auto-posting",
    title: "Customer Content Gen & Auto Sharing",
    description: "AI system that automatically generates images and distributes content across social media platforms.",
    icon: "Sparkles"
  },
  {
    slug: "cgi-based-video-editing",
    title: "CGI-Based Premium Video Editing",
    description: "High-quality 60-second CGI-edited videos designed for premium brand visuals.",
    icon: "Box"
  },
  {
    slug: "marketing-business-automation",
    title: "Workflow Automation Systems",
    description: "Setting up powerful workflow automations using platforms like Zapier and Make to streamline business operations.",
    icon: "Settings"
  },
  {
    slug: "wordpress-plugin",
    title: "Custom WordPress Plugin Development",
    description: "Developing custom WordPress plugins tailored to business needs, enabling unique functionality, system integrations, automation, and performance optimization.",
    icon: "Puzzle"
  }
];

interface Service {
  id?: number;
  slug?: string;
  title: string;
  description: string | null;
  icon: string | null;
}

function ServiceCard({ service, index, wheelRotation, totalItems }: { 
    service: Service, 
    index: number, 
    wheelRotation: MotionValue<number>, 
    totalItems: number 
}) {
    const angleOffset = (index / totalItems) * 360;

    const cardGlobalAngle = useTransform(wheelRotation, (wR: number) => {
        let global = (angleOffset + wR) % 360;
        if (global < -180) global += 360;
        if (global > 180) global -= 360;
        return global; 
    });

    const scale = useTransform(cardGlobalAngle, [-40, 0, 40], [0.85, 1.15, 0.85]);
    const opacity = useTransform(cardGlobalAngle, [-80, -30, 0, 30, 80], [0, 0.4, 1, 0.4, 0]);
    const zIndex = useTransform(cardGlobalAngle, (gA: number) => Math.round(100 - Math.abs(gA)));

    const counterRotate = useTransform(wheelRotation, (wR: number) => -wR - angleOffset);

    // Dynamic icon resolution - Optimized to only resolve when needed
    const IconComponent = useMemo(() => {
        const iconName = service.icon;
        return (iconName && (LucideIcons as any)[iconName]) || LucideIcons.Briefcase;
    }, [service.icon]);

    const slug = useMemo(() => {
        return service.slug || service.title.toLowerCase().replace(/ /g, '-').replace(/[^\w-]+/g, '');
    }, [service.slug, service.title]);

    const SALES_PAGE_MAP: Record<string, string> = {
        "conversion-focused-landing-page": "/services/conversion-landing-page",
        "full-shopify-woocommerce-store-setup": "/services/shopify-woocommerce-store",
        "website-redesign": "/services/website-redesign",
    };

    const cardLink = SALES_PAGE_MAP[slug] || `/services#${slug}`;

    return (
        <div 
           className="absolute top-0 left-1/2 flex justify-center items-start pointer-events-none" 
           style={{ 
               transformOrigin: "bottom center",
               transform: `translateX(-50%) rotate(${angleOffset}deg)`,
               height: "50%", 
               width: "0px"
           }}
        >
             <motion.div 
                 className="absolute top-0 left-1/2 origin-center pointer-events-auto"
                 style={{ 
                     rotate: counterRotate,
                     scale,
                     opacity,
                     zIndex,
                     x: "-50%",
                     y: "-50%",
                     willChange: "transform, opacity",
                 }}
             >
                 <Link href={cardLink} className="block glass-card w-[280px] sm:w-[300px] md:w-[380px] rounded-[28px] md:rounded-[32px] p-6 md:p-8 flex flex-col items-center text-center gap-4 group cursor-pointer transition-all duration-300 hover:shadow-[0_0_30px_#7C5CFF]">
                    <div className="absolute inset-0 rounded-[28px] md:rounded-[32px] bg-[var(--color-primary)] opacity-0 group-hover:opacity-20 transition-opacity duration-500 blur-2xl -z-10 pointer-events-none" />
                    
                    <div className="w-14 h-14 md:w-16 md:h-16 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-[var(--color-primary)] group-hover:scale-110 group-hover:bg-[var(--color-primary)]/20 transition-all duration-300 shadow-lg">
                        <IconComponent size={28} />
                    </div>
                    
                    <h3 className="text-lg md:text-2xl font-bold text-white group-hover:text-[var(--color-primary-highlight)] transition-colors duration-300 leading-tight drop-shadow-md">
                        {service.title}
                    </h3>
                    
                    <p className="text-[var(--color-text-muted)] text-xs md:text-base leading-relaxed group-hover:text-white/90 transition-colors duration-300">
                        {service.description}
                    </p>
                 </Link>
             </motion.div>
        </div>
    );
}

export default function ServicesSection({ initialData }: { initialData?: Service[] }) {
    const [services, setServices] = useState<Service[]>(
        (initialData && initialData.length > 0) ? initialData : DEFAULT_SERVICES
    );
    const containerRef = useRef<HTMLDivElement>(null);
    const { scrollYProgress } = useScroll({
        target: containerRef,
        offset: ["start start", "end end"]
    });

    useEffect(() => {
        if (!initialData || initialData.length === 0) {
            fetch('/api/frontend')
              .then(res => res.json())
              .then(data => {
                if (data.services && data.services.length > 0) {
                  setServices(data.services);
                }
              })
              .catch(err => console.error("Error loading services:", err));
        }
    }, [initialData]);

    const totalDegreesToRotate = useMemo(() => {
        if (services.length === 0) return 0;
        return -(services.length - 1) * (360 / services.length);
    }, [services.length]);
    
    const wheelRotation = useTransform(scrollYProgress, [0, 1], [0, totalDegreesToRotate]);

    return (
        <motion.div 
            initial={{ y: 100, opacity: 0 }}
            whileInView={{ y: 0, opacity: 1 }}
            transition={{ type: "spring", stiffness: 40, damping: 20, mass: 1 }}
            viewport={{ once: true, margin: "-100px" }}
            id="section-services" 
            className="relative bg-[var(--color-bg-obsidian)] text-white z-20"
        >
            <div ref={containerRef} className="h-[600vh] relative w-full">
                <div className="sticky top-0 h-screen w-full flex flex-col items-center justify-center overflow-hidden">
                    
                    {/* Header */}
                    <div className="absolute top-16 md:top-24 lg:top-32 left-0 w-full z-30 text-center px-6 mb-12 flex flex-col items-center">
                        <h2 className="text-3xl md:text-6xl font-bold text-white mb-4 md:mb-6">
                            Our <span className="text-sweep-glow tracking-tight text-transparent bg-clip-text">Services</span>
                        </h2>
                        <p className="text-[var(--color-text-muted)] text-base md:text-xl max-w-2xl mx-auto font-light leading-relaxed">
                            A complete 360-degree ecosystem tailored to elevate your business and dominate your industry.
                        </p>
                    </div>

                    <div className="absolute left-0 top-0 bottom-0 w-16 md:w-64 bg-gradient-to-r from-[var(--color-bg-obsidian)] to-transparent z-40 pointer-events-none" />
                    <div className="absolute right-0 top-0 bottom-0 w-16 md:w-64 bg-gradient-to-l from-[var(--color-bg-obsidian)] to-transparent z-40 pointer-events-none" />
                    <div className="absolute top-0 left-0 w-full h-[30vh] bg-gradient-to-b from-[var(--color-bg-obsidian)] via-[var(--color-bg-obsidian)]/80 to-transparent z-20 pointer-events-none" />

                    <div className="absolute left-1/2 bottom-12 md:bottom-20 -translate-x-1/2 z-50 pointer-events-auto">
                        <Link 
                            href="/book" 
                            onClick={() => trackCustomPixelEvent('BookMeetingInitiated', { location: 'services_section' })}
                            className="bg-button-gradient hover:scale-110 transition-all duration-300 ease-out text-white font-bold py-4 px-8 md:py-5 md:px-12 rounded-full shadow-[0_0_50px_rgba(124,92,255,0.6)] flex flex-col items-center gap-1 group border border-white/10"
                        >
                            <span className="text-lg md:text-xl tracking-tight uppercase whitespace-nowrap">Book a Meeting</span>
                            <span className="text-[9px] md:text-[10px] text-white/60 font-medium tracking-[0.3em] uppercase hidden md:block">Start Your Journey</span>
                        </Link>
                        <div className="absolute inset-0 bg-[var(--color-primary)] blur-[50px] opacity-30 group-hover:opacity-60 transition-opacity -z-10" />
                    </div>

                    <div 
                        className="absolute left-1/2 rounded-full pointer-events-none z-10"
                        style={{ 
                            width: "max(1200px, 140vw)",
                            height: "max(1200px, 140vw)",
                            top: "calc(55vh + max(600px, 70vw))", 
                            transform: "translate(-50%, -50%)"
                        }}
                    >
                        <motion.div 
                            className="absolute inset-0 rounded-full"
                            style={{ rotate: wheelRotation }}
                        >
                            <div className="absolute inset-0 rounded-full border-[2px] border-[var(--color-primary)]/30 shadow-[0_0_50px_rgba(124,92,255,0.2),inset_0_0_50px_rgba(124,92,255,0.2)]" />
                            <div className="absolute inset-0 rounded-full border-[8px] border-[var(--color-primary)]/10 blur-xl" />
                            <div className="absolute inset-[40px] rounded-full border border-[var(--color-glow-pink)]/20" />
                            <div className="absolute inset-[-40px] rounded-full border border-[var(--color-glow-warm)]/20" />

                            <div className="absolute inset-0">
                                {services.map((s, i) => (
                                    <ServiceCard key={i} service={s} index={i} wheelRotation={wheelRotation} totalItems={services.length} />
                                ))}
                            </div>
                        </motion.div>
                    </div>
                </div>
            </div>
        </motion.div>
    );
}