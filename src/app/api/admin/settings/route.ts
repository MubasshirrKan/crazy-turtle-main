import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

export async function GET() {
  const settings = await prisma.settings.findFirst()
  return NextResponse.json(settings || {})
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const data = await req.json()
  const settings = await prisma.settings.upsert({
    where: { id: 1 },
    update: data,
    create: data,
  })
  return NextResponse.json(settings)
}