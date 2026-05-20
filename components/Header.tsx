'use client'

import Link from 'next/link'
import { useState } from 'react'
import { useSession, signOut } from 'next-auth/react'

export default function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const { data: session, status } = useSession()

  return (
    <header className="bg-white shadow">
      <nav className="max-w-6xl mx-auto px-4 py-4 flex justify-between items-center">
        <Link href="/" className="text-2xl font-bold text-primary">
          LeaseUp
        </Link>
        
        <div className="hidden md:flex gap-6">
          <Link href="/" className="text-gray-700 hover:text-primary">
            Home
          </Link>
          <Link href="/listings" className="text-gray-700 hover:text-primary">
            Browse
          </Link>
          {status === 'authenticated' && (
            <>
              <Link href="/mybookings" className="text-gray-700 hover:text-primary">
                My Bookings
              </Link>
              <Link href="/dashboard" className="text-gray-700 hover:text-primary">
                Dashboard
              </Link>
            </>
          )}
        </div>

        <div className="hidden md:flex gap-4 items-center">
          {status === 'authenticated' && session?.user ? (
            <>
              <span className="text-gray-700">Welcome, {session.user.name}</span>
              <button
                onClick={() => signOut()}
                className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600"
              >
                Sign Out
              </button>
            </>
          ) : (
            <>
              <Link href="/auth/signin" className="px-4 py-2 text-gray-700 hover:text-primary">
                Sign In
              </Link>
              <Link href="/auth/signup" className="px-4 py-2 bg-primary text-white rounded hover:bg-red-600">
                Sign Up
              </Link>
            </>
          )}
        </div>

        <button
          className="md:hidden"
          onClick={() => setIsMenuOpen(!isMenuOpen)}
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>
      </nav>
    </header>
  )
}
