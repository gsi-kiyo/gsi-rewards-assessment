import React from 'react'
import './styles.css'

export const metadata = {
  title: 'GSI Rewards',
  description: 'Corporate rewards storefront — take-home starter.',
}

export default function FrontendLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
