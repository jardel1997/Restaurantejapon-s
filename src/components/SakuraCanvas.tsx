import { useEffect, useRef } from 'react';
import { lerpHexColor, TemaPalette } from '../utils/shariLogic';

interface SakuraCanvasProps {
  palette: TemaPalette;
  reducedMotion: boolean;
  heroRef: React.RefObject<HTMLElement | null>;
}

interface Petal {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rot: number;
  rotSpeed: number;
  flip: number;
  flipSpeed: number;
  swayPhase: number;
  swayAmp: number;
}

function drawPetal(
  ctx: CanvasRenderingContext2D,
  p: Petal,
  frontColor: string,
  backColor: string
) {
  const flipScale = Math.cos(p.flip);
  const absScale = Math.max(0.18, Math.abs(flipScale));
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.rotate(p.rot);
  ctx.scale(1, absScale);

  ctx.beginPath();
  ctx.moveTo(0, -p.size);
  ctx.bezierCurveTo(
    p.size * 0.72,
    -p.size * 0.78,
    p.size * 0.85,
    p.size * 0.35,
    0,
    p.size * 0.85
  );
  ctx.bezierCurveTo(
    -p.size * 0.85,
    p.size * 0.35,
    -p.size * 0.72,
    -p.size * 0.78,
    0,
    -p.size
  );
  // Characteristic cherry blossom notch
  ctx.closePath();
  ctx.fillStyle = flipScale >= 0 ? frontColor : backColor;
  ctx.fill();
  ctx.restore();
}

export function SakuraCanvas({ palette, reducedMotion, heroRef }: SakuraCanvasProps) {
  const backRef = useRef<HTMLCanvasElement>(null);
  const midRef = useRef<HTMLCanvasElement>(null);
  const frontRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (reducedMotion) return;

    const canvases = [backRef.current, midRef.current, frontRef.current];
    if (canvases.some((c) => !c)) return;

    const isMobile = window.innerWidth < 768;
    const scaleFactor = isMobile ? 0.5 : 1;

    const layerConfigs = [
      {
        canvas: backRef.current!,
        count: Math.round(20 * scaleFactor),
        minSize: 5,
        maxSize: 9,
        minSpeed: 0.45,
        maxSpeed: 0.85,
        frontColor: lerpHexColor(palette.hero, '#000000', 0.24),
        backColor: lerpHexColor(palette.hero, '#000000', 0.36),
        opacity: 0.82,
      },
      {
        canvas: midRef.current!,
        count: Math.round(18 * scaleFactor),
        minSize: 7,
        maxSize: 12,
        minSpeed: 0.85,
        maxSpeed: 1.4,
        frontColor: palette.quente,
        backColor: lerpHexColor(palette.quente, palette.tinta, 0.22),
        opacity: 0.92,
      },
      {
        canvas: frontRef.current!,
        count: Math.round(9 * scaleFactor),
        minSize: 11,
        maxSize: 16,
        minSpeed: 1.4,
        maxSpeed: 2.25,
        frontColor: palette.papel,
        backColor: lerpHexColor(palette.papel, palette.quente, 0.35),
        opacity: 0.95,
      },
    ];

    let width = 0;
    let height = 0;

    const resize = () => {
      const host = heroRef.current;
      width = host ? host.clientWidth : window.innerWidth;
      height = host ? host.clientHeight : window.innerHeight;
      const dpr = 1;
      for (const cfg of layerConfigs) {
        cfg.canvas.width = Math.max(1, Math.floor(width * dpr));
        cfg.canvas.height = Math.max(1, Math.floor(height * dpr));
        const ctx = cfg.canvas.getContext('2d');
        if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
    };

    resize();
    window.addEventListener('resize', resize);

    const makePetal = (cfg: (typeof layerConfigs)[number], randomY: boolean): Petal => ({
      x: Math.random() * (width || 1200),
      y: randomY ? Math.random() * (height || 800) : -24 - Math.random() * 80,
      vx: -0.35 - Math.random() * 0.55,
      vy: cfg.minSpeed + Math.random() * (cfg.maxSpeed - cfg.minSpeed),
      size: cfg.minSize + Math.random() * (cfg.maxSize - cfg.minSize),
      rot: Math.random() * Math.PI * 2,
      rotSpeed: (Math.random() - 0.5) * 0.035,
      flip: Math.random() * Math.PI * 2,
      flipSpeed: 0.02 + Math.random() * 0.035,
      swayPhase: Math.random() * Math.PI * 2,
      swayAmp: 0.3 + Math.random() * 0.65,
    });

    const layerPetals = layerConfigs.map((cfg) =>
      Array.from({ length: cfg.count }, () => makePetal(cfg, true))
    );

    let isVisible = true;
    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.02 }
    );
    if (heroRef.current) observer.observe(heroRef.current);

    let rafId = 0;
    let tick = 0;
    let lastTime = 0;

    const frame = (now: number) => {
      rafId = requestAnimationFrame(frame);
      if (!isVisible) return;
      if (now - lastTime < 32) return;
      lastTime = now;
      tick += 0.036;

      layerConfigs.forEach((cfg, idx) => {
        const ctx = cfg.canvas.getContext('2d');
        if (!ctx) return;
        ctx.clearRect(0, 0, width, height);
        ctx.globalAlpha = cfg.opacity;

        const list = layerPetals[idx];
        for (let i = 0; i < list.length; i++) {
          const p = list[i];
          p.y += p.vy;
          p.x += p.vx + Math.sin(tick + p.swayPhase) * p.swayAmp;
          p.rot += p.rotSpeed;
          p.flip += p.flipSpeed;

          if (p.y > height + 30 || p.x < -40) {
            list[i] = makePetal(cfg, false);
            list[i].x = Math.random() * (width + 120);
          }
          drawPetal(ctx, list[i], cfg.frontColor, cfg.backColor);
        }
      });
    };

    rafId = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      observer.disconnect();
    };
  }, [palette, reducedMotion, heroRef]);

  if (reducedMotion) return null;

  return (
    <>
      <canvas
        ref={backRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 w-full h-full z-[2]"
      />
      <canvas
        ref={midRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 w-full h-full z-[12]"
      />
      <canvas
        ref={frontRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 w-full h-full z-[28]"
      />
    </>
  );
}
