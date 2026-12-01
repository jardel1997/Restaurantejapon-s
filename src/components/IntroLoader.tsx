import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';

interface IntroLoaderProps {
  skipIntro: boolean;
  reducedMotion: boolean;
  onStartReveal: () => void;
}

const PASSOS = [
  'Lavando o arroz…',
  'Ralando o wasabi…',
  'Cortando o salmão…',
  'Itadakimasu!',
];

export function IntroLoader({
  skipIntro,
  reducedMotion,
  onStartReveal,
}: IntroLoaderProps) {
  const [done, setDone] = useState(skipIntro || reducedMotion);
  const [activePasso, setActivePasso] = useState(0);
  const overlayRef = useRef<HTMLDivElement>(null);
  const nigiriRef = useRef<SVGSVGElement>(null);
  const onStartRevealRef = useRef(onStartReveal);
  onStartRevealRef.current = onStartReveal;

  useEffect(() => {
    if (skipIntro || reducedMotion) {
      document.body.style.overflow = '';
      onStartRevealRef.current();
      setDone(true);
      return;
    }

    document.body.style.overflow = 'hidden';
    const ctx = gsap.context(() => {
      const arroz = nigiriRef.current?.querySelector('[data-passo="1"]') ?? null;
      const wasabi = nigiriRef.current?.querySelector('[data-passo="2"]') ?? null;
      const salmao = nigiriRef.current?.querySelector('[data-passo="3"]') ?? null;
      const nori = nigiriRef.current?.querySelector('[data-passo="4"]') ?? null;
      if (!arroz || !wasabi || !salmao || !nori) return;

      gsap.set([arroz, wasabi, salmao, nori], { autoAlpha: 0 });

      const tl = gsap.timeline({
        onComplete: () => {
          document.body.style.overflow = '';
          setDone(true);
        },
      });

      // Step 1: Rice rises and settles
      tl.call(() => setActivePasso(0))
        .fromTo(
          arroz,
          { y: 42, autoAlpha: 0, scale: 0.92 },
          { y: 0, autoAlpha: 1, scale: 1, duration: 0.55, ease: 'back.out(1.6)' }
        )
        // Step 2: Wasabi pops
        .call(() => setActivePasso(1), undefined, '+=0.12')
        .fromTo(
          wasabi,
          { scale: 0, autoAlpha: 0, transformOrigin: 'center center' },
          { scale: 1, autoAlpha: 1, duration: 0.4, ease: 'elastic.out(1.2, 0.5)' }
        )
        // Step 3: Salmon drops with bounce
        .call(() => setActivePasso(2), undefined, '+=0.12')
        .fromTo(
          salmao,
          { y: -64, autoAlpha: 0, rotation: -6, transformOrigin: 'center center' },
          { y: 0, autoAlpha: 1, rotation: 0, duration: 0.55, ease: 'bounce.out' }
        )
        // Step 4: Nori band slides down
        .call(() => setActivePasso(3), undefined, '+=0.12')
        .fromTo(
          nori,
          { y: -38, autoAlpha: 0 },
          { y: 0, autoAlpha: 1, duration: 0.42, ease: 'power3.out' }
        )
        // Nigiri playful wobble
        .to(nigiriRef.current, {
          rotation: -4,
          duration: 0.14,
          ease: 'power2.out',
        })
        .to(nigiriRef.current, {
          rotation: 4,
          duration: 0.16,
          ease: 'power2.inOut',
        })
        .to(nigiriRef.current, {
          rotation: 0,
          duration: 0.16,
          ease: 'power2.out',
        })
        // Lift curtain with wavy bottom edge
        .call(() => onStartRevealRef.current(), undefined, '+=0.15')
        .to(overlayRef.current, {
          yPercent: -115,
          duration: 0.85,
          ease: 'power3.inOut',
        });
    }, overlayRef);

    return () => {
      document.body.style.overflow = '';
      ctx.revert();
    };
  }, [skipIntro, reducedMotion]);

  if (done) return null;

  return (
    <div
      ref={overlayRef}
      data-testid="intro-loader"
      aria-live="polite"
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[var(--cor-fria)] text-[var(--cor-papel)] select-none"
    >
      <div className="flex flex-col items-center gap-6 px-6">
        <svg
          ref={nigiriRef}
          viewBox="0 0 260 190"
          className="w-56 h-40 sm:w-68 sm:h-48 overflow-visible drop-shadow-[0_12px_0_rgba(22,24,27,0.35)]"
          aria-hidden="true"
        >
          {/* Step 1: Shari rice */}
          <g data-passo="1" data-jeito="sobe">
            <rect
              x="48"
              y="92"
              width="164"
              height="68"
              rx="30"
              fill="var(--cor-papel)"
              stroke="var(--cor-tinta)"
              strokeWidth="6"
            />
            <circle cx="84" cy="122" r="4" fill="var(--cor-tinta)" opacity="0.16" />
            <circle cx="106" cy="138" r="3.5" fill="var(--cor-tinta)" opacity="0.16" />
            <circle cx="158" cy="126" r="4" fill="var(--cor-tinta)" opacity="0.16" />
            <circle cx="180" cy="136" r="3.5" fill="var(--cor-tinta)" opacity="0.16" />
          </g>

          {/* Step 2: Wasabi dab */}
          <g data-passo="2" data-jeito="estala">
            <path
              d="M108 94 C112 76, 148 76, 152 94 Z"
              fill="var(--cor-acento)"
              stroke="var(--cor-tinta)"
              strokeWidth="5"
              strokeLinejoin="round"
            />
          </g>

          {/* Step 3: Salmon neta */}
          <g data-passo="3" data-jeito="cai">
            <path
              d="M32 98 C32 54, 78 36, 132 36 C188 36, 228 54, 228 96 C228 112, 204 114, 180 108 C154 102, 108 102, 78 108 C54 114, 32 112, 32 98 Z"
              fill="var(--cor-quente)"
              stroke="var(--cor-tinta)"
              strokeWidth="6"
              strokeLinejoin="round"
            />
            {/* Salmon fat stripes */}
            <path
              d="M70 54 C76 72, 82 86, 86 102"
              stroke="var(--cor-papel)"
              strokeWidth="5"
              strokeLinecap="round"
              opacity="0.72"
              fill="none"
            />
            <path
              d="M110 42 C116 64, 120 82, 122 100"
              stroke="var(--cor-papel)"
              strokeWidth="5"
              strokeLinecap="round"
              opacity="0.72"
              fill="none"
            />
            <path
              d="M154 44 C156 64, 154 82, 150 100"
              stroke="var(--cor-papel)"
              strokeWidth="5"
              strokeLinecap="round"
              opacity="0.72"
              fill="none"
            />
            <path
              d="M192 56 C190 72, 186 86, 182 100"
              stroke="var(--cor-papel)"
              strokeWidth="5"
              strokeLinecap="round"
              opacity="0.72"
              fill="none"
            />
          </g>

          {/* Step 4: Nori belt */}
          <g data-passo="4" data-jeito="desce">
            <rect
              x="108"
              y="36"
              width="44"
              height="124"
              rx="6"
              fill="var(--cor-tinta)"
              stroke="var(--cor-tinta)"
              strokeWidth="4"
            />
            <line
              x1="120"
              y1="46"
              x2="120"
              y2="148"
              stroke="var(--cor-papel)"
              strokeWidth="2.5"
              opacity="0.2"
              strokeDasharray="6 8"
            />
          </g>
        </svg>

        <p className="font-display text-2xl sm:text-3xl tracking-tight text-center sombra-dura">
          {PASSOS[activePasso]}
        </p>
      </div>

      {/* Wavy bottom edge attached to the lifting curtain */}
      <svg
        viewBox="0 0 1440 84"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="absolute left-0 right-0 -bottom-[82px] w-full h-[84px] pointer-events-none"
      >
        <path
          d="M0,0 L1440,0 L1440,36 C1320,82 1200,-6 1080,42 C960,84 840,-4 720,40 C600,82 480,-6 360,40 C240,84 120,-4 0,36 Z"
          fill="var(--cor-fria)"
        />
      </svg>
    </div>
  );
}
