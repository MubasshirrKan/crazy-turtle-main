'use client'

import { useEffect, useRef, useState, Suspense } from 'react'
import Script from 'next/script'
import { usePathname, useSearchParams } from 'next/navigation'

function MetaPixelInner() {
  const [pixelId, setPixelId] = useState<string | null>(null)
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const initialized = useRef(false)
  // Skip the first pathname/searchParams effect run (that's the initial mount PageView,
  // which is already fired by the init effect below).
  const isFirstRouteEffect = useRef(true)

  const isAdminPage = pathname?.startsWith('/crazy-admin')

  // Fetch pixel ID from the public route and trigger init once.
  useEffect(() => {
    if (isAdminPage || initialized.current) return

    fetch('/api/marketing/pixel')
      .then(res => res.json())
      .then(data => {
        if (data.pixelId) setPixelId(data.pixelId)
      })
      .catch(() => {}) // tracking is non-critical — never surface errors to users
  }, [isAdminPage])

  // Init pixel and fire the first PageView exactly once.
  useEffect(() => {
    if (!pixelId || initialized.current || typeof window === 'undefined') return
    const fbq = (window as any).fbq
    if (!fbq) return

    initialized.current = true
    fbq('init', pixelId)
    fbq('track', 'PageView')
  }, [pixelId])

  // Track PageView on SPA navigation — skip the very first fire (handled by init above).
  useEffect(() => {
    if (isFirstRouteEffect.current) {
      isFirstRouteEffect.current = false
      return
    }
    if (!pixelId || !(window as any).fbq || isAdminPage) return
    ;(window as any).fbq('track', 'PageView')
  }, [pathname, searchParams]) // eslint-disable-line react-hooks/exhaustive-deps

  if (isAdminPage) return null

  return (
    <>
      {/* Load the fbevents SDK — the stub below queues calls made before it arrives. */}
      <Script id="fb-pixel-base" strategy="afterInteractive">
        {`
          !function(f,b,e,v,n,t,s)
          {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
          n.callMethod.apply(n,arguments):n.queue.push(arguments)};
          if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
          n.queue=[];t=b.createElement(e);t.async=!0;
          t.src=v;s=b.getElementsByTagName(e)[0];
          s.parentNode.insertBefore(t,s)}(window, document,'script',
          'https://connect.facebook.net/en_US/fbevents.js');
        `}
      </Script>
      {pixelId && (
        <noscript>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            height="1"
            width="1"
            style={{ display: 'none' }}
            src={`https://www.facebook.com/tr?id=${pixelId}&ev=PageView&noscript=1`}
            alt=""
          />
        </noscript>
      )}
    </>
  )
}

export default function MetaPixel() {
  return (
    <Suspense fallback={null}>
      <MetaPixelInner />
    </Suspense>
  )
}
