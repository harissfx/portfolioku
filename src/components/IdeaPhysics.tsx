import { RefObject, useEffect, useRef } from 'react';

type Piece = {
  img: HTMLCanvasElement;
  cx: number; cy: number; w: number; h: number; // posisi asal, dalam piksel gambar
  x: number; y: number; vx: number; vy: number; a: number; va: number; // simpangan dari posisi asal
};

// Pecah satu gambar jadi potongan-potongan terpisah (tiap daun, roda gigi, dst.)
function slice(image: HTMLImageElement): Piece[] {
  const W = image.naturalWidth;
  const H = image.naturalHeight;
  const source = document.createElement('canvas');
  source.width = W;
  source.height = H;
  const sctx = source.getContext('2d')!;
  sctx.drawImage(image, 0, 0);
  const data = sctx.getImageData(0, 0, W, H).data;
  const seen = new Uint8Array(W * H);
  const pieces: Piece[] = [];

  for (let start = 0; start < W * H; start++) {
    if (seen[start] || data[start * 4 + 3] <= 8) continue;
    const stack = [start];
    const found: number[] = [];
    seen[start] = 1;
    let x0 = W, x1 = 0, y0 = H, y1 = 0;
    while (stack.length) {
      const i = stack.pop()!;
      const x = i % W;
      const y = (i / W) | 0;
      found.push(i);
      x0 = Math.min(x0, x); x1 = Math.max(x1, x);
      y0 = Math.min(y0, y); y1 = Math.max(y1, y);
      for (const n of [x > 0 ? i - 1 : -1, x < W - 1 ? i + 1 : -1, i - W, i + W]) {
        if (n >= 0 && n < W * H && !seen[n] && data[n * 4 + 3] > 8) {
          seen[n] = 1;
          stack.push(n);
        }
      }
    }
    if (found.length < 20) continue;
    const w = x1 - x0 + 1;
    const h = y1 - y0 + 1;
    const img = document.createElement('canvas');
    img.width = w;
    img.height = h;
    const out = img.getContext('2d')!.createImageData(w, h);
    for (const i of found) {
      const j = (((i / W) | 0) - y0) * w + ((i % W) - x0);
      out.data.set(data.subarray(i * 4, i * 4 + 4), j * 4);
    }
    img.getContext('2d')!.putImageData(out, 0, 0);
    pieces.push({ img, w, h, cx: x0 + w / 2, cy: y0 + h / 2, x: 0, y: 0, vx: 0, vy: 0, a: 0, va: 0 });
  }
  return pieces;
}

type Props = {
  anchor: RefObject<HTMLDivElement | null>; // kotak maskot
  answered: boolean;
  collapse: boolean; // true: potongan jatuh bebas, lalu disusun lagi
};

