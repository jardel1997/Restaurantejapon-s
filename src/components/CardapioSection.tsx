import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { CARDAPIO_CARDS, DishKey } from '../data/shariData';

gsap.registerPlugin(ScrollTrigger);

interface CardapioSectionProps {
  dishes: Record<DishKey, string>;
  reducedMotion: boolean;
  onOpenFullMenu: (selectedDishId?: string) => void;
}

const CARD_STYLE_MAP = {
  papel: {
    bg: 'var(--cor-papel)',
    text: 'var(--cor-tinta)',
  },
  quente: {
    bg: 'var(--cor-quente)',
    text: 'var(--cor-tinta)',
  },
  acento: {
    bg: 'var(--cor-acento)',
    text: 'var(--cor-tinta)',
  },
  hero: {
    bg: 'var(--cor-hero)',
    text: 'var(--cor-papel)',
  },
} as const;

export function CardapioSection({
  dishes,
  reducedMotion,
  onOpenFullMenu,
}: CardapioSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const track = trackRef.current;
    if (!section || !track) return;

    const getScrollWidth = () => {
      const extra = track.scrollWidth - section.clientWidth + 120;
      return Math.max(360, extra);
    };

    const ctx = gsap.context(() => {
      const startX = window.innerWidth < 768 ? 24 : Math.min(260, window.innerWidth * 0.25);

      const tween = gsap.fromTo(
        track,
        { x: startX },
        {
          x: () => -(track.scrollWidth - section.clientWidth + 48),
          ease: 'none',
          scrollTrigger: {
            trigger: section,
            start: 'top top',
            end: () => `+=${getScrollWidth()}`,
            pin: true,
            scrub: true,
            invalidateOnRefresh: true,
          },
        }
      );

      if (!reducedMotion) {
        const cards = track.querySelectorAll('.menu-card-item');
        cards.forEach((card, idx) => {
          gsap.to(card, {
            rotation: idx % 2 === 0 ? 4 : -4,
            y: idx % 2 === 0 ? -12 : 12,
            ease: 'sine.inOut',
            scrollTrigger: {
              trigger: card,
              containerAnimation: tween,
              start: 'left right',
              end: 'right left',
              scrub: true,
            },
          });
        });
      }
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section
      id="cardapio"
      ref={sectionRef}
      data-testid="cardapio-section"
      className="relative z-20 -mt-12 min-h-[100svh] w-full bg-[var(--cor-fria)] text-[var(--cor-papel)] overflow-hidden flex flex-col justify-between pt-20 sm:pt-24 pb-10"
    >
      {/* Arched top edge overlapping panorama */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-10 inset-x-0 h-14 overflow-hidden"
      >
        <svg
          viewBox="0 0 1440 80"
          preserveAspectRatio="none"
          className="w-full h-full"
        >
          <path d="M0,80 Q720,-40 1440,80 L1440,80 L0,80 Z" fill="var(--cor-fria)" />
        </svg>
      </div>

      {/* Giant SUSHI wordmark behind cards */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 flex items-center justify-center select-none overflow-hidden"
      >
        <span className="font-display text-[28vw] sm:text-[24vw] leading-none text-[var(--cor-quente)] sombra-dura opacity-95">
          SUSHI
        </span>
      </div>

      {/* Section header */}
      <div className="relative z-10 max-w-[1360px] w-full mx-auto px-5 sm:px-10 flex items-baseline justify-between">
        <span className="text-xs sm:text-sm font-bold tracking-[0.18em] text-[var(--cor-papel)]/85">
          CARDÁPIO DO BALCÃO
        </span>
        <span className="hidden sm:inline text-sm font-medium text-[var(--cor-papel)]/80">
          Role para passar os pratos
        </span>
      </div>

      {/* Pinned horizontal scrolling card parade */}
      <div className="relative z-20 w-full flex-1 flex items-center overflow-visible my-2">
        <div
          ref={trackRef}
          className="flex items-center gap-6 sm:gap-8 px-6 sm:px-16 will-change-transform"
        >
          {CARDAPIO_CARDS.map((card, idx) => {
            const theme = CARD_STYLE_MAP[card.cor];
            return (
              <article
                key={card.id}
                data-fresh-zone
                style={{
                  backgroundColor: theme.bg,
                  color: theme.text,
                  transform: `rotate(${idx % 2 === 0 ? -3 : 3}deg)`,
                }}
                className="menu-card-item shari-card relative w-[275px] sm:w-[310px] shrink-0 p-4 flex flex-col gap-3"
              >
                {card.destaque && (
                  <span className="absolute -top-3.5 right-4 bg-[var(--cor-destaque)] text-[var(--cor-tinta)] border-2 border-[var(--cor-tinta)] shadow-[0_3px_0_var(--cor-tinta)] rounded-full px-3 py-0.5 text-xs font-bold">
                    {card.destaque}
                  </span>
                )}

                <div className="w-full aspect-square rounded-[14px] overflow-hidden border-2 border-[var(--cor-tinta)] bg-[var(--cor-tinta)]">
                  <img
                    src={dishes[card.dishKey]}
                    alt={card.nome}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="flex items-baseline justify-between gap-2">
                  <h3 className="font-display text-2xl leading-none">{card.nome}</h3>
                  <span className="font-display text-xl tabular-nums shrink-0">
                    {card.precoLabel}
                  </span>
                </div>

                <p className="text-xs font-bold opacity-80">{card.quantidade}</p>
                <p className="text-sm font-medium leading-snug opacity-95 min-h-[2.6rem]">
                  {card.descricao}
                </p>

                <button
                  type="button"
                  onClick={() => onOpenFullMenu(card.id)}
                  className="mt-1 w-full rounded-full border-2 border-[var(--cor-tinta)] bg-[var(--cor-papel)] text-[var(--cor-tinta)] py-2 text-xs font-bold hover:bg-[var(--cor-destaque)] transition-colors cursor-pointer min-h-[40px]"
                >
                  Adicionar ao pedido
                </button>
              </article>
            );
          })}
        </div>
      </div>

      {/* Bottom centered Wasabi CTA */}
      <div className="relative z-20 flex justify-center px-5">
        <button
          type="button"
          onClick={() => onOpenFullMenu()}
          className="shari-pill-btn bg-[var(--cor-acento)] text-[var(--cor-tinta)] px-7 py-3.5 text-sm sm:text-base min-h-[44px]"
        >
          Ver o cardápio inteiro
        </button>
      </div>
    </section>
  );
}
