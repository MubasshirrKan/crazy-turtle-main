import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  try {
    const schedule = await prisma.weeklySchedule.findMany({ where: { isActive: true } })
    const bookedMeetings = await prisma.meetingRequest.findMany({
        where: { status: { not: 'DECLINED' } }
    })

    return NextResponse.json({
      schedule,
      bookedMeetings
    })
  } catch (error) {
    console.error('Error fetching availability:', error)
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
  }
}
