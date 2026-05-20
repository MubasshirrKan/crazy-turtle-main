"use client";

import { motion, useSpring, useInView, Variants } from "framer-motion";
import { useEffect, useRef, useState, useMemo } from "react";
import { Users, MousePointerClick, TrendingUp } from "lucide-react";
import Image from "next/image";

// Animated Counter Component
function AnimatedCounter({ value, inView }: { value: number; inView: boolean }) {
  const spring = useSpring(0, { duration: 2500, bounce: 0 });
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    if (inView) {
      spring.set(value);
    }
  }, [inView, spring, value]);

  useEffect(() => {
    return spring.on("change", (latest) => {
      setDisplayValue(Math.round(latest));
    });
  }, [spring]);

  return <span>{displayValue}</span>;
}

interface AboutData {
  about: { title: string | null; description: string | null };
  brandLogos?: { url: string; name: string | null }[];
}

export default function AboutSection({ initialData }: { initialData?: AboutData }) {
  const [data, setData] = useState<AboutData | null>(initialData || null);

  useEffect(() => {
    if (!initialData) {
      fetch('/api/frontend')
        .then(res => res.json())
        .then(resData => {
          setData(resData);
        })
        .catch(err => console.error("Error loading about data:", err));
    }
  }, [initialData]);

  const staggerContainer: Variants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.1,
      },
    },
  };

  const itemFloatUp: Variants = {
    hidden: { y: 30, opacity: 0 },
    show: { y: 0, opacity: 1, transition: { duration: 0.6, ease: "easeOut" } },
  };

  const finalLogos = useMemo(() => {
    return data?.brandLogos && data.brandLogos.length > 0 
      ? data.brandLogos.map(l => l.url) 
      : Array.from({ length: 18 }, (_, i) => `/images/logos/${i + 1}.webp`);
  }, [data?.brandLogos]);

  const statsRef = useRef(null);
  const isStatsInView = useInView(statsRef, { once: true, amount: 0.3 });

  return (
    <motion.div 
      initial={{ y: 100, opacity: 0 }}
      whileInView={{ y: 0, opacity: 1 }}
      transition={{ type: "spring", stiffness: 40, damping: 20, mass: 1 }}
      viewport={{ once: true, margin: "-100px" }}
      id="section-about" 
      className="relative min-h-screen bg-[var(--color-bg-obsidian)] text-white pt-24 pb-24 flex flex-col justify-center overflow-hidden"
    >
      <motion.div 
        variants={staggerContainer}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, amount: 0.1 }}
        className="max-w-7xl mx-auto px-6 w-full flex flex-col flex-1 mt-16 md:mt-24"
      >
        {/* Content Section */}
        <div className="w-full flex flex-col xl:flex-row gap-8 mb-16 md:mb-24 flex-1 items-stretch px-4 relative perspective-1000 z-10">
          
          {/* Animated Multiple Curved Glowing Line (Background) */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[150vw] h-[150vh] flex flex-col justify-center items-center pointer-events-none z-0 overflow-hidden mix-blend-screen opacity-40">
            <div className="w-[120%] h-[200px] border-b-[4px] border-[var(--color-primary)] rounded-[50%] curve-glow-line absolute top-[30%] -left-[10%] transform -rotate-6" />
            <div className="w-[120%] h-[200px] border-b-[4px] border-[var(--color-primary)] rounded-[50%] curve-glow-line blur-2xl absolute top-[30%] -left-[10%] transform -rotate-6 opacity-70" />
            <div className="w-[120%] h-[200px] border-t-[4px] border-[var(--color-glow-pink)] rounded-[50%] curve-glow-line absolute top-[50%] -right-[10%] transform rotate-6" />
            <div className="w-[120%] h-[200px] border-t-[4px] border-[var(--color-glow-pink)] rounded-[50%] curve-glow-line blur-2xl absolute top-[50%] -right-[10%] transform rotate-6 opacity-70" />
          </div>

          {/* Main About Card */}
          <motion.div variants={itemFloatUp} className="glass-card rounded-[28px] md:rounded-[32px] flex-1 p-8 md:p-12 lg:p-16 relative z-10 group overflow-hidden flex flex-col justify-center">
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full bg-[var(--color-primary)] opacity-10 blur-[100px] pointer-events-none rounded-full" />

            <h2 className="text-3xl md:text-5xl font-bold mb-8 text-white relative z-10 leading-tight">
              {data?.about?.title ? (
                <div dangerouslySetInnerHTML={{ __html: String(data.about.title) }} />
              ) : (
                <>
                  Welcome to Crazy Turtle — <br className="hidden md:block"/>
                  <span className="text-sweep-glow tracking-tight text-transparent bg-clip-text inline-block">Your Marketing Genie</span>
                </>
              )}
            </h2>

            <div className="space-y-6 text-lg md:text-xl leading-relaxed text-[var(--color-text-secondary)] font-light relative z-10 about-dynamic-content">
              {data?.about?.description ? (
                <div dangerouslySetInnerHTML={{ __html: String(data.about.description) }} />
              ) : (
                <>
                  <p>
                    Welcome to Crazy Turtle—&quot;Your Marketing Genie&quot; and the ultimate global consultation agency providing 360-degree solutions. Our core mission is to bring your imagination to reality by building successful, creative campaigns that leave a lasting impact on your customers&apos; minds.
                  </p>
                  <p>
                    We believe that true success comes from a perfect combination of the right tools. By taking a holistic approach and carefully studying the market, our creative and strategic team crafts customized solutions designed to keep you at the top among your competitors.
                  </p>
                  <p>
                    From advanced digital marketing, media buying, and custom app/web development, to specialized Renewable Energy (RE) project consultation, we cover every angle of your business needs.
                  </p>
                </>
              )}
            </div>

            {!data?.about?.description && (
              <p className="text-xl md:text-2xl font-medium text-white italic relative z-10 mt-10">
                &quot;Let our team of experts brainstorm the perfect ideas to help your brand stand out in a galaxy of competitors.&quot;
              </p>
            )}
          </motion.div>

          {/* Stats Cards Cluster */}
          <motion.div ref={statsRef} variants={staggerContainer} initial="hidden" whileInView="show" viewport={{ once: true }} className="w-full xl:w-80 shrink-0 flex flex-col gap-6 relative z-10">
            {/* Stat Card 1 */}
            <motion.div variants={itemFloatUp} className="glass-card rounded-[24px] p-6 relative group overflow-hidden flex flex-col items-start gap-4">
              <div className="p-3 rounded-xl bg-white/5 border border-white/10 text-[var(--color-primary)]">
                <Users size={24} />
              </div>
              <div className="glow-hover-target transition-all">
                <div className="text-4xl lg:text-5xl font-bold text-[var(--color-primary)] drop-shadow-[0_0_15px_rgba(124,92,255,0.8)] mb-2 flex items-center">
                  <AnimatedCounter value={95} inView={isStatsInView} />%
                </div>
                <span className="text-xs font-medium tracking-wider text-[var(--color-text-muted)] uppercase leading-relaxed">Successful consumer engagement</span>
              </div>
            </motion.div>

            {/* Stat Card 2 */}
            <motion.div variants={itemFloatUp} className="glass-card rounded-[24px] p-6 relative group overflow-hidden flex flex-col items-start gap-4">
              <div className="p-3 rounded-xl bg-white/5 border border-white/10 text-[var(--color-glow-pink)]">
                <MousePointerClick size={24} />
              </div>
              <div className="glow-hover-target transition-all">
                <div className="text-4xl lg:text-5xl font-bold text-[var(--color-primary)] drop-shadow-[0_0_15px_rgba(124,92,255,0.8)] mb-2 flex items-center">
                  <AnimatedCounter value={86} inView={isStatsInView} />%
                </div>
                <span className="text-xs font-medium tracking-wider text-[var(--color-text-muted)] uppercase leading-relaxed">Increased website traffic</span>
              </div>
            </motion.div>

            {/* Stat Card 3 */}
            <motion.div variants={itemFloatUp} className="glass-card flex-1 rounded-[24px] p-6 relative group overflow-hidden flex flex-col justify-center items-start gap-4">
              <div className="p-3 rounded-xl bg-white/5 border border-white/10 text-[var(--color-glow-warm)]">
                <TrendingUp size={24} />
              </div>
              <div className="glow-hover-target transition-all">
                <div className="text-4xl lg:text-5xl font-bold text-[var(--color-primary)] drop-shadow-[0_0_15px_rgba(124,92,255,0.8)] mb-2 flex items-center">
                  <AnimatedCounter value={79} inView={isStatsInView} />%
                </div>
                <span className="text-xs font-medium tracking-wider text-[var(--color-text-muted)] uppercase leading-relaxed">Increase in sales</span>
              </div>
            </motion.div>
          </motion.div>
        </div>
        
        {/* Client Slider */}
        <motion.div variants={itemFloatUp} className="w-full overflow-hidden relative group py-8 border-y border-white/5">
          <div className="absolute left-0 top-0 bottom-0 w-32 bg-gradient-to-r from-[var(--color-bg-obsidian)] to-transparent z-10 pointer-events-none" />
          <div className="absolute right-0 top-0 bottom-0 w-32 bg-gradient-to-l from-[var(--color-bg-obsidian)] to-transparent z-10 pointer-events-none" />
          
          <div className="animate-marquee hover:animation-pause">
            {[...Array(2)].map((_, j) => (
              <div key={j} className="flex gap-16 md:gap-32 shrink-0 px-8 md:px-16 items-center">
                {finalLogos.map((logo, i) => {
                   const isSmallLogo = logo.includes('4.webp') || logo.includes('4.');
                   return (
                    <div 
                      key={`${j}-${i}`} 
                      className={`relative shrink-0 opacity-70 hover:opacity-100 hover:drop-shadow-[0_0_12px_var(--color-primary)] transition-all duration-300 ${
                        isSmallLogo ? 'h-12 md:h-20 w-32 md:w-48' : 'h-8 md:h-12 w-24 md:w-32'
                      }`}
                    >
                      <Image 
                        src={logo} 
                        alt={`Partner Logo ${i + 1}`} 
                        fill
                        className="object-contain"
                        sizes="(max-width: 768px) 100px, 150px"
                      />
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </motion.div>
      </motion.div>
    </motion.div>
  );
}