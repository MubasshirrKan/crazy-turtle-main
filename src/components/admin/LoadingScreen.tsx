'use client'

import { motion } from 'framer-motion'

interface LoadingScreenProps {
  fullScreen?: boolean
  message?: string
}

export default function LoadingScreen({ fullScreen = true, message = 'Loading System...' }: LoadingScreenProps) {
  return (
    <div className={`${fullScreen ? 'fixed inset-0 z-[100]' : 'w-full h-[400px] rounded-3xl'} flex flex-col items-center justify-center bg-[#05060F] overflow-hidden`}>
      {/* Background Glows */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] h-[300px] bg-[#7C5CFF]/20 blur-[120px] rounded-full animate-pulse" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[200px] h-[200px] bg-[#FF6B6B]/10 blur-[80px] rounded-full animate-bounce" style={{ animationDuration: '3s' }} />

      <div className="relative flex flex-col items-center">
        {/* Animated Neon Ring */}
        <div className="relative w-24 h-24">
            <motion.div 
                animate={{ rotate: 360 }}
                transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                className="absolute inset-0 border-t-2 border-r-2 border-[var(--color-primary)] rounded-full shadow-[0_0_15px_rgba(255,107,107,0.5)]"
            />
            <motion.div 
                animate={{ rotate: -360 }}
                transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
                className="absolute inset-2 border-b-2 border-l-2 border-[#7C5CFF] rounded-full shadow-[0_0_15px_rgba(124,92,255,0.5)]"
            />
            
            {/* Center Turtle Eye/Pulse */}
            <motion.div 
                animate={{ scale: [1, 1.2, 1] }}
                transition={{ duration: 1.5, repeat: Infinity }}
                className="absolute inset-8 bg-white rounded-full shadow-[0_0_20px_#fff,0_0_40px_var(--color-primary)]"
            />
        </div>

        {/* Text with Neon Flicker */}
        <motion.div 
            initial={{ opacity: 0.5 }}
            animate={{ opacity: [0.5, 1, 0.8, 1, 0.5] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="mt-8 flex flex-col items-center gap-2"
        >
            <span className="text-sm font-black text-white tracking-[0.3em] uppercase ml-[0.3em] drop-shadow-[0_0_10px_rgba(255,255,255,0.5)]">
                Crazy Turtle
            </span>
            <div className="flex items-center gap-1.5">
                <div className="w-1 h-1 bg-[var(--color-primary)] rounded-full animate-ping" />
                <span className="text-[10px] font-bold text-[#A9ABCB] uppercase tracking-widest">{message}</span>
                <div className="w-1 h-1 bg-[#7C5CFF] rounded-full animate-ping" style={{ animationDelay: '0.2s' }} />
            </div>
        </motion.div>
      </div>

      {/* Progress Line */}
      <div className="absolute bottom-0 left-0 w-full h-[1px] bg-white/5">
        <motion.div 
            initial={{ x: '-100%' }}
            animate={{ x: '100%' }}
            transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
            className="w-1/3 h-full bg-gradient-to-r from-transparent via-[var(--color-primary)] to-transparent"
        />
      </div>
    </div>
  )
}
