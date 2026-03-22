interface SectionTitleProps {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  center?: boolean;
  light?: boolean;
}

export function SectionTitle({ eyebrow, title, subtitle, center = false, light = false }: SectionTitleProps) {
  return (
    <div className={`mb-12 ${center ? 'text-center' : ''}`}>
      {eyebrow && (
        <p className="font-sans text-xs tracking-[0.3em] uppercase text-gold mb-4 font-medium">
          {eyebrow}
        </p>
      )}
      <h2 className={`font-serif text-4xl md:text-5xl lg:text-6xl leading-tight mb-6 ${light ? 'text-ivory' : 'text-ivory'}`}>
        {title}
      </h2>
      {center && (
        <div className="flex justify-center mb-6">
          <div className="w-12 h-px bg-gold" />
        </div>
      )}
      {!center && (
        <div className="w-12 h-px bg-gold mb-6" />
      )}
      {subtitle && (
        <p className="font-sans text-ivory/60 text-base md:text-lg leading-relaxed max-w-2xl">
          {subtitle}
        </p>
      )}
    </div>
  );
}
