import { useEffect, useRef } from 'react'

const LOGO_URL = 'https://firebasestorage.googleapis.com/v0/b/blink-451505.firebasestorage.app/o/user-uploads%2FnQk2F2dW5JhvzupOnwgyTelpDQ52%2FWhatsAppImage2026-05-06at40305PM__5eb6ecdd.jpeg?alt=media&token=f42e672f-d299-4320-ba32-89549706febf'

// High-quality food videos from Pexels (free)
const VIDEO_SOURCES = [
  'https://www.pexels.com/video/6996065/download/',
  'https://www.pexels.com/video/4253925/download/',
]

export function Hero({ onViewMenu }: { onViewMenu: () => void }) {
  const videoRef = useRef<HTMLVideoElement>(null)

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.play().catch(() => {})
    }
  }, [])

  return (
    <section className="relative w-full h-screen flex items-center justify-center overflow-hidden">
      {/* Video Background */}
      <video
        ref={videoRef}
        className="absolute inset-0 w-full h-full object-cover"
        autoPlay
        muted
        loop
        playsInline
        poster="https://images.unsplash.com/photo-1692197275931-0793e08efcc1?w=1920&q=80"
      >
        <source
          src="https://cdn.pixabay.com/video/2020/10/21/52947-474147636_large.mp4"
          type="video/mp4"
        />
        <source
          src="https://cdn.pixabay.com/video/2017/01/06/7316-198010116_large.mp4"
          type="video/mp4"
        />
      </video>

      {/* Dark overlay */}
      <div className="hero-overlay absolute inset-0" />

      {/* Content */}
      <div className="relative z-10 flex flex-col items-center text-center px-6 max-w-3xl mx-auto">
        {/* Logo */}
        <div className="animate-fade-in-up mb-8">
          <img
            src={LOGO_URL}
            alt="Break Corner Logo"
            className="w-36 h-36 md:w-44 md:h-44 object-contain drop-shadow-2xl rounded-2xl"
            onError={(e) => {
              // Fallback if image fails
              const target = e.currentTarget
              target.style.display = 'none'
            }}
          />
        </div>

        {/* Title */}
        <div className="animate-fade-in-up delay-200">
          <h1 className="font-serif text-4xl md:text-6xl font-bold text-white leading-tight mb-3">
            Break Corner
          </h1>
          <p className="gold-text text-xl md:text-2xl font-semibold mb-2">
            بريك كورنر
          </p>
          <p className="text-white/80 text-base md:text-lg font-medium mt-4 leading-relaxed">
            Where Italian Taste Meets Premium Fast Food
          </p>
        </div>

        {/* Divider */}
        <div className="animate-fade-in delay-300 flex items-center gap-3 my-8">
          <div className="w-16 h-px bg-gradient-to-r from-transparent to-amber-400/60" />
          <div className="w-2 h-2 rounded-full bg-amber-400" />
          <div className="w-16 h-px bg-gradient-to-l from-transparent to-amber-400/60" />
        </div>

        {/* CTA Button */}
        <div className="animate-fade-in-up delay-400">
          <button
            onClick={onViewMenu}
            className="
              group relative overflow-hidden
              px-10 py-4 rounded-full
              bg-primary text-white
              text-base md:text-lg font-semibold
              shadow-xl shadow-primary/30
              transition-all duration-300
              hover:bg-primary/90 hover:shadow-2xl hover:shadow-primary/40
              hover:scale-105 active:scale-95
              focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary
            "
          >
            <span className="relative z-10">عرض القائمة</span>
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700" />
          </button>
        </div>
      </div>

      {/* Scroll indicator */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce">
        <div className="w-6 h-10 rounded-full border-2 border-white/30 flex justify-center pt-2">
          <div className="w-1 h-2 bg-white/60 rounded-full" />
        </div>
      </div>
    </section>
  )
}
