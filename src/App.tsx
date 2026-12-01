import { useEffect, useMemo, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { CardapioSection } from './components/CardapioSection';
import { DiaSection } from './components/DiaSection';
import { FaixasSection } from './components/FaixasSection';
import { FechoSection } from './components/FechoSection';
import { FreshCursor } from './components/FreshCursor';
import { HeroSection } from './components/HeroSection';
import { MenuOrderModal, ReserveModal } from './components/InteractiveModals';
import { IntroLoader } from './components/IntroLoader';
import { MuralSection } from './components/MuralSection';
import { Navbar } from './components/Navbar';
import { PanoramaSection } from './components/PanoramaSection';
import { DEFAULT_ASSETS, ProcessedAssets, RAW_IMAGES } from './data/shariData';
import { createCroppedDataUrl, createTransparentCutout } from './utils/imageProcessing';
import { parseQueryFlags, TEMAS } from './utils/shariLogic';

gsap.registerPlugin(ScrollTrigger);

export default function App() {
  const queryFlags = useMemo(() => {
    if (typeof window === 'undefined') {
      return { tema: 'padrao' as const, skipIntro: false };
    }
    return parseQueryFlags(window.location.search);
  }, []);

  const [reducedMotion, setReducedMotion] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  const [revealReady, setRevealReady] = useState<boolean>(
    queryFlags.skipIntro || reducedMotion
  );
  const [darkHourActive, setDarkHourActive] = useState(false);
  const [assets, setAssets] = useState<ProcessedAssets>(DEFAULT_ASSETS);
  const [reserveOpen, setReserveOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [selectedDishId, setSelectedDishId] = useState<string | undefined>(undefined);

  const palette = TEMAS[queryFlags.tema];

  // Sync theme attribute on <html>
  useEffect(() => {
    if (queryFlags.tema === 'padrao') {
      document.documentElement.removeAttribute('data-tema');
    } else {
      document.documentElement.setAttribute('data-tema', queryFlags.tema);
    }
  }, [queryFlags.tema]);

  // Listen to prefers-reduced-motion changes
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => setReducedMotion(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // Process studio cutouts (transparent PNGs) and distinct focal dish/polaroid crops
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const [
        barcaCutout,
        combinadoCutout,
        combinadoCard,
        temaki,
        filadelfia,
        hotroll,
        gyoza,
        uramaki,
        sashimi,
        joe,
        hossomaki,
        dia0,
        dia1,
        dia2,
        dia3,
        dia4,
        dia5,
        dia6,
        dia7,
        mural0,
        mural1,
        mural2,
        mural3,
        mural4,
        mural5,
      ] = await Promise.all([
        createTransparentCutout(RAW_IMAGES.barca),
        createTransparentCutout(RAW_IMAGES.combinado),
        createCroppedDataUrl(RAW_IMAGES.combinado, { x: 0.16, y: 0.16, w: 0.68, h: 0.68 }, 640, 640),
        createCroppedDataUrl(RAW_IMAGES.temakiRolls, { x: 0.14, y: 0.14, w: 0.38, h: 0.38 }, 640, 640),
        createCroppedDataUrl(RAW_IMAGES.temakiRolls, { x: 0.50, y: 0.06, w: 0.44, h: 0.44 }, 640, 640),
        createCroppedDataUrl(RAW_IMAGES.temakiRolls, { x: 0.06, y: 0.52, w: 0.44, h: 0.42 }, 640, 640),
        createCroppedDataUrl(RAW_IMAGES.temakiRolls, { x: 0.50, y: 0.52, w: 0.44, h: 0.42 }, 640, 640),
        createCroppedDataUrl(RAW_IMAGES.combinado, { x: 0.15, y: 0.54, w: 0.36, h: 0.36 }, 420, 420),
        createCroppedDataUrl(RAW_IMAGES.combinado, { x: 0.15, y: 0.16, w: 0.34, h: 0.34 }, 420, 420),
        createCroppedDataUrl(RAW_IMAGES.combinado, { x: 0.36, y: 0.62, w: 0.32, h: 0.30 }, 420, 420),
        createCroppedDataUrl(RAW_IMAGES.combinado, { x: 0.16, y: 0.38, w: 0.32, h: 0.24 }, 420, 420),
        // Dia 8 distinct vertical crops
        createCroppedDataUrl(RAW_IMAGES.nigiri, { x: 0.10, y: 0.12, w: 0.72, h: 0.85 }, 540, 720),
        createCroppedDataUrl(RAW_IMAGES.balcao, { x: 0.22, y: 0.25, w: 0.68, h: 0.72 }, 540, 720),
        createCroppedDataUrl(RAW_IMAGES.balcao, { x: 0.15, y: 0.02, w: 0.75, h: 0.82 }, 540, 720),
        createCroppedDataUrl(RAW_IMAGES.combinado, { x: 0.12, y: 0.10, w: 0.72, h: 0.82 }, 540, 720),
        createCroppedDataUrl(RAW_IMAGES.nigiri, { x: 0.22, y: 0.05, w: 0.72, h: 0.88 }, 540, 720),
        createCroppedDataUrl(RAW_IMAGES.panorama, { x: 0.28, y: 0.05, w: 0.38, h: 0.90 }, 540, 720),
        createCroppedDataUrl(RAW_IMAGES.temakiRolls, { x: 0.12, y: 0.10, w: 0.68, h: 0.82 }, 540, 720),
        createCroppedDataUrl(RAW_IMAGES.panorama, { x: 0.56, y: 0.04, w: 0.40, h: 0.92 }, 540, 720),
        // Mural 6 distinct polaroid crops
        createCroppedDataUrl(RAW_IMAGES.nigiri, { x: 0.14, y: 0.34, w: 0.72, h: 0.62 }, 520, 520),
        createCroppedDataUrl(RAW_IMAGES.temakiRolls, { x: 0.16, y: 0.14, w: 0.40, h: 0.40 }, 520, 520),
        createCroppedDataUrl(RAW_IMAGES.panorama, { x: 0.30, y: 0.12, w: 0.42, h: 0.75 }, 520, 520),
        createCroppedDataUrl(RAW_IMAGES.balcao, { x: 0.20, y: 0.30, w: 0.68, h: 0.54 }, 520, 520),
        createCroppedDataUrl(RAW_IMAGES.combinado, { x: 0.18, y: 0.18, w: 0.64, h: 0.64 }, 520, 520),
        createCroppedDataUrl(RAW_IMAGES.panorama, { x: 0.62, y: 0.16, w: 0.36, h: 0.72 }, 520, 520),
      ]);

      if (cancelled) return;
      setAssets({
        barcaCutout,
        combinadoCutout,
        dishes: {
          combinado: combinadoCard,
          nigiri: RAW_IMAGES.nigiri,
          temaki,
          filadelfia,
          hotroll,
          gyoza,
          uramaki,
          sashimi,
          joe,
          hossomaki,
        },
        diaPhotos: [dia0, dia1, dia2, dia3, dia4, dia5, dia6, dia7],
        muralPhotos: [mural0, mural1, mural2, mural3, mural4, mural5],
      });
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  // Lenis smooth scroll synced with GSAP ScrollTrigger
  useEffect(() => {
    if (reducedMotion) return;
    const lenis = new Lenis({
      duration: 1.05,
      smoothWheel: true,
    });

    lenis.on('scroll', ScrollTrigger.update);
    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }, [reducedMotion]);

  // Refresh ScrollTrigger once fonts settle
  useEffect(() => {
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => ScrollTrigger.refresh());
    }
  }, [revealReady]);

  const openMenu = (dishId?: string) => {
    setSelectedDishId(dishId);
    setMenuOpen(true);
  };

  return (
    <div className="relative min-h-screen bg-[var(--cor-hero)] text-[var(--cor-papel)]">
      <IntroLoader
        skipIntro={queryFlags.skipIntro}
        reducedMotion={reducedMotion}
        onStartReveal={() => setRevealReady(true)}
      />

      <Navbar
        darkSectionActive={darkHourActive}
        onOpenReserve={() => setReserveOpen(true)}
      />

      <main>
        <HeroSection
          palette={palette}
          barcaSrc={assets.barcaCutout}
          revealReady={revealReady}
          reducedMotion={reducedMotion}
          onOpenDelivery={() => openMenu()}
        />

        <FaixasSection dishes={assets.dishes} />

        <DiaSection
          palette={palette}
          diaPhotos={assets.diaPhotos}
          reducedMotion={reducedMotion}
          onDarkHourChange={setDarkHourActive}
        />

        <PanoramaSection reducedMotion={reducedMotion} />

        <CardapioSection
          dishes={assets.dishes}
          reducedMotion={reducedMotion}
          onOpenFullMenu={openMenu}
        />

        <MuralSection
          muralPhotos={assets.muralPhotos}
          reducedMotion={reducedMotion}
        />
      </main>

      <FechoSection
        combinadoSrc={assets.combinadoCutout}
        reducedMotion={reducedMotion}
        onOpenReserve={() => setReserveOpen(true)}
        onOpenDelivery={() => openMenu()}
      />

      <FreshCursor reducedMotion={reducedMotion} />

      <ReserveModal
        open={reserveOpen}
        onClose={() => setReserveOpen(false)}
      />

      <MenuOrderModal
        open={menuOpen}
        initialDishId={selectedDishId}
        dishes={assets.dishes}
        onClose={() => setMenuOpen(false)}
      />
    </div>
  );
}
