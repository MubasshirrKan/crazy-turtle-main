'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import LoadingScreen from '@/components/admin/LoadingScreen'

export default function AdminPage() {
  const router = useRouter()

  useEffect(() => {
    router.replace('/crazy-admin/meetings')
  }, [router])

  return <LoadingScreen fullScreen={true} message="Accessing Dashboard..." />
}