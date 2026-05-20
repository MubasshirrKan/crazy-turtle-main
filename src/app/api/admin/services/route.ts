import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

export async function GET() {
  const services = await prisma.service.findMany({
    orderBy: { id: 'asc' },
  })
  return NextResponse.json(services)
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const data = await req.json()
  const service = await prisma.service.create({
    data: {
      title: data.title,
      description: data.description || '',
      isActive: data.isActive ?? true,
      price: data.price || '',
      icon: data.icon || '',
      deliveryDay: data.deliveryDay || '',
      bullets: data.bullets || [],
      platforms: data.platforms || [],
      bookId: data.bookId || '',
    },
  })
  return NextResponse.json(service)
}