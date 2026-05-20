import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

export async function GET() {
  const videos = await prisma.video.findMany({
    orderBy: { id: 'asc' },
  })
  return NextResponse.json(videos)
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const data = await req.json()
  const video = await prisma.video.create({
    data: {
      title: data.title || '',
      description: data.description || '',
      category: data.category || '',
      youtubeId: data.youtubeId,
    },
  })
  return NextResponse.json(video)
}