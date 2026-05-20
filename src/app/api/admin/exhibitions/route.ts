import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

export async function GET() {
  const images = await prisma.exhibitionImage.findMany({
    orderBy: { id: 'desc' },
  })
  return NextResponse.json(images)
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const data = await req.json()
  const image = await prisma.exhibitionImage.create({
    data: {
      publicId: data.publicId,
      url: data.url,
      title: data.title || '',
      description: data.description || '',
      tag: data.tag || 'Uncategorized',
    },
  })
  return NextResponse.json(image)
}