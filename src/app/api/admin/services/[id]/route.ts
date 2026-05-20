import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const data = await req.json()
  const resolvedParams = await params
  const id = resolvedParams.id
  const service = await prisma.service.update({
    where: { id: Number(id) },
    data: {
      title: data.title,
      description: data.description,
      isActive: data.isActive,
      price: data.price,
      icon: data.icon,
      deliveryDay: data.deliveryDay,
      bullets: data.bullets || [],
      platforms: data.platforms || [],
      bookId: data.bookId || '',
    },
  })
  return NextResponse.json(service)
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const resolvedParams = await params
  const id = resolvedParams.id
  await prisma.service.delete({
    where: { id: Number(id) },
  })
  return NextResponse.json({ success: true })
}