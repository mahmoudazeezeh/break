interface FooterProps {
  onAdminClick: () => void
}

export function Footer({ onAdminClick }: FooterProps) {
  return (
    <footer className="border-t border-border/50 py-8 px-4 text-center">
      <p className="text-muted-foreground text-sm mb-1">
        Break Corner — بريك كورنر
      </p>
      <p className="text-muted-foreground/50 text-xs">
        Where Italian Taste Meets Premium Fast Food
      </p>
      <div className="mt-6">
        <button
          onClick={onAdminClick}
          className="text-muted-foreground/30 hover:text-muted-foreground/60 text-xs transition-colors"
        >
          جميع الحقوق محفوظة © 2025
        </button>
      </div>
    </footer>
  )
}
