'use client'

import { useState } from 'react'
import { signIn } from 'next-auth/react'

export default function LoginForm() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    const res = await signIn('credentials', {
      redirect: false,
      email,
      password,
    })

    if (res?.error) {
      setError('Invalid email or password')
    } else {
      window.location.reload()
    }
  }

  return (
    <div className="flex h-screen w-full items-center justify-center bg-[#05060F] text-white">
      <div className="w-full max-w-md rounded-2xl bg-[#0A0B1A] p-8 shadow-2xl border border-[#1A1B3A]">
        <h2 className="mb-6 text-center text-3xl font-bold text-[#7C5CFF]">Admin Login</h2>
        {error && (
          <div className="mb-4 rounded-lg bg-red-500/10 p-3 text-center text-sm text-red-500 border border-red-500/20">
            {error}
          </div>
        )}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-[#A9ABCB]">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full rounded-lg bg-[#1A1B3A] border border-[#2d2f5a] p-3 text-white focus:border-[#7C5CFF] focus:outline-none focus:ring-1 focus:ring-[#7C5CFF]"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-[#A9ABCB]">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full rounded-lg bg-[#1A1B3A] border border-[#2d2f5a] p-3 text-white focus:border-[#7C5CFF] focus:outline-none focus:ring-1 focus:ring-[#7C5CFF]"
            />
          </div>
          <button
            type="submit"
            className="w-full rounded-lg bg-[#7C5CFF] py-3 font-semibold text-white transition-colors hover:bg-[#8F6BFF]"
          >
            Login
          </button>
        </form>
      </div>
    </div>
  )
}