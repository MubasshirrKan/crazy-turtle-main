import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  try {
    const [about, services, videos, exhibitions, settings, brandLogos] = await Promise.all([
      prisma.about.findFirst(),
      prisma.service.findMany({ where: { isActive: true }, orderBy: { id: 'asc' } }),
      prisma.video.findMany({ orderBy: { id: 'asc' } }),
      prisma.exhibitionImage.findMany({ orderBy: { id: 'desc' } }),
      prisma.settings.findFirst({
        // Select only the fields that are safe to expose publicly.
        // NEVER include: metaAccessToken, fbAccessToken, igAccessToken,
        // liAccessToken, cloudinaryUploadPreset, telegramBotToken, telegramAllowedUserId.
        select: {
          contactNumber: true,
          address: true,
          locationUrl: true,
          socialFacebook: true,
          socialInstagram: true,
          socialLinkedin: true,
          socialTwitter: true,
          shortAbout: true,
          privacyPolicy: true,
          termsConditions: true,
        },
      }),
      prisma.brandLogo.findMany({ orderBy: { id: 'asc' } }),
    ])

    return NextResponse.json({
      about: about || { title: '', description: '' },
      services: services || [],
      videos: videos || [],
      exhibitions: exhibitions || [],
      settings: settings || {},
      brandLogos: brandLogos || [],
    })
  } catch (error) {
    console.error('Frontend API error:', error)
    return NextResponse.json({ error: 'Failed to fetch data' }, { status: 500 })
  }
}
