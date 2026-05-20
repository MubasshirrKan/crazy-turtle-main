import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

export async function GET() {
  const logos = await prisma.brandLogo.findMany({
    orderBy: { id: 'asc' },
  })
  return NextResponse.json(logos)
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const data = await req.json()
  const logo = await prisma.brandLogo.create({
    data: {
      publicId: data.publicId,
      url: data.url,
      name: data.name || '',
    },
  })
  return NextResponse.json(logo)
}
