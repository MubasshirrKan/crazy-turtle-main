import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

export async function GET() {
  const about = await prisma.about.findFirst()
  return NextResponse.json(about || { title: '', description: '' })
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { title, description } = await req.json()
  const about = await prisma.about.upsert({
    where: { id: 1 },
    update: { title, description },
    create: { title, description },
  })
  return NextResponse.json(about)
}