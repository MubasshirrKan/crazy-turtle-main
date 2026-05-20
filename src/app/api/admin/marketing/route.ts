import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

export async function GET() {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const settings = await prisma.settings.findFirst()
  return NextResponse.json({
    metaPixelId: settings?.metaPixelId || '',
    metaAccessToken: settings?.metaAccessToken || '',
    metaTestEventCode: settings?.metaTestEventCode || ''
  })
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  try {
    const data = await req.json()
    const { metaPixelId, metaAccessToken, metaTestEventCode } = data

    const settings = await prisma.settings.upsert({
      where: { id: 1 },
      update: { metaPixelId, metaAccessToken, metaTestEventCode },
      create: { id: 1, metaPixelId, metaAccessToken, metaTestEventCode }
    })

    return NextResponse.json(settings)
  } catch (error) {
    console.error('Error updating marketing settings:', error)
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
  }
}
