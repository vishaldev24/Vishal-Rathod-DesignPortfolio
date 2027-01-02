import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  AlertCircle,
  Clock,
  Copy,
  Download,
  Eraser,
  FileText,
  Highlighter,
  Loader2,
  Mail,
  MessageCircle,
  PenTool,
  Phone,
  Send,
  Undo2,
} from 'lucide-react';
import { PROFILE } from '../data/portfolio';
import { useWalkthrough } from '../context/WalkthroughContext';
import { DrawnCheck, SPRING_SPATIAL, TiltCard3D } from './SpatialPrimitives';

const TOPICS = ['Product Design Role', 'Design Systems', 'Concept Collab', 'Quick Chat'];
const FORMSUBMIT_ENDPOINT = `https://formsubmit.co/ajax/${PROFILE.email}`;

type InkKey = 'accent' | 'violet' | 'gold' | 'auto';
type SubmitState = 'idle' | 'sending' | 'sent' | 'fallback';

interface SketchStroke {
  points: Array<{ x: number; y: number }>;
  inkKey: InkKey;
  weight: number;
  tool: 'pen' | 'highlighter';
}

export const ContactBay3D: React.FC = () => {
  const { theme, pushToast, t } = useWalkthrough();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState(TOPICS[0]);
  const [msg, setMsg] = useState('');
  const [submitState, setSubmitState] = useState<SubmitState>('idle');
  const [submitNote, setSubmitNote] = useState('');
  const [lastBrief, setLastBrief] = useState<{
    name: string;
    email: string;
    topic: string;
    msg: string;
  } | null>(null);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [copiedPhone, setCopiedPhone] = useState(false);
  const [istTime, setIstTime] = useState('');
  const mountedRef = useRef(true);
  const submitAbortRef = useRef<AbortController | null>(null);

  // Vector-backed Blueprint Sketchpad state (survives theme switches & resizes intact!)
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const strokesRef = useRef<SketchStroke[]>([]);
  const activeStrokeRef = useRef<SketchStroke | null>(null);
  const drawing = useRef(false);
  const [inkKey, setInkKey] = useState<InkKey>('accent');
  const [weight, setWeight] = useState(3);
  const [tool, setTool] = useState<'pen' | 'highlighter'>('pen');
  const [gridMode, setGridMode] = useState<'lines' | 'dots' | 'clean'>('lines');
  const [strokeCount, setStrokeCount] = useState(0);

  const resolveInkColor = useCallback(
    (key: InkKey) => {
      if (key === 'accent') return theme === 'dark' ? '#2AD1F0' : '#006E8B';
      if (key === 'violet') return theme === 'dark' ? '#B69DFF' : '#6222C4';
      if (key === 'gold') return theme === 'dark' ? '#F8CC5B' : '#8A5A00';
      return theme === 'dark' ? '#F4F6FA' : '#0E1117';
    },
    [theme]
  );

  const inks: Array<{ key: InkKey; label: string; color: string }> = [
    { key: 'accent', label: 'Teal', color: resolveInkColor('accent') },
    { key: 'violet', label: 'Violet', color: resolveInkColor('violet') },
    { key: 'gold', label: 'Gold', color: resolveInkColor('gold') },
    { key: 'auto', label: theme === 'dark' ? 'Paper' : 'Obsidian', color: resolveInkColor('auto') },
  ];

  // Re-render all vector strokes crisply on theme toggle or resize
  const redrawSketchpad = useCallback(() => {
    const c = canvasRef.current;
    if (!c) return;
    const r = c.getBoundingClientRect();
    if (r.width === 0 || r.height === 0) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const targetW = Math.max(1, Math.floor(r.width * dpr));
    const targetH = Math.max(1, Math.floor(r.height * dpr));
    if (c.width !== targetW || c.height !== targetH) {
      c.width = targetW;
      c.height = targetH;
    }

    const ctx = c.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, r.width, r.height);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    const drawOne = (s: SketchStroke) => {
      if (s.points.length === 0) return;
      ctx.globalAlpha = s.tool === 'highlighter' ? 0.34 : 1;
      ctx.strokeStyle = resolveInkColor(s.inkKey);
      ctx.lineWidth = s.tool === 'highlighter' ? s.weight * 3.2 : s.weight;
      ctx.beginPath();
      // Points are normalized [0..1] so drawings survive viewport resize & rotation!
      ctx.moveTo(s.points[0].x * r.width, s.points[0].y * r.height);
      if (s.points.length === 1) {
        ctx.lineTo(s.points[0].x * r.width + 0.1, s.points[0].y * r.height + 0.1);
      } else {
        for (let i = 1; i < s.points.length; i++) {
          ctx.lineTo(s.points[i].x * r.width, s.points[i].y * r.height);
        }
      }
      ctx.stroke();
    };

    for (const st of strokesRef.current) drawOne(st);
    if (activeStrokeRef.current) drawOne(activeStrokeRef.current);
    ctx.globalAlpha = 1;
  }, [resolveInkColor]);

  // Redraw whenever theme changes (keeps user sketch intact & readable!)
  useEffect(() => {
    redrawSketchpad();
  }, [redrawSketchpad]);

  // Abort any pending contact request on unmount
  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      submitAbortRef.current?.abort();
      submitAbortRef.current = null;
    };
  }, []);

  // Redraw cleanly on window resize, mobile orientation flip, or sibling container resize
  useEffect(() => {
    const onResize = () => redrawSketchpad();
    window.addEventListener('resize', onResize, { passive: true });
    const canvas = canvasRef.current;
    let observer: ResizeObserver | null = null;
    if (canvas && typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(() => redrawSketchpad());
      observer.observe(canvas);
    }
    return () => {
      window.removeEventListener('resize', onResize);
      observer?.disconnect();
    };
  }, [redrawSketchpad]);

  // Live Hyderabad IST Clock
  useEffect(() => {
    const update = () => {
      try {
        setIstTime(
          new Intl.DateTimeFormat('en-IN', {
            timeZone: 'Asia/Kolkata',
            hour: '2-digit',
            minute: '2-digit',
            hour12: true,
          }).format(new Date())
        );
      } catch {
        setIstTime('IST');
      }
    };
    update();
    const id = window.setInterval(update, 30000);
    return () => clearInterval(id);
  }, []);

  const copyValue = async (val: string, label: string, kind?: 'email' | 'phone') => {
    try {
      await navigator.clipboard.writeText(val);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = val;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    if (kind === 'email') {
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2400);
    } else if (kind === 'phone') {
      setCopiedPhone(true);
      window.setTimeout(() => setCopiedPhone(false), 2400);
    }
    pushToast(`${label} copied`, val.length > 48 ? `${val.slice(0, 48)}…` : val);
  };

  const formatMailtoUrl = (data: { name: string; email: string; topic: string; msg: string }) => {
    const subject = encodeURIComponent(`[Portfolio Inquiry] ${data.topic} — ${data.name}`);
    const body = encodeURIComponent(
      `Hi Vishal,\n\nName: ${data.name}\nEmail: ${data.email}\nTopic: ${data.topic}\n\n${data.msg}`
    );
    return `mailto:${PROFILE.email}?subject=${subject}&body=${body}`;
  };

  const formatWhatsAppUrl = (data: { name: string; email: string; topic: string; msg: string }) => {
    const phoneDigits = PROFILE.phone.replace(/[^\d]/g, '');
    const text = encodeURIComponent(
      `Hi Vishal — ${data.topic}\nFrom: ${data.name} (${data.email})\n\n${data.msg}`
    );
    return `https://wa.me/${phoneDigits}?text=${text}`;
  };

  const resetSentState = () => {
    if (submitState === 'sent') {
      setSubmitState('idle');
      setSubmitNote('');
    }
  };

  // Real inquiry delivery via FormSubmit AJAX endpoint + honest zero-drop fallback
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      name: name.trim(),
      email: email.trim(),
      topic,
      msg: msg.trim(),
    };
    if (!payload.name || !payload.email || !payload.msg) return;

    submitAbortRef.current?.abort();
    const controller = new AbortController();
    submitAbortRef.current = controller;
    let timedOut = false;
    const timeoutId = window.setTimeout(() => {
      timedOut = true;
      controller.abort();
    }, 12000);

    setLastBrief(payload);
    setSubmitState('sending');
    setSubmitNote('Delivering your inquiry…');

    try {
      const res = await fetch(FORMSUBMIT_ENDPOINT, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          name: payload.name,
          email: payload.email,
          _subject: `[Portfolio] ${payload.topic} — ${payload.name}`,
          _replyto: payload.email,
          topic: payload.topic,
          message: payload.msg,
          _template: 'table',
        }),
        signal: controller.signal,
      });

      const data = await res.json().catch(() => null);
      if (!mountedRef.current) return;
      if (res.ok && data && (data.success === 'true' || data.success === true)) {
        setSubmitState('sent');
        setSubmitNote(`Sent directly to ${PROFILE.email}. I'll reply soon.`);
        pushToast('Inquiry delivered', `${payload.topic} — thanks ${payload.name}!`);
        setName('');
        setEmail('');
        setMsg('');
        return;
      }

      // Honest fallback when FormSubmit needs one-time activation or returns an error
      setSubmitState('fallback');
      setSubmitNote(
        data?.message ||
          'Direct web delivery could not complete right now. Send your pre-filled inquiry via Email or WhatsApp in one tap:'
      );
      pushToast('Send directly via Email/WhatsApp', 'Your message draft is ready below');
    } catch {
      if (!mountedRef.current) return;
      setSubmitState('fallback');
      setSubmitNote(
        timedOut
          ? 'Request timed out. Your message is safe — send it via Email, WhatsApp, or Copy Brief below:'
          : 'Offline or blocked network detected. Your message is safe — send it via Email, WhatsApp, or Copy Brief below:'
      );
      pushToast('Draft saved locally', 'Use Email or WhatsApp to send');
    } finally {
      window.clearTimeout(timeoutId);
      if (submitAbortRef.current === controller) {
        submitAbortRef.current = null;
      }
    }
  };

  const handleUndo = () => {
    if (strokesRef.current.length === 0) return;
    strokesRef.current.pop();
    setStrokeCount(strokesRef.current.length);
    redrawSketchpad();
  };

  const handleClear = () => {
    strokesRef.current = [];
    activeStrokeRef.current = null;
    setStrokeCount(0);
    redrawSketchpad();
  };

  const handleDownloadSketch = () => {
    if (strokesRef.current.length === 0) return;
    const c = canvasRef.current;
    if (!c) return;
    // Composite over theme background so downloaded PNG is readable anywhere
    const exportCanvas = document.createElement('canvas');
    exportCanvas.width = c.width;
    exportCanvas.height = c.height;
    const ectx = exportCanvas.getContext('2d');
    if (ectx) {
      ectx.fillStyle = theme === 'dark' ? '#090B10' : '#F8F9FB';
      ectx.fillRect(0, 0, exportCanvas.width, exportCanvas.height);
      ectx.drawImage(c, 0, 0);
    }
    const a = document.createElement('a');
    a.download = 'vishal-design-sketch.png';
    a.href = exportCanvas.toDataURL('image/png');
    a.click();
    pushToast('Sketch saved', 'Downloaded PNG');
  };

  const gridStyle: React.CSSProperties =
    gridMode === 'dots'
      ? {
          backgroundImage: 'radial-gradient(var(--muted) 1px, transparent 1px)',
          backgroundSize: '24px 24px',
        }
      : {};

  return (
    <section
      id="contact"
      className="relative z-10 min-h-[100svh] max-w-[1440px] mx-auto px-5 md:px-10 py-20 md:py-24 flex flex-col justify-between gap-10 perspective-stage"
    >
      {/* Redesigned Studio Header with live Hyderabad clock + Avatar Badge */}
      <div className="flex flex-wrap items-center justify-between gap-5">
        <div className="flex items-center gap-4">
          <img
            src="/assets/vishal-avatar.webp"
            alt="Vishal Rathod illustrated avatar"
            className="h-14 w-14 sm:h-16 sm:w-16 rounded-2xl object-cover border-2 shadow-xl shrink-0"
            style={{ borderColor: 'var(--accent)' }}
          />
          <div>
            <span
              className="font-mono text-xs font-semibold tracking-[0.14em] uppercase block mb-1"
              style={{ color: 'var(--accent)' }}
            >
              {t.connectEyebrow}
            </span>
            <h2>{t.connectTitle}</h2>
          </div>
        </div>

        <div
          className="inline-flex items-center gap-2.5 rounded-full border px-4 py-2 backdrop-blur-xl font-mono text-xs"
          style={{
            backgroundColor: 'color-mix(in srgb, var(--surface) 84%, transparent)',
            borderColor: 'var(--border)',
            color: 'var(--fg)',
          }}
        >
          <span
            className="h-2 w-2 rounded-full animate-pulse"
            style={{ backgroundColor: 'var(--accent-success)' }}
          />
          <Clock className="w-3.5 h-3.5" style={{ color: 'var(--accent)' }} />
          <span>Hyderabad · {istTime || 'IST'}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-stretch">
        {/* Left: Real Inquiry Contact Console */}
        <motion.div
          initial={{ opacity: 0, x: -32 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={SPRING_SPATIAL}
          className="lg:col-span-5"
        >
          <TiltCard3D
            maxTilt={5}
            className="rounded-3xl border p-5 sm:p-7 backdrop-blur-xl shadow-2xl flex flex-col gap-5 h-full"
            style={{
              backgroundColor: 'color-mix(in srgb, var(--surface-elevated) 92%, transparent)',
              borderColor: 'var(--border)',
            }}
          >
            {/* Copy Email + Copy Phone quick actions */}
            <div className="grid grid-cols-1 gap-2.5">
              <button
                type="button"
                onClick={() => copyValue(PROFILE.email, 'Email', 'email')}
                className="w-full min-h-[44px] flex items-center justify-between gap-2 rounded-xl border px-4 py-2.5 text-left hover:border-[var(--accent)] transition-colors"
                style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
              >
                <span className="font-mono text-xs truncate">{PROFILE.email}</span>
                <span
                  className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold shrink-0"
                  style={{ color: copiedEmail ? 'var(--accent-success)' : 'var(--accent)' }}
                >
                  {copiedEmail ? (
                    <DrawnCheck className="w-4 h-4" color="var(--accent-success)" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                  {copiedEmail ? 'COPIED' : 'COPY'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => copyValue(PROFILE.phone, 'Phone', 'phone')}
                className="w-full min-h-[44px] flex items-center justify-between gap-2 rounded-xl border px-4 py-2.5 text-left hover:border-[var(--accent-violet)] transition-colors"
                style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
              >
                <span className="inline-flex items-center gap-2 font-mono text-xs">
                  <Phone className="w-3.5 h-3.5" style={{ color: 'var(--accent-violet)' }} />
                  {PROFILE.phone}
                </span>
                <span
                  className="font-mono text-[11px] font-semibold"
                  style={{ color: copiedPhone ? 'var(--accent-success)' : 'var(--accent-violet)' }}
                >
                  {copiedPhone ? 'COPIED ✓' : 'COPY'}
                </span>
              </button>
            </div>

            {/* Quick Topic Selector Chips */}
            <div>
              <span
                className="font-mono text-xs tracking-wider uppercase block mb-2"
                style={{ color: 'var(--muted)' }}
              >
                {t.topicPrompt}
              </span>
              <div className="flex flex-wrap gap-2">
                {TOPICS.map((tp) => {
                  const active = topic === tp;
                  return (
                    <button
                      key={tp}
                      type="button"
                      onClick={() => {
                        resetSentState();
                        setTopic(tp);
                      }}
                      className="min-h-[36px] px-3.5 py-1.5 rounded-full border font-mono text-[11px] font-semibold transition-all"
                      style={{
                        borderColor: active ? 'var(--accent)' : 'var(--border)',
                        backgroundColor: active ? 'var(--accent)' : 'transparent',
                        color: active ? 'var(--accent-fg)' : 'var(--muted)',
                      }}
                    >
                      {tp}
                    </button>
                  );
                })}
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3 mt-1">
              <input
                type="text"
                required
                autoComplete="name"
                placeholder={t.namePlaceholder}
                aria-label="Your name"
                value={name}
                onChange={(e) => {
                  resetSentState();
                  setName(e.target.value);
                }}
                className="w-full min-h-[46px] rounded-xl border px-4 py-3 text-sm bg-transparent outline-none focus:border-[var(--accent)]"
                style={{ borderColor: 'var(--border)', color: 'var(--fg)' }}
              />
              <input
                type="email"
                required
                autoComplete="email"
                placeholder={t.emailPlaceholder}
                aria-label="Your email"
                value={email}
                onChange={(e) => {
                  resetSentState();
                  setEmail(e.target.value);
                }}
                className="w-full min-h-[46px] rounded-xl border px-4 py-3 text-sm bg-transparent outline-none focus:border-[var(--accent)]"
                style={{ borderColor: 'var(--border)', color: 'var(--fg)' }}
              />
              <textarea
                required
                rows={3}
                placeholder={t.msgPlaceholder}
                aria-label="Your message"
                value={msg}
                onChange={(e) => {
                  resetSentState();
                  setMsg(e.target.value);
                }}
                className="w-full rounded-xl border px-4 py-3 text-sm bg-transparent outline-none focus:border-[var(--accent)] resize-none"
                style={{ borderColor: 'var(--border)', color: 'var(--fg)' }}
              />

              <motion.button
                type="submit"
                disabled={submitState === 'sending'}
                whileHover={submitState === 'sending' ? undefined : { scale: 1.015 }}
                whileTap={submitState === 'sending' ? undefined : { scale: 0.98 }}
                className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 rounded-full font-semibold text-sm py-3.5 shadow-lg disabled:opacity-75"
                style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-fg)' }}
              >
                {submitState === 'sending' ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : submitState === 'sent' ? (
                  <DrawnCheck className="w-4 h-4" color="var(--accent-fg)" />
                ) : (
                  <Send className="w-4 h-4" />
                )}
                {submitState === 'sending'
                  ? 'Sending…'
                  : submitState === 'sent'
                  ? 'Delivered!'
                  : t.sendMessage}
              </motion.button>
            </form>

            {/* Honest Live Delivery Status + Guaranteed Email/WhatsApp/Copy Fallback */}
            {submitState !== 'idle' && (
              <div
                role="status"
                aria-live="polite"
                className="rounded-2xl border p-3.5 text-xs leading-relaxed flex flex-col gap-3"
                style={{
                  backgroundColor: 'var(--surface)',
                  borderColor:
                    submitState === 'sent'
                      ? 'var(--accent-success)'
                      : submitState === 'fallback'
                      ? 'var(--accent-gold)'
                      : 'var(--border)',
                  color: 'var(--fg)',
                }}
              >
                <div className="flex items-start gap-2">
                  {submitState === 'sent' ? (
                    <DrawnCheck className="w-4 h-4 shrink-0 mt-0.5" color="var(--accent-success)" />
                  ) : submitState === 'fallback' ? (
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" style={{ color: 'var(--accent-gold)' }} />
                  ) : (
                    <Loader2 className="w-4 h-4 shrink-0 mt-0.5 animate-spin" style={{ color: 'var(--accent)' }} />
                  )}
                  <span>{submitNote}</span>
                </div>

                {submitState === 'fallback' && lastBrief && (
                  <div className="flex flex-wrap gap-2">
                    <a
                      href={formatMailtoUrl(lastBrief)}
                      className="inline-flex items-center gap-1.5 min-h-[38px] rounded-full px-3.5 py-1.5 font-semibold"
                      style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-fg)' }}
                    >
                      <Mail className="w-3.5 h-3.5" /> Open Email App
                    </a>
                    <a
                      href={formatWhatsAppUrl(lastBrief)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 min-h-[38px] rounded-full border px-3.5 py-1.5 font-semibold"
                      style={{ borderColor: 'var(--accent-success)', color: 'var(--accent-success)' }}
                    >
                      <MessageCircle className="w-3.5 h-3.5" /> WhatsApp
                    </a>
                    <button
                      type="button"
                      onClick={() =>
                        copyValue(
                          `Name: ${lastBrief.name}\nEmail: ${lastBrief.email}\nTopic: ${lastBrief.topic}\n\n${lastBrief.msg}`,
                          'Inquiry brief'
                        )
                      }
                      className="inline-flex items-center gap-1.5 min-h-[38px] rounded-full border px-3.5 py-1.5 font-semibold"
                      style={{ borderColor: 'var(--border)', color: 'var(--fg)' }}
                    >
                      <Copy className="w-3.5 h-3.5" /> Copy Brief
                    </button>
                  </div>
                )}
              </div>
            )}

            <div
              className="flex flex-wrap gap-4 pt-2 border-t font-mono text-xs"
              style={{ borderColor: 'var(--border)', color: 'var(--muted)' }}
            >
              <a
                href={PROFILE.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[var(--accent)] min-h-[32px] inline-flex items-center"
              >
                LinkedIn ↗
              </a>
              <a
                href={PROFILE.github}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[var(--accent)] min-h-[32px] inline-flex items-center"
              >
                GitHub ↗
              </a>
              <a
                href={PROFILE.resumeUrl}
                download
                className="inline-flex items-center gap-1 hover:text-[var(--accent)] min-h-[32px]"
              >
                <FileText className="w-3.5 h-3.5" /> Resume PDF
              </a>
            </div>
          </TiltCard3D>
        </motion.div>

        {/* Right: Vector-Backed Blueprint Sketchpad (Persists Across Theme Switches & Resizes!) */}
        <motion.div
          initial={{ opacity: 0, x: 32 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={SPRING_SPATIAL}
          className="lg:col-span-7 rounded-3xl border p-5 sm:p-6 backdrop-blur-xl shadow-2xl flex flex-col gap-4"
          style={{
            backgroundColor: 'color-mix(in srgb, var(--surface-elevated) 92%, transparent)',
            borderColor: 'var(--border)',
          }}
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <span
                className="font-mono text-[11px] font-semibold tracking-[0.14em] uppercase block"
                style={{ color: 'var(--accent)' }}
              >
                Studio Blueprint Sketchpad
              </span>
              <p className="text-xs" style={{ color: 'var(--muted)' }}>
                Draw a quick wireframe — strokes stay intact across theme switches.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div
                className="inline-flex rounded-lg border p-0.5"
                style={{ borderColor: 'var(--border)' }}
              >
                {(['lines', 'dots', 'clean'] as const).map((gm) => (
                  <button
                    key={gm}
                    type="button"
                    onClick={() => setGridMode(gm)}
                    className="min-h-[32px] px-2.5 py-1 rounded font-mono text-[10px] font-semibold uppercase"
                    style={{
                      backgroundColor: gridMode === gm ? 'var(--surface)' : 'transparent',
                      color: gridMode === gm ? 'var(--accent)' : 'var(--muted)',
                    }}
                  >
                    {gm}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setTool('pen')}
                aria-label="Pen tool"
                aria-pressed={tool === 'pen'}
                className="h-9 w-9 rounded-lg border flex items-center justify-center"
                style={{
                  borderColor: tool === 'pen' ? 'var(--accent)' : 'var(--border)',
                  color: tool === 'pen' ? 'var(--accent)' : 'var(--muted)',
                }}
              >
                <PenTool className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setTool('highlighter')}
                aria-label="Highlighter tool"
                aria-pressed={tool === 'highlighter'}
                className="h-9 w-9 rounded-lg border flex items-center justify-center"
                style={{
                  borderColor: tool === 'highlighter' ? 'var(--accent-gold)' : 'var(--border)',
                  color: tool === 'highlighter' ? 'var(--accent-gold)' : 'var(--muted)',
                }}
              >
                <Highlighter className="w-4 h-4" />
              </button>

              {inks.map((ink) => (
                <button
                  key={ink.key}
                  type="button"
                  onClick={() => setInkKey(ink.key)}
                  aria-label={`${ink.label} ink`}
                  aria-pressed={inkKey === ink.key}
                  className="h-7 w-7 rounded-full border-2 transition-transform"
                  style={{
                    backgroundColor: ink.color,
                    borderColor: inkKey === ink.key ? 'var(--accent-gold)' : 'var(--border)',
                    transform: inkKey === ink.key ? 'scale(1.16)' : 'scale(1)',
                  }}
                />
              ))}

              <input
                type="range"
                min={1}
                max={12}
                value={weight}
                onChange={(e) => setWeight(Number(e.target.value))}
                aria-label="Stroke weight"
                className="w-16"
                style={{ accentColor: 'var(--accent)' }}
              />

              <button
                type="button"
                onClick={handleUndo}
                disabled={strokeCount === 0}
                aria-label="Undo last stroke"
                className="h-9 w-9 rounded-lg border flex items-center justify-center hover:border-[var(--accent)] disabled:opacity-40"
                style={{ borderColor: 'var(--border)' }}
              >
                <Undo2 className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleClear}
                disabled={strokeCount === 0}
                aria-label="Clear sketch"
                className="h-9 w-9 rounded-lg border flex items-center justify-center hover:border-[var(--accent)] disabled:opacity-40"
                style={{ borderColor: 'var(--border)' }}
              >
                <Eraser className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleDownloadSketch}
                disabled={strokeCount === 0}
                aria-label="Download sketch PNG"
                className="inline-flex items-center gap-1 min-h-[36px] px-3 rounded-lg border font-mono text-[11px] font-semibold hover:border-[var(--accent)] disabled:opacity-40"
                style={{ borderColor: 'var(--border)' }}
              >
                <Download className="w-3.5 h-3.5" /> PNG
              </button>
            </div>
          </div>

          <canvas
            ref={canvasRef}
            role="img"
            aria-label="Interactive blueprint sketchpad"
            onPointerDown={(e) => {
              const r = e.currentTarget.getBoundingClientRect();
              e.currentTarget.setPointerCapture(e.pointerId);
              drawing.current = true;
              activeStrokeRef.current = {
                points: [{ x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height }],
                inkKey,
                weight,
                tool,
              };
              redrawSketchpad();
            }}
            onPointerMove={(e) => {
              if (!drawing.current || !activeStrokeRef.current) return;
              const r = e.currentTarget.getBoundingClientRect();
              activeStrokeRef.current.points.push({
                x: (e.clientX - r.left) / r.width,
                y: (e.clientY - r.top) / r.height,
              });
              redrawSketchpad();
            }}
            onPointerUp={() => {
              if (activeStrokeRef.current) {
                strokesRef.current.push(activeStrokeRef.current);
                activeStrokeRef.current = null;
                setStrokeCount(strokesRef.current.length);
              }
              drawing.current = false;
            }}
            onPointerCancel={() => {
              activeStrokeRef.current = null;
              drawing.current = false;
              redrawSketchpad();
            }}
            className={`w-full flex-1 min-h-[280px] sm:min-h-[320px] rounded-2xl border cursor-crosshair touch-none ${
              gridMode === 'lines' ? 'spatial-grid' : ''
            }`}
            style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg)', ...gridStyle }}
          />
        </motion.div>
      </div>

      <footer
        className="border-t pt-6 pb-2 flex flex-wrap items-center justify-between gap-3 font-mono text-xs"
        style={{ borderColor: 'var(--border)', color: 'var(--muted)' }}
      >
        <span>© {new Date().getFullYear()} Vishal Rathod DesignPortfolio</span>
        <span>Accessible PWA · Token-Driven Paper &amp; Obsidian</span>
      </footer>
    </section>
  );
};
