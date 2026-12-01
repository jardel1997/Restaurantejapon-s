interface NavbarProps {
  darkSectionActive: boolean;
  onOpenReserve: () => void;
}

export function Navbar({ darkSectionActive, onOpenReserve }: NavbarProps) {
  return (
    <header className="fixed top-0 left-0 right-0 z-40 pointer-events-none px-4 sm:px-8 py-3.5 sm:py-4">
      <div className="max-w-[1440px] mx-auto flex items-center justify-between gap-4">
        {/* Left: Brand Pill */}
        <a
          href="#topo"
          className="pointer-events-auto shari-pill-btn bg-[var(--cor-hero)] text-[var(--cor-papel)] px-4 py-2 text-base sm:text-lg"
          aria-label="Shari — Voltar ao topo"
        >
          <span className="font-display tracking-tight leading-none">SHARI</span>
          <span
            aria-hidden="true"
            className="text-xs font-bold leading-none text-[var(--cor-acento)] tracking-widest"
          >
            シャリ
          </span>
        </a>

        {/* Center: 3 tilted cream pills (desktop/tablet only) */}
        <nav
          aria-label="Navegação principal"
          className="hidden md:flex items-center gap-3 pointer-events-auto"
        >
          <a
            href="#cardapio"
            style={{ transform: 'rotate(-4deg)' }}
            className="shari-nav-pill px-4 py-2 text-sm"
          >
            Cardápio
          </a>
          <a
            href="#dia"
            style={{ transform: 'rotate(3deg)' }}
            className="shari-nav-pill px-4 py-2 text-sm"
          >
            Rodízio
          </a>
          <a
            href="#fecho"
            style={{ transform: 'rotate(-2deg)' }}
            className="shari-nav-pill px-4 py-2 text-sm"
          >
            Visitar
          </a>
        </nav>

        {/* Right: Primary CTA button */}
        <button
          type="button"
          onClick={onOpenReserve}
          style={{
            borderColor: darkSectionActive ? 'var(--cor-papel)' : 'var(--cor-tinta)',
            boxShadow: darkSectionActive
              ? '0 5px 0 var(--cor-papel)'
              : '0 5px 0 var(--cor-tinta)',
          }}
          className="pointer-events-auto shari-pill-btn bg-[var(--cor-tinta)] text-[var(--cor-papel)] px-4 sm:px-5 py-2.5 text-sm min-h-[44px]"
        >
          Reservar mesa
        </button>
      </div>
    </header>
  );
}
