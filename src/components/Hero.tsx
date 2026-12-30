import { useEffect, useState, useRef, lazy, Suspense } from 'react';
import { motion } from 'motion/react';
import ScrambleText from './ScrambleText';
import TerminalCard from './TerminalCard';
import TypingRoles from './TypingRoles';

// Dimuat hanya di desktop, supaya HP tidak perlu mengunduh three.js
const Lanyard = lazy(() => import('./Lanyard'));

function StatCounter({ endValue, label, delay = 0 }: { endValue: number; label: string; delay?: number }) {
  const [count, setCount] = useState(0);
  const elementRef = useRef<HTMLDivElement>(null);
  const [hasRun, setHasRun] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry.isIntersecting && !hasRun) {
          setHasRun(true);
          setTimeout(() => {
            let start = 0;
            const duration = 1200;
            const stepTime = Math.abs(Math.floor(duration / endValue));
            
            const timer = setInterval(() => {
              start += 1;
              setCount(start);
              if (start >= endValue) {
                setCount(endValue);
                clearInterval(timer);
              }
            }, Math.max(stepTime, 10));
          }, delay * 10);
          
          observer.unobserve(entry.target);
        }
      },
      { threshold: 0.1 }
    );

    if (elementRef.current) {
      observer.observe(elementRef.current);
    }

    return () => observer.disconnect();
  }, [endValue, hasRun, delay]);

  return (
    <motion.div
      ref={elementRef}
      initial={{ y: 40, scale: 0.8 }}
      whileInView={{ y: 0, scale: 1 }}
      viewport={{ once: true }}
      transition={{
        type: 'spring',
        bounce: 0.4,
        duration: 0.6,
        delay: delay + 0.1,
      }}
      className="border-3 border-brutal-dark p-4 md:p-6 bg-white shadow-[4px_4px_0px_0px_#111111] flex-1 min-w-[140px] select-none text-left"
    >
      <span className="block text-3xl md:text-4xl font-black text-brutal-pink mb-1 font-mono">
        {count}+
      </span>
      <span className="font-mono text-xs text-brutal-dark/70 uppercase tracking-wider font-bold">
        {label}
      </span>
    </motion.div>
  );
}

export default function Hero() {
  const containerRef = useRef<HTMLDivElement>(null);
  // Dibaca sejak render pertama, supaya kartu terminal (versi HP) tidak berkedip di desktop
  const [canDrag, setCanDrag] = useState(() => window.matchMedia('(min-width: 1024px)').matches);

  useEffect(() => {
    const mql = window.matchMedia('(min-width: 1024px)');
    setCanDrag(mql.matches);
    const mqlListener = (e: MediaQueryListEvent) => setCanDrag(e.matches);
    mql.addEventListener('change', mqlListener);
    return () => mql.removeEventListener('change', mqlListener);
  }, []);

  const scrollToWork = () => {
    const el = document.getElementById('work');
    if (el) {
      const headerHeight = 80;
      const targetPosition = el.getBoundingClientRect().top + window.scrollY - headerHeight;
      window.scrollTo({
        top: targetPosition,
        behavior: 'smooth',
      });
    }
  };

  return (
    <section
      ref={containerRef}
      id="hero"
      className="grid grid-cols-1 lg:grid-cols-12 min-h-[95vh] pt-32 pb-16 px-4 md:px-8 xl:px-12 items-center gap-10 bg-grid relative overflow-visible"
    >
      {/* Lanyard selebar layar supaya tidak terpotong saat ditarik */}
      {canDrag && (
        <div className="absolute top-20 bottom-0 left-1/2 w-screen -translate-x-1/2 z-20 pointer-events-none">
          <Suspense fallback={null}>
            <Lanyard
              frontImage="/lanyard/depan.png"
              backImage="/lanyard/belakang.png"
              anchor="right"
              size={0.42}
              strapLength={0.85}
              strapColor="#111111"
              strapImage="/lanyard/tali.png"
              strapWidth={0.95}
            />
          </Suspense>
        </div>
      )}

      {/* Left Column (Content) */}
      <div className="lg:col-span-7 flex flex-col justify-center text-left">
        <h1 className="text-4xl sm:text-5xl md:text-7xl font-black uppercase leading-[0.95] tracking-tight mb-6">
          <span className="overflow-hidden inline-block py-1">
            <span className="inline-block">
              <ScrambleText text="HARDWARE &" delay={100} />
            </span>
          </span>
          <br />
          <span className="overflow-hidden inline-block py-1">
            <span className="inline-block">
              <ScrambleText text="SOFTWARE" delay={400} />
            </span>
          </span>
          <br />
          <span className="overflow-hidden inline-block py-2">
            <span className="inline-block bg-brutal-yellow px-3 sm:px-4 py-1 border-3 border-brutal-dark shadow-[4px_4px_0_0_#111111] my-1 origin-left -rotate-2">
              <ScrambleText text="ENGINEER" delay={800} />
            </span>
          </span>
        </h1>

        <TypingRoles />

        <motion.p
          initial={{ y: 30 }}
          animate={{ y: 0 }}
          transition={{ type: 'spring', duration: 0.8, delay: 0.9 }}
          className="font-mono text-sm sm:text-base text-brutal-dark/80 max-w-xl mb-8 border-l-4 border-brutal-pink pl-4 select-none leading-relaxed"
        >
          Mengembangkan sistem IoT, mikrokontroler, dan aplikasi web modern.
Dari desain PCB hingga dashboard online yang mengendalikan perangkat nyata.
        </motion.p>

        <div className="flex flex-col sm:flex-row gap-6 items-stretch sm:items-center">
          <motion.button
            onClick={scrollToWork}
            initial={{ y: 40 }}
            animate={{ y: 0 }}
            transition={{ type: 'spring', duration: 0.8, delay: 1 }}
            whileHover={{
              y: -3,
              x: -1,
              shadow: '11px',
              backgroundColor: '#ff3366',
              boxShadow: '8px 8px 0px 0px #111111',
            }}
            whileTap={{ scale: 0.97, x: 2, y: 2 }}
            className="px-6 py-3.5 bg-brutal-dark text-white border-3 border-brutal-dark shadow-[6px_6px_0px_0px_#111111] uppercase font-bold text-sm tracking-wider select-none cursor-pointer text-center"
          >
            Lihat Proyek
          </motion.button>
          
          <div className="grid grid-cols-2 gap-4 flex-1">
            <StatCounter endValue={2} label="Tahun Pengalaman" delay={1.1} />
            <StatCounter endValue={20} label="Proyek Selesai" delay={0.2} />
          </div>
        </div>
      </div>

      {/* Right Column (Visual terminal presentation with drag-to-play) */}
      <motion.div
        initial={{ y: 60, scale: 0.95, rotate: 3 }}
        animate={{ y: 0, scale: 1, rotate: 0 }}
        transition={{ type: 'spring', duration: 1, bounce: 0.2, delay: 0.8 }}
        className="lg:col-span-12 xl:col-span-5 flex justify-center items-center overflow-visible"
      >
        {!canDrag && (
          <div className="w-full max-w-md">
            <TerminalCard />
          </div>
        )}
      </motion.div>
    </section>
  );
}