import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { sendTelegramNotification } from '@/lib/telegram'

export async function POST(req: Request) {
  try {
    const data = await req.json()
    const { date, time } = data

    // 1. Check if already booked in MeetingRequest
    const existingMeeting = await prisma.meetingRequest.findFirst({
        where: { date, time, status: { not: 'DECLINED' } }
    })
    if (existingMeeting) {
        return NextResponse.json({ error: 'This time slot is already booked.' }, { status: 400 })
    }

    // 2. Validate against Weekly Schedule
    const dayOfWeek = new Date(date).getDay()
    const schedule = await prisma.weeklySchedule.findFirst({
        where: { dayOfWeek, isActive: true }
    })
    
    let isValid = false
    if (schedule) {
        // Check if time is within schedule range
        if (time >= schedule.startTime && time < schedule.endTime) {
            isValid = true
        }
    }

    if (!isValid) {
        return NextResponse.json({ error: 'This time slot is not available for booking.' }, { status: 400 })
    }

    const meeting = await prisma.meetingRequest.create({
      data: {
        name: data.name,
        email: data.email,
        company: data.company || '',
        phone: data.phone,
        whatsapp: data.whatsapp || '',
        address: data.address,
        notes: data.notes || '',
        service: data.service,
        date: data.date,
        time: data.time,
        timezone: data.timezone,
        platform: data.platform || 'Google Meet',
        status: 'PENDING',
      },
    })

    // Notify Admin via Telegram
    // We await it here but wrap in a try-catch to ensure the user gets their success response
    // even if Telegram is slow or failing.
    try {
      await sendTelegramNotification({
        name: meeting.name,
        email: meeting.email,
        service: meeting.service,
        date: meeting.date,
        time: meeting.time,
        timezone: meeting.timezone,
        platform: meeting.platform,
        phone: meeting.phone,
        company: meeting.company,
        notes: meeting.notes
      });
    } catch (err) {
      console.error("Telegram Notification Error (Handled):", err);
    }

    return NextResponse.json({ success: true, meeting })
  } catch (error) {
    console.error('Meeting submission error:', error)
    return NextResponse.json({ error: 'Failed to submit meeting request' }, { status: 500 })
  }
}