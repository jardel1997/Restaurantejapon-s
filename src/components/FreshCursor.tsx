import { useEffect, useRef, useState } from 'react';

export function FreshCursor({ reducedMotion }: { reducedMotion: boolean }) {
  const badgeRef = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const isFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (!isFinePointer) return;

    let targetX = -100;
    let targetY = -100;
    let curX = -100;
    let curY = -100;
    let rafId = 0;

    const tick = () => {
      rafId = requestAnimationFrame(tick);
      if (reducedMotion) {
        curX = targetX;
        curY = targetY;
      } else {
        curX += (targetX - curX) * 0.22;
        curY += (targetY - curY) * 0.22;
      }
      if (badgeRef.current) {
        badgeRef.current.style.transform = `translate3d(${curX + 14}px, ${curY - 18}px, 0) rotate(-10deg)`;
      }
    };

    const onMouseMove = (e: MouseEvent) => {
      targetX = e.clientX;
      targetY = e.clientY;
      const target = e.target as HTMLElement | null;
      const inZone = Boolean(target?.closest('[data-fresh-zone]'));
      setVisible(inZone);
    };

    const onMouseLeave = () => setVisible(false);

    rafId = requestAnimationFrame(tick);
    window.addEventListener('mousemove', onMouseMove, { passive: true });
    document.addEventListener('mouseleave', onMouseLeave);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseleave', onMouseLeave);
    };
  }, [reducedMotion]);

  return (
    <div
      ref={badgeRef}
      aria-hidden="true"
      className={`hidden md:flex fixed top-0 left-0 z-50 pointer-events-none items-center justify-center rounded-full bg-[var(--cor-destaque)] text-[var(--cor-tinta)] border-2 border-[var(--cor-tinta)] shadow-[0_4px_0_var(--cor-tinta)] px-3.5 py-1.5 font-display text-sm transition-opacity duration-150 ${
        visible ? 'opacity-100' : 'opacity-0'
      }`}
    >
      Fresh!
    </div>
  );
}
