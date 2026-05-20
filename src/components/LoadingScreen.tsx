"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useState } from "react";

interface LoadingScreenProps {
  progress: number;
  isLoaded: boolean;
}

export default function LoadingScreen({ progress, isLoaded }: LoadingScreenProps) {
  const [currentFrame, setCurrentFrame] = useState(1);
  const [framesLoaded, setFramesLoaded] = useState(false);
  
  // Preload logo frames
  useEffect(() => {
    let loaded = 0;
    const frames = Array.from({ length: 18 }, (_, i) => {
      const img = new Image();
      img.src = `/logo normal/${i + 1}.webp`;
      img.onload = () => {
        loaded++;
        if (loaded === 18) setFramesLoaded(true);
      };
      return img;
    });
  }, []);

  // Animate the logo frames (1-18)
  useEffect(() => {
    if (isLoaded || !framesLoaded) return;
    const interval = setInterval(() => {
      setCurrentFrame((prev) => (prev >= 18 ? 1 : prev + 1));
    }, 60); // Faster logo animation for better energy
    return () => clearInterval(interval);
  }, [isLoaded, framesLoaded]);

  return (
    <AnimatePresence>
      {!isLoaded && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ 
            opacity: 0,
            transition: { duration: 1, ease: [0.76, 0, 0.24, 1] }
          }}
          className="fixed inset-0 z-[1000] flex flex-col items-center justify-center bg-[#05060F] overflow-hidden"
        >
          {/* Moving Background Elements */}
          <motion.div 
            animate={{ 
              scale: [1, 1.2, 1],
              opacity: [0.1, 0.15, 0.1]
            }}
            transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-[var(--color-primary)]/10 rounded-full blur-[140px] pointer-events-none" 
          />
          
          <div className="relative z-10 flex flex-col items-center w-full max-w-sm px-8">
            {/* Logo Container */}
            <div className="w-32 h-32 md:w-40 md:h-40 relative mb-16 flex items-center justify-center">
              {/* Outer Glow Ring */}
              <motion.div 
                animate={{ rotate: 360 }}
                transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
                className="absolute inset-0 border border-white/5 rounded-full"
              />
              <motion.div 
                animate={{ rotate: -360 }}
                transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
                className="absolute -inset-4 border border-white/5 rounded-full border-dashed"
              />

              {framesLoaded ? (
                [...Array(18)].map((_, i) => (
                  <img
                    key={i}
                    src={`/logo normal/${i + 1}.webp`}
                    alt="Loading Logo"
                    className={`absolute inset-0 w-full h-full object-contain transition-opacity duration-75 ${
                      currentFrame === i + 1 ? "opacity-100" : "opacity-0"
                    }`}
                  />
                ))
              ) : (
                <div className="w-12 h-12 border-2 border-white/10 border-t-[var(--color-primary)] rounded-full animate-spin" />
              )}
            </div>

            {/* Progress Section */}
            <div className="w-full">
              <div className="flex justify-between items-end w-full mb-4">
                <div className="flex flex-col">
                  <span className="text-white/40 text-[9px] uppercase tracking-[0.4em] font-bold mb-1">
                    Phase
                  </span>
                  <span className="text-white text-[11px] uppercase tracking-[0.2em] font-semibold">
                    {progress < 100 ? "Syncing Assets" : "Initialization Complete"}
                  </span>
                </div>
                <div className="flex flex-col items-end">
                   <span className="text-[var(--color-primary)] text-2xl font-mono font-black tracking-tighter leading-none">
                    {progress}<span className="text-[10px] ml-0.5 opacity-50">%</span>
                  </span>
                </div>
              </div>
              
              {/* Progress Bar Container */}
              <div className="w-full h-[3px] bg-white/5 rounded-full overflow-hidden relative">
                {/* Track Background */}
                <div className="absolute inset-0 bg-white/5" />
                
                {/* Active Progress */}
                <motion.div 
                  className="absolute top-0 left-0 h-full bg-gradient-to-r from-[var(--color-primary)] via-[var(--color-glow-pink)] to-[var(--color-primary)] bg-[length:200%_100%] shadow-[0_0_20px_rgba(124,92,255,0.6)]"
                  initial={{ width: 0 }}
                  animate={{ 
                    width: `${progress}%`,
                    backgroundPosition: ["0% 0%", "200% 0%"]
                  }}
                  transition={{ 
                    width: { duration: 0.5, ease: "easeOut" },
                    backgroundPosition: { duration: 2, repeat: Infinity, ease: "linear" }
                  }}
                />
              </div>
              
              <div className="mt-12 flex justify-center">
                <div className="flex gap-1">
                  {[...Array(3)].map((_, i) => (
                    <motion.div
                      key={i}
                      animate={{ opacity: [0.2, 1, 0.2] }}
                      transition={{ duration: 1.5, repeat: Infinity, delay: i * 0.2 }}
                      className="w-1 h-1 rounded-full bg-[var(--color-primary)]"
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Decorative Corner Accents */}
          <div className="absolute top-12 left-12 w-6 h-6 border-t-2 border-l-2 border-white/5" />
          <div className="absolute bottom-12 right-12 w-6 h-6 border-b-2 border-r-2 border-white/5" />
        </motion.div>
      )}
    </AnimatePresence>
  );
}

