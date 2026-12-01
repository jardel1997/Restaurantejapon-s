import { useEffect, useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SakuraCanvas } from './SakuraCanvas';
import {
  clampCenterOffset,
  computeReleaseVelocity,
  TemaPalette,
  VelocitySample,
} from '../utils/shariLogic';

gsap.registerPlugin(ScrollTrigger);

interface HeroSectionProps {
  palette: TemaPalette;
  barcaSrc: string;
  revealReady: boolean;
  reducedMotion: boolean;
  onOpenDelivery: () => void;
}

const LETTERS = ['S', 'H', 'A', 'R', 'I'];

export function HeroSection({
  palette,
  barcaSrc,
  revealReady,
  reducedMotion,
  onOpenDelivery,
}: HeroSectionProps) {
  const heroRef = useRef<HTMLElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const tagRef = useRef<HTMLDivElement>(null);
  const barcaRef = useRef<HTMLDivElement>(null);
  const hashiLeftRef = useRef<HTMLDivElement>(null);
  const hashiRightRef = useRef<HTMLDivElement>(null);
  const pratinhoRef = useRef<HTMLDivElement>(null);
  const shoyuRef = useRef<HTMLDivElement>(null);
  const sealRef = useRef<HTMLDivElement>(null);

  // Fit "SHARI" edge-to-edge (~95% viewport width) and position indigo tag at foot of wordmark
  useLayoutEffect(() => {
    const fitTitle = () => {
      const titleEl = titleRef.current;
      const heroEl = heroRef.current;
      if (!titleEl || !heroEl) return;

      const available = heroEl.clientWidth * 0.95;
      titleEl.style.fontSize = '100px';
      const measured = titleEl.scrollWidth || 1;
      const targetSize = Math.max(54, Math.min(340, (available / measured) * 100));
      titleEl.style.fontSize = `${targetSize}px`;

      if (tagRef.current) {
        const titleRect = titleEl.getBoundingClientRect();
        const heroRect = heroEl.getBoundingClientRect();
        const topOffset = titleRect.bottom - heroRect.top - Math.min(28, targetSize * 0.14);
        const leftOffset = Math.max(16, titleRect.left - heroRect.left + heroRect.width * 0.03);
        tagRef.current.style.top = `${Math.max(92, topOffset)}px`;
        tagRef.current.style.left = `${leftOffset}px`;
      }
    };

    fitTitle();
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(fitTitle);
    }
    window.addEventListener('resize', fitTitle);
    return () => window.removeEventListener('resize', fitTitle);
  }, []);

  // Entrance & scroll parallax
  useEffect(() => {
    if (!revealReady) return;
    const heroEl = heroRef.current;
    if (!heroEl) return;

    const letters = heroEl.querySelectorAll('.hero-letter');
    const barca = barcaRef.current;
    const hashiL = hashiLeftRef.current;
    const hashiR = hashiRightRef.current;
    const pratinho = pratinhoRef.current;
    const shoyu = shoyuRef.current;
    const tag = tagRef.current;
    const seal = sealRef.current;

    if (reducedMotion) {
      gsap.set([letters, barca, hashiL, hashiR, pratinho, shoyu, tag, seal], {
        autoAlpha: 1,
        clearProps: 'transform',
      });
      return;
    }

    const ctx = gsap.context(() => {
      const tl = gsap.timeline();
      tl.fromTo(
        letters,
        { y: 70, autoAlpha: 0 },
        {
          y: 0,
          autoAlpha: 1,
          duration: 0.65,
          stagger: 0.055,
          ease: 'back.out(1.5)',
        }
      )
        .fromTo(
          barca,
          { y: -140, rotation: -40, scale: 0.86, autoAlpha: 0 },
          {
            y: 0,
            rotation: -7,
            scale: 1,
            autoAlpha: 1,
            duration: 0.95,
            ease: 'elastic.out(0.9, 0.55)',
          },
          '-=0.35'
        )
        .fromTo(
          hashiL,
          { x: -120, y: 40, autoAlpha: 0 },
          { x: 0, y: 0, autoAlpha: 1, duration: 0.65, ease: 'power3.out' },
          '-=0.7'
        )
        .fromTo(
          hashiR,
          { x: 120, y: -30, autoAlpha: 0 },
          { x: 0, y: 0, autoAlpha: 1, duration: 0.65, ease: 'power3.out' },
          '-=0.65'
        )
        .fromTo(
          [pratinho, shoyu],
          { scale: 0.72, autoAlpha: 0 },
          { scale: 1, autoAlpha: 1, duration: 0.55, stagger: 0.08, ease: 'back.out(1.6)' },
          '-=0.55'
        )
        .fromTo(
          [tag, seal],
          { scale: 0.4, autoAlpha: 0 },
          { scale: 1, autoAlpha: 1, duration: 0.45, stagger: 0.08, ease: 'back.out(2)' },
          '-=0.45'
        );

      // Scroll parallax table
      const parallaxItems: Array<{ el: HTMLElement | null; y: number; rot: number }> = [
        { el: barca, y: -72, rot: -2 },
        { el: hashiL, y: -44, rot: 18 },
        { el: hashiR, y: -58, rot: -20 },
        { el: pratinho, y: -32, rot: -10 },
        { el: shoyu, y: -48, rot: 12 },
        { el: tag, y: -26, rot: -5 },
        { el: seal, y: -64, rot: 25 },
      ];

      parallaxItems.forEach(({ el, y, rot }) => {
        if (!el) return;
        gsap.to(el, {
          yPercent: y * 0.25,
          rotation: `+=${rot * 0.35}`,
          ease: 'none',
          scrollTrigger: {
            trigger: heroEl,
            start: 'top top',
            end: 'bottom top',
            scrub: true,
          },
        });
      });
    }, heroRef);

    return () => ctx.revert();
  }, [revealReady, reducedMotion]);

  // Draggable chopsticks with mouse hover lift, hold lift, z-layer preservation, and release momentum
  useEffect(() => {
    const heroEl = heroRef.current;
    if (!heroEl) return;
    const isFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (!isFinePointer) return;

    const draggables = [hashiLeftRef.current, hashiRightRef.current].filter(
      Boolean
    ) as HTMLDivElement[];

    const cleanups: Array<() => void> = [];

    draggables.forEach((el) => {
      const inner = el.querySelector('[data-hashi-visual]') as HTMLElement | null;
      if (!inner) return;

      let offset = { x: 0, y: 0 };
      let velocity = { x: 0, y: 0 };
      let dragging = false;
      let startPointer = { x: 0, y: 0 };
      let startOffset = { x: 0, y: 0 };
      let centerOrigin = { x: 0, y: 0 };
      let samples: VelocitySample[] = [];
      let momentumRaf = 0;

      const applyTransform = () => {
        inner.style.transform = `translate3d(${offset.x}px, ${offset.y}px, 0)`;
      };

      const stopMomentum = () => {
        if (momentumRaf) {
          cancelAnimationFrame(momentumRaf);
          momentumRaf = 0;
        }
      };

      const onEnter = () => {
        if (dragging) return;
        gsap.to(inner, { scale: 1.04, duration: 0.18, ease: 'power2.out' });
      };

      const onLeave = () => {
        if (dragging) return;
        gsap.to(inner, { scale: 1, duration: 0.2, ease: 'power2.out' });
      };

      const onMouseDown = (e: MouseEvent) => {
        if (e.button !== 0) return;
        e.preventDefault();
        stopMomentum();
        dragging = true;
        inner.style.cursor = 'grabbing';

        const heroRect = heroEl.getBoundingClientRect();
        const elRect = el.getBoundingClientRect();
        centerOrigin = {
          x: elRect.left - heroRect.left + elRect.width / 2,
          y: elRect.top - heroRect.top + elRect.height / 2,
        };

        startPointer = { x: e.clientX, y: e.clientY };
        startOffset = { ...offset };
        samples = [{ x: e.clientX, y: e.clientY, t: performance.now() }];

        gsap.to(inner, {
          scale: 1.08,
          filter: 'drop-shadow(12px 22px 18px rgba(22,24,27,0.52))',
          duration: 0.15,
        });
      };

      const onMouseMove = (e: MouseEvent) => {
        if (!dragging) return;
        const rawX = startOffset.x + (e.clientX - startPointer.x);
        const rawY = startOffset.y + (e.clientY - startPointer.y);
        offset = clampCenterOffset(
          { x: rawX, y: rawY },
          centerOrigin,
          heroEl.clientWidth,
          heroEl.clientHeight,
          28
        );
        applyTransform();

        const now = performance.now();
        samples.push({ x: e.clientX, y: e.clientY, t: now });
        if (samples.length > 5) samples.shift();
      };

      const onMouseUp = () => {
        if (!dragging) return;
        dragging = false;
        inner.style.cursor = 'grab';

        gsap.to(inner, {
          scale: 1.04,
          filter: 'drop-shadow(6px 12px 10px rgba(22,24,27,0.42))',
          duration: 0.2,
        });

        velocity = computeReleaseVelocity(samples);
        const step = () => {
          velocity.x *= 0.91;
          velocity.y *= 0.91;
          offset = clampCenterOffset(
            { x: offset.x + velocity.x, y: offset.y + velocity.y },
            centerOrigin,
            heroEl.clientWidth,
            heroEl.clientHeight,
            28
          );
          applyTransform();
          if (Math.abs(velocity.x) > 0.25 || Math.abs(velocity.y) > 0.25) {
            momentumRaf = requestAnimationFrame(step);
          } else {
            momentumRaf = 0;
          }
        };
        if (Math.abs(velocity.x) > 0.4 || Math.abs(velocity.y) > 0.4) {
          momentumRaf = requestAnimationFrame(step);
        }
      };

      inner.addEventListener('mouseenter', onEnter);
      inner.addEventListener('mouseleave', onLeave);
      inner.addEventListener('mousedown', onMouseDown);
      window.addEventListener('mousemove', onMouseMove);
      window.addEventListener('mouseup', onMouseUp);

      cleanups.push(() => {
        stopMomentum();
        inner.removeEventListener('mouseenter', onEnter);
        inner.removeEventListener('mouseleave', onLeave);
        inner.removeEventListener('mousedown', onMouseDown);
        window.removeEventListener('mousemove', onMouseMove);
        window.removeEventListener('mouseup', onMouseUp);
      });
    });

    return () => cleanups.forEach((fn) => fn());
  }, []);

  return (
    <section
      id="topo"
      ref={heroRef}
      data-testid="hero-section"
      data-forma="petala"
      className="relative min-h-[100svh] w-full bg-[var(--cor-hero)] text-[var(--cor-papel)] overflow-hidden flex flex-col justify-between pt-20 sm:pt-24 pb-14 sm:pb-16"
    >
      {/* 3-layer Sakura petals */}
      <SakuraCanvas palette={palette} reducedMotion={reducedMotion} heroRef={heroRef} />

      {/* Poster vertical frame lines & side captions (desktop/tablet) */}
      <div
        aria-hidden="true"
        className="hidden md:block pointer-events-none absolute inset-y-4 left-[2.2vw] w-px bg-[var(--cor-papel)]/30 z-[3]"
      />
      <div
        aria-hidden="true"
        className="hidden md:block pointer-events-none absolute inset-y-4 right-[2.2vw] w-px bg-[var(--cor-papel)]/30 z-[3]"
      />
      <span
        aria-hidden="true"
        className="hidden md:block pointer-events-none absolute left-[0.8vw] top-24 z-[3] text-[11px] font-bold tracking-[0.22em] text-[var(--cor-papel)]/75 [writing-mode:vertical-rl] rotate-180"
      >
        01 — 06
      </span>
      <span
        aria-hidden="true"
        className="hidden md:block pointer-events-none absolute left-[0.8vw] bottom-20 z-[3] text-xs font-bold tracking-[0.25em] text-[var(--cor-papel)]/80 [writing-mode:vertical-rl] rotate-180"
      >
        寿司 · シャリ · 酢飯
      </span>
      <span
        aria-hidden="true"
        className="hidden md:block pointer-events-none absolute right-[0.8vw] top-24 z-[3] text-[11px] font-bold tracking-[0.18em] text-[var(--cor-papel)]/75 [writing-mode:vertical-rl]"
      >
        Sushi, balcão e rodízio
      </span>
      <span
        aria-hidden="true"
        className="hidden md:block pointer-events-none absolute right-[0.8vw] bottom-20 z-[3] text-[11px] font-bold tracking-[0.18em] text-[var(--cor-papel)]/75 [writing-mode:vertical-rl]"
      >
        Liberdade · São Paulo
      </span>

      {/* Giant SHARI title (layer 5 — behind mid petals & boat) */}
      <div className="relative z-[5] w-full flex justify-center mt-2 sm:mt-4 px-2 select-none">
        <h1
          ref={titleRef}
          data-fit
          className="font-display leading-[0.88] text-[var(--cor-papel)] sombra-dura whitespace-nowrap flex justify-center items-baseline"
          aria-label="SHARI"
        >
          {LETTERS.map((char, idx) => (
            <span
              key={idx}
              className={`hero-letter inline-block ${revealReady ? '' : 'opacity-0'}`}
            >
              {char}
            </span>
          ))}
        </h1>
      </div>

      {/* Tilted indigo tag anchored to the foot of the wordmark */}
      <div
        ref={tagRef}
        style={{ transform: 'rotate(-3.5deg)' }}
        className={`hidden sm:inline-flex items-center gap-2 absolute z-[18] bg-[var(--cor-fria)] text-[var(--cor-papel)] border-[2.5px] border-[var(--cor-tinta)] shadow-[0_5px_0_var(--cor-tinta)] rounded-xl px-3.5 py-1.5 text-xs sm:text-sm font-bold pointer-events-none ${
          revealReady ? '' : 'opacity-0'
        }`}
      >
        <span>Arroz temperado na casa</span>
      </div>

      {/* Center composition: Barca + Draggable Hashis + Pratinho + Shoyu + Seal */}
      <div className="relative z-[15] flex-1 flex items-center justify-center w-full max-w-[1320px] mx-auto px-4 min-h-[280px] sm:min-h-[370px] -mt-12 sm:-mt-28 md:-mt-32">
        {/* Left Draggable Hashi (behind boat z-14) */}
        <div
          ref={hashiLeftRef}
          data-arrasta
          className={`absolute left-[2%] sm:left-[7%] md:left-[10%] top-[28%] sm:top-[22%] z-[14] ${
            revealReady ? '' : 'opacity-0'
          }`}
          style={{ transform: 'rotate(14deg)' }}
        >
          <div
            data-hashi-visual
            title="Arraste os hashis"
            className="cursor-grab active:cursor-grabbing select-none drop-shadow-[6px_12px_10px_rgba(22,24,27,0.42)]"
          >
            <svg
              viewBox="0 0 320 56"
              className="w-40 sm:w-64 md:w-76 h-auto"
              aria-label="Par de hashis esquerdo (arrastável)"
            >
              {/* Top chopstick */}
              <polygon
                points="10,16 306,4 308,14 10,22"
                fill="#3E2214"
                stroke="#16181B"
                strokeWidth="2.5"
              />
              <polygon points="10,16 78,13 78,20 10,22" fill="#E5322B" />
              <line x1="88" y1="15" x2="290" y2="8" stroke="#8C5A3C" strokeWidth="1.5" opacity="0.6" />
              {/* Bottom chopstick */}
              <polygon
                points="14,34 310,28 310,36 14,42"
                fill="#4D2B19"
                stroke="#16181B"
                strokeWidth="2.5"
              />
              <polygon points="14,34 82,32 82,39 14,42" fill="#E5322B" />
              <line x1="92" y1="35" x2="294" y2="31" stroke="#9B6646" strokeWidth="1.5" opacity="0.55" />
            </svg>
          </div>
        </div>

        {/* Ginger & Wasabi ceramic dish (left side near hashi) */}
        <div
          ref={pratinhoRef}
          className={`absolute left-[4%] sm:left-[11%] bottom-[8%] sm:bottom-[10%] z-[16] pointer-events-none ${
            revealReady ? '' : 'opacity-0'
          }`}
        >
          <svg
            viewBox="0 0 160 160"
            className="w-24 h-24 sm:w-32 sm:h-32 drop-shadow-[6px_10px_10px_rgba(22,24,27,0.38)]"
            aria-label="Pratinho de gengibre e wasabi"
          >
            <circle cx="80" cy="80" r="68" fill="#F7EEDB" stroke="#16181B" strokeWidth="4" />
            <circle cx="80" cy="80" r="54" fill="#EFE2C8" stroke="#1E3A8A" strokeWidth="2.5" strokeDasharray="8 6" />
            {/* Pink gari ginger */}
            <path
              d="M42 74 C44 52, 74 44, 88 60 C96 70, 84 90, 62 92 C48 92, 40 86, 42 74 Z"
              fill="#F898A4"
              stroke="#16181B"
              strokeWidth="2.5"
            />
            <path
              d="M52 64 C60 58, 76 62, 80 74"
              stroke="#FDE2E6"
              strokeWidth="2.5"
              fill="none"
              strokeLinecap="round"
            />
            {/* Fresh grated wasabi */}
            <path
              d="M84 96 C84 78, 114 76, 118 96 C120 110, 84 112, 84 96 Z"
              fill="#A8C83A"
              stroke="#16181B"
              strokeWidth="2.5"
            />
            <circle cx="96" cy="92" r="2.5" fill="#6F8C1E" />
            <circle cx="106" cy="96" r="2" fill="#6F8C1E" />
          </svg>
        </div>

        {/* Center Hero Cutout: Sushi Boat */}
        <div
          ref={barcaRef}
          style={{ transform: 'rotate(-7deg)' }}
          className={`relative z-[20] w-[86vw] max-w-[650px] sm:w-[68vw] md:w-[58vw] pointer-events-none select-none ${
            revealReady ? '' : 'opacity-0'
          }`}
        >
          <img
            src={barcaSrc}
            alt="Barca de sushi artesanal com nigiris de salmão, sashimi de atum, uramaki e ovas ikura"
            referrerPolicy="no-referrer"
            className="w-full h-auto object-contain drop-shadow-[0_22px_22px_rgba(22,24,27,0.48)]"
          />
        </div>

        {/* Right Draggable Hashi (overlapping front of right side) */}
        <div
          ref={hashiRightRef}
          data-arrasta
          className={`absolute right-[1%] sm:right-[5%] md:right-[8%] top-[16%] sm:top-[12%] z-[24] ${
            revealReady ? '' : 'opacity-0'
          }`}
          style={{ transform: 'rotate(-14deg)' }}
        >
          <div
            data-hashi-visual
            title="Arraste os hashis"
            className="cursor-grab active:cursor-grabbing select-none drop-shadow-[6px_12px_10px_rgba(22,24,27,0.42)]"
          >
            <svg
              viewBox="0 0 320 56"
              className="w-40 sm:w-64 md:w-76 h-auto scale-x-[-1]"
              aria-label="Par de hashis direito (arrastável)"
            >
              <polygon
                points="10,16 306,4 308,14 10,22"
                fill="#3E2214"
                stroke="#16181B"
                strokeWidth="2.5"
              />
              <polygon points="10,16 78,13 78,20 10,22" fill="#E5322B" />
              <line x1="88" y1="15" x2="290" y2="8" stroke="#8C5A3C" strokeWidth="1.5" opacity="0.6" />
              <polygon
                points="14,34 310,28 310,36 14,42"
                fill="#4D2B19"
                stroke="#16181B"
                strokeWidth="2.5"
              />
              <polygon points="14,34 82,32 82,39 14,42" fill="#E5322B" />
              <line x1="92" y1="35" x2="294" y2="31" stroke="#9B6646" strokeWidth="1.5" opacity="0.55" />
            </svg>
          </div>
        </div>

        {/* Shoyu bottle bottom-right */}
        <div
          ref={shoyuRef}
          className={`hidden sm:block absolute right-[10%] md:right-[14%] bottom-[6%] z-[22] pointer-events-none ${
            revealReady ? '' : 'opacity-0'
          }`}
        >
          <svg
            viewBox="0 0 110 150"
            className="w-20 sm:w-24 h-auto drop-shadow-[6px_12px_10px_rgba(22,24,27,0.4)]"
            aria-label="Shoyu da casa"
          >
            <path
              d="M36 22 L74 22 L72 42 C88 52, 92 78, 86 126 C84 136, 26 136, 24 126 C18 78, 22 52, 38 42 Z"
              fill="#2A1412"
              stroke="#16181B"
              strokeWidth="4"
            />
            <rect x="33" y="8" width="44" height="18" rx="6" fill="#E5322B" stroke="#16181B" strokeWidth="3.5" />
            <path d="M74 14 L92 10 L90 22 L74 22 Z" fill="#E5322B" stroke="#16181B" strokeWidth="3" />
            <rect x="32" y="64" width="46" height="44" rx="6" fill="#F7EEDB" stroke="#16181B" strokeWidth="3" />
            <text
              x="55"
              y="88"
              textAnchor="middle"
              fill="#16181B"
              fontSize="13"
              fontWeight="700"
              fontFamily="sans-serif"
            >
              醤油
            </text>
            <text
              x="55"
              y="101"
              textAnchor="middle"
              fill="#E5322B"
              fontSize="8"
              fontWeight="700"
              fontFamily="sans-serif"
            >
              SHOYU
            </text>
          </svg>
        </div>

        {/* Rotating Wasabi Seal */}
        <div
          ref={sealRef}
          className={`absolute right-[3%] sm:right-[6%] top-[48%] sm:top-[44%] z-[26] pointer-events-none ${
            revealReady ? '' : 'opacity-0'
          }`}
        >
          <div className="relative w-28 h-28 sm:w-36 sm:h-36 flex items-center justify-center rounded-full bg-[var(--cor-acento)] border-[3px] border-[var(--cor-tinta)] shadow-[0_6px_0_var(--cor-tinta)]">
            <svg viewBox="0 0 140 140" className="w-full h-full seal-spin" aria-hidden="true">
              <defs>
                <path
                  id="shari-seal-circle"
                  d="M 70, 70 m -50, 0 a 50,50 0 1,1 100,0 a 50,50 0 1,1 -100,0"
                />
              </defs>
              <text
                fill="var(--cor-tinta)"
                fontSize="10.2"
                fontWeight="700"
                letterSpacing="1.8"
              >
                <textPath href="#shari-seal-circle">
                  RODÍZIO TODA NOITE • DELIVERY ATÉ 23H •
                </textPath>
              </text>
            </svg>
            <span className="absolute font-display text-xl sm:text-2xl text-[var(--cor-tinta)]">
              すし
            </span>
          </div>
        </div>
      </div>

      {/* Bottom editorial copy & CTA row */}
      <div className="relative z-[25] w-full max-w-[1360px] mx-auto px-5 sm:px-10 flex flex-col md:flex-row md:items-end justify-between gap-6">
        <p className="max-w-md text-base sm:text-lg font-medium leading-snug text-[var(--cor-papel)]">
          Peixe que chega às 6h, arroz temperado às 10h e um balcão que só fecha depois do último
          temaki.
        </p>

        <div className="flex flex-col sm:flex-row sm:items-center gap-4">
          <div className="inline-flex items-center gap-2.5 text-sm font-bold text-[var(--cor-papel)]">
            <span
              aria-hidden="true"
              className="w-2.5 h-2.5 rounded-full bg-[var(--cor-acento)] shari-dot-pulse"
            />
            <span>Hoje, das 11h30 às 23h</span>
          </div>

          <button
            type="button"
            onClick={onOpenDelivery}
            className="shari-pill-btn bg-[var(--cor-papel)] text-[var(--cor-tinta)] px-6 py-3 text-sm sm:text-base min-h-[44px]"
          >
            Pedir delivery
          </button>
        </div>
      </div>
    </section>
  );
}
