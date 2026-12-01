import { useEffect, useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { COMANDA_INFO } from '../data/shariData';

gsap.registerPlugin(ScrollTrigger);

interface FechoSectionProps {
  combinadoSrc: string;
  reducedMotion: boolean;
  onOpenReserve: () => void;
  onOpenDelivery: () => void;
}

const FOOTER_MARQUEE =
  'Shoyu à vontade · Wasabi ralado na hora · Rodízio toda noite · Marque @sharisushi';

export function FechoSection({
  combinadoSrc,
  reducedMotion,
  onOpenReserve,
  onOpenDelivery,
}: FechoSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const combinadoRef = useRef<HTMLDivElement>(null);
  const comandaRef = useRef<HTMLDivElement>(null);
  const bigTitleRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const fitFooterTitle = () => {
      const el = bigTitleRef.current;
      const parent = sectionRef.current;
      if (!el || !parent) return;
      el.style.fontSize = '100px';
      const measured = el.scrollWidth || 1;
      const target = Math.max(70, Math.min(380, ((parent.clientWidth * 0.96) / measured) * 100));
      el.style.fontSize = `${target}px`;
    };
    fitFooterTitle();
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(fitFooterTitle);
    }
    window.addEventListener('resize', fitFooterTitle);
    return () => window.removeEventListener('resize', fitFooterTitle);
  }, []);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || reducedMotion) return;

    const ctx = gsap.context(() => {
      if (combinadoRef.current) {
        gsap.fromTo(
          combinadoRef.current,
          { rotation: -22, x: -60, autoAlpha: 0.2 },
          {
            rotation: -5,
            x: 0,
            autoAlpha: 1,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: section,
              start: 'top 78%',
              end: 'top 25%',
              scrub: true,
            },
          }
        );
      }

      if (comandaRef.current) {
        gsap.fromTo(
          comandaRef.current,
          { clipPath: 'inset(0 0 100% 0)' },
          {
            clipPath: 'inset(0 0 0% 0)',
            ease: 'none',
            scrollTrigger: {
              trigger: comandaRef.current,
              start: 'top 85%',
              end: 'top 32%',
              scrub: true,
            },
          }
        );
      }

      if (bigTitleRef.current) {
        gsap.fromTo(
          bigTitleRef.current,
          { y: 65 },
          {
            y: 12,
            ease: 'none',
            scrollTrigger: {
              trigger: section,
              start: 'center bottom',
              end: 'bottom bottom',
              scrub: true,
            },
          }
        );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <footer
      id="fecho"
      ref={sectionRef}
      data-testid="fecho-section"
      className="relative z-20 bg-[var(--cor-hero)] text-[var(--cor-papel)] pt-6 overflow-hidden"
    >
      {/* Top tilted dark marquee */}
      <div
        aria-hidden="true"
        style={{ transform: 'rotate(-2.2deg) scale(1.06)' }}
        className="-mt-10 mb-14 w-full bg-[var(--cor-tinta)] text-[var(--cor-papel)] border-y-[3px] border-[var(--cor-papel)] py-3 shadow-[0_8px_0_rgba(22,24,27,0.3)] select-none"
      >
        <div className="marquee-track-left flex items-center gap-10">
          {Array.from({ length: 6 }).map((_, i) => (
            <span
              key={i}
              className="font-display text-base sm:text-xl tracking-wide whitespace-nowrap"
            >
              {FOOTER_MARQUEE}
            </span>
          ))}
        </div>
      </div>

      {/* Main Fecho split: Cutout Combinado left + Thermal Comanda right */}
      <div className="max-w-[1320px] mx-auto px-5 sm:px-10 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center pb-12 sm:pb-16">
        {/* Left: Combinado cutout */}
        <div className="lg:col-span-6 flex justify-center">
          <div ref={combinadoRef} className="w-[84vw] max-w-[460px] select-none">
            <img
              src={combinadoSrc}
              alt="Combinado Shari servido em pedra ardósia preta"
              referrerPolicy="no-referrer"
              className="w-full h-auto object-contain drop-shadow-[0_22px_22px_rgba(22,24,27,0.5)]"
            />
          </div>
        </div>

        {/* Right: Comanda de rodízio */}
        <div className="lg:col-span-6 flex justify-center lg:justify-end">
          <div
            ref={comandaRef}
            className="w-full max-w-[460px] filter drop-shadow-[0_12px_0_rgba(22,24,27,0.35)]"
          >
            <div className="bg-[var(--cor-papel)] text-[var(--cor-tinta)] border-x-[3px] border-t-[3px] border-[var(--cor-tinta)] rounded-t-xl px-6 sm:px-8 pt-7 pb-6">
              {/* Receipt header */}
              <div className="flex items-baseline justify-between border-b-2 border-dashed border-[var(--cor-tinta)]/35 pb-4 mb-5">
                <span className="font-display text-3xl sm:text-4xl text-[var(--cor-hero)] leading-none">
                  SHARI
                </span>
                <span className="font-bold text-sm tracking-[0.15em] tabular-nums">
                  {COMANDA_INFO.mesa}
                </span>
              </div>

              <p className="text-sm font-bold mb-5">{COMANDA_INFO.endereco}</p>

              {/* Hours & price with dotted leader lines */}
              <div className="flex flex-col gap-2.5 text-sm sm:text-base font-medium mb-6">
                {COMANDA_INFO.horarios.map((row) => (
                  <div key={row.label} className="comanda-linha">
                    <span className="font-bold">{row.label}</span>
                    <span className="comanda-pontos" aria-hidden="true" />
                    <span className="font-bold tabular-nums">{row.valor}</span>
                  </div>
                ))}
              </div>

              {/* Navigation & contact links */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-y-2 border-dashed border-[var(--cor-tinta)]/30 py-3.5 mb-5 text-sm font-bold">
                <div className="flex items-center gap-4">
                  <a href="#cardapio" className="underline underline-offset-4 hover:text-[var(--cor-hero)]">
                    Cardápio
                  </a>
                  <a href="#dia" className="underline underline-offset-4 hover:text-[var(--cor-hero)]">
                    Rodízio
                  </a>
                  <button
                    type="button"
                    onClick={onOpenDelivery}
                    className="underline underline-offset-4 hover:text-[var(--cor-hero)] cursor-pointer"
                  >
                    Delivery
                  </button>
                </div>
                <a
                  href={COMANDA_INFO.telefoneHref}
                  className="tabular-nums underline underline-offset-4 hover:text-[var(--cor-hero)]"
                >
                  {COMANDA_INFO.telefone}
                </a>
              </div>

              {/* Primary footer CTA */}
              <button
                type="button"
                onClick={onOpenReserve}
                className="shari-pill-btn w-full bg-[var(--cor-tinta)] text-[var(--cor-papel)] py-3.5 text-base min-h-[48px]"
              >
                Reservar mesa
              </button>

              <p className="mt-5 text-center font-display text-lg sm:text-xl text-[var(--cor-tinta)]">
                {COMANDA_INFO.despedida}
              </p>
              <p className="mt-1.5 text-center text-xs font-bold opacity-70">
                {COMANDA_INFO.copyright}
              </p>
            </div>

            {/* Serrated receipt bottom */}
            <div className="comanda-zigzag w-full" aria-hidden="true" />
          </div>
        </div>
      </div>

      {/* Bottom edge giant SHARI wordmark rising on scroll */}
      <div className="w-full overflow-hidden flex justify-center select-none pointer-events-none -mb-6 sm:-mb-12">
        <div
          ref={bigTitleRef}
          className="font-display leading-[0.82] text-[var(--cor-papel)] sombra-dura whitespace-nowrap"
          aria-hidden="true"
        >
          SHARI
        </div>
      </div>
    </footer>
  );
}
