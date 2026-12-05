import React, { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Calendar, ChevronRight } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { HOSPITAL_INFO } from '../../config/hospitalData';
import { Hero3DFallback } from './Hero3DFallback';
import { Hero3DErrorBoundary } from './Hero3DErrorBoundary';

gsap.registerPlugin(ScrollTrigger);

const LazyHospitalHeroCanvas = lazy(() => import('./HospitalHeroCanvas'));

function checkWebGLSupport(): boolean {
  if (typeof window === 'undefined' || typeof document === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext('webgl2') || canvas.getContext('webgl'))
    );
  } catch {
    return false;
  }
}

function hasHardwareConcurrencyConstraint(): boolean {
  if (typeof navigator === 'undefined') return false;
  return (
    typeof navigator.hardwareConcurrency === 'number' &&
    navigator.hardwareConcurrency > 0 &&
    navigator.hardwareConcurrency <= 1
  );
}

/**
 * Isolated 3D Hero Section for Mahajan Multispecialist Hospital.
 * Preserves existing copy, CTAs, contrast readability, and scroll target
 * while degrading gracefully on mobile, reduced-motion, or non-WebGL browsers.
 */
export const Hero3DSection: React.FC = () => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const canvasContainerRef = useRef<HTMLDivElement | null>(null);
  const scrollProgressRef = useRef(0);
  const pointerRef = useRef({ x: 0, y: 0 });

  const [prefersReducedMotion, setPrefersReducedMotion] = useState<boolean>(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );
  const [hasWebGL, setHasWebGL] = useState<boolean>(() => checkWebGLSupport());
  const [canvasFailed, setCanvasFailed] = useState(false);
  const [contextLost, setContextLost] = useState(false);
  const [canvasReady, setCanvasReady] = useState(false);
  const [isSceneVisible, setIsSceneVisible] = useState(true);
  const [containerSize, setContainerSize] = useState<{ width: number; height: number }>(() =>
    typeof window !== 'undefined'
      ? { width: window.innerWidth, height: window.innerHeight }
      : { width: 1280, height: 800 }
  );

  // Mobile (< 768px) preserves the static anatomical fallback without WebGL initialization
  const isDesktopOrTablet = containerSize.width >= 768;

  const shouldRender3D =
    !prefersReducedMotion &&
    isDesktopOrTablet &&
    !hasHardwareConcurrencyConstraint() &&
    hasWebGL &&
    !canvasFailed;

  // Reset transient canvas state when WebGL unmounts on mobile so returning to desktop restores cleanly
  useEffect(() => {
    if (!shouldRender3D) {
      setCanvasReady(false);
      setContextLost(false);
    }
  }, [shouldRender3D]);

  // Watch reduced-motion, ResizeObserver on container, and tab/section visibility
  useEffect(() => {
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handleMotionChange = () => setPrefersReducedMotion(motionQuery.matches);

    motionQuery.addEventListener('change', handleMotionChange);
    setHasWebGL(checkWebGLSupport());

    const updateSize = (width: number, height: number) => {
      if (width <= 0 || height <= 0) return;
      setContainerSize((prev) =>
        prev.width === Math.round(width) && prev.height === Math.round(height)
          ? prev
          : { width: Math.round(width), height: Math.round(height) }
      );
    };

    const targetEl = canvasContainerRef.current ?? sectionRef.current;
    let resizeObserver: ResizeObserver | null = null;
    if (targetEl && typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver((entries) => {
        for (const entry of entries) {
          const { width, height } = entry.contentRect;
          updateSize(width, height);
        }
      });
      resizeObserver.observe(targetEl);
    }

    const handleWindowResize = () => {
      const el = canvasContainerRef.current ?? sectionRef.current;
      if (el) {
        const rect = el.getBoundingClientRect();
        updateSize(rect.width, rect.height);
      } else {
        updateSize(window.innerWidth, window.innerHeight);
      }
    };

    window.addEventListener('resize', handleWindowResize, { passive: true });
    window.addEventListener('orientationchange', handleWindowResize, { passive: true });

    let intersectionObserver: IntersectionObserver | null = null;
    if (sectionRef.current && typeof IntersectionObserver !== 'undefined') {
      intersectionObserver = new IntersectionObserver(
        ([entry]) => {
          setIsSceneVisible(entry.isIntersecting && !document.hidden);
        },
        { threshold: 0.02 }
      );
      intersectionObserver.observe(sectionRef.current);
    }

    const handleVisibilityChange = () => {
      setIsSceneVisible(!document.hidden);
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      motionQuery.removeEventListener('change', handleMotionChange);
      resizeObserver?.disconnect();
      intersectionObserver?.disconnect();
      window.removeEventListener('resize', handleWindowResize);
      window.removeEventListener('orientationchange', handleWindowResize);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  // Restrained desktop pointer parallax on the hero section without blocking clicks
  useEffect(() => {
    if (!shouldRender3D) return undefined;

    const handlePointerMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return;
      const nx = (event.clientX / window.innerWidth) * 2 - 1;
      const ny = (event.clientY / window.innerHeight) * 2 - 1;
      pointerRef.current.x = Math.max(-1, Math.min(1, nx));
      pointerRef.current.y = Math.max(-1, Math.min(1, ny));
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    return () => window.removeEventListener('pointermove', handlePointerMove);
  }, [shouldRender3D]);

  // Passive GSAP ScrollTrigger scrub for modest camera/object transition toward next section
  useEffect(() => {
    if (!shouldRender3D || !sectionRef.current) return undefined;

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: sectionRef.current,
        start: 'top top',
        end: 'bottom top',
        scrub: 0.6,
        onUpdate: (self) => {
          scrollProgressRef.current = self.progress;
        },
      });
    }, sectionRef);

    return () => {
      ctx.revert();
    };
  }, [shouldRender3D]);

  const scrollToNext = () => {
    const nextSection = document.getElementById('introduction-section');
    if (nextSection) {
      nextSection.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    }
  };

  const fallbackLayer = (
    <Hero3DFallback
      animateSubtle={!prefersReducedMotion}
      showStaticKnee={!shouldRender3D || !canvasReady || contextLost}
    />
  );

  return (
    <section
      ref={sectionRef}
      className="relative w-full min-h-[calc(100svh)] lg:min-h-screen flex items-center justify-center overflow-hidden bg-[#061D38]"
    >
      {/* Immediate static navy gradient & anatomical fallback */}
      {fallbackLayer}

      {/* Stable 3D WebGL Canvas across mobile, tablet, and desktop viewports */}
      {shouldRender3D && (
        <div
          ref={canvasContainerRef}
          className={`absolute inset-0 w-full h-full z-0 pointer-events-none transition-opacity duration-500 ${
            canvasReady && !contextLost ? 'opacity-100' : 'opacity-0'
          }`}
          aria-hidden="true"
        >
          <Hero3DErrorBoundary
            fallback={null}
            onError={() => setCanvasFailed(true)}
          >
            <Suspense fallback={null}>
              <LazyHospitalHeroCanvas
                scrollProgressRef={scrollProgressRef}
                pointerRef={pointerRef}
                containerSize={containerSize}
                isActive={isSceneVisible}
                onReady={() => {
                  setContextLost(false);
                  setCanvasReady(true);
                }}
                onContextLost={() => setContextLost(true)}
                onContextRestored={() => {
                  setContextLost(false);
                  setCanvasReady(true);
                }}
              />
            </Suspense>
          </Hero3DErrorBoundary>
        </div>
      )}

      {/* Left readability gradient overlay matching #061D38 / #03172D */}
      <div
        className="absolute inset-0 z-[1] bg-gradient-to-r from-[#061D38]/90 via-[#061D38]/55 to-transparent w-full md:w-[58%] pointer-events-none"
        aria-hidden="true"
      />
      <div
        className="absolute inset-0 z-[1] bg-gradient-to-t from-[#03172D]/75 via-transparent to-[#03172D]/25 pointer-events-none"
        aria-hidden="true"
      />

      {/* Foreground Hero Content — ~50% left column width on desktop */}
      <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 w-full pt-24 pb-20 sm:pt-28 sm:pb-24 lg:py-24 flex flex-col items-start text-left text-white">
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="inline-flex items-center gap-2 px-3.5 sm:px-4 py-1.5 rounded-full bg-[#0B3152]/80 backdrop-blur-md border border-[#C9EAF7]/20 text-[11px] sm:text-xs font-semibold tracking-wider uppercase text-white/95 mb-5 sm:mb-7"
        >
          <span className="w-2 h-2 rounded-full bg-[#008EDB]"></span>
          <span>{HOSPITAL_INFO.name} • SATARA</span>
        </motion.div>

        <motion.h1
          initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.05, ease: [0.16, 1, 0.3, 1] }}
          className="text-3xl sm:text-5xl md:text-6xl lg:text-[62px] font-bold tracking-tight text-white leading-[1.12] max-w-[660px] lg:max-w-[52%]"
        >
          Advancing Healthcare.
          <br />
          Building Trust.
          <br />
          Transforming Lives.
        </motion.h1>

        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, scaleX: 0 }}
          animate={{ opacity: 1, scaleX: 1 }}
          transition={{ duration: 0.45, delay: 0.1 }}
          className="w-14 sm:w-16 h-1 bg-[#75349A] rounded-full mt-4 sm:mt-5 mb-4 sm:mb-5 origin-left"
        />

        <motion.p
          initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
          className="text-base sm:text-lg md:text-xl text-[#C9EAF7] font-normal leading-relaxed max-w-[560px] lg:max-w-[48%]"
        >
          {HOSPITAL_INFO.heroSupportingText}
        </motion.p>

        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.18, ease: [0.16, 1, 0.3, 1] }}
          className="mt-7 sm:mt-9 flex flex-col sm:flex-row items-stretch sm:items-center justify-start gap-3 sm:gap-4 w-full sm:w-auto"
        >
          <Link
            to="/contact#appointment-enquiry"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-full bg-white text-[#061D38] font-semibold text-sm hover:bg-[#C9EAF7] hover:text-[#061D38] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#008EDB] active:scale-95 transition-all duration-200 shadow-floating"
          >
            <Calendar className="w-4 h-4 text-[#75349A]" />
            <span>Book an Appointment</span>
          </Link>

          <button
            type="button"
            onClick={scrollToNext}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-[#03172D]/55 hover:bg-[#0B3152]/90 active:scale-95 text-white font-medium text-sm backdrop-blur-md border border-white/35 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#008EDB] transition-all duration-200"
          >
            <span>Explore Our Hospital</span>
            <ChevronRight className="w-4 h-4 text-white/85" />
          </button>
        </motion.div>
      </div>

      {/* Bottom Scroll to Discover indicator — aligned bottom-left on < sm so Hospital Assistant never overlaps */}
      <motion.div
        initial={prefersReducedMotion ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1, delay: 0.8 }}
        className="absolute bottom-5 left-5 sm:bottom-8 sm:left-1/2 sm:-translate-x-1/2 z-10 flex flex-row sm:flex-col items-center gap-2.5 sm:gap-0 cursor-pointer text-white/85 hover:text-white transition-colors"
        onClick={scrollToNext}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            scrollToNext();
          }
        }}
        role="button"
        tabIndex={0}
        aria-label="Scroll to Discover"
      >
        <span className="text-[10px] sm:text-xs tracking-[0.18em] uppercase font-semibold sm:mb-2">
          Scroll to Discover
        </span>
        <motion.div
          animate={prefersReducedMotion ? undefined : { y: [0, 5, 0] }}
          transition={{ repeat: Infinity, duration: 2, ease: 'easeInOut' }}
          className="w-7 h-7 rounded-full border border-white/30 flex items-center justify-center bg-white/5 backdrop-blur-sm"
        >
          <ChevronRight className="w-3.5 h-3.5 rotate-90 text-white/80" />
        </motion.div>
      </motion.div>
    </section>
  );
};
