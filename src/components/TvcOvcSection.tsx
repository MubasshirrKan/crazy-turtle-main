"use client";

import { motion, useScroll, useTransform, MotionValue } from "framer-motion";
import { useRef, useState, useEffect, useMemo } from "react";
import { Play } from "lucide-react";
import Image from "next/image";

const DEFAULT_VIDEOS = [
  {
    id: "video-1",
    youtubeId: "jNQXAC9IVRw",
    title: "Cinematic Brand Story",
    description: "A visually stunning brand commercial focused on high-end production value and emotional storytelling. Designed to establish a premium market presence.",
    category: "TVC"
  },
  {
    id: "video-2",
    youtubeId: "ScMzIvxBSi4",
    title: "Digital Product Launch",
    description: "Fast-paced, high-energy digital ad designed for social media conversion and maximum engagement across Meta and TikTok platforms.",
    category: "OVC"
  },
  {
    id: "video-3",
    youtubeId: "LXb3EKWsInQ",
    title: "Corporate Documentary",
    description: "Behind-the-scenes documentary-style video showcasing company culture, technological innovation, and future vision.",
    category: "Corporate"
  },
  {
    id: "video-4",
    youtubeId: "dQw4w9WgXcQ",
    title: "CGI & Motion Graphics",
    description: "Fully 3D animated promotional video highlighting complex products using premium CGI, particle effects, and advanced lighting.",
    category: "CGI"
  }
];

interface Video {
  id: string | number;
  youtubeId: string;
  title: string | null;
  description: string | null;
  category: string | null;
}

function VideoCard({ video, index, progress, total }: { video: Video, index: number, progress: MotionValue<number>, total: number }) {
    const [isPlaying, setIsPlaying] = useState(false);
    
    const range = useMemo(() => [index - 2, index - 1, index, index + 1], [index]);
    const yOffsets = [80, 40, 0, -800];
    const scales = [0.8, 0.9, 1, 1];
    const opacities = [0, 0.5, 1, 0];

    const y = useTransform(progress, range, yOffsets);
    const scale = useTransform(progress, range, scales);
    const opacity = useTransform(progress, range, opacities);
    
    const pointerEvents = useTransform(progress, (p) => (Math.abs(p - index) < 0.3 ? "auto" : "none"));

    return (
        <motion.div 
            className="absolute top-0 left-0 w-full rounded-[24px] md:rounded-[30px] overflow-hidden bg-black/40 backdrop-blur-md shadow-[0_20px_50px_rgba(0,0,0,0.5)] border border-white/10 group aspect-video"
            style={{
               y,
               scale,
               opacity,
               zIndex: total - index,
               pointerEvents: pointerEvents as unknown as "auto" | "none",
               transformOrigin: "bottom center",
               willChange: "transform, opacity"
            }}
        >
            <div className="absolute inset-0 bg-gradient-to-b from-white/10 to-transparent pointer-events-none z-20" />
            <div className="absolute inset-0 bg-[var(--color-primary)] opacity-0 group-hover:opacity-20 transition-opacity duration-700 blur-2xl pointer-events-none z-20" />
            <div className="absolute inset-[-1px] rounded-[24px] md:rounded-[30px] border border-[var(--color-primary)]/0 group-hover:border-[var(--color-primary)]/30 transition-colors duration-700 pointer-events-none z-20" />
            
            <div className="w-full h-full relative z-10 bg-[#0f0f11]">
                {!isPlaying ? (
                    <div 
                        className="w-full h-full relative cursor-pointer group/play"
                        onClick={() => setIsPlaying(true)}
                    >
                        <Image
                            src={`https://img.youtube.com/vi/${video.youtubeId}/maxresdefault.jpg`}
                            alt={video.title || "Video"}
                            fill
                            className="object-cover opacity-80 group-hover/play:opacity-100 transition-opacity duration-500"
                            sizes="(max-width: 768px) 100vw, 800px"
                        />
                        <div className="absolute inset-0 flex items-center justify-center">
                            <div className="w-16 h-16 md:w-20 md:h-20 bg-[var(--color-primary)]/90 backdrop-blur-md rounded-full flex items-center justify-center shadow-[0_0_30px_rgba(255,107,107,0.4)] group-hover/play:scale-110 transition-transform duration-300">
                                <Play className="w-8 h-8 md:w-10 md:h-10 text-white ml-1.5" fill="currentColor" />
                            </div>
                        </div>
                    </div>
                ) : (
                    <iframe
                        className="w-full h-full"
                        src={`https://www.youtube.com/embed/${video.youtubeId}?autoplay=1&rel=0&modestbranding=1&controls=1`}
                        title={video.title || "Video"}
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                        style={{ border: 0 }}
                    />
                )}
            </div>
        </motion.div>
    );
}

function VideoText({ video, index, progress }: { video: Video, index: number, progress: MotionValue<number> }) {
    const range = useMemo(() => [index - 1, index, index + 1], [index]);
    const x = useTransform(progress, range, [-60, 0, 60]);
    const opacity = useTransform(progress, range, [0, 1, 0]);
    const pointerEvents = useTransform(progress, (p) => (Math.abs(p - index) < 0.5 ? "auto" : "none"));

    return (
        <motion.div 
            className="absolute inset-0 flex flex-col justify-center"
            style={{ 
                x, 
                opacity,
                pointerEvents: pointerEvents as unknown as "auto" | "none",
                willChange: "transform, opacity"
            }}
        >
            <div className="flex flex-wrap gap-2 mb-4">
                {video.category && (
                    <span className="px-3 py-1.5 text-xs font-semibold uppercase tracking-widest text-[var(--color-primary)] bg-[var(--color-primary)]/10 border border-[var(--color-primary)]/20 rounded-full select-none">
                        {video.category}
                    </span>
                )}
            </div>
            
            <h3 className="text-4xl md:text-5xl lg:text-6xl font-extrabold text-white mb-6 leading-tight drop-shadow-lg tracking-tight">
                {video.title || "Untitled Video"}
            </h3>
            
            <p className="text-lg md:text-xl text-[var(--color-text-muted)] leading-relaxed mb-8 max-w-xl font-light">
                {video.description}
            </p>
            
            <div>
                <a 
                    href={`https://www.youtube.com/watch?v=${video.youtubeId}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-3 bg-white/5 hover:bg-white/10 border border-white/10 hover:border-[var(--color-primary)]/50 text-white transition-all duration-300 rounded-full px-8 py-4 font-medium backdrop-blur-md group"
                >
                    Watch on YouTube
                    <svg className="w-5 h-5 text-white/70 group-hover:text-[var(--color-primary)] transition-colors group-hover:translate-x-1 duration-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                    </svg>
                </a>
            </div>
        </motion.div>
    );
}

export default function TvcOvcSection({ initialData }: { initialData?: Video[] }) {
    const [videos, setVideos] = useState<Video[]>(initialData || DEFAULT_VIDEOS);
    const containerRef = useRef<HTMLDivElement>(null);
    
    const { scrollYProgress } = useScroll({
        target: containerRef,
        offset: ["start start", "end end"]
    });

    useEffect(() => {
        if (!initialData) {
            fetch('/api/frontend')
              .then(res => res.json())
              .then(data => {
                if (data.videos && data.videos.length > 0) {
                  setVideos(data.videos);
                }
              })
              .catch(err => console.error("Error loading videos:", err));
        }
    }, [initialData]);

    const cardProgress = useTransform(scrollYProgress, [0, 1], [0, videos.length - 1]);

    return (
        <section id="section-tvc" className="relative bg-[var(--color-bg-obsidian)] z-30">
            <div ref={containerRef} style={{ height: `${videos.length * 100}vh` }} className="w-full relative">
                
                <div className="sticky top-0 h-screen w-full flex flex-col justify-center items-center overflow-hidden">
                    <div className="absolute top-1/2 left-0 w-[500px] h-[500px] bg-[var(--color-primary)]/10 blur-[120px] -translate-y-1/2 rounded-full pointer-events-none" />
                    <div className="absolute top-1/2 right-1/4 w-[300px] h-[300px] bg-[var(--color-glow-pink)]/5 blur-[100px] -translate-y-1/4 rounded-full pointer-events-none" />
                    
                    <div className="absolute top-24 left-6 md:left-12 lg:left-24 z-40">
                        <h2 className="text-3xl md:text-5xl font-bold text-white mb-2">
                            TVC <span className="text-[var(--color-text-muted)] font-light">&</span> OVC
                        </h2>
                        <div className="w-16 h-1 bg-gradient-to-r from-[var(--color-primary)] to-transparent rounded-full" />
                    </div>

                    <div className="w-full max-w-[1400px] mx-auto px-6 md:px-12 grid grid-cols-1 lg:grid-cols-[45%_55%] gap-12 lg:gap-20 items-center h-full pt-32 pb-16">
                        <div className="relative w-full aspect-video z-20">
                            {videos.map((video, index) => (
                                <VideoCard key={video.id} video={video} index={index} total={videos.length} progress={cardProgress} />
                            ))}
                        </div>

                        <div className="relative w-full h-[400px] flex items-center z-10 pl-0 lg:pl-10">
                            {videos.map((video, index) => (
                                <VideoText key={video.id} video={video} index={index} progress={cardProgress} />
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}