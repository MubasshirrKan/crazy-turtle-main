"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Mail, MapPin, Phone, ArrowRight, Facebook, Instagram, Linkedin, Youtube, MessageCircle } from "lucide-react";
import { useState, useEffect } from "react";

export default function Footer({ initialData }: { initialData?: any }) {
    const [settings, setSettings] = useState<any>(initialData || null);

    useEffect(() => {
        if (!initialData) {
            fetch('/api/frontend')
              .then(res => res.json())
              .then(data => {
                if (data.settings && Object.keys(data.settings).length > 0) {
                  setSettings(data.settings);
                }
              })
              .catch(err => console.error("Error loading footer settings:", err));
        }
    }, [initialData]);

    return (
        <footer className="relative bg-[#05060F] pt-32 pb-8 overflow-hidden z-30 border-t border-white/5 mt-20">
            {/* Background Glows */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-[1000px] h-[300px] bg-[var(--color-primary)]/5 blur-[150px] rounded-full pointer-events-none" />
            <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-[var(--color-glow-violet)]/5 blur-[150px] rounded-full pointer-events-none" />
            <div className="absolute top-1/2 right-0 w-[400px] h-[400px] bg-[var(--color-glow-purple)]/5 blur-[150px] rounded-full pointer-events-none" />
            
            <motion.div 
                initial={{ y: 50, opacity: 0 }} 
                whileInView={{ y: 0, opacity: 1 }} 
                viewport={{ once: true, margin: "-50px" }} 
                transition={{ duration: 0.8 }} 
                className="max-w-[1400px] mx-auto px-6 md:px-12 relative z-10"
            >
                {/* CTA Section */}
                <div className="relative w-full bg-white/5 backdrop-blur-xl border border-white/10 rounded-[32px] p-10 md:p-16 text-center shadow-[0_30px_60px_rgba(0,0,0,0.4)] overflow-hidden group">
                    <div className="absolute inset-0 bg-gradient-to-b from-[var(--color-primary)]/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-1000 pointer-events-none" />
                    <h2 className="text-4xl md:text-5xl lg:text-6xl font-black text-white mb-6 tracking-tight relative z-10">
                        Ready to create something <span className="text-sweep-glow tracking-tight text-transparent bg-clip-text">extraordinary?</span>
                    </h2>
                    <p className="text-lg md:text-xl text-[var(--color-text-muted)] max-w-2xl mx-auto mb-10 relative z-10 font-light leading-relaxed">
                        Partner with us to transform your vision into cinematic reality. From concept to final render, we deliver premium visual experiences.
                    </p>
                    <Link href="/book" className="relative z-10 inline-flex items-center gap-3 bg-[var(--color-primary)] hover:bg-[#ff5555] text-white transition-all duration-300 rounded-full px-10 py-5 font-bold text-lg shadow-[0_0_30px_rgba(255,107,107,0.3)] hover:shadow-[0_0_50px_rgba(255,107,107,0.5)] hover:-translate-y-1">
                        Start a Project
                        <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
                    </Link>
                </div>

                {/* Main Footer Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-12 mt-24 mb-16 relative z-10">
                    {/* Brand Column */}
                    <div className="lg:col-span-4">
                        <h3 className="text-2xl font-black text-white tracking-widest uppercase mb-6 flex items-center gap-3">
                            CRAZY TURTLE
                        </h3>
                        <p className="text-[var(--color-text-muted)] leading-relaxed mb-8 max-w-sm font-light">
                            {settings?.shortAbout || "Ready to dominate? Crazy Turtle, your Marketing Genie, delivers 360-degree digital, app & RE solutions! 95% of our clients see massive engagement. Skyrocket sales today"}
                        </p>
                        
                        {/* Socials */}
                        <div className="flex gap-4">
                            {[
                                { icon: Facebook, url: settings?.socialFacebook || "#" },
                                { icon: Instagram, url: settings?.socialInstagram || "#" },
                                { icon: Linkedin, url: settings?.socialLinkedin || "#" },
                                { icon: Youtube, url: settings?.socialTwitter || "#" }, // Using Twitter field as placeholder if youtube not in DB yet
                                { icon: MessageCircle, url: `https://wa.me/${settings?.contactNumber?.replace(/[^0-9]/g, '') || '8801755944664'}` }
                            ].map((social, i) => {
                                const Icon = social.icon;
                                return (
                                    <a key={i} href={social.url} target="_blank" rel="noopener noreferrer" className="w-10 h-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-white/70 hover:text-white hover:bg-white/10 hover:border-[var(--color-primary)]/50 hover:shadow-[0_0_15px_rgba(255,107,107,0.3)] transition-all duration-300 hover:-translate-y-1">
                                        <Icon size={18} />
                                    </a>
                                );
                            })}
                        </div>
                    </div>

                    {/* Navigation */}
                    <div className="lg:col-span-2 lg:col-start-6">
                        <h4 className="text-white font-bold mb-6 tracking-wide text-lg">Navigation</h4>
                        <ul className="space-y-4">
                            {[
                                { name: 'Home', id: '/' }, 
                                { name: 'About Us', id: '/#section-about' }, 
                                { name: 'Services', id: '/services' }, 
                                { name: 'TVC/OVC', id: '/#section-tvc' }, 
                                { name: 'Exhibitions', id: '/#section-exhibition' }
                            ].map((link) => (
                                <li key={link.name}>
                                    <Link href={link.id} className="text-[var(--color-text-muted)] hover:text-white transition-colors inline-block relative group font-light">
                                        {link.name}
                                        <span className="absolute -bottom-1 left-0 w-0 h-[1px] bg-[var(--color-primary)] transition-all duration-300 group-hover:w-full" />
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Expertise */}
                    <div className="lg:col-span-3">
                        <h4 className="text-white font-bold mb-6 tracking-wide text-lg">Expertise</h4>
                        <ul className="space-y-4">
                            {[
                                { name: 'Landing Pages & Funnels', id: 'conversion-focused-landing-page' },
                                { name: 'Shopify / WooCommerce', id: 'full-shopify-woocommerce-store-setup' },
                                { name: 'Ads & Lead Generation', id: 'meta-ads-funnel-setup-optimization' },
                                { name: 'Video Ads & CGI', id: 'video-ads-production' },
                                { name: 'AI & Business Automation', id: 'marketing-business-automation' }
                            ].map((service) => (
                                <li key={service.name}>
                                    <Link href={`/services#${service.id}`} className="text-[var(--color-text-muted)] hover:text-white transition-colors inline-block relative group font-light">
                                        {service.name}
                                        <span className="absolute -bottom-1 left-0 w-0 h-[1px] bg-[var(--color-primary)] transition-all duration-300 group-hover:w-full" />
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Contact */}
                    <div className="lg:col-span-3">
                        <h4 className="text-white font-bold mb-6 tracking-wide text-lg">Get in Touch</h4>
                        <ul className="space-y-5">
                            <li className="flex items-start gap-4 text-[var(--color-text-muted)] group">
                                <MapPin size={20} className="text-[var(--color-primary)] shrink-0 mt-1" />
                                <span className="font-light group-hover:text-white transition-colors">{settings?.address || "www.crazy-turtle.com"}</span>
                            </li>
                            <li className="flex items-center gap-4 text-[var(--color-text-muted)] group">
                                <Phone size={20} className="text-[var(--color-primary)] shrink-0" />
                                <a href={`tel:${settings?.contactNumber || '01755944664'}`} className="font-light group-hover:text-white transition-colors">{settings?.contactNumber || "01755944664"}</a>
                            </li>
                            <li className="flex items-center gap-4 text-[var(--color-text-muted)] group">
                                <Mail size={20} className="text-[var(--color-primary)] shrink-0" />
                                <a href="mailto:info@crazy-turtle.com" className="font-light group-hover:text-white transition-colors">info@crazy-turtle.com</a>
                            </li>
                        </ul>
                    </div>
                </div>

                {/* Bottom Bar */}
                <div className="pt-8 border-t border-white/10 flex flex-col md:flex-row justify-between items-center gap-4 relative z-10">
                    <p className="text-white/40 text-sm font-light tracking-wide">
                        &copy; {new Date().getFullYear()} Crazy Turtle Studio. All rights reserved.
                    </p>
                    <div className="flex gap-6 text-sm font-light tracking-wide">
                        <Link href="/privacy" className="text-white/40 hover:text-white transition-colors">Privacy Policy</Link>
                        <Link href="/terms" className="text-white/40 hover:text-white transition-colors">Terms of Service</Link>
                    </div>
                </div>
            </motion.div>
        </footer>
    );
}