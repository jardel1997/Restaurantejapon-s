import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MURAL_POLAROIDS } from '../data/shariData';

gsap.registerPlugin(ScrollTrigger);

interface MuralSectionProps {
  muralPhotos: string[];
  reducedMotion: boolean;
}

export function MuralSection({ muralPhotos, reducedMotion }: MuralSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const boardRef = useRef<HTMLDivElement>(null);
  const [imagesReady, setImagesReady] = useState(false);
  const loadedCountRef = useRef(0);
  const droppedRef = useRef(false);

  const handleImgLoaded = () => {
    loadedCountRef.current += 1;
    if (loadedCountRef.current >= MURAL_POLAROIDS.length) {
      setImagesReady(true);
    }
  };

  // Fallback readiness in case images are already cached
  useEffect(() => {
    const imgs = boardRef.current?.querySelectorAll('img');
    if (!imgs || imgs.length === 0) return;
    let complete = 0;
    imgs.forEach((img) => {
      if (img.complete) complete += 1;
    });
    if (complete >= MURAL_POLAROIDS.length) {
      setImagesReady(true);
    }
  }, [muralPhotos]);

  // Drop-in animation triggered only once all polaroid photos are loaded
  useEffect(() => {
    if (!imagesReady || droppedRef.current) return;
    const section = sectionRef.current;
    const board = boardRef.current;
    if (!section || !board) return;

    const cards = board.querySelectorAll('.polaroid-card');
    if (reducedMotion) {
      gsap.set(cards, { autoAlpha: 1, y: 0 });
      droppedRef.current = true;
      return;
    }

    const ctx = gsap.context(() => {
      gsap.set(cards, { y: -90, autoAlpha: 0 });
      ScrollTrigger.create({
        trigger: section,
        start: 'top 72%',
        once: true,
        onEnter: () => {
          droppedRef.current = true;
          gsap.to(cards, {
            y: 0,
            autoAlpha: 1,
            duration: 0.72,
            stagger: 0.09,
            ease: 'back.out(1.45)',
          });
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [imagesReady, reducedMotion]);

  // Desktop mouse drag + bring to front + settle with new tilt
  useEffect(() => {
    const board = boardRef.current;
    if (!board) return;
    const isFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (!isFinePointer) return;

    let topZ = 20;
    const cards = Array.from(board.querySelectorAll('.polaroid-card')) as HTMLElement[];
    const cleanups: Array<() => void> = [];

    cards.forEach((card, idx) => {
      let pos = { x: 0, y: 0 };
      let currentRot = MURAL_POLAROIDS[idx]?.rotateDeg ?? 0;
      let dragging = false;
      let startMouse = { x: 0, y: 0 };
      let startPos = { x: 0, y: 0 };

      const onDown = (e: MouseEvent) => {
        if (window.innerWidth < 768 || e.button !== 0) return;
        e.preventDefault();
        dragging = true;
        topZ += 1;
        card.style.zIndex = String(topZ);
        card.style.cursor = 'grabbing';
        startMouse = { x: e.clientX, y: e.clientY };
        startPos = { ...pos };
        gsap.to(card, { scale: 1.05, duration: 0.14 });
      };

      const onMove = (e: MouseEvent) => {
        if (!dragging) return;
        pos = {
          x: startPos.x + (e.clientX - startMouse.x),
          y: startPos.y + (e.clientY - startMouse.y),
        };
        card.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0) rotate(${currentRot}deg) scale(1.05)`;
      };

      const onUp = () => {
        if (!dragging) return;
        dragging = false;
        card.style.cursor = 'grab';
        const nudge = (Math.random() - 0.5) * 8;
        currentRot = Math.max(-12, Math.min(12, currentRot + nudge));
        gsap.to(card, {
          scale: 1,
          rotation: currentRot,
          x: pos.x,
          y: pos.y,
          duration: 0.3,
          ease: 'back.out(1.6)',
        });
      };

      card.addEventListener('mousedown', onDown);
      window.addEventListener('mousemove', onMove);
      window.addEventListener('mouseup', onUp);

      cleanups.push(() => {
        card.removeEventListener('mousedown', onDown);
        window.removeEventListener('mousemove', onMove);
        window.removeEventListener('mouseup', onUp);
      });
    });

    return () => cleanups.forEach((fn) => fn());
  }, []);

  return (
    <section
      id="mural"
      ref={sectionRef}
      data-testid="mural-section"
      className="relative z-20 w-full bg-[var(--cor-quente)] text-[var(--cor-tinta)] py-20 sm:py-28 px-5 sm:px-10 overflow-hidden"
    >
      <div className="max-w-[1320px] mx-auto">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10 sm:mb-14">
          <h2 className="font-display text-4xl sm:text-6xl md:text-7xl text-[var(--cor-papel)] sombra-dura leading-[0.95]">
            Mural do balcão
          </h2>
          <p className="text-base sm:text-lg font-bold max-w-sm text-[var(--cor-tinta)]">
            As fotos que vocês mandam ficam aqui.{' '}
            <span className="hidden md:inline">Arraste para mexer.</span>
          </p>
        </div>

        {/* Desktop scattered board / Mobile 2-column staggered grid */}
        <div
          ref={boardRef}
          className="grid grid-cols-2 gap-4 md:block md:relative md:h-[780px] w-full"
        >
          {MURAL_POLAROIDS.map((polaroid, idx) => (
            <figure
              key={polaroid.id}
              data-fresh-zone
              style={
                {
                  '--desk-left': `${polaroid.leftPercent}%`,
                  '--desk-top': `${polaroid.topPercent}%`,
                  transform: `rotate(${polaroid.rotateDeg}deg)`,
                } as React.CSSProperties
              }
              className={`polaroid-card bg-[var(--cor-papel)] text-[var(--cor-tinta)] border-[3px] border-[var(--cor-tinta)] shadow-[0_8px_0_var(--cor-tinta)] rounded-md p-2.5 sm:p-3 pb-4 sm:pb-5 md:absolute md:w-[235px] lg:w-[248px] md:left-[var(--desk-left)] md:top-[var(--desk-top)] md:cursor-grab select-none ${
                idx % 2 === 1 ? 'mt-5 md:mt-0' : ''
              }`}
            >
              <div className="w-full aspect-square bg-[var(--cor-tinta)] overflow-hidden border border-[var(--cor-tinta)]/20 mb-2.5">
                <img
                  src={muralPhotos[polaroid.photoIndex]}
                  alt={`Foto enviada por ${polaroid.autor} (${polaroid.bairro})`}
                  referrerPolicy="no-referrer"
                  onLoad={handleImgLoaded}
                  onError={handleImgLoaded}
                  draggable={false}
                  className="w-full h-full object-cover pointer-events-none"
                />
              </div>
              <figcaption className="flex flex-col gap-1">
                <p className="text-xs sm:text-sm font-bold leading-snug">{polaroid.frase}</p>
                <span className="text-[11px] sm:text-xs font-medium opacity-70">
                  {polaroid.autor} · {polaroid.bairro}
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
