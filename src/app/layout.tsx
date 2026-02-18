import type { Metadata } from 'next'
import './globals.css'
import { AppProviders } from '@/providers/AppProviders'

export const metadata: Metadata = {
  title: 'Hello Skin',
  description: 'Spa and wellness booking platform',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <head>
        <link
          href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,200..800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  )
}
