import React, { useEffect, useId, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Copy, Download, Eraser, FileText, Phone, Send } from 'lucide-react';
import { PROFILE } from '../data/portfolio';
import { useWalkthrough } from '../context/WalkthroughContext';
import { DrawnCheck, SPRING_SPATIAL, TiltCard3D } from './SpatialPrimitives';

export const ContactBay3D: React.FC = () => {
  const { theme, pushToast } = useWalkthrough();
  const nameId = useId();
  const emailId = useId();
  const messageId = useId();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [msg, setMsg] = useState('');
  const [sent, setSent] = useState(false);
  const [copied, setCopied] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);
  const [ink, setInk] = useState(0);
  const [weight, setWeight] = useState(3);

  const inks = ['#18B8D8', '#8B5CF6', '#F5C451'];

  useEffect(() => {
    const c = canvasRef.current;
    if (!c) return;
    const r = c.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    c.width = Math.max(1, Math.floor(r.width * dpr));
    c.height = Math.max(1, Math.floor(r.height * dpr));
    const ctx = c.getContext('2d');
    if (ctx) {
      ctx.scale(dpr, dpr);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
    }
  }, [theme]);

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
              <div>
                <label htmlFor={nameId} className="text-xs font-medium mb-1.5 block" style={{ color: 'var(--fg)' }}>
                  Name
                </label>
                <input
                  id={nameId}
                  type="text"
                  required
                  autoComplete="name"
                  placeholder="Alex Rivera"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-xl border border-[color:var(--border-control)] focus:border-[color:var(--focus-ring)] px-4 py-3 text-sm bg-transparent"
                />
              </div>
              <div>
                <label htmlFor={emailId} className="text-xs font-medium mb-1.5 block" style={{ color: 'var(--fg)' }}>
                  Email
                </label>
                <input
                  id={emailId}
                  type="email"
                  required
                  autoComplete="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-xl border border-[color:var(--border-control)] focus:border-[color:var(--focus-ring)] px-4 py-3 text-sm bg-transparent"
                />
              </div>
              <div>
                <label htmlFor={messageId} className="text-xs font-medium mb-1.5 block" style={{ color: 'var(--fg)' }}>
                  Message
                </label>
                <textarea
                  id={messageId}
                  required
                  rows={3}
                  placeholder="Role, timeline, or project details..."
                  value={msg}
                  onChange={(e) => setMsg(e.target.value)}
                  className="w-full rounded-xl border border-[color:var(--border-control)] focus:border-[color:var(--focus-ring)] px-4 py-3 text-sm bg-transparent resize-none"
                />
              </div>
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
                  key={col}
                  type="button"
                  onClick={() => setInk(idx)}
                  aria-label={`Ink ${idx + 1}`}
                  className="h-6 w-6 rounded-full border-2"
                  style={{ backgroundColor: col, borderColor: ink === idx ? '#F5C451' : 'var(--border)' }}
                />
              ))}
              <input type="range" min={1} max={10} value={weight} onChange={(e) => setWeight(Number(e.target.value))} aria-label="Stroke weight" className="w-20 accent-[#18B8D8]" />
              <button type="button" onClick={() => canvasRef.current?.getContext('2d')?.clearRect(0, 0, 2000, 2000)} aria-label="Clear sketch" className="h-8 w-8 rounded-lg border flex items-center justify-center hover:border-[#18B8D8]" style={{ borderColor: 'var(--border)' }}>
                <Eraser className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => {
                  const c = canvasRef.current;
                  if (!c) return;
                  const a = document.createElement('a');
                  a.download = 'vishal-spatial-sketch.png';
                  a.href = c.toDataURL('image/png');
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
              ctx.strokeStyle = inks[ink];
              ctx.lineWidth = weight;
              ctx.beginPath();
              ctx.moveTo(e.clientX - r.left, e.clientY - r.top);
            }}
            onPointerMove={(e) => {
              if (!drawing.current) return;
              const ctx = canvasRef.current?.getContext('2d');
              if (!ctx) return;
              const r = e.currentTarget.getBoundingClientRect();
              ctx.lineTo(e.clientX - r.left, e.clientY - r.top);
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
