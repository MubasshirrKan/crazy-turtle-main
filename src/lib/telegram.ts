import { Telegraf } from 'telegraf';
import { prisma } from './prisma';

function escapeHTML(str: string) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

export async function sendTelegramNotification(meetingData: {
  name: string;
  email: string;
  service: string;
  date: string;
  time: string;
  timezone: string;
  platform: string;
  phone?: string | null;
  company?: string | null;
  notes?: string | null;
}) {
  try {
    const settings = await prisma.settings.findFirst();
    
    if (!settings?.telegramBotToken || !settings?.telegramAllowedUserId) {
      console.warn('Telegram notification skipped: Bot token or Admin ID not configured.');
      return;
    }

    const bot = new Telegraf(settings.telegramBotToken);
    
    const message = `
<b>🐢 New Meeting Booking!</b>

<b>👤 Client:</b> ${escapeHTML(meetingData.name)}
<b>📧 Email:</b> ${escapeHTML(meetingData.email)}
<b>📞 Phone:</b> ${escapeHTML(meetingData.phone || 'N/A')}
<b>🏢 Company:</b> ${escapeHTML(meetingData.company || 'N/A')}

<b>🛠️ Service:</b> ${escapeHTML(meetingData.service)}
<b>📅 Date:</b> ${escapeHTML(meetingData.date)}
<b>⏰ Time:</b> ${escapeHTML(meetingData.time)}
<b>🌐 Zone:</b> ${escapeHTML(meetingData.timezone)}
<b>💻 Platform:</b> ${escapeHTML(meetingData.platform)}

<b>📝 Notes:</b>
${escapeHTML(meetingData.notes || 'No extra notes provided.')}
    `.trim();

    await bot.telegram.sendMessage(settings.telegramAllowedUserId, message, {
      parse_mode: 'HTML',
    });

    console.log('Telegram notification sent successfully.');
  } catch (error) {
    console.error('Failed to send Telegram notification:', error);
    // We don't rethrow here to prevent crashing the main booking flow
  }
}