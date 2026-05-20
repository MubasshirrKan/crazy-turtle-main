"use client";

import { useRef } from "react";
import { useScroll, motion, useTransform } from "framer-motion";
import Link from "next/link";
import { trackCustomPixelEvent } from "@/lib/meta-tracking";

const VIDEO_URL =
  "https://res.cloudinary.com/dhwpo1sot/video/upload/v1779024810/new_video-2_gdpjln.mp4";

export default function ScrollyTellingCanvas() {
  const containerRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });

  // ─── Scroll-driven text + blur transforms ───────────────────────────────────
  const pointerEvents90 = useTransform(scrollYProgress, (v) =>
    v >= 0.85 ? "auto" : "none"
  );

  // 0% segment — visible at start, exits at 15-20%
  const opacity0 = useTransform(
    scrollYProgress,
    [0, 0.05, 0.15, 0.2, 1],
    [1, 1, 1, 0, 0]
  );
  const y0 = useTransform(
    scrollYProgress,
    [0, 0.05, 0.15, 0.2, 1],
    [0, 0, 0, -50, -50]
  );
  const filter0 = useTransform(
    scrollYProgress,
    [0.15, 0.2],
    ["blur(0px)", "blur(12px)"]
  );

  // 30% segment — enters 25-30%, exits 45-50%
  const opacity30 = useTransform(
    scrollYProgress,
    [0, 0.25, 0.3, 0.45, 0.5, 1],
    [0, 0, 1, 1, 0, 0]
  );
  const y30 = useTransform(
    scrollYProgress,
    [0, 0.25, 0.3, 0.45, 0.5, 1],
    [50, 50, 0, 0, -50, -50]
  );
  const filter30 = useTransform(
    scrollYProgress,
    [0.25, 0.3, 0.45, 0.5],
    ["blur(12px)", "blur(0px)", "blur(0px)", "blur(12px)"]
  );

  // 60% segment — enters 55-60%, exits 75-80%
  const opacity60 = useTransform(
    scrollYProgress,
    [0, 0.55, 0.6, 0.75, 0.8, 1],
    [0, 0, 1, 1, 0, 0]
  );
  const y60 = useTransform(
    scrollYProgress,
    [0, 0.55, 0.6, 0.75, 0.8, 1],
    [50, 50, 0, 0, -50, -50]
  );
  const filter60 = useTransform(
    scrollYProgress,
    [0.55, 0.6, 0.75, 0.8],
    ["blur(12px)", "blur(0px)", "blur(0px)", "blur(12px)"]
  );

  // 90% segment — enters 85-90%, stays sharp to end
  const opacity90 = useTransform(
    scrollYProgress,
    [0, 0.85, 0.9, 1],
    [0, 0, 1, 1]
  );
  const y90 = useTransform(
    scrollYProgress,
    [0, 0.85, 0.9, 1],
    [50, 50, 0, 0]
  );
  const filter90 = useTransform(
    scrollYProgress,
    [0.85, 0.9],
    ["blur(12px)", "blur(0px)"]
  );

  // ─── Exit (antigravity) ──────────────────────────────────────────────────────
  const { scrollYProgress: exitProgress } = useScroll({
    target: containerRef,
    offset: ["end end", "end start"],
  });

  const exitY = useTransform(exitProgress, [0, 1], ["0vh", "-15vh"]);
  const exitRotate = useTransform(exitProgress, [0, 1], [0, 3]);
  const exitScale = useTransform(exitProgress, [0, 1], [1, 0.9]);
  const exitOpacity = useTransform(exitProgress, [0, 0.6], [1, 0]);
  const exitFilter = useTransform(exitProgress, [0, 0.6], ["blur(0px)", "blur(10px)"]);

  return (
    <div
      id="section-A"
      ref={containerRef}
      className="relative w-full bg-[var(--color-bg-obsidian)] h-[400vh]"
    >
      <motion.div
        style={{
          y: exitY,
          rotate: exitRotate,
          scale: exitScale,
          opacity: exitOpacity,
          filter: exitFilter,
        }}
        className="sticky top-0 h-screen w-full overflow-hidden"
      >
        {/* ── Background video (autoplay loop) ──────────────────────────────── */}
        <div className="absolute inset-0 z-0">
          {/* eslint-disable-next-line jsx-a11y/media-has-caption */}
          <video
            src={VIDEO_URL}
            autoPlay
            loop
            muted
            playsInline
            className="absolute inset-0 w-full h-full object-cover"
          />
          {/* Darken overlay for text legibility */}
          <div className="absolute inset-0 bg-black/35 pointer-events-none" />
        </div>

        {/* ── Overlays ──────────────────────────────────────────────────────── */}
        <div className="absolute inset-0 z-10 pointer-events-none flex flex-col items-center justify-center p-6 text-center">

          {/* Brand Watermark */}
          <div className="absolute top-8 left-0 right-0 z-20 flex justify-center w-full">
            <span className="text-xl md:text-2xl font-bold tracking-[0.2em] text-white/50 uppercase font-sans mix-blend-overlay">
              CRAZY TURTLE
            </span>
          </div>

          {/* 0% Overlay */}
          <motion.div
            style={{ opacity: opacity0, y: y0, filter: filter0 }}
            className="absolute w-full max-w-4xl px-4"
          >
            <motion.div
              animate={{ y: [-4, 4, -4] }}
              transition={{ repeat: Infinity, duration: 6, ease: "easeInOut" }}
            >
              <h2 className="text-4xl md:text-6xl lg:text-7xl font-bold text-white tracking-tight drop-shadow-xl glass-panel p-8 rounded-2xl md:rounded-3xl inline-block shadow-glow-primary">
                <span className="absolute inset-0 rounded-2xl md:rounded-3xl bg-gradient-to-tr from-white/8 to-transparent pointer-events-none" />
                Every great brand starts with an{" "}
                <span className="text-gradient-mesh">idea</span>
              </h2>
            </motion.div>
          </motion.div>

          {/* 30% Overlay */}
          <motion.div
            style={{ opacity: opacity30, y: y30, filter: filter30 }}
            className="absolute w-full max-w-4xl px-4"
          >
            <motion.div
              animate={{ y: [4, -4, 4] }}
              transition={{ repeat: Infinity, duration: 7, ease: "easeInOut" }}
            >
              <h2 className="text-4xl md:text-6xl lg:text-7xl font-bold text-white tracking-tight drop-shadow-xl glass-panel p-8 rounded-2xl md:rounded-3xl inline-block shadow-glow-pink">
                <span className="absolute inset-0 rounded-2xl md:rounded-3xl bg-gradient-to-tr from-white/8 to-transparent pointer-events-none" />
                We turn it into a powerful <br />
                <span className="text-gradient-mesh">digital presence.</span>
              </h2>
            </motion.div>
          </motion.div>

          {/* 60% Overlay */}
          <motion.div
            style={{ opacity: opacity60, y: y60, filter: filter60 }}
            className="absolute w-full max-w-4xl px-4"
          >
            <motion.div
              animate={{ y: [-4, 4, -4] }}
              transition={{ repeat: Infinity, duration: 6.5, ease: "easeInOut" }}
            >
              <h2 className="text-4xl md:text-6xl lg:text-7xl font-bold text-white tracking-tight drop-shadow-xl glass-panel p-8 rounded-2xl md:rounded-3xl inline-block shadow-glow-primary">
                <span className="absolute inset-0 rounded-2xl md:rounded-3xl bg-gradient-to-tr from-white/8 to-transparent pointer-events-none" />
                Traffic. Funnels. Automation.{" "}
                <br className="md:hidden" />
                <span className="text-gradient-mesh">Growth.</span>
              </h2>
            </motion.div>
          </motion.div>

          {/* 90% Overlay */}
          <motion.div
            style={{
              opacity: opacity90,
              y: y90,
              filter: filter90,
              pointerEvents: pointerEvents90 as unknown as "auto" | "none",
            }}
            className="absolute w-full max-w-4xl px-4 flex flex-col items-center justify-center gap-10"
          >
            <motion.div
              animate={{ y: [4, -4, 4] }}
              transition={{ repeat: Infinity, duration: 7.5, ease: "easeInOut" }}
            >
              <h2 className="text-4xl md:text-6xl lg:text-7xl font-bold text-white tracking-tight drop-shadow-xl glass-panel p-8 rounded-2xl md:rounded-3xl shadow-glow-pink">
                <span className="absolute inset-0 rounded-2xl md:rounded-3xl bg-gradient-to-tr from-white/8 to-transparent pointer-events-none" />
                Let&apos;s build your next <br />
                <span className="text-gradient-mesh">success story.</span>
              </h2>
            </motion.div>

            {/* CTA with spinning dashed rings */}
            <div className="relative inline-flex items-center justify-center">
              {/* Outer spinning ring */}
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
                className="absolute inset-[-14px] rounded-full border border-dashed border-white/20 pointer-events-none"
              />
              {/* Inner counter-rotating ring */}
              <motion.div
                animate={{ rotate: -360 }}
                transition={{ duration: 12, repeat: Infinity, ease: "linear" }}
                className="absolute inset-[-6px] rounded-full border border-dashed border-purple-400/30 pointer-events-none"
              />
              <Link
                href="/book"
                onClick={() =>
                  trackCustomPixelEvent("BookMeetingInitiated", {
                    location: "scrolly_telling",
                  })
                }
                className="bg-button-gradient hover:scale-105 transition-all duration-300 ease-out text-white font-semibold py-[14px] px-[28px] rounded-[30px] shadow-glow-primary flex items-center justify-center group overflow-hidden relative cursor-pointer"
              >
                <span className="relative z-10 text-lg tracking-wide">
                  Book a Meeting
                </span>
              </Link>
            </div>
          </motion.div>

          {/* Scroll indicator — fades with the first overlay */}
          <motion.div
            style={{ opacity: opacity0 }}
            className="absolute bottom-8 inset-x-0 flex flex-col items-center gap-3 pointer-events-none"
          >
            <div className="w-[1px] h-14 bg-white/15 relative overflow-hidden rounded-full">
              <motion.div
                animate={{ y: ["-100%", "100%"] }}
                transition={{ repeat: Infinity, duration: 1.8, ease: "easeInOut" }}
                className="absolute inset-0 bg-white/70"
              />
            </div>
            <span className="text-white/40 text-[10px] uppercase tracking-[0.3em] font-sans">
              scroll
            </span>
          </motion.div>

        </div>
      </motion.div>
    </div>
  );
}
