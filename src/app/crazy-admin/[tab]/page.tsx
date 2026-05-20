'use client'

import { useSession, signOut } from 'next-auth/react'
import LoginForm from '@/components/admin/LoginForm'
import LoadingScreen from '@/components/admin/LoadingScreen'
import { useState, useEffect, use } from 'react'
import Link from 'next/link'
import {
  LayoutDashboard,
  FileText,
  Briefcase,
  Video,
  Image as ImageIcon,
  Settings as SettingsIcon,
  LogOut,
  CalendarCheck,
  Clock,
  Megaphone,
  PenTool,
  Link2,
  MessageSquare
} from 'lucide-react'

// Tab components
import AboutTab from '@/components/admin/tabs/AboutTab'
import ServicesTab from '@/components/admin/tabs/ServicesTab'
import VideosTab from '@/components/admin/tabs/VideosTab'
import ExhibitionsTab from '@/components/admin/tabs/ExhibitionsTab'
import SettingsTab from '@/components/admin/tabs/SettingsTab'
import MeetingsTab from '@/components/admin/tabs/MeetingsTab'
import AvailabilityTab from '@/components/admin/tabs/AvailabilityTab'
import MarketingTab from '@/components/admin/tabs/MarketingTab'
import PosterMakerTab from '@/components/admin/tabs/PosterMakerTab'
import SocialConnectionsTab from '@/components/admin/tabs/SocialConnectionsTab'
import ChatHistoryTab from '@/components/admin/tabs/ChatHistoryTab'

export default function AdminTabPage({ params }: { params: Promise<{ tab: string }> }) {
  const { data: session, status } = useSession()
  const resolvedParams = use(params)
  const activeTab = resolvedParams.tab
  const [pendingMeetings, setPendingMeetings] = useState(0)

  useEffect(() => {
    if (session) {
        const fetchMeetings = async () => {
            const res = await fetch('/api/admin/meetings')
            if (res.ok) {
                const data = await res.json()
                const pendingCount = data.filter((m: any) => m.status === 'PENDING').length
                setPendingMeetings(pendingCount)
            }
        }
        fetchMeetings()
        const interval = setInterval(fetchMeetings, 30000)
        return () => clearInterval(interval)
    }
  }, [session])

  if (status === 'loading') {
    return <LoadingScreen fullScreen={true} message="Authenticating" />
  }

  if (!session) {
    return <LoginForm />
  }

  const tabs = [
    { id: 'meetings', label: 'Meeting Requests', icon: CalendarCheck, component: MeetingsTab, badge: pendingMeetings },
    { id: 'availability', label: 'Availability', icon: Clock, component: AvailabilityTab },
    { id: 'marketing', label: 'Marketing', icon: Megaphone, component: MarketingTab },
    { id: 'poster-maker', label: 'Poster Maker', icon: PenTool, component: PosterMakerTab },
    { id: 'social-connections', label: 'Social Connections', icon: Link2, component: SocialConnectionsTab },
    { id: 'chat-history', label: 'Chat Leads', icon: MessageSquare, component: ChatHistoryTab },
    { id: 'about', label: 'About Section', icon: FileText, component: AboutTab },
    { id: 'services', label: 'Our Services', icon: Briefcase, component: ServicesTab },
    { id: 'videos', label: 'TVC/OCV Section', icon: Video, component: VideosTab },
    { id: 'exhibitions', label: 'Exhibition Images', icon: ImageIcon, component: ExhibitionsTab },
    { id: 'settings', label: 'Footer & Settings', icon: SettingsIcon, component: SettingsTab },
  ]

  const ActiveComponent = tabs.find((t) => t.id === activeTab)?.component || MeetingsTab

  return (
    <div className="flex h-screen overflow-hidden bg-[#05060F] text-white">
      {/* Sidebar */}
      <aside className="w-64 border-r border-[#1A1B3A] bg-[#0A0B1A] flex flex-col">
        <div className="p-6">
          <Link href="/crazy-admin/meetings">
            <h1 className="text-2xl font-bold text-[#7C5CFF] flex items-center gap-2">
              <LayoutDashboard className="h-6 w-6" />
              Crazy Admin
            </h1>
          </Link>
        </div>

        <nav className="flex-1 space-y-2 p-4 overflow-y-auto custom-scrollbar">
          {tabs.map((tab) => {
            const Icon = tab.icon
            const isActive = activeTab === tab.id
            return (
              <Link
                key={tab.id}
                href={`/crazy-admin/${tab.id}`}
                className={`relative flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left font-medium transition-all ${
                  isActive
                    ? 'bg-[#1A1B3A] text-[#7C5CFF] shadow-sm border border-[#2d2f5a]'
                    : 'text-[#A9ABCB] hover:bg-[#12142A] hover:text-white'
                }`}
              >
                <Icon className={`h-5 w-5 ${isActive ? 'text-[#7C5CFF]' : 'text-[#A9ABCB]'}`} />
                <span className="flex-grow">{tab.label}</span>
                
                {tab.badge ? (
                    <span className="bg-red-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center justify-center shadow-[0_0_10px_rgba(239,68,68,0.5)]">
                        {tab.badge}
                    </span>
                ) : null}
              </Link>
            )
          })}
        </nav>

        <div className="p-4 border-t border-[#1A1B3A]">
          <button
            onClick={() => signOut()}
            className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left font-medium text-red-400 transition-colors hover:bg-red-500/10 hover:text-red-300"
          >
            <LogOut className="h-5 w-5" />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto bg-[#05060F] p-8">
        <div className="mx-auto max-w-6xl">
          <ActiveComponent />
        </div>
      </main>
    </div>
  )
}
