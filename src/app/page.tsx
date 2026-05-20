import dynamic from 'next/dynamic';
import { prisma } from '@/lib/prisma';
import Navbar from "@/components/Navbar";
import ScrollyTellingCanvas from "@/components/ScrollyTellingCanvas";
import { About, Service, Video, ExhibitionImage, BrandLogo, Settings } from '@prisma/client';

// Dynamically import heavy sections to improve initial load speed
const AboutSection = dynamic(() => import("@/components/AboutSection"), { ssr: true });
const ServicesSection = dynamic(() => import("@/components/ServicesSection"), { ssr: true });
const TvcOvcSection = dynamic(() => import("@/components/TvcOvcSection"), { ssr: true });
const ExhibitionSection = dynamic(() => import("@/components/ExhibitionSection"), { ssr: true });
const Footer = dynamic(() => import("@/components/Footer"), { ssr: true });

export default async function Home() {
  // Fetch data server-side for initial render speed and SEO
  let about: About | null = null;
  let services: Service[] = [];
  let videos: Video[] = [];
  let exhibitions: ExhibitionImage[] = [];
  let brandLogos: BrandLogo[] = [];
  let settings: Settings | null = null;

  try {
    const results = await Promise.all([
      prisma.about.findFirst(),
      prisma.service.findMany({ where: { isActive: true }, orderBy: { id: 'asc' } }),
      prisma.video.findMany({ orderBy: { id: 'asc' } }),
      prisma.exhibitionImage.findMany({ orderBy: { id: 'desc' } }),
      prisma.brandLogo.findMany({ orderBy: { id: 'asc' } }),
      prisma.settings.findFirst()
    ]);
    
    about = results[0] as About | null;
    services = results[1] as Service[];
    videos = results[2] as Video[];
    exhibitions = results[3] as ExhibitionImage[];
    brandLogos = results[4] as BrandLogo[];
    settings = results[5] as Settings | null;
  } catch (e) {
    console.error("Prisma Fetch Error: Database might be unavailable during build or out of sync.", e);
  }

  const frontendData = {
    about: about || { title: '', description: '' },
    services: services || [],
    videos: videos || [],
    exhibitions: exhibitions || [],
    brandLogos: brandLogos || [],
    settings: settings || {},
  };

  return (
    <main className="bg-[#05060F] min-h-screen text-white w-full relative">
      <ScrollyTellingCanvas />
      
      {/* Wrapper to allow Navbar to be sticky across all sections */}
      <div className="relative w-full">
        <Navbar />
        <AboutSection initialData={frontendData} />
        <ServicesSection initialData={frontendData.services} />
        <TvcOvcSection initialData={frontendData.videos} />
        <ExhibitionSection initialData={frontendData.exhibitions} />
        <Footer initialData={frontendData.settings} />
      </div>
    </main>
  );
}
