import { PointerEvent, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useInView, useMotionValue, useSpring, useTransform } from 'motion/react';
import IdeaPhysics from './IdeaPhysics';
import IdeaScene, { Scene } from './IdeaScene';

const ideas: { ask: string; answer: string; color: string; scene: Scene; name: string }[] = [
  { ask: 'kabelnya udah ruwet?', answer: 'Desain PCB!', color: '#d4ff00', scene: 'pcb', name: 'Desain PCB' },
  { ask: 'alatnya butuh rumah?', answer: 'Desain 3D!', color: '#ffb84d', scene: 'model', name: 'Desain 3D' },
  { ask: 'datanya mau dipantau?', answer: 'Bikin web!', color: '#7ee8ff', scene: 'web', name: 'Web' },
  { ask: 'mau dikontrol dari HP?', answer: 'Bikin app!', color: '#ff8fab', scene: 'app', name: 'App' },
];

const layer = 'absolute inset-0 w-full h-full';

export default function LabBanner() {
  const [still] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  // step genap: pertanyaan. step ganjil: jawabannya menyusul.
  const [step, setStep] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const mascot = useRef<HTMLDivElement>(null);
  const visible = useInView(ref, { amount: 0.3 });
  const index = Math.floor(step / 2) % ideas.length;
  const idea = ideas[index];
  const answered = still || step % 2 === 1;

  // Berhenti saat banner tidak terlihat; jawaban ditahan lebih lama supaya sempat dibaca
  useEffect(() => {
    if (still || !visible) return;
    const timer = setTimeout(() => setStep((s) => s + 1), step % 2 ? 4500 : 2100);
    return () => clearTimeout(timer);
  }, [still, visible, step]);

  // Kepala menoleh mengikuti kursor dengan gerakan pegas
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const soft = { stiffness: 80, damping: 16, mass: 0.6 };
  const sx = useSpring(px, soft);
  const sy = useSpring(py, soft);
  const headX = useTransform(sx, (v) => v * 16);
  const headY = useTransform(sy, (v) => v * 10);
  const headTilt = useTransform(sx, (v) => v * 14);

  const follow = (e: PointerEvent<HTMLDivElement>) => {
    if (still) return;
    const box = e.currentTarget.getBoundingClientRect();
    px.set((e.clientX - box.left) / box.width - 0.5);
    py.set((e.clientY - box.top) / box.height - 0.5);
  };

  // Di layar lebar jawaban terlempar dari kepala ke samping, di HP ke bawah
  const [wide] = useState(() => window.matchMedia('(min-width: 768px)').matches);
  const acting = still ? 'idle' : answered ? 'aha' : 'think';

  const ease = [0.22, 1, 0.36, 1] as const;

  return (
    <div
      ref={ref}
      onPointerMove={follow}
      onPointerLeave={() => {
        px.set(0);
        py.set(0);
      }}
      className="lab mt-8 border-3 border-brutal-dark overflow-hidden text-white"
    >
      <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] items-center gap-2 md:gap-4 p-4 md:p-8 text-center relative cursor-pointer select-none">
        {!still && <IdeaPhysics anchor={mascot} answered={answered} collapse={false} />}
        <div className="font-black text-2xl md:text-3xl min-h-[6rem]">
          <p>Gimana kalau...</p>
          <AnimatePresence mode="wait" initial={false}>
            <motion.p key={index} style={{ color: idea.color }} exit={{ opacity: 0, y: 40, transition: { duration: 0.25 } }}>
              <span className="sr-only">{idea.ask}</span>
              {idea.ask.split(' ').map((word, w, words) => (
                <span key={w} aria-hidden="true" className="inline-block whitespace-nowrap">
                  {[...word].map((char, c) => (
                    <motion.span
                      key={c}
                      className="inline-block"
                      initial={still ? false : { opacity: 0, y: -60, rotate: c % 2 ? 25 : -25 }}
                      animate={{ opacity: 1, y: 0, rotate: 0 }}
                      transition={{ type: 'spring', stiffness: 320, damping: 13, delay: (words.slice(0, w).join('').length + c) * 0.025 }}
                    >
                      {char}
                    </motion.span>
                  ))}
                  {w < words.length - 1 && '\u00a0'}
                </span>
              ))}
            </motion.p>
          </AnimatePresence>
        </div>

        <motion.div
          ref={mascot}
          className="relative mx-auto w-32 md:w-40 aspect-[1/2]"
          style={{ transformOrigin: '50% 100%' }}
          animate={acting}
          variants={{
            idle: {},
            // bingung: badan mengerut sedikit
            think: { y: [null, 0], scaleX: [null, 1.04, 1], scaleY: [null, 0.95, 1], transition: { duration: 0.9, delay: 0.3 } },
            // dapat ide: ancang-ancang, loncat, mendarat
            aha: {
              y: [null, 8, -34, 0, 0],
              scaleX: [null, 1.09, 0.94, 1.07, 1],
              scaleY: [null, 0.88, 1.08, 0.92, 1],
              transition: { duration: 0.8, times: [0, 0.18, 0.5, 0.78, 1] },
            },
          }}
        >
          <AnimatePresence>
            {answered && !still &&
              [0, 0.18].map((delay) => (
                <motion.span
                  key={`${index}-${delay}`}
                  className="absolute left-0 top-0 w-full aspect-square rounded-full border-2"
                  style={{ borderColor: idea.color }}
                  initial={{ scale: 0.3, opacity: 0 }}
                  animate={{ scale: 1.8, opacity: [0, 0.7, 0] }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 1.4, delay, ease }}
                />
              ))}
          </AnimatePresence>
          <img src="/images/maskot-badan.png" alt="" className={`${layer} lab-breathe`} />
          {/* kepala miring saat bingung, lalu menoleh ke jawaban */}
          <motion.div
            className={layer}
            style={{ transformOrigin: '50% 55%' }}
            variants={{
              idle: {},
              think: { rotate: [null, -16, -10, -16, -13], x: -6, transition: { duration: 1.9, ease: 'easeInOut' } },
              aha: { rotate: wide ? 12 : 0, x: wide ? 6 : 0, transition: { type: 'spring', stiffness: 150, damping: 13 } },
            }}
          >
          <div className={`${layer} lab-float`}>
            <motion.img
              src="/images/maskot-kepala.png"
              alt=""
              className={layer}
              style={{ x: headX, y: headY, rotate: headTilt, transformOrigin: '45% 55%' }}
            />
          </div>
          </motion.div>
          <AnimatePresence>
            {acting === 'think' && (
              <motion.span
                key={index}
                aria-hidden="true"
                className="absolute inset-x-0 top-2 z-20 text-center text-8xl font-black"
                style={{ color: idea.color, textShadow: '5px 5px 0 #111111', transformOrigin: '50% 100%' }}
                initial={{ y: -180, opacity: 0, rotate: -30 }}
                animate={{ y: 0, opacity: 1, rotate: 8 }}
                exit={{ scale: 2, opacity: 0, transition: { duration: 0.2 } }}
                transition={{ type: 'spring', stiffness: 220, damping: 9, delay: 0.5 }}
              >
                ?
              </motion.span>
            )}
          </AnimatePresence>
          {still && <img src="/images/maskot-ide.png" alt="" className={layer} />}
        </motion.div>

        <div className="min-h-[300px] md:min-h-[320px] flex flex-col items-center justify-center gap-3">
          <AnimatePresence mode="wait">
            {answered && (
              <motion.p
                key={index}
                className="relative z-20 cursor-grab bg-white text-brutal-dark font-black text-2xl md:text-3xl px-5 py-3 border-3 border-brutal-dark shadow-[6px_6px_0px_0px_#111111]"
                drag={!still}
                dragSnapToOrigin
                dragElastic={0.4}
                initial={{ opacity: 0, scale: 0.15, x: wide ? -240 : 0, y: wide ? 0 : -160, rotate: -220 }}
                animate={{ opacity: 1, scale: 1, x: 0, y: wide ? [0, -90, 0] : 0, rotate: -2 }}
                exit={{ opacity: 0, y: 90, rotate: 14, transition: { duration: 0.3, ease: 'easeIn' } }}
                transition={{
                  default: { type: 'spring', stiffness: 170, damping: 13, delay: 0.25 },
                  opacity: { duration: 0.15, delay: 0.25 },
                  y: { duration: 0.65, delay: 0.25, ease: 'easeInOut' },
                }}
              >
                {idea.answer}
              </motion.p>
            )}
          </AnimatePresence>
          {/* tempat adegan tetap, supaya tinggi banner tidak naik turun */}
          <div className="h-[234px] w-full flex justify-center">
            {answered && !still && <IdeaScene key={index} type={idea.scene} />}
          </div>
        </div>
      </div>
      <p className="bg-brutal-dark font-mono text-sm text-center py-3 px-4">
        {ideas.map((item, i) => (
          <span key={item.name} className="inline-block mx-3 transition-colors" style={{ color: i === index ? item.color : '#ffffff80' }}>
            {item.name}
          </span>
        ))}
      </p>
    </div>
  );
}
