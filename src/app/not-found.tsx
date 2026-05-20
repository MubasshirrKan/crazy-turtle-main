"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { MoveLeft, Home, Search } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export default function NotFound() {
  return (
    <main className="bg-[#05060F] min-h-screen text-white w-full relative selection:bg-[var(--color-primary)]/30 overflow-hidden">
      <Navbar />
      
      {/* Decorative Glows */}
      <div className="absolute top-[-10%] left-1/2 -translate-x-1/2 w-full max-w-[1000px] h-[600px] bg-[var(--color-primary)]/10 blur-[150px] rounded-full pointer-events-none z-0" />
      <div className="fixed bottom-[10%] left-[-10%] w-[500px] h-[500px] bg-[var(--color-glow-blue)]/5 blur-[150px] rounded-full pointer-events-none z-0" />
      <div className="fixed top-[30%] right-[-10%] w-[400px] h-[400px] bg-[var(--color-primary)]/5 blur-[120px] rounded-full pointer-events-none z-0" />

      <section className="relative z-10 pt-32 pb-20 px-4 md:px-8 min-h-[85vh] flex flex-col items-center justify-center text-center">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="max-w-3xl w-full"
        >
          {/* Animated 404 Number */}
          <div className="relative mb-8">
            <motion.h1 
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.2, duration: 1, type: "spring", bounce: 0.4 }}
              className="text-[120px] md:text-[200px] font-black leading-none tracking-tighter text-transparent bg-clip-text bg-gradient-to-b from-white to-white/10 select-none"
            >
              404
            </motion.h1>
            <div className="absolute inset-0 flex items-center justify-center blur-3xl bg-[var(--color-primary)]/20 -z-10 rounded-full scale-75 opacity-50" />
          </div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5, duration: 0.8 }}
          >
            <h2 className="text-3xl md:text-5xl font-black text-white mb-6 tracking-tight">
              The Turtle Lost Its Way!
            </h2>
            <p className="text-[var(--color-text-muted)] text-lg md:text-xl font-light leading-relaxed mb-12 max-w-xl mx-auto">
              It looks like the page you&apos;re looking for has vanished into the digital void or never existed in this dimension.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <Link href="/">
                <motion.button
                  whileHover={{ scale: 1.05, y: -2 }}
                  whileTap={{ scale: 0.98 }}
                  className="bg-[var(--color-primary)] hover:bg-[#ff5555] text-white rounded-full px-8 py-4 font-bold transition-all shadow-[0_0_20px_rgba(124,92,255,0.3)] hover:shadow-[0_0_30px_rgba(124,92,255,0.5)] flex items-center gap-2 group"
                >
                  <Home size={20} />
                  Back to Home
                </motion.button>
              </Link>
              
              <Link href="/services">
                <motion.button
                  whileHover={{ scale: 1.05, y: -2 }}
                  whileTap={{ scale: 0.98 }}
                  className="bg-white/5 hover:bg-white/10 border border-white/10 text-white rounded-full px-8 py-4 font-bold transition-all flex items-center gap-2"
                >
                  <Search size={20} />
                  Explore Services
                </motion.button>
              </Link>
            </div>
          </motion.div>
        </motion.div>

        {/* Subtle Bottom Instruction */}
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.2, duration: 1 }}
          className="mt-20 text-white/20 text-sm font-mono flex items-center gap-2"
        >
          <span className="w-2 h-2 rounded-full bg-[var(--color-primary)] animate-pulse" />
          ERR_PAGE_NOT_FOUND_IN_GENIE_DATABASE
        </motion.div>
      </section>

      <Footer />
    </main>
  );
}
