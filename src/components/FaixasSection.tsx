import { DishKey, MARQUEE_ITEMS } from '../data/shariData';

interface FaixasSectionProps {
  dishes: Record<DishKey, string>;
}

export function FaixasSection({ dishes }: FaixasSectionProps) {
  const forwardItems = [...MARQUEE_ITEMS, ...MARQUEE_ITEMS, ...MARQUEE_ITEMS, ...MARQUEE_ITEMS];
  const reverseSource = [...MARQUEE_ITEMS].reverse();
  const reverseItems = [...reverseSource, ...reverseSource, ...reverseSource, ...reverseSource];

  return (
    <section
      aria-label="Especialidades da casa"
      className="relative z-20 -mt-8 -mb-10 py-10 overflow-hidden select-none pointer-events-none"
    >
      {/* Band 1: Dark -4deg running left */}
      <div
        style={{ transform: 'rotate(-4deg) scale(1.06)' }}
        className="w-full bg-[var(--cor-tinta)] text-[var(--cor-papel)] border-y-[3px] border-[var(--cor-papel)] py-3 shadow-[0_8px_0_rgba(22,24,27,0.28)]"
      >
        <div className="marquee-track-left flex items-center gap-6">
          {forwardItems.map((item, idx) => (
            <div key={`f-${idx}`} className="flex items-center gap-4 shrink-0">
              <span className="font-display text-lg sm:text-2xl tracking-tight whitespace-nowrap">
                {item.label}
              </span>
              <img
                src={dishes[item.dishKey]}
                alt=""
                aria-hidden="true"
                referrerPolicy="no-referrer"
                className="w-9 h-9 sm:w-11 sm:h-11 rounded-full object-cover border-2 border-[var(--cor-papel)] shrink-0"
              />
            </div>
          ))}
        </div>
      </div>

      {/* Band 2: Cream +3deg running right (reversed order) */}
      <div
        style={{ transform: 'rotate(3deg) scale(1.06)' }}
        className="-mt-3 w-full bg-[var(--cor-papel)] text-[var(--cor-tinta)] border-y-[3px] border-[var(--cor-tinta)] py-3 shadow-[0_8px_0_rgba(22,24,27,0.28)]"
      >
        <div className="marquee-track-right flex items-center gap-6">
          {reverseItems.map((item, idx) => (
            <div key={`r-${idx}`} className="flex items-center gap-4 shrink-0">
              <span className="font-display text-lg sm:text-2xl tracking-tight whitespace-nowrap">
                {item.label}
              </span>
              <img
                src={dishes[item.dishKey]}
                alt=""
                aria-hidden="true"
                referrerPolicy="no-referrer"
                className="w-9 h-9 sm:w-11 sm:h-11 rounded-full object-cover border-2 border-[var(--cor-tinta)] shrink-0"
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
