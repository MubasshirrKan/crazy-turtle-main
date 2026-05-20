"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MessageCircle, Heart, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const messages = [
  "Instantly know if you can work with us",
  "Talk to our agent",
  "Tell us about your project and instantly know your cost"
];

export default function ChatFloatingButton() {
  const [isMounted, setIsMounted] = useState(false);
  const [currentMessage, setCurrentMessage] = useState(0);
  const [showNotification, setShowNotification] = useState(true);
  const pathname = usePathname();

  useEffect(() => {
    setIsMounted(true);
  }, []);

  useEffect(() => {
    if (!isMounted || !pathname || pathname.includes("/know-our-services") || pathname.includes("/crazy-admin")) {
        return;
    }

    const interval = setInterval(() => {
      setCurrentMessage((prev) => (prev + 1) % messages.length);
    }, 5000);
    return () => clearInterval(interval);
  }, [isMounted, pathname]);

  // Hide on know-our-services and admin pages
  if (!isMounted || !pathname || pathname.includes("/know-our-services") || pathname.includes("/crazy-admin")) {
    return null;
  }

  return (
    <div className="fixed bottom-8 right-8 z-[1000] flex flex-col items-end gap-4 pointer-events-none">
      <AnimatePresence>
        {showNotification && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: 20 }}
            className="pointer-events-auto relative mb-2"
          >
            <div className="bg-white/10 backdrop-blur-xl border border-white/20 p-4 rounded-2xl shadow-2xl max-w-[280px] relative overflow-hidden group">
               {/* Close button */}
               <button 
                onClick={() => setShowNotification(false)}
                className="absolute top-2 right-2 text-white/40 hover:text-white transition-colors"
               >
                 <X size={14} />
               </button>

               <motion.p 
                key={currentMessage}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="text-sm text-white font-medium pr-4"
               >
                 {messages[currentMessage]}
               </motion.p>
               
               <div className="mt-2 h-1 w-full bg-white/5 rounded-full overflow-hidden">
                 <motion.div 
                   key={currentMessage}
                   initial={{ width: "0%" }}
                   animate={{ width: "100%" }}
                   transition={{ duration: 5, ease: "linear" }}
                   className="h-full bg-[var(--color-primary)]"
                 />
               </div>
            </div>
            {/* Arrow */}
            <div className="absolute -bottom-2 right-6 w-4 h-4 bg-white/10 border-r border-b border-white/20 rotate-45 backdrop-blur-xl" />
          </motion.div>
        )}
      </AnimatePresence>

      <div className="relative pointer-events-auto">
        {/* Heartbeat Waves */}
        <div className="absolute inset-0 flex items-center justify-center">
          <motion.div 
            animate={{ scale: [1, 1.8], opacity: [0.5, 0] }}
            transition={{ duration: 2, repeat: Infinity, ease: "easeOut" }}
            className="absolute w-full h-full rounded-full bg-[var(--color-primary)]"
          />
          <motion.div 
            animate={{ scale: [1, 2.2], opacity: [0.3, 0] }}
            transition={{ duration: 2, repeat: Infinity, ease: "easeOut", delay: 0.5 }}
            className="absolute w-full h-full rounded-full bg-[var(--color-primary)]"
          />
        </div>

        <Link href="/know-our-services">
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            className="w-16 h-16 rounded-full bg-gradient-to-tr from-[var(--color-primary)] to-[var(--color-glow-pink)] flex items-center justify-center text-white shadow-[0_0_30px_rgba(124,92,255,0.6)] relative z-10 group"
          >
            <motion.div
                animate={{ scale: [1, 1.2, 1] }}
                transition={{ duration: 0.8, repeat: Infinity, ease: "easeInOut" }}
            >
                <MessageCircle size={32} />
            </motion.div>
          </motion.button>
        </Link>
      </div>
    </div>
  );
}