export default function IdeaPhysics({ anchor, answered, collapse }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  const state = useRef({ answered, collapse, burst: false, dropUntil: 0 });

  useEffect(() => {
    const s = state.current;
    if (answered && !s.answered) s.burst = true;
    if (collapse && !s.collapse) s.dropUntil = performance.now() + 1400;
    if (!collapse) s.dropUntil = 0;
    s.answered = answered;
    s.collapse = collapse;
  }, [answered, collapse]);

  useEffect(() => {
    const canvas = ref.current!;
    const area = canvas.parentElement!;
    const ctx = canvas.getContext('2d')!;
    let pieces: Piece[] = [];
    let frame = 0;
    let last = performance.now();
    let scale = 0.05;
    const mouse = { x: -999, y: -999 };

    const image = new Image();
    image.onload = () => { pieces = slice(image); };
    image.src = '/images/maskot-ide.png';

    const local = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      mouse.x = e.clientX - r.left;
      mouse.y = e.clientY - r.top;
    };
    const leave = () => { mouse.x = mouse.y = -999; };
    // Klik / ketuk: bongkar semuanya
    const smash = (e: PointerEvent) => {
      if ((e.target as Element).closest('[data-scene]')) return; // ketukan untuk mini game
      local(e);
      state.current.dropUntil = performance.now() + 1600;
      for (const p of pieces) {
        p.vx += (Math.random() - 0.5) * 700;
        p.vy -= 150 + Math.random() * 350;
        p.va += (Math.random() - 0.5) * 14;
      }
    };
    area.addEventListener('pointermove', local);
    area.addEventListener('pointerleave', leave);
    area.addEventListener('pointerdown', smash);

    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      const dt = Math.min((now - last) / 1000, 1 / 30);
      last = now;
      const box = anchor.current;
      if (!box || !pieces.length) return;

      const dpr = window.devicePixelRatio || 1;
      const W = canvas.clientWidth;
      const H = canvas.clientHeight;
      if (canvas.width !== Math.round(W * dpr) || canvas.height !== Math.round(H * dpr)) {
        canvas.width = Math.round(W * dpr);
        canvas.height = Math.round(H * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);

      const a = canvas.getBoundingClientRect();
      const b = box.getBoundingClientRect();
      const k = b.width / 515;
      const s = state.current;
      scale += ((s.answered ? 1 : 0.05) - scale) * Math.min(1, dt * 7);
      const loose = now < s.dropUntil;
      // titik pusat ledakan: kepala kubus
      const ox = b.left - a.left + 257 * k;
      const oy = b.top - a.top + 474 * k;

      // selagi masih bingung, ide tersimpan di dalam kepala
      ctx.globalAlpha = Math.max(0, Math.min(1, (scale - 0.15) * 2));

      pieces.forEach((p, i) => {
        const hx = ox + (p.cx - 257) * k * scale;
        const hy = oy + (p.cy - 474) * k * scale + Math.sin(now / 700 + i) * 3;

        if (s.burst) {
          const dx = hx - ox;
          const dy = hy - oy;
          const d = Math.hypot(dx, dy) || 1;
          p.vx += (dx / d) * (180 + Math.random() * 160);
          p.vy += (dy / d) * (180 + Math.random() * 160);
          p.va += (Math.random() - 0.5) * 8;
        }

        // kursor mendorong potongan menjauh
        const mx = hx + p.x - mouse.x;
        const my = hy + p.y - mouse.y;
        const dist = Math.hypot(mx, my);
        if (dist < 70 && dist > 0) {
          const push = (1 - dist / 70) * 2600 * dt;
          p.vx += (mx / dist) * push;
          p.vy += (my / dist) * push;
          p.va += (mx / dist) * push * 0.01;
        }

        if (loose) {
          p.vy += 1100 * dt; // gravitasi
        } else {
          // pegas kembali ke posisi asal
          p.vx += (-70 * p.x - 9 * p.vx) * dt;
          p.vy += (-70 * p.y - 9 * p.vy) * dt;
          const turn = Math.atan2(Math.sin(p.a), Math.cos(p.a));
          p.va += (-60 * turn - 8 * p.va) * dt;
          p.a = turn;
        }

        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.a += p.va * dt;

        const w = p.w * k * scale;
        const h = p.h * k * scale;
        const half = Math.min(w, h) / 2;
        // pantulan di lantai dan dinding
        if (hy + p.y + half > H) {
          p.y = H - half - hy;
          p.vy *= -0.45;
          p.vx *= 0.82;
          p.va = p.va * 0.6 + p.vx * 0.01;
        }
        if (hx + p.x < half) { p.x = half - hx; p.vx *= -0.6; }
        if (hx + p.x > W - half) { p.x = W - half - hx; p.vx *= -0.6; }

        ctx.save();
        ctx.translate(hx + p.x, hy + p.y);
        ctx.rotate(p.a);
        ctx.drawImage(p.img, -w / 2, -h / 2, w, h);
        ctx.restore();
      });
      s.burst = false;
    };
    frame = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frame);
      image.onload = null;
      area.removeEventListener('pointermove', local);
      area.removeEventListener('pointerleave', leave);
      area.removeEventListener('pointerdown', smash);
    };
  }, [anchor]);

  return <canvas ref={ref} aria-hidden="true" className="pointer-events-none absolute inset-0 z-10 h-full w-full" />;
}
