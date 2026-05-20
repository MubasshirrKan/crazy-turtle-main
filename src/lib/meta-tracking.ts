// Helper to generate a unique Event ID for deduplication
const generateEventId = () => {
  return 'ev_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
};

// Helper to get cookies (like _fbp, _fbc)
const getCookie = (name: string) => {
  if (typeof document === 'undefined') return null;
  const value = `; ${document.cookie}`;
  const parts = value.split(`; ${name}=`);
  if (parts.length === 2) return parts.pop()?.split(';').shift();
  return null;
};

// Client-side Pixel Tracking
export const trackPixelEvent = (eventName: string, data: any = {}) => {
  const eventId = data.event_id || generateEventId();
  
  if (typeof window !== 'undefined' && (window as any).fbq) {
    // Standard pixel track
    (window as any).fbq('track', eventName, {
      ...data,
    }, { eventID: eventId });
    console.log(`[Meta Pixel] Tracked: ${eventName}`, { ...data, eventId });
  }
  return eventId;
}

export const trackCustomPixelEvent = (eventName: string, data: any = {}) => {
  const eventId = data.event_id || generateEventId();

  if (typeof window !== 'undefined' && (window as any).fbq) {
    (window as any).fbq('trackCustom', eventName, {
      ...data,
    }, { eventID: eventId });
    console.log(`[Meta Pixel Custom] Tracked: ${eventName}`, { ...data, eventId });
  }
  return eventId;
}

// Server-side CAPI Tracking Helper
export const sendCapiEvent = async (eventName: string, userData: any, customData: any = {}) => {
  const eventId = customData.event_id || generateEventId();
  
  try {
    const fbp = getCookie('_fbp');
    const fbc = getCookie('_fbc');

    const res = await fetch('/api/marketing/capi', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        eventName,
        eventId,
        userData: {
          em: userData.email || userData.em,
          ph: userData.phone || userData.ph,
          fn: userData.name?.split(' ')[0] || userData.fn,
          ln: userData.name?.split(' ').slice(1).join(' ') || userData.ln,
          address: userData.address,
          fbp,
          fbc,
        },
        customData: {
          ...customData,
        }
      })
    });
    const result = await res.json();
    console.log(`[Meta CAPI] Sent: ${eventName}`, { eventId, result });
  } catch (error) {
    console.error('CAPI Error:', error);
  }
  return eventId;
}
