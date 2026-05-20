"use client";
import Link from "next/link";
import { motion, Variants, AnimatePresence } from "framer-motion";
import { useState } from "react";
import { Menu, X } from "lucide-react";
import { trackCustomPixelEvent } from "@/lib/meta-tracking";

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);

  const itemDrop: Variants = {
    hidden: { y: "-100%", opacity: 0 },
    show: { y: "0%", opacity: 1, transition: { type: "spring", damping: 20, stiffness: 100 } },
  };

  const navLinks = [
    { name: 'About Us', href: '/#section-about' },
    { name: 'Services', href: '/services' },
    { name: 'TVC/OVC', href: '/#section-tvc' },
    { name: 'EXHIBITIONS', href: '/#section-exhibition' },
  ];

  return (
    <div className="sticky top-0 z-[100] w-full backdrop-blur-xl bg-[#05060F]/80 border-b border-white/10">
      <div className="max-w-[1400px] mx-auto px-6 md:px-12">
        <motion.nav variants={itemDrop} initial="hidden" animate="show" className="flex justify-between items-center py-6 w-full relative">
          
          <Link href="/" className="text-xl md:text-2xl font-bold tracking-[0.2em] uppercase mix-blend-overlay text-white/80 hover:text-white transition-colors z-50">
            Crazy Turtle
          </Link>

          {/* Desktop Menu */}
          <div className="hidden md:flex flex-wrap justify-center gap-6 lg:gap-8 items-center font-medium">
            {navLinks.map((link) => (
              <Link 
                key={link.name} 
                href={link.href} 
                className="hover:text-[var(--color-primary)] transition-colors text-sm lg:text-base uppercase tracking-wider"
              >
                {link.name}
              </Link>
            ))}
            <Link 
              href="/book" 
              onClick={() => trackCustomPixelEvent('BookMeetingInitiated', { location: 'navbar_desktop' })}
              className="bg-[var(--color-primary)] hover:bg-[#ff5555] hover:scale-105 transition-all duration-300 ease-out text-white font-semibold py-2 px-6 rounded-full shadow-[0_0_15px_rgba(255,107,107,0.3)] hover:shadow-[0_0_25px_rgba(255,107,107,0.5)] whitespace-nowrap"
            >
              Book a meeting
            </Link>
          </div>

          {/* Mobile Hamburger Toggle */}
          <button 
            className="md:hidden text-white/80 hover:text-white z-50 p-2"
            onClick={() => setIsOpen(!isOpen)}
            aria-label="Toggle Menu"
          >
            {isOpen ? <X size={28} /> : <Menu size={28} />}
          </button>
        </motion.nav>

        {/* Mobile Dropdown Menu */}
        <AnimatePresence>
          {isOpen && (
            <motion.div 
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3 }}
              className="md:hidden overflow-hidden bg-[#05060F] absolute top-full left-0 w-full border-b border-white/10 shadow-2xl"
            >
              <div className="flex flex-col px-6 py-8 gap-6 text-center">
                {navLinks.map((link) => (
                  <Link 
                    key={link.name} 
                    href={link.href} 
                    onClick={() => setIsOpen(false)}
                    className="text-lg font-medium text-white/80 hover:text-[var(--color-primary)] transition-colors uppercase tracking-widest border-b border-white/5 pb-4"
                  >
                    {link.name}
                  </Link>
                ))}
                <div className="pt-4">
                  <Link 
                    href="/book" 
                    onClick={() => {
                        setIsOpen(false);
                        trackCustomPixelEvent('BookMeetingInitiated', { location: 'navbar_mobile' });
                    }}
                    className="inline-block w-full max-w-[250px] bg-[var(--color-primary)] hover:bg-[#ff5555] transition-all duration-300 ease-out text-white font-bold py-4 px-6 rounded-full shadow-[0_0_20px_rgba(255,107,107,0.4)] tracking-wide"
                  >
                    BOOK A MEETING
                  </Link>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
