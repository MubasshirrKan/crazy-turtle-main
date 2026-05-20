"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect, useCallback, useMemo } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import Image from "next/image";

const DEFAULT_EXHIBITION_IMAGES = [
  { id: "img-1", url: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=2564&auto=format&fit=crop", title: "Abstract Liquid", description: "Fluid dynamics visualization in 3D space.", tag: "Abstract" },
  { id: "img-2", url: "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?q=80&w=2670&auto=format&fit=crop", title: "Cyber Security", description: "Visualizing secure server architectures.", tag: "Cyber" },
  { id: "img-3", url: "https://images.unsplash.com/photo-1614729939124-032f0b56c9ce?q=80&w=2574&auto=format&fit=crop", title: "Neon Grids", description: "Retro-futuristic landscape generation.", tag: "Retro" },
  { id: "img-4", url: "https://images.unsplash.com/photo-1518770660439-4636190af475?q=80&w=2670&auto=format&fit=crop", title: "Quantum Processor", description: "Macro photography of advanced circuits.", tag: "Tech" },
  { id: "img-5", url: "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?q=80&w=2670&auto=format&fit=crop", title: "Data Matrix", description: "Binary streams and code architecture.", tag: "Cyber" },
  { id: "img-6", url: "https://images.unsplash.com/photo-1620641788421-7a1c342ea42e?q=80&w=2574&auto=format&fit=crop", title: "Holographic Interface", description: "Next-gen UI/UX conceptual design.", tag: "Abstract" }
];

interface ExhibitionImage {
    id: string | number;
    url: string;
    title?: string | null;
    description?: string | null;
    tag?: string | null;
}

export default function ExhibitionSection({ initialData }: { initialData?: ExhibitionImage[] }) {
    const [images, setImages] = useState<ExhibitionImage[]>(initialData || DEFAULT_EXHIBITION_IMAGES);
    const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
    const [filterTag, setFilterTag] = useState('All');

    useEffect(() => {
        if (!initialData) {
            fetch('/api/frontend')
              .then(res => res.json())
              .then(data => {
                if (data.exhibitions && data.exhibitions.length > 0) {
                  setImages(data.exhibitions);
                }
              })
              .catch(err => console.error("Error loading exhibitions:", err));
        }
    }, [initialData]);

    const allTags = useMemo(() => {
        return ['All', ...Array.from(new Set(images.map(img => img.tag).filter(Boolean) as string[]))];
    }, [images]);

    const displayedImages = useMemo(() => {
        return filterTag === 'All' ? images : images.filter(img => img.tag === filterTag);
    }, [filterTag, images]);

    const navigate = useCallback((direction: number) => {
        setSelectedIndex((prev) => {
            if (prev === null) return null;
            const nextIndex = prev + direction;
            if (nextIndex < 0) return displayedImages.length - 1;
            if (nextIndex >= displayedImages.length) return 0;
            return nextIndex;
        });
    }, [displayedImages.length]);

    useEffect(() => {
        if (selectedIndex === null) return;
        document.body.style.overflow = "hidden";
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Escape") setSelectedIndex(null);
            if (e.key === "ArrowLeft") navigate(-1);
            if (e.key === "ArrowRight") navigate(1);
        };
        window.addEventListener("keydown", handleKeyDown);
        return () => {
            document.body.style.overflow = "";
            window.removeEventListener("keydown", handleKeyDown);
        };
    }, [selectedIndex, navigate]);

    return (
        <section id="section-exhibition" className="relative bg-[#05060F] z-30 py-32 overflow-hidden">
            <div className="absolute top-0 left-1/4 w-[600px] h-[600px] bg-[var(--color-primary)]/5 blur-[150px] rounded-full pointer-events-none" />
            <div className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] bg-[var(--color-glow-blue)]/5 blur-[120px] rounded-full pointer-events-none" />

            <motion.div 
                initial={{ y: 50, opacity: 0 }}
                whileInView={{ y: 0, opacity: 1 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ duration: 0.8 }}
                className="w-full max-w-[1400px] mx-auto px-6 md:px-12 relative z-10"
            >
                <div className="text-center mb-12">
                    <h2 className="text-5xl md:text-7xl lg:text-8xl font-black text-transparent bg-clip-text bg-gradient-to-b from-white to-white/40 drop-shadow-[0_0_40px_rgba(255,255,255,0.1)] mb-6 tracking-tighter uppercase">
                        Exhibition
                    </h2>
                    <p className="text-[var(--color-text-muted)] text-lg md:text-xl max-w-2xl mx-auto font-light leading-relaxed">
                        Explore our curated gallery of digital environments, abstract concepts, and futuristic visual language.
                    </p>
                </div>

                {/* Filter Tags */}
                {images.length > 0 && allTags.length > 1 && (
                    <div className="flex flex-wrap justify-center gap-3 mb-12 z-20 relative">
                        {allTags.map(tag => (
                            <button
                                key={tag}
                                onClick={() => setFilterTag(tag)}
                                className={`px-6 py-2 rounded-full text-sm font-semibold tracking-wider transition-all duration-300 ${
                                    filterTag === tag 
                                        ? 'bg-[var(--color-primary)] text-white shadow-[0_0_20px_rgba(124,92,255,0.5)] scale-105' 
                                        : 'bg-white/5 text-white/60 hover:bg-white/10 hover:text-white border border-white/10'
                                }`}
                            >
                                {tag}
                            </button>
                        ))}
                    </div>
                )}

                <AnimatePresence mode="wait">
                    <motion.div 
                        key={filterTag}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        transition={{ duration: 0.4 }}
                        className="columns-1 md:columns-2 lg:columns-3 gap-6 space-y-6"
                    >
                        {displayedImages.map((img, idx) => (
                            <motion.div
                                key={img.id}
                                className="break-inside-avoid relative group cursor-pointer overflow-hidden rounded-[24px] md:rounded-[28px] bg-white/5 border border-white/10 shadow-[0_10px_30px_rgba(0,0,0,0.3)] hover:border-[var(--color-primary)]/40 hover:shadow-[0_0_40px_rgba(255,107,107,0.2)] transition-all duration-500"
                                onClick={() => setSelectedIndex(idx)}
                                initial={{ opacity: 0, scale: 0.95 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ duration: 0.5, delay: (idx % 3) * 0.1 }}
                            >
                                <div className="absolute inset-0 bg-[var(--color-primary)] opacity-0 group-hover:opacity-10 transition-opacity duration-500 blur-xl pointer-events-none z-10" />
                                <div className="relative w-full aspect-auto min-h-[200px]">
                                    <Image 
                                        src={img.url} 
                                        alt={img.title || "Exhibition"}
                                        width={800}
                                        height={600}
                                        className="w-full h-auto object-cover transform transition-transform duration-700 group-hover:scale-[1.03]"
                                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                                    />
                                </div>
                                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent opacity-80 z-10 pointer-events-none" />
                                <div className="absolute bottom-0 left-0 w-full p-6 z-20 translate-y-4 group-hover:translate-y-0 transition-transform duration-500">
                                    <span className="inline-block px-3 py-1 mb-3 text-[10px] font-bold tracking-widest text-[var(--color-primary)] bg-[var(--color-primary)]/10 border border-[var(--color-primary)]/20 rounded-full uppercase">
                                        {img.tag || "Uncategorized"}
                                    </span>
                                    <h4 className="text-xl md:text-2xl font-bold text-white mb-1 drop-shadow-md tracking-tight line-clamp-1">{img.title || "Untitled"}</h4>
                                    <div className="h-0 group-hover:h-5 opacity-0 group-hover:opacity-100 transition-all duration-500 overflow-hidden">
                                        <p className="text-sm text-white/70 font-light truncate">{img.description || ""}</p>
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </motion.div>
                </AnimatePresence>
            </motion.div>

            <AnimatePresence>
                {selectedIndex !== null && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.4 }}
                        className="fixed inset-0 z-[100] flex items-center justify-center bg-[#05060F]/95 backdrop-blur-xl"
                        onClick={() => setSelectedIndex(null)}
                    >
                        <button className="absolute top-6 right-6 p-3 bg-white/5 hover:bg-white/10 border border-white/10 rounded-full text-white/70 hover:text-white transition-all z-50 hover:scale-110 shadow-lg" onClick={() => setSelectedIndex(null)}>
                            <X size={24} />
                        </button>

                        <button className="absolute left-4 md:left-8 top-1/2 -translate-y-1/2 p-3 md:p-4 bg-white/5 hover:bg-white/10 border border-white/10 rounded-full text-white/70 hover:text-white transition-all z-50 backdrop-blur-md hidden md:flex group" onClick={(e) => { e.stopPropagation(); navigate(-1); }}>
                            <ChevronLeft size={28} className="group-hover:-translate-x-1 transition-transform" />
                        </button>
                        <button className="absolute right-4 md:right-8 top-1/2 -translate-y-1/2 p-3 md:p-4 bg-white/5 hover:bg-white/10 border border-white/10 rounded-full text-white/70 hover:text-white transition-all z-50 backdrop-blur-md hidden md:flex group" onClick={(e) => { e.stopPropagation(); navigate(1); }}>
                            <ChevronRight size={28} className="group-hover:translate-x-1 transition-transform" />
                        </button>

                        <div className="relative w-full h-full max-w-7xl flex flex-col items-center justify-center p-4 md:p-12 z-30 pointer-events-none">
                            <motion.div
                                key={selectedIndex}
                                initial={{ opacity: 0, scale: 0.95 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.95 }}
                                className="relative max-h-[65vh] md:max-h-[75vh] w-auto max-w-full rounded-[16px] md:rounded-[24px] overflow-hidden shadow-2xl border border-white/10 pointer-events-auto"
                                onClick={(e) => e.stopPropagation()}
                            >
                                <Image 
                                    src={displayedImages[selectedIndex].url} 
                                    alt={displayedImages[selectedIndex].title || "Exhibition"} 
                                    width={1200}
                                    height={900}
                                    className="max-h-[65vh] md:max-h-[75vh] w-auto object-contain bg-black/50" 
                                />
                            </motion.div>
                            
                            <motion.div className="mt-6 md:mt-8 bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl px-6 md:px-8 py-4 md:py-5 text-center w-full max-w-xl pointer-events-auto" onClick={(e) => e.stopPropagation()}>
                                <div className="text-[var(--color-primary)] text-[10px] md:text-xs font-bold tracking-[0.2em] mb-1 uppercase opacity-80 flex items-center justify-center gap-2">
                                    <span>{displayedImages[selectedIndex].tag || "Uncategorized"}</span>
                                    <span className="text-white/30">•</span>
                                    <span>{selectedIndex + 1} / {displayedImages.length}</span>
                                </div>
                                <h4 className="text-xl md:text-2xl font-black text-white mb-1 tracking-tight">{displayedImages[selectedIndex].title || "Untitled"}</h4>
                                <p className="text-xs md:text-sm text-white/60 font-light leading-relaxed">{displayedImages[selectedIndex].description || ""}</p>
                            </motion.div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </section>
    );
}