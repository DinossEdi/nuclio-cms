import type { Metadata } from 'next'
import './globals.css'
import LayoutShell from '../components/LayoutShell'

export const metadata: Metadata = {
  title: 'Nucleo Admin | Clarity. Function. Craft.',
  description: 'Nucleo CMS Administration Portal',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className="h-full">
      <body className="h-full antialiased font-sans">
        <LayoutShell>{children}</LayoutShell>
      </body>
    </html>
  )
}
