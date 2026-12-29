export default function PageHero({ eyebrow, eyebrowIcon, title, highlight, subtitle, className = '' }) {
  return (
    <section
      className={`print-hide relative overflow-hidden bg-obsidian-950 pt-28 pb-20 text-white ${className}`}
    >
      {/* Subtle ambient glow */}
      <div className="pointer-events-none absolute -top-24 right-0 h-96 w-96 rounded-full bg-blue-600/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 left-12 h-72 w-72 rounded-full bg-teal-600/15 blur-3xl" />
      {/* Subtle grid pattern */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.06]"
        style={{
          backgroundImage:
            'linear-gradient(to right, #94a3b8 1px, transparent 1px), linear-gradient(to bottom, #94a3b8 1px, transparent 1px)',
          backgroundSize: '40px 40px',
        }}
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          {eyebrow && (
            <span className="inline-flex items-center gap-2 rounded-full border border-blue-400/30 bg-blue-500/10 px-3.5 py-1 text-xs font-semibold text-blue-300 backdrop-blur">
              {eyebrowIcon && <i className={`fas ${eyebrowIcon} text-[11px]`} />}
              {eyebrow}
            </span>
          )}
          <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-5xl">
            {title}{' '}
            {highlight && (
              <span className="bg-gradient-to-r from-blue-400 to-cyan-300 bg-clip-text text-transparent">
                {highlight}
              </span>
            )}
          </h1>
          {subtitle && <p className="mt-3 text-base leading-relaxed text-slate-400 sm:text-lg">{subtitle}</p>}
        </div>
      </div>
    </section>
  );
}
