import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const data = await req.json()
  const resolvedParams = await params
  const id = parseInt(resolvedParams.id)
  
  const logo = await prisma.brandLogo.update({
    where: { id },
    data: {
      name: data.name,
    },
  })

  return NextResponse.json(logo)
}

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const resolvedParams = await params
  const id = parseInt(resolvedParams.id)
  await prisma.brandLogo.delete({
    where: { id },
  })

  return NextResponse.json({ message: 'Deleted' })
}
