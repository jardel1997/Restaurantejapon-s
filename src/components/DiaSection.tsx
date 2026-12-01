import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { DIA_HORAS } from '../data/shariData';
import {
  lerpHexColor,
  nearestStepIndex,
  nextStepDown,
  TemaPalette,
} from '../utils/shariLogic';

gsap.registerPlugin(ScrollTrigger);

interface DiaSectionProps {
  palette: TemaPalette;
  diaPhotos: string[];
  reducedMotion: boolean;
  onDarkHourChange: (isDark: boolean) => void;
  scrollToTopRatioRef?: React.MutableRefObject<((index: number) => void) | null>;
}

export function DiaSection({
  palette,
  diaPhotos,
  reducedMotion,
  onDarkHourChange,
}: DiaSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const stRef = useRef<ScrollTrigger | null>(null);
  const hourBlockRef = useRef<HTMLDivElement>(null);
  const photosWrapRef = useRef<HTMLDivElement>(null);

  const [activeIndex, setActiveIndex] = useState(0);
  const activeIndexRef = useRef(0);
  const [bgColor, setBgColor] = useState<string>(palette[DIA_HORAS[0].corFundo]);
  const [textColor, setTextColor] = useState<string>(palette[DIA_HORAS[0].corTexto]);

  const paletteRef = useRef(palette);
  paletteRef.current = palette;
  const onDarkHourChangeRef = useRef(onDarkHourChange);
  onDarkHourChangeRef.current = onDarkHourChange;

  useEffect(() => {
    const idx = activeIndexRef.current;
    setBgColor(palette[DIA_HORAS[idx].corFundo]);
    setTextColor(palette[DIA_HORAS[idx].corTexto]);
  }, [palette]);

  // Animate hour text & spinning blur photo swap whenever activeIndex changes
  useEffect(() => {
    if (reducedMotion) return;
    if (hourBlockRef.current) {
      gsap.fromTo(
        hourBlockRef.current,
        { y: 34, opacity: 0.2 },
        { y: 0, opacity: 1, duration: 0.45, ease: 'power3.out' }
      );
    }
    if (photosWrapRef.current) {
      const imgs = photosWrapRef.current.querySelectorAll('.dia-photo-card');
      gsap.fromTo(
        imgs,
        {
          rotation: (i: number) => (i === 0 ? -16 : 16),
          scale: 0.88,
          filter: 'blur(8px)',
          opacity: 0.35,
        },
        {
          rotation: (i: number) => (i === 0 ? -4 : 5),
          scale: 1,
          filter: 'blur(0px)',
          opacity: 1,
          duration: 0.6,
          stagger: 0.06,
          ease: 'back.out(1.4)',
        }
      );
    }
  }, [activeIndex, reducedMotion]);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    let lockUntil = 0;
    let tweenScroll: gsap.core.Tween | null = null;

    const st = ScrollTrigger.create({
      trigger: el,
      start: 'top top',
      end: '+=2400',
      pin: true,
      anticipatePin: 1,
      scrub: true,
      onUpdate: (self) => {
        const pal = paletteRef.current;
        const totalSegments = DIA_HORAS.length - 1;
        const scaled = self.progress * totalSegments;
        const segIdx = Math.min(totalSegments - 1, Math.floor(scaled));
        const localT = scaled - segIdx;

        const fromH = DIA_HORAS[segIdx];
        const toH = DIA_HORAS[segIdx + 1];
        setBgColor(lerpHexColor(pal[fromH.corFundo], pal[toH.corFundo], localT));
        setTextColor(lerpHexColor(pal[fromH.corTexto], pal[toH.corTexto], localT));

        const nearest = nearestStepIndex(self.progress, DIA_HORAS.length);
        if (nearest !== activeIndexRef.current) {
          activeIndexRef.current = nearest;
          setActiveIndex(nearest);
        }
        onDarkHourChangeRef.current(self.isActive && nearest === DIA_HORAS.length - 1);
      },
      onLeave: () => onDarkHourChangeRef.current(false),
      onLeaveBack: () => onDarkHourChangeRef.current(false),
    });

    stRef.current = st;

    const scrollToHour = (targetIdx: number) => {
      const start = st.start;
      const end = st.end;
      const targetY = start + (targetIdx / (DIA_HORAS.length - 1)) * (end - start);
      tweenScroll?.kill();
      const proxy = { y: window.scrollY };
      tweenScroll = gsap.to(proxy, {
        y: targetY,
        duration: reducedMotion ? 0.05 : 0.85,
        ease: 'power3.inOut',
        onUpdate: () => window.scrollTo(0, proxy.y),
      });
    };

    const onWheel = (e: WheelEvent) => {
      if (!st.isActive || reducedMotion) return;
      // Upward scroll is always completely free
      if (e.deltaY <= 0) return;

      const now = Date.now();
      if (now < lockUntil) {
        e.preventDefault();
        return;
      }

      const nextIdx = nextStepDown(activeIndexRef.current, e.deltaY, DIA_HORAS.length);
      if (nextIdx === null) return;

      e.preventDefault();
      lockUntil = now + 900;
      scrollToHour(nextIdx);
    };

    window.addEventListener('wheel', onWheel, { passive: false });

    return () => {
      window.removeEventListener('wheel', onWheel);
      tweenScroll?.kill();
      st.kill();
      stRef.current = null;
      onDarkHourChangeRef.current(false);
    };
  }, [reducedMotion]);

  const jumpToHour = (index: number) => {
    const st = stRef.current;
    if (!st) return;
    const targetY = st.start + (index / (DIA_HORAS.length - 1)) * (st.end - st.start);
    const proxy = { y: window.scrollY };
    gsap.to(proxy, {
      y: targetY,
      duration: reducedMotion ? 0.05 : 0.75,
      ease: 'power3.inOut',
      onUpdate: () => window.scrollTo(0, proxy.y),
    });
  };

  const currentHour = DIA_HORAS[activeIndex];
  const isDarkText = currentHour.corTexto === 'tinta';

  return (
    <section
      id="dia"
      ref={sectionRef}
      data-testid="dia-section"
      style={{ backgroundColor: bgColor, color: textColor }}
      className="relative z-10 min-h-[100svh] w-full flex flex-col justify-between px-5 sm:px-10 md:px-16 pt-24 pb-8 transition-colors duration-150 overflow-hidden"
    >
      <div className="max-w-[1320px] w-full mx-auto flex-1 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
        {/* Left: Giant hour, title & copy */}
        <div ref={hourBlockRef} className="lg:col-span-6 flex flex-col gap-3 sm:gap-4">
          <span className="text-xs sm:text-sm font-bold tracking-[0.18em] opacity-80">
            O DIA NO SHARI
          </span>
          <h2
            className={`font-display text-[22vw] sm:text-[130px] lg:text-[168px] leading-[0.86] select-none ${
              isDarkText ? 'sombra-dura-papel' : 'sombra-dura'
            }`}
          >
            {currentHour.hora}
          </h2>
          <h3 className="font-display text-2xl sm:text-4xl leading-tight">
            {currentHour.titulo}
          </h3>
          <p className="text-base sm:text-lg font-medium leading-relaxed max-w-lg opacity-95">
            {currentHour.texto}
          </p>
        </div>

        {/* Right: Two tilted vertical photos with 6px cream border */}
        <div
          ref={photosWrapRef}
          className="lg:col-span-6 flex items-center justify-center gap-4 sm:gap-7 py-2"
        >
          <div
            data-fresh-zone
            style={{ transform: 'rotate(-4deg)' }}
            className="dia-photo-card shari-card overflow-hidden w-[44vw] max-w-[260px] aspect-[3/4] bg-[var(--cor-tinta)] shrink-0"
          >
            <img
              src={diaPhotos[currentHour.photoIndices[0]]}
              alt={currentHour.photoAlts[0]}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>

          <div
            data-fresh-zone
            style={{ transform: 'rotate(5deg) translateY(16px)' }}
            className="dia-photo-card shari-card overflow-hidden w-[44vw] max-w-[260px] aspect-[3/4] bg-[var(--cor-tinta)] shrink-0"
          >
            <img
              src={diaPhotos[currentHour.photoIndices[1]]}
              alt={currentHour.photoAlts[1]}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </div>

      {/* Bottom: Interactive hour pills */}
      <div className="max-w-[1320px] w-full mx-auto pt-4 flex flex-wrap items-center justify-center sm:justify-start gap-2.5 sm:gap-3">
        {DIA_HORAS.map((item, idx) => {
          const isActive = idx === activeIndex;
          return (
            <button
              key={item.hora}
              type="button"
              onClick={() => jumpToHour(idx)}
              aria-pressed={isActive}
              style={{
                backgroundColor: isActive ? textColor : 'transparent',
                color: isActive ? bgColor : textColor,
                borderColor: textColor,
              }}
              className="px-4 py-2 rounded-full border-2 text-sm font-bold min-h-[44px] min-w-[64px] cursor-pointer transition-all duration-150"
            >
              {item.hora}
            </button>
          );
        })}
      </div>
    </section>
  );
}
