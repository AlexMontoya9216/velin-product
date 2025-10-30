"use client"

export function VelinLoader({ show }: { show: boolean }) {
  if (!show) return null

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-[#0D0D0D]">
      <div className="flex flex-col items-center gap-6">
        <div className="relative w-32 h-32">
          <svg
            viewBox="0 0 200 200"
            xmlns="http://www.w3.org/2000/svg"
            className="w-full h-full"
            style={{
              animation: "velinPulse 2s ease-in-out infinite",
            }}
          >
            <defs>
              <filter id="glow">
                <feGaussianBlur stdDeviation="2" result="coloredBlur" />
                <feMerge>
                  <feMergeNode in="coloredBlur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* Velin waveform with glow */}
            <path
              d="M 40 100 L 60 60 L 75 100 L 95 40 L 115 120 L 135 80 L 160 100"
              fill="none"
              stroke="#d4af37"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
              filter="url(#glow)"
            />
          </svg>

          {/* Breathing glow effect */}
          <div
            className="absolute inset-0 bg-[#D4AF37] opacity-20 blur-2xl"
            style={{ animation: "velinPulse 2s ease-in-out infinite" }}
          />
        </div>

        {/* Loading text */}
        <p className="text-[#D4AF37] text-sm font-medium tracking-wider">Loading...</p>

        <style jsx>{`
          @keyframes velinPulse {
            0%,
            100% {
              opacity: 0.6;
              transform: scale(1);
            }
            50% {
              opacity: 1;
              transform: scale(1.05);
            }
          }
        `}</style>
      </div>
    </div>
  )
}
