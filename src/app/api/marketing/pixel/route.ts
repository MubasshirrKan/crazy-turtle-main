import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

// Public — intentionally unauthenticated.
// The pixel ID is not sensitive; it is embedded in every page's HTML.
// We return only the pixel ID, never the access token.
export async function GET() {
  try {
    const settings = await prisma.settings.findFirst({
      select: { metaPixelId: true },
    })
    return NextResponse.json(
      { pixelId: settings?.metaPixelId || null },
      { headers: { 'Cache-Control': 'public, max-age=300, stale-while-revalidate=600' } }
    )
  } catch {
    return NextResponse.json({ pixelId: null })
  }
}
