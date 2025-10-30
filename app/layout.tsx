import type React from "react"
import type { Metadata } from "next"
import { Geist, Geist_Mono } from "next/font/google"
import { Analytics } from "@vercel/analytics/next"
import "./globals.css"

const geistSans = Geist({ subsets: ["latin"] })
const geistMono = Geist_Mono({ subsets: ["latin"] })

export const metadata: Metadata = {
  title: "v0 App",
  description: "Created with v0",
  generator: "v0.app",
}

import { InitiativesProvider } from "@/lib/contexts/initiatives-context"
import { GlobalLoadingProvider } from "@/components/global-loading-provider"

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                if (typeof window !== 'undefined' && sessionStorage.getItem('velin-loading') === 'true') {
                  document.documentElement.style.setProperty('--loader-display', 'flex');
                }
              })();
            `,
          }}
        />
        <style
          dangerouslySetInnerHTML={{
            __html: `
              #velin-instant-loader {
                display: var(--loader-display, none);
                position: fixed;
                inset: 0;
                background: #0D0D0D;
                z-index: 9999;
                align-items: center;
                justify-content: center;
                flex-direction: column;
                gap: 1.5rem;
              }
              #velin-instant-loader svg {
                width: 80px;
                height: 80px;
                filter: drop-shadow(0 0 20px rgba(212, 175, 55, 0.5));
                animation: velinPulse 2s ease-in-out infinite;
              }
              #velin-instant-loader p {
                color: #D4AF37;
                font-size: 0.875rem;
                font-weight: 500;
                letter-spacing: 0.05em;
              }
              @keyframes velinPulse {
                0%, 100% { opacity: 0.6; transform: scale(1); }
                50% { opacity: 1; transform: scale(1.05); }
              }
            `,
          }}
        />
      </head>
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
        <div id="velin-instant-loader">
          <svg viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path
              d="M20 100 Q 50 80, 80 100 T 140 100 T 180 100"
              stroke="#D4AF37"
              strokeWidth="4"
              fill="none"
              strokeLinecap="round"
            />
            <path
              d="M20 120 Q 50 100, 80 120 T 140 120 T 180 120"
              stroke="#D4AF37"
              strokeWidth="3"
              fill="none"
              strokeLinecap="round"
              opacity="0.7"
            />
            <path
              d="M20 140 Q 50 120, 80 140 T 140 140 T 180 140"
              stroke="#D4AF37"
              strokeWidth="2"
              fill="none"
              strokeLinecap="round"
              opacity="0.4"
            />
          </svg>
          <p>Loading...</p>
        </div>

        <GlobalLoadingProvider>
          <InitiativesProvider>{children}</InitiativesProvider>
        </GlobalLoadingProvider>
        <Analytics />
      </body>
    </html>
  )
}
