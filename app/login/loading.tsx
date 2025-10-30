import Image from "next/image"

export default function LoginLoading() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0D0D0D]">
      <div className="flex flex-col items-center gap-6">
        {/* Animated Velin Waveform */}
        <div className="relative w-32 h-32">
          <Image
            src="/velin-waveform.svg"
            alt="Velin"
            width={128}
            height={128}
            className="w-full h-full animate-pulse"
            priority
          />
          {/* Breathing glow effect */}
          <div className="absolute inset-0 bg-[#D4AF37] opacity-20 blur-2xl animate-pulse" />
        </div>

        {/* Loading dots */}
        <div className="flex gap-1">
          <span className="w-2 h-2 bg-[#D4AF37] rounded-full animate-bounce [animation-delay:-0.3s]" />
          <span className="w-2 h-2 bg-[#D4AF37] rounded-full animate-bounce [animation-delay:-0.15s]" />
          <span className="w-2 h-2 bg-[#D4AF37] rounded-full animate-bounce" />
        </div>
      </div>
    </div>
  )
}
