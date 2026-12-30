import { useEffect, useRef } from 'react';

export type Scene = 'pcb' | 'model' | 'web' | 'app';

const W = 260;
const H = 190;
const DARK = '#111111';

// benda jatuh ke titik tujuan lalu memantul
const drop = (t: number, from: number, to: number) => {
  if (t <= 0) return from;
  return to - (to - from) * Math.exp(-5 * t) * Math.abs(Math.cos(9 * t));
};

export default function IdeaScene({ type }: { key?: number; type: Scene }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext('2d')!;
    const dpr = (window.devicePixelRatio || 1) * 1.25; // tajam saat diperbesar
    canvas.width = W * dpr;
    canvas.height = H * dpr;

    const box = (x: number, y: number, w: number, h: number, fill: string, r = 4) => {
      const path = () => {
        ctx.beginPath();
        ctx.roundRect(x, y, w, h, Math.min(r, w / 2, h / 2));
      };
      ctx.save();
      ctx.shadowColor = 'rgba(0,0,0,0.45)';
      ctx.shadowBlur = 8;
      ctx.shadowOffsetY = 4;
      path();
      ctx.fillStyle = fill;
      ctx.fill();
      ctx.restore();
      const light = ctx.createLinearGradient(0, y, 0, y + h);
      light.addColorStop(0, 'rgba(255,255,255,0.35)');
      light.addColorStop(0.45, 'rgba(255,255,255,0)');
      light.addColorStop(1, 'rgba(0,0,0,0.3)');
      path();
      ctx.fillStyle = light;
      ctx.fill();
      ctx.lineWidth = 1;
      ctx.strokeStyle = 'rgba(0,0,0,0.6)';
      ctx.stroke();
    };
    const ball = (x: number, y: number, r: number, color: string, glow = 0) => {
      const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.35, r * 0.1, x, y, r);
      g.addColorStop(0, '#fff');
      g.addColorStop(0.35, color);
      g.addColorStop(1, color);
      ctx.save();
      ctx.shadowColor = glow ? color : 'rgba(0,0,0,0.45)';
      ctx.shadowBlur = glow || 6;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fillStyle = g;
      ctx.fill();
      ctx.restore();
    };
    const line = (color: string, width: number, ...points: number[]) => {
      ctx.beginPath();
      for (let i = 0; i < points.length; i += 2) ctx.lineTo(points[i], points[i + 1]);
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.stroke();
    };

    const label = (text: string, x: number, y: number, color = DARK) => {
      ctx.fillStyle = color;
      ctx.font = 'bold 12px "JetBrains Mono", monospace';
      ctx.fillText(text, x, y);
    };

    const draw: Record<Scene, (t: number) => void> = {
      // jendela browser dirakit: blok jatuh, lalu grafik hidup
      web: (t) => {
        const top = drop(t, -200, 22);
        box(12, top, 236, 156, '#eef1f7', 10);
        box(12, top, 236, 24, '#2b2f3a', 10);
        ['#ff5f57', '#febc2e', '#28c840'].forEach((c, i) => ball(26 + i * 13, top + 12, 4, c));
        box(70, top + 6, 160, 12, '#fff', 6);
        box(22, drop(t - 0.3, -60, top + 34), 216, 24, '#3b6fe0');
        label('Dashboard IoT', 30, drop(t - 0.3, -60, top + 34) + 16, '#fff');
        for (let i = 0; i < 3; i++) {
          const y = drop(t - 0.55 - i * 0.18, -60, top + 66);
          box(22 + i * 74, y, 68, 36, '#fff', 6);
          label([`${28 + Math.round(Math.sin(t * 2))}°C`, `${64 + Math.round(Math.sin(t * 3) * 2)}%`, 'ON'][i], 38 + i * 74, y + 23);
        }
        if (t < 1.3) return;
        for (let i = 0; i < 18; i++) {
          const h = Math.min(1, (t - 1.3 - i * 0.03) * 3) * (18 + Math.sin(t * 3 + i * 0.7) * 12);
          if (h > 0) box(24 + i * 12, top + 148 - h, 8, h, '#28a86b', 2);
        }
      },
      // PCB: jalur diukir, komponen dipasang satu per satu, lalu dialiri listrik
      pcb: (t) => {
        const clamp = (v: number) => Math.min(1, Math.max(0, v));
        const rect = (x: number, y: number, w: number, h: number, c: string, r = 2) => {
          ctx.fillStyle = c;
          ctx.beginPath();
          ctx.roundRect(x, y, w, h, r);
          ctx.fill();
        };
        const dot = (x: number, y: number, r: number, c: string) => {
          ctx.fillStyle = c;
          ctx.beginPath();
          ctx.arc(x, y, r, 0, Math.PI * 2);
          ctx.fill();
        };
        ctx.save();
        ctx.translate(130, 98);
        ctx.transform(1, 0, -0.16, 0.86, 0, 0); // dilihat agak miring
        ctx.translate(-130, -100 + Math.sin(t * 1.5) * 2);

        // papan: tebal, dengan bayangan
        ctx.shadowColor = 'rgba(0,0,0,0.5)';
        ctx.shadowBlur = 18;
        ctx.shadowOffsetY = 12;
        rect(18, 32, 224, 150, '#06281c', 10);
        ctx.shadowColor = 'transparent';
        rect(18, 24, 224, 150, '#0d5c3c', 10);
        for (const [x, y] of [[28, 34], [232, 34], [28, 164], [232, 164]]) {
          dot(x, y, 5.5, '#d8b25a');
          dot(x, y, 2.8, '#06281c');
        }

        const routes = [
          [52, 62, 66, 62, 80, 76, 96, 76],
          [52, 78, 60, 78, 74, 92, 96, 92],
          [164, 76, 178, 76, 192, 62, 208, 62],
          [164, 92, 184, 92, 198, 106, 198, 128],
          [112, 118, 112, 130, 98, 144, 66, 144],
          [148, 118, 148, 134, 162, 148, 196, 148],
        ];
        const at = (p: number[], u: number) => {
          const s = Math.min(p.length / 2 - 2, Math.floor(u * (p.length / 2 - 1)));
          const f = u * (p.length / 2 - 1) - s;
          return [p[s * 2] + (p[s * 2 + 2] - p[s * 2]) * f, p[s * 2 + 1] + (p[s * 2 + 3] - p[s * 2 + 1]) * f];
        };
        routes.forEach((p, n) => {
          const u = clamp((t - n * 0.08) / 0.7);
          if (!u) return;
          const pts = [p[0], p[1]];
          for (let i = 1; i <= 24; i++) pts.push(...at(p, (u * i) / 24));
          line('#3fbf7f', 2.5, ...pts);
          dot(p[0], p[1], 3, '#d8b25a');
          if (u === 1) dot(p[p.length - 2], p[p.length - 1], 3, '#d8b25a');
        });

        ctx.fillStyle = '#e8fff4';
        ctx.font = 'bold 7px "JetBrains Mono", monospace';
        ctx.fillText('USB', 26, 92);
        ctx.fillText('LED', 200, 46);
        ctx.fillText('C1  C2', 184, 170);
        ctx.fillText('R1 R2', 40, 164);

        // komponen turun dari atas; bayangannya mengecil saat mendekat
        const place = (start: number, x: number, y: number, w: number, h: number, body: () => void) => {
          const k = clamp((t - start) / 0.45);
          if (!k) return;
          const z = (1 - k) ** 3 * 90;
          ctx.globalAlpha = Math.min(1, k * 4);
          rect(x + 3 + z * 0.3, y + 5, w, h, `rgba(0,0,0,${0.4 - z / 300})`, 3);
          ctx.save();
          ctx.translate(0, -z);
          body();
          ctx.restore();
          ctx.globalAlpha = 1;
          const flash = (t - start - 0.45) / 0.35;
          if (flash > 0 && flash < 1) {
            ctx.strokeStyle = `rgba(255,240,170,${1 - flash})`;
            ctx.lineWidth = 2;
            ctx.strokeRect(x - flash * 8, y - flash * 8, w + flash * 16, h + flash * 16);
          }
        };

        place(0.7, 96, 44, 68, 74, () => {
          rect(96, 44, 68, 74, '#14171c', 3);
          line('#d8b25a', 2, 102, 62, 102, 49, 112, 49, 112, 58, 122, 58, 122, 49, 132, 49, 132, 58, 142, 58, 142, 49, 156, 49);
          for (let i = 0; i < 6; i++) {
            rect(92, 68 + i * 8, 6, 4, '#d9dde3', 1);
            rect(162, 68 + i * 8, 6, 4, '#d9dde3', 1);
          }
          const metal = ctx.createLinearGradient(100, 66, 160, 114);
          metal.addColorStop(0, '#f4f6f8');
          metal.addColorStop(0.5, '#9ea6b1');
          metal.addColorStop(1, '#d5d9df');
          ctx.fillStyle = metal;
          ctx.fillRect(101, 66, 58, 48);
          ctx.fillStyle = '#2a2f37';
          ctx.font = 'bold 10px "JetBrains Mono", monospace';
          ctx.fillText('ESP32', 115, 93);
        });
        place(1.0, 12, 56, 40, 30, () => {
          rect(12, 56, 40, 30, '#8d949e');
          rect(12, 53, 40, 28, '#cfd4da');
          rect(16, 60, 20, 14, '#5c636d');
        });
        [0, 1].forEach((i) =>
          place(1.2 + i * 0.12, 182 + i * 24, 134, 18, 18, () => {
            rect(182 + i * 24, 138, 18, 16, '#1b2540', 8);
            dot(191 + i * 24, 138, 9, '#aeb6c4');
            line('#596274', 1.5, 186 + i * 24, 138, 196 + i * 24, 138);
          })
        );
        [0, 1].forEach((i) =>
          place(1.45 + i * 0.12, 40, 134 + i * 12, 30, 8, () => {
            const y = 134 + i * 12;
            rect(40, y, 30, 8, '#d9b98a', 3);
            ['#8b3a1a', '#111', '#c0392b'].forEach((c, n) => rect(47 + n * 6, y, 3, 8, c, 0));
          })
        );
        place(1.75, 88, 154, 84, 12, () => {
          rect(88, 154, 84, 12, '#111');
          for (let i = 0; i < 8; i++) rect(93 + i * 10, 148, 4, 14, '#e6c46a', 1);
        });
        const on = t > 2.4;
        place(1.95, 200, 50, 18, 18, () => {
          if (on) {
            ctx.shadowColor = '#ff3b5c';
            ctx.shadowBlur = 14 + Math.sin(t * 6) * 10;
          }
          dot(209, 60, 9, on ? '#ff5470' : '#7a2338');
          ctx.shadowColor = 'transparent';
          dot(206, 57, 2.5, 'rgba(255,255,255,0.8)');
        });

        if (on) {
          routes.forEach((p, n) => {
            const [x, y] = at(p, (t * 0.9 + n * 0.17) % 1);
            ctx.shadowColor = '#fff3a0';
            ctx.shadowBlur = 10;
            dot(x, y, 2.8, '#fff7c2');
            ctx.shadowColor = 'transparent';
          });
        }
        ctx.restore();
      },
      // app di HP mengirim perintah, lampu menyala
      app: (t) => {
        const phone = drop(t, -120, 50);
        box(20, phone, 60, 112, '#2b2f3a', 12);
        box(25, phone + 9, 50, 94, '#eef1f7', 6);
        const on = t % 2 > 1;
        box(30, phone + 45, 40, 22, on ? '#d4ff00' : '#ccc');
        label(on ? 'ON' : 'OFF', 39, phone + 60);
        for (let i = 0; i < 3; i++) {
          const p = (t + i / 3) % 1;
          box(90 + p * 80, 105 - Math.sin(p * Math.PI) * 45, 9, 9, '#7ee8ff');
        }
        const swing = Math.sin(t * 2) * 0.12;
        ctx.save();
        ctx.translate(208, 0);
        ctx.rotate(swing);
        line(DARK, 3, 0, 0, 0, 58);
        box(-11, 56, 22, 20, '#8d93a1', 3);
        for (let i = 0; i < 3; i++) line('#555', 1.5, -11, 62 + i * 5, 11, 60 + i * 5);
        ball(0, 100, 27, on ? '#ffd93b' : '#8b93a7', on ? 40 : 0);
        line(on ? '#fff' : '#444', 2, -7, 80, -9, 100, -3, 94, 3, 104, 9, 94, 7, 80);
        ctx.restore();
      },
      // casing untuk PCB: rangka desain, dicetak lapis demi lapis, lalu tutupnya dipasang
      model: (t) => {
        const clamp = (v: number) => Math.min(1, Math.max(0, v));
        const yaw = 0.55 + Math.sin(t * 0.7) * 0.25;
        // titik 3D (x lebar, y tinggi, z dalam) ke layar
        const P = (x: number, y: number, z: number): [number, number] => {
          const rx = x * Math.cos(yaw) - z * Math.sin(yaw);
          const rz = x * Math.sin(yaw) + z * Math.cos(yaw);
          return [130 + rx, 132 + rz * 0.5 - y * 0.87];
        };
        const shape = (pts: [number, number][], fill?: string, stroke?: string, width = 1) => {
          ctx.beginPath();
          pts.forEach(([x, y]) => ctx.lineTo(x, y));
          ctx.closePath();
          if (fill) { ctx.fillStyle = fill; ctx.fill(); }
          if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = width; ctx.stroke(); }
        };
        // denah persegi bersudut tumpul
        const ring = (w: number, d: number, r: number) =>
          [[1, 1, 0], [-1, 1, 1], [-1, -1, 2], [1, -1, 3]].flatMap(([sx, sz, q]) =>
            [0, 1, 2, 3, 4].map((i) => {
              const a = ((q + i / 4) * Math.PI) / 2;
              return [sx * (w - r) + Math.cos(a) * r, sz * (d - r) + Math.sin(a) * r];
            })
          );
        const outer = ring(62, 44, 12);
        const inner = ring(55, 37, 7);
        const flat = (r: number[][], y: number) => r.map(([x, z]) => P(x, y, z));

        // alas cetak bergaris
        const bed = [[-92, -70], [92, -70], [92, 70], [-92, 70]];
        shape(bed.map(([x, z]) => P(x, -8, z)), '#14161b');
        shape(flat(bed, 0), '#3a404c', '#11131a');
        for (let i = -72; i <= 72; i += 24) {
          shape([P(i, 0, -70), P(i, 0, 70)], undefined, 'rgba(255,255,255,0.09)');
          if (Math.abs(i) < 60) shape([P(-92, 0, i), P(92, 0, i)], undefined, 'rgba(255,255,255,0.09)');
        }

        const done = clamp((t - 0.7) / 2.2);
        const height = 34 * done;

        // tahap desain: rangka garis putus-putus
        if (done < 1) {
          ctx.setLineDash([4, 3]);
          shape(flat(outer, 34), undefined, 'rgba(126,232,255,0.9)');
          shape(flat(outer, 0), undefined, 'rgba(126,232,255,0.9)');
          for (let i = 2; i < 20; i += 5) shape([P(outer[i][0], 0, outer[i][1]), P(outer[i][0], 34, outer[i][1])], undefined, '#7ee8ff');
          ctx.setLineDash([]);
        }

        if (height > 0) {
          shape(flat(inner, 1), '#8f4a08');
          // dinding diurutkan dari yang paling jauh
          const faces = [outer, inner].flatMap((r, side) =>
            r.map((a, i) => {
              const b = r[(i + 1) % r.length];
              const nx = (b[1] - a[1]) * (side ? -1 : 1);
              const nz = (a[0] - b[0]) * (side ? -1 : 1);
              const len = Math.hypot(nx, nz) || 1;
              const front = (nx * Math.sin(yaw) + nz * Math.cos(yaw)) / len;
              const lit = (nx * Math.cos(yaw) - nz * Math.sin(yaw)) / len;
              return { a, b, front, lit, depth: (a[0] + b[0]) * Math.sin(yaw) + (a[1] + b[1]) * Math.cos(yaw) };
            })
          );
          faces.sort((p, q) => p.depth - q.depth).forEach(({ a, b, front, lit }) => {
            if (front <= 0) return;
            const color = `hsl(31 100% ${48 - lit * 14}%)`;
            shape([P(a[0], 0, a[1]), P(b[0], 0, b[1]), P(b[0], height, b[1]), P(a[0], height, a[1])], color, color, 0.6);
            for (let y = 3; y < height; y += 3) shape([P(a[0], y, a[1]), P(b[0], y, b[1])], undefined, 'rgba(0,0,0,0.18)', 0.7);
          });
          ctx.beginPath();
          flat(outer, height).forEach(([x, y]) => ctx.lineTo(x, y));
          ctx.closePath();
          flat(inner, height).forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
          ctx.closePath();
          ctx.fillStyle = '#ffc266';
          ctx.fill('evenodd');
        }

        // nozzle menyusuri dinding
        if (t > 0.5 && t < 3.4) {
          const u = (t * 26) % outer.length;
          const i = Math.floor(u);
          const a = outer[i];
          const b = outer[(i + 1) % outer.length];
          const away = clamp((t - 2.9) / 0.5);
          const [x, y] = P(a[0] + (b[0] - a[0]) * (u - i), height + away * 70, a[1] + (b[1] - a[1]) * (u - i));
          line('#aeb6c4', 4, 8, y - 34, 252, y - 34);
          line('#ff9f1c', 2, x, y - 40, x + 30, y - 70, 252, 4);
          box(x - 14, y - 40, 28, 22, '#d9dde3', 4);
          box(x - 8, y - 18, 16, 8, '#c58b3a', 1);
          shape([[x - 6, y - 10], [x + 6, y - 10], [x, y - 1]], '#d8a44a');
          ball(x, y, 3, '#ffd27a', done < 1 ? 14 : 0);
        }

        // tutup jatuh dan memantul
        if (t > 3.1) {
          const y = drop(t - 3.1, 130, 36);
          const lid = flat(outer, y);
          shape(flat(outer, y - 5), '#b85f0a');
          shape(lid, '#ffa63d', '#7a3f05');
          for (let i = 0; i < 4; i++) shape([P(-30 + i * 10, y, -20), P(-30 + i * 10, y, 20)], undefined, '#7a3f05', 3);
          const [lx, ly] = P(36, y, 0);
          ball(lx, ly, 6, '#ff5470', t > 3.8 ? 16 : 0);
        }

        label(t < 0.7 ? 'desain...' : done < 1 ? `cetak ${Math.round(done * 100)}%` : 'pasang tutup', 8, 186, '#fff');
      },
    };

    const start = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      draw[type]((now - start) / 1000);
    };
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
    };
  }, [type]);

  return <canvas ref={ref} data-scene={type} style={{ width: '100%', maxWidth: 320, aspectRatio: `${W} / ${H}` }} className="relative z-20" />;
}
