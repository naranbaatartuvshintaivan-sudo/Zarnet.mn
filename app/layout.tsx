import type { Metadata } from 'next'
import { ClerkProvider } from '@clerk/nextjs'
import './globals.css'

export const metadata: Metadata = {
  title: 'Marketplace.mn — Монгол зах зээл',
  description: 'Монголын хамгийн том онлайн зах зээл',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <ClerkProvider>
      <html lang="mn">
        <body className="antialiased">{children}</body>
      </html>
    </ClerkProvider>
  )
}
