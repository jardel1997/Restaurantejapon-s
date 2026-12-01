import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { PANORAMA_TAGS, RAW_IMAGES } from '../data/shariData';

gsap.registerPlugin(ScrollTrigger);

interface PanoramaSectionProps {
  reducedMotion: boolean;
}

export function PanoramaSection({ reducedMotion }: PanoramaSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const track = trackRef.current;
    if (!section || !track) return;

    const getScrollDistance = () => Math.max(300, track.scrollWidth - section.clientWidth);

    const ctx = gsap.context(() => {
      const tween = gsap.to(track, {
        x: () => -getScrollDistance(),
        ease: 'none',
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: () => `+=${getScrollDistance()}`,
          pin: true,
          scrub: true,
          invalidateOnRefresh: true,
        },
      });

      if (!reducedMotion) {
        const tags = track.querySelectorAll('.panorama-tag');
        tags.forEach((tag) => {
          gsap.fromTo(
            tag,
            { scale: 0.4, autoAlpha: 0, y: 18 },
            {
              scale: 1,
              autoAlpha: 1,
              y: 0,
              duration: 0.45,
              ease: 'back.out(2)',
              scrollTrigger: {
                trigger: tag,
                containerAnimation: tween,
                start: 'left 88%',
                toggleActions: 'play none none reverse',
              },
            }
          );
        });
      }
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section
      id="panorama"
      ref={sectionRef}
      data-testid="panorama-section"
      className="relative z-10 h-[100svh] w-full bg-[var(--cor-tinta)] overflow-hidden"
    >
      {/* Wide 3:1 horizontally panning panorama container */}
      <div
        ref={trackRef}
        className="relative h-full w-[260vw] sm:w-[210vw] md:w-[190vw] lg:w-[175vw] min-w-[1100px] flex-shrink-0"
      >
        <img
          src={RAW_IMAGES.panorama}
          alt="Salão noturno do Shari: cozinha aberta, balcão com três sushimen e mesas sob lanternas vermelhas"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover object-center select-none"
        />

        {/* Pinned tags over points on the wide photo */}
        {PANORAMA_TAGS.map((tag, idx) => (
          <div
            key={tag.id}
            style={{
              left: `${tag.leftPercent}%`,
              top: `${tag.topPercent}%`,
              transform: `rotate(${idx % 2 === 0 ? -3 : 3}deg)`,
            }}
            className="panorama-tag absolute z-20 bg-[var(--cor-papel)] text-[var(--cor-tinta)] border-[2.5px] border-[var(--cor-tinta)] shadow-[0_6px_0_var(--cor-tinta)] rounded-2xl px-4 py-2.5 max-w-[230px]"
          >
            <p className="font-display text-sm sm:text-base leading-tight">{tag.titulo}</p>
            <p className="text-xs sm:text-sm font-medium leading-snug opacity-90">{tag.detalhe}</p>
          </div>
        ))}
      </div>

      {/* Bottom dark gradient scrim */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[55%] bg-gradient-to-t from-[var(--cor-tinta)] via-[var(--cor-tinta)]/70 to-transparent z-10"
      />

      {/* Overlay typography */}
      <div className="pointer-events-none absolute inset-x-0 bottom-10 sm:bottom-14 z-20 px-5 sm:px-12 max-w-[1360px] mx-auto">
        <p className="font-display text-lg sm:text-2xl text-[var(--cor-acento)] mb-1">
          いただきます
        </p>
        <h2 className="font-display text-[13vw] sm:text-7xl md:text-8xl leading-[0.9] text-[var(--cor-quente)] sombra-dura">
          Itadakimasu!
        </h2>
        <p className="mt-3 text-base sm:text-xl font-medium text-[var(--cor-papel)] max-w-xl">
          É o &ldquo;bom apetite&rdquo; de lá. Aqui, a gente diz no balcão, no salão e na sua casa.
        </p>
      </div>
    </section>
  );
}
