import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

export async function GET() {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  // Initialize schedule if empty
  const count = await prisma.weeklySchedule.count()
  if (count === 0) {
    const days = [0, 1, 2, 3, 4, 5, 6]
    await prisma.weeklySchedule.createMany({
      data: days.map(d => ({
        dayOfWeek: d,
        startTime: '10:00',
        endTime: '18:00',
        isActive: d !== 0 && d !== 6 // Default off Sat/Sun
      }))
    })
  }

  const schedule = await prisma.weeklySchedule.findMany({
    orderBy: { dayOfWeek: 'asc' }
  })
  return NextResponse.json(schedule)
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  try {
    const data = await req.json()
    const { dayOfWeek, startTime, endTime, isActive } = data

    const updated = await prisma.weeklySchedule.upsert({
      where: { dayOfWeek },
      update: { startTime, endTime, isActive },
      create: { dayOfWeek, startTime, endTime, isActive }
    })

    return NextResponse.json(updated)
  } catch (error) {
    console.error('Error updating schedule:', error)
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
  }
}
