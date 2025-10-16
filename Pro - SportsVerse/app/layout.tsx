import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import Navbar from '@/components/Navbar'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'SportsVerse PRO™ | Next-Gen Sports Analytics Platform',
  description: 'Professional sports performance tracking with SmartSticker™ IoT sensors, AI analytics, and real-time broadcast integration.',
  keywords: 'sports analytics, performance tracking, IoT sensors, AI coaching, real-time data, sports technology',
  authors: [{ name: 'MiniMax Agent' }],
  openGraph: {
    title: 'SportsVerse PRO™',
    description: 'Professional sports performance tracking platform',
    type: 'website',
    images: ['/og-image.jpg'],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'SportsVerse PRO™',
    description: 'Professional sports performance tracking platform',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className="dark">
      <body className={`${inter.className} min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-purple-900`}>
        <div className="min-h-screen bg-gradient-to-br from-blue-50/10 via-purple-50/5 to-cyan-50/10 backdrop-blur-3xl">
          <Navbar />
          <main className="relative">
            {children}
          </main>
          
          {/* Background Effects */}
          <div className="fixed inset-0 pointer-events-none overflow-hidden -z-10">
            <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-sports-blue/20 rounded-full blur-3xl animate-pulse-slow" />
            <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-sports-green/20 rounded-full blur-3xl animate-pulse-slow" style={{ animationDelay: '1s' }} />
            <div className="absolute top-3/4 left-1/2 w-96 h-96 bg-sports-orange/20 rounded-full blur-3xl animate-pulse-slow" style={{ animationDelay: '2s' }} />
          </div>
        </div>
      </body>
    </html>
  )
}