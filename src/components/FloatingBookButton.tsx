"use client";

import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { Calendar, X } from "lucide-react";
import { useState, useEffect } from "react";
import { trackCustomPixelEvent } from "@/lib/meta-tracking";

interface FloatingBookButtonProps {
  href: string;
  label?: string;
}

export default function FloatingBookButton({
  href,
  label = "Book a Meeting",
}: FloatingBookButtonProps) {
  const [visible, setVisible] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setVisible(true), 2500);
    return () => clearTimeout(timer);
  }, []);

  if (dismissed) return null;

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 100, opacity: 0 }}
          transition={{ type: "spring", stiffness: 260, damping: 22 }}
          className="fixed bottom-6 left-1/2 -translate-x-1/2 md:left-auto md:right-8 md:translate-x-0 z-[200] flex items-center gap-2"
        >
          {/* Pulsing ring behind the button */}
          <span className="absolute inset-0 rounded-full animate-ping bg-[var(--color-primary)] opacity-20 pointer-events-none" />

          <Link
            href={href}
            onClick={() =>
              trackCustomPixelEvent("FloatingBookNowClicked", { source: href })
            }
            className="relative inline-flex items-center gap-3 bg-[var(--color-primary)] hover:bg-[var(--color-primary-highlight)] text-white font-bold px-6 py-4 rounded-full shadow-[0_8px_40px_rgba(124,92,255,0.55)] hover:shadow-[0_8px_60px_rgba(124,92,255,0.75)] hover:-translate-y-0.5 transition-all duration-300 text-sm md:text-base whitespace-nowrap"
          >
            <Calendar size={18} className="shrink-0" />
            {label}
          </Link>

          <button
            onClick={() => setDismissed(true)}
            aria-label="Dismiss"
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 flex items-center justify-center text-white/70 hover:text-white transition-all shrink-0"
          >
            <X size={14} />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
