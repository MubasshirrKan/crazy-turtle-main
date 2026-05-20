import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import crypto from 'crypto'

// SHA-256 with lowercase + trim — Meta's required normalization for text fields.
const hash = (val: string): string =>
  crypto.createHash('sha256').update(val.toLowerCase().trim()).digest('hex')

// Meta phone normalization: strip everything except digits and a single leading +.
// E.g. "+1 (555) 000-0000" → "+15550000000"
const normalizePhone = (ph: string): string => {
  const trimmed = ph.trim()
  const hasPlus = trimmed.startsWith('+')
  const digitsOnly = trimmed.replace(/\D/g, '')
  return hasPlus ? `+${digitsOnly}` : digitsOnly
}

export async function POST(req: Request) {
  try {
    const settings = await prisma.settings.findFirst({
      select: { metaPixelId: true, metaAccessToken: true, metaTestEventCode: true },
    })

    if (!settings?.metaPixelId || !settings?.metaAccessToken) {
      return NextResponse.json({ error: 'Meta settings not configured' }, { status: 400 })
    }

    const body = await req.json()
    const { eventName, eventId, userData, customData } = body

    // Build user_data — hashed fields are arrays per Meta spec.
    // fbp, fbc, IP, and user-agent are sent raw (not hashed).
    const userDataPayload: Record<string, unknown> = {
      client_ip_address:
        req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
        req.headers.get('x-real-ip') ||
        '127.0.0.1',
      client_user_agent: req.headers.get('user-agent') || '',
    }

    if (userData?.em) userDataPayload.em = [hash(userData.em)]
    if (userData?.ph) userDataPayload.ph = [hash(normalizePhone(userData.ph))]
    if (userData?.fn) userDataPayload.fn = [hash(userData.fn)]
    if (userData?.ln) userDataPayload.ln = [hash(userData.ln)]
    if (userData?.fbp) userDataPayload.fbp = userData.fbp
    if (userData?.fbc) userDataPayload.fbc = userData.fbc
    // external_id improves match quality — use hashed email as a stable identifier.
    if (userData?.em) userDataPayload.external_id = [hash(userData.em)]

    // Derive event_source_url from the Referer header; fall back to origin.
    const eventSourceUrl =
      req.headers.get('referer') ||
      req.headers.get('origin') ||
      'https://crazy-turtle.com'

    const payload: Record<string, unknown> = {
      data: [
        {
          event_name: eventName,
          event_time: Math.floor(Date.now() / 1000),
          event_id: eventId,
          action_source: 'website',
          event_source_url: eventSourceUrl,
          user_data: userDataPayload,
          custom_data: customData ?? {},
          // LDU opt-out: empty array = no geo-based data processing restrictions.
          data_processing_options: [],
          data_processing_options_country: 0,
          data_processing_options_state: 0,
        },
      ],
    }

    // Only include test_event_code when it is a non-empty string.
    if (settings.metaTestEventCode) {
      payload.test_event_code = settings.metaTestEventCode
    }

    const url = `https://graph.facebook.com/v21.0/${settings.metaPixelId}/events?access_token=${settings.metaAccessToken}`

    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })

    const result = await response.json()
    if (result.error) {
      console.error('[Meta CAPI Error]', result.error)
    }
    return NextResponse.json(result)
  } catch (error) {
    console.error('[CAPI Route Error]', error)
    return NextResponse.json({ error: 'Failed to send CAPI event' }, { status: 500 })
  }
}
