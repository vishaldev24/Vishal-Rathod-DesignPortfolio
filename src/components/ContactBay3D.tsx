import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Copy, Download, Eraser, FileText, Phone, Send } from 'lucide-react';
import { PROFILE } from '../data/portfolio';
import { type ThemeMode, useWalkthrough } from '../context/WalkthroughContext';
import { DrawnCheck, SPRING_SPATIAL, TiltCard3D } from './SpatialPrimitives';

interface SketchPoint {
  x: number;
  y: number;
}

interface SketchStroke {
  inkIndex: number;
  weight: number;
  points: SketchPoint[];
}

const INK_PALETTES: Record<ThemeMode, readonly [string, string, string]> = {
  dark: ['#18B8D8', '#8B5CF6', '#F5C451'],
  light: ['#0EA5C6', '#7C3AED', '#D99B1E'],
};

const GRID_STEP_PX = 40;

export const ContactBay3D: React.FC = () => {
  const { theme, pushToast } = useWalkthrough();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [msg, setMsg] = useState('');
  const [sent, setSent] = useState(false);
  const [copied, setCopied] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);
  const strokesRef = useRef<SketchStroke[]>([]);
  const dprRef = useRef(1);
  const themeRef = useRef<ThemeMode>(theme);
  const [ink, setInk] = useState(0);
  const [weight, setWeight] = useState(3);

  const inks = INK_PALETTES[theme];

  const redrawCanvas = useCallback((activeTheme: ThemeMode = themeRef.current) => {
    const c = canvasRef.current;
    if (!c || c.width === 0 || c.height === 0) return;
    const ctx = c.getContext('2d');
    if (!ctx) return;

    const dpr = dprRef.current || 1;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, c.width, c.height);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    const palette = INK_PALETTES[activeTheme];
    for (const stroke of strokesRef.current) {
      if (stroke.points.length === 0) continue;
      ctx.strokeStyle = palette[stroke.inkIndex] ?? palette[0];
      ctx.lineWidth = stroke.weight;
      ctx.beginPath();
      const [first, ...rest] = stroke.points;
      ctx.moveTo(first.x, first.y);
      if (rest.length === 0) {
        ctx.lineTo(first.x, first.y);
      } else {
        for (const pt of rest) {
          ctx.lineTo(pt.x, pt.y);
        }
      }
      ctx.stroke();
    }
  }, []);

  useEffect(() => {
    const c = canvasRef.current;
    if (!c) return;

    const syncCanvasSize = () => {
      const rect = c.getBoundingClientRect();
      const cssWidth = c.clientWidth || rect.width;
      const cssHeight = c.clientHeight || rect.height;
      if (cssWidth <= 0 || cssHeight <= 0) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const nextWidth = Math.max(1, Math.floor(cssWidth * dpr));
      const nextHeight = Math.max(1, Math.floor(cssHeight * dpr));

      if (c.width !== nextWidth || c.height !== nextHeight || dprRef.current !== dpr) {
        c.width = nextWidth;
        c.height = nextHeight;
        dprRef.current = dpr;
        redrawCanvas(themeRef.current);
      }
    };

    syncCanvasSize();

    if (typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', syncCanvasSize);
      return () => window.removeEventListener('resize', syncCanvasSize);
    }

    const observer = new ResizeObserver(() => {
      syncCanvasSize();
    });
    observer.observe(c);
    return () => observer.disconnect();
  }, [redrawCanvas]);

  useEffect(() => {
    themeRef.current = theme;
    redrawCanvas(theme);
  }, [theme, redrawCanvas]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = PROFILE.email;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    setCopied(true);
    pushToast('Email copied', PROFILE.email);
    window.setTimeout(() => setCopied(false), 2500);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !msg.trim()) return;
    setSent(true);
    pushToast('Inquiry logged', `Thanks ${name.trim()} — ready to connect!`);
    setName('');
    setEmail('');
    setMsg('');
    window.setTimeout(() => setSent(false), 4000);
  };

  return (
    <section
      id="contact"
      className="relative z-10 min-h-[100svh] max-w-[1440px] mx-auto px-5 md:px-10 py-24 flex flex-col justify-between gap-10 perspective-stage"
    >
      <div className="flex flex-wrap items-center gap-4">
        <img
          src="/assets/vishal-avatar.webp"
          alt="Vishal Rathod illustrated avatar"
          className="h-16 w-16 rounded-2xl object-cover border-2 border-[#18B8D8] shadow-xl"
        />
        <div>
          <span className="font-mono text-[11px] tracking-[0.16em] uppercase text-[#18B8D8] block mb-1">
            05 / 05 · CONNECT &amp; SKETCH
          </span>
          <h2 className="text-[clamp(2rem,4.6vw,3.9rem)] font-extrabold tracking-[-0.03em] leading-[0.96]">
            Let’s build clearly.
          </h2>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <motion.div
          initial={{ opacity: 0, x: -38, rotateY: 14 }}
          whileInView={{ opacity: 1, x: 0, rotateY: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={SPRING_SPATIAL}
          className="lg:col-span-5"
        >
          <TiltCard3D
            maxTilt={7}
            className="rounded-3xl border p-6 md:p-8 backdrop-blur-xl shadow-2xl flex flex-col gap-5 h-full"
            style={{
              backgroundColor: 'color-mix(in srgb, var(--surface-elevated) 84%, transparent)',
              borderColor: 'var(--border)',
            }}
          >
            <button
              type="button"
              onClick={handleCopy}
              className="w-full flex items-center justify-between gap-2 rounded-xl border px-4 py-3 text-left hover:border-[#18B8D8]"
              style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
            >
              <span className="font-mono text-xs truncate">{PROFILE.email}</span>
              <span className="inline-flex items-center gap-1.5 font-mono text-[10px] text-[#18B8D8] shrink-0">
                {copied ? <DrawnCheck className="w-4 h-4" color="#10B981" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? 'COPIED' : 'COPY'}
              </span>
            </button>

            <div className="flex flex-wrap gap-3 font-mono text-[11px]" style={{ color: 'var(--muted)' }}>
              <span className="inline-flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5 text-[#18B8D8]" />
                {PROFILE.phone}
              </span>
              <a href={PROFILE.linkedin} target="_blank" rel="noopener noreferrer" className="hover:text-[#18B8D8]">
                LinkedIn ↗
              </a>
              <a href={PROFILE.github} target="_blank" rel="noopener noreferrer" className="hover:text-[#18B8D8]">
                GitHub ↗
              </a>
              <a href={PROFILE.resumeUrl} download className="inline-flex items-center gap-1 hover:text-[#18B8D8]">
                <FileText className="w-3.5 h-3.5" /> Resume
              </a>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3 mt-1">
              <input type="text" required placeholder="Your name" value={name} onChange={(e) => setName(e.target.value)} className="w-full rounded-xl border px-4 py-3 text-sm bg-transparent outline-none focus:border-[#18B8D8]" style={{ borderColor: 'var(--border)' }} />
              <input type="email" required placeholder="Your email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full rounded-xl border px-4 py-3 text-sm bg-transparent outline-none focus:border-[#18B8D8]" style={{ borderColor: 'var(--border)' }} />
              <textarea required rows={3} placeholder="Tell me about the role or product..." value={msg} onChange={(e) => setMsg(e.target.value)} className="w-full rounded-xl border px-4 py-3 text-sm bg-transparent outline-none focus:border-[#18B8D8] resize-none" style={{ borderColor: 'var(--border)' }} />
              <button type="submit" className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#18B8D8] to-[#8B5CF6] text-white font-semibold text-sm py-3.5 shadow-lg shadow-[#18B8D8]/25">
                {sent ? <DrawnCheck className="w-4 h-4" color="#FFFFFF" /> : <Send className="w-4 h-4" />}
                {sent ? 'Sent!' : 'Send Message'}
              </button>
            </form>
          </TiltCard3D>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 38, rotateY: -14 }}
          whileInView={{ opacity: 1, x: 0, rotateY: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={SPRING_SPATIAL}
          className="lg:col-span-7 rounded-3xl border p-5 md:p-6 backdrop-blur-xl flex flex-col gap-4"
          style={{
            backgroundColor: 'color-mix(in srgb, var(--surface-elevated) 84%, transparent)',
            borderColor: 'var(--border)',
          }}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono text-[10px] tracking-[0.14em] uppercase text-[#18B8D8]">
              Interactive Blueprint Sketchpad
            </span>
            <div className="flex items-center gap-2">
              {inks.map((col, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setInk(idx)}
                  aria-label={`Ink ${idx + 1}`}
                  className="h-6 w-6 rounded-full border-2"
                  style={{ backgroundColor: col, borderColor: ink === idx ? '#F5C451' : 'var(--border)' }}
                />
              ))}
              <input type="range" min={1} max={10} value={weight} onChange={(e) => setWeight(Number(e.target.value))} aria-label="Stroke weight" className="w-20 accent-[#18B8D8]" />
              <button
                type="button"
                onClick={() => {
                  strokesRef.current = [];
                  redrawCanvas(themeRef.current);
                }}
                aria-label="Clear sketch"
                className="h-8 w-8 rounded-lg border flex items-center justify-center hover:border-[#18B8D8]"
                style={{ borderColor: 'var(--border)' }}
              >
                <Eraser className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => {
                  const c = canvasRef.current;
                  if (!c || c.width === 0 || c.height === 0) return;

                  const exportCanvas = document.createElement('canvas');
                  exportCanvas.width = c.width;
                  exportCanvas.height = c.height;
                  const exportCtx = exportCanvas.getContext('2d');
                  if (!exportCtx) return;

                  const styles = getComputedStyle(document.documentElement);
                  const bgColor =
                    styles.getPropertyValue('--bg').trim() ||
                    (theme === 'dark' ? '#07080D' : '#F4F5F8');
                  const gridColor =
                    styles.getPropertyValue('--grid').trim() ||
                    (theme === 'dark' ? 'rgba(24, 184, 216, 0.05)' : 'rgba(9, 11, 16, 0.045)');

                  exportCtx.fillStyle = bgColor;
                  exportCtx.fillRect(0, 0, exportCanvas.width, exportCanvas.height);

                  const dpr = dprRef.current || 1;
                  const cssWidth = exportCanvas.width / dpr;
                  const cssHeight = exportCanvas.height / dpr;
                  exportCtx.save();
                  exportCtx.scale(dpr, dpr);
                  exportCtx.fillStyle = gridColor;
                  for (let x = 0; x < cssWidth; x += GRID_STEP_PX) {
                    exportCtx.fillRect(x, 0, 1, cssHeight);
                  }
                  for (let y = 0; y < cssHeight; y += GRID_STEP_PX) {
                    exportCtx.fillRect(0, y, cssWidth, 1);
                  }
                  exportCtx.restore();

                  exportCtx.drawImage(c, 0, 0);

                  const a = document.createElement('a');
                  a.download = 'vishal-spatial-sketch.png';
                  a.href = exportCanvas.toDataURL('image/png');
                  a.click();
                  pushToast('Sketch downloaded', 'Saved as PNG');
                }}
                aria-label="Download sketch PNG"
                className="inline-flex items-center gap-1 h-8 px-2.5 rounded-lg border font-mono text-[10px] hover:border-[#18B8D8]"
                style={{ borderColor: 'var(--border)' }}
              >
                <Download className="w-3.5 h-3.5" /> PNG
              </button>
            </div>
          </div>

          <canvas
            ref={canvasRef}
            onPointerDown={(e) => {
              const ctx = canvasRef.current?.getContext('2d');
              if (!ctx) return;
              e.currentTarget.setPointerCapture(e.pointerId);
              drawing.current = true;
              const r = e.currentTarget.getBoundingClientRect();
              const x = e.clientX - r.left;
              const y = e.clientY - r.top;
              strokesRef.current.push({
                inkIndex: ink,
                weight,
                points: [{ x, y }],
              });
              ctx.strokeStyle = inks[ink] ?? inks[0];
              ctx.lineWidth = weight;
              ctx.lineCap = 'round';
              ctx.lineJoin = 'round';
              ctx.beginPath();
              ctx.moveTo(x, y);
              ctx.lineTo(x, y);
              ctx.stroke();
            }}
            onPointerMove={(e) => {
              if (!drawing.current) return;
              const ctx = canvasRef.current?.getContext('2d');
              if (!ctx) return;
              const r = e.currentTarget.getBoundingClientRect();
              const x = e.clientX - r.left;
              const y = e.clientY - r.top;
              const activeStroke = strokesRef.current[strokesRef.current.length - 1];
              const prev = activeStroke?.points[activeStroke.points.length - 1];
              if (activeStroke) {
                activeStroke.points.push({ x, y });
              }
              ctx.strokeStyle = inks[ink] ?? inks[0];
              ctx.lineWidth = weight;
              ctx.lineCap = 'round';
              ctx.lineJoin = 'round';
              ctx.beginPath();
              if (prev) {
                ctx.moveTo(prev.x, prev.y);
              } else {
                ctx.moveTo(x, y);
              }
              ctx.lineTo(x, y);
              ctx.stroke();
            }}
            onPointerUp={() => { drawing.current = false; }}
            onPointerCancel={() => { drawing.current = false; }}
            className="w-full flex-1 min-h-[290px] rounded-2xl border spatial-grid cursor-crosshair touch-none"
            style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg)' }}
          />
        </motion.div>
      </div>

      <footer className="border-t pt-6 flex flex-wrap items-center justify-between gap-3 font-mono text-[11px]" style={{ borderColor: 'var(--border)', color: 'var(--muted)' }}>
        <span>© {new Date().getFullYear()} Vishal Rathod DesignPortfolio</span>
        <span>Blender 4.5 GLB · Three.js · GSAP · Lenis · Framer Motion</span>
      </footer>
    </section>
  );
};
