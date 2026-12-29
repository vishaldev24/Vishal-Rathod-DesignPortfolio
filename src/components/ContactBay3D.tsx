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
  RotateCcw,
  Send,
  Undo2,
} from 'lucide-react';
import { PROFILE } from '../data/portfolio';
import { useWalkthrough } from '../context/WalkthroughContext';
import { DrawnCheck, SPRING_SPATIAL, TiltCard3D } from './SpatialPrimitives';

const TOPICS = ['Product Design Role', 'Design Systems', 'Concept Collab', 'Quick Chat'];

type InkKey = 'accent' | 'violet' | 'gold' | 'auto';
type SubmitStatus = 'idle' | 'submitting' | 'sent' | 'error';

interface FieldErrors {
  name?: string;
  email?: string;
  message?: string;
}

interface SketchStroke {
  points: Array<{ x: number; y: number }>;
  inkKey: InkKey;
  weight: number;
  tool: 'pen' | 'highlighter';
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const MAX_NAME_LENGTH = 120;
const MAX_EMAIL_LENGTH = 254;
const MAX_MESSAGE_LENGTH = 5000;

function validateContactForm(name: string, email: string, message: string): FieldErrors {
  const errors: FieldErrors = {};
  if (!name) {
    errors.name = 'Please enter your name.';
  } else if (name.length > MAX_NAME_LENGTH) {
    errors.name = `Name must be ${MAX_NAME_LENGTH} characters or fewer.`;
  }

  if (!email) {
    errors.email = 'Please enter your email address.';
  } else if (email.length > MAX_EMAIL_LENGTH || !EMAIL_REGEX.test(email)) {
    errors.email = 'Please enter a valid email address.';
  }

  if (!message) {
    errors.message = 'Please enter a message.';
  } else if (message.length > MAX_MESSAGE_LENGTH) {
    errors.message = `Message must be ${MAX_MESSAGE_LENGTH} characters or fewer.`;
  }

  return errors;
}

function buildMailtoHref(name: string, email: string, topic: string, message: string): string {
  const trimmedName = name.trim();
  const trimmedEmail = email.trim();
  const trimmedMsg = message.trim();
  const subject = trimmedName
    ? `[Portfolio Inquiry] ${topic} — ${trimmedName}`
    : `[Portfolio Inquiry] ${topic}`;
  const bodyParts = [
    trimmedMsg,
    trimmedName || trimmedEmail ? '' : null,
    `Topic: ${topic}`,
    trimmedName ? `From: ${trimmedName}` : null,
    trimmedEmail ? `Reply-to: ${trimmedEmail}` : null,
  ].filter((part): part is string => part !== null);
  const body = bodyParts.join('\n').trim().slice(0, 1500);
  return `mailto:${PROFILE.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

function buildWhatsAppHref(name: string, email: string, topic: string, message: string): string {
  const phoneDigits = PROFILE.phone.replace(/[^\d]/g, '');
  const trimmedName = name.trim();
  const trimmedEmail = email.trim();
  const trimmedMsg = message.trim();
  const header = trimmedName
    ? `Hi Vishal — ${topic}\nFrom: ${trimmedName}${trimmedEmail ? ` (${trimmedEmail})` : ''}`
    : `Hi Vishal — ${topic}`;
  const text = `${header}\n\n${trimmedMsg}`.trim().slice(0, 1500);
  return `https://wa.me/${phoneDigits}?text=${encodeURIComponent(text)}`;
}

export const ContactBay3D: React.FC = () => {
  const { theme, pushToast, t } = useWalkthrough();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState(TOPICS[0]);
  const [msg, setMsg] = useState('');
  const [website, setWebsite] = useState('');
  const [status, setStatus] = useState<SubmitStatus>('idle');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [copiedPhone, setCopiedPhone] = useState(false);
  const [istTime, setIstTime] = useState('');

  const sentTimerRef = useRef<number | null>(null);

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

  useEffect(() => {
    return () => {
      if (sentTimerRef.current !== null) {
        window.clearTimeout(sentTimerRef.current);
      }
    };
  }, []);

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

  // Redraw cleanly on window resize / mobile orientation flip
  useEffect(() => {
    const onResize = () => redrawSketchpad();
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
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

  const clearFieldError = (field: keyof FieldErrors) => {
    setFieldErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
    if (status === 'sent') {
      if (sentTimerRef.current !== null) {
        window.clearTimeout(sentTimerRef.current);
        sentTimerRef.current = null;
      }
      setStatus('idle');
    }
  };

  // Real inquiry delivery via first-party Vercel serverless API + honest zero-drop fallback
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (status === 'submitting') return;

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedMsg = msg.trim();

    const validationErrors = validateContactForm(trimmedName, trimmedEmail, trimmedMsg);
    if (Object.keys(validationErrors).length > 0) {
      setFieldErrors(validationErrors);
      setErrorMessage(null);
      setStatus('error');
      return;
    }

    if (sentTimerRef.current !== null) {
      window.clearTimeout(sentTimerRef.current);
      sentTimerRef.current = null;
    }

    setFieldErrors({});
    setErrorMessage(null);
    setStatus('submitting');

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: trimmedName,
          email: trimmedEmail,
          topic,
          message: trimmedMsg,
          website,
        }),
      });

      const payload = (await response.json().catch(() => null)) as {
        error?: string;
        fieldErrors?: FieldErrors;
      } | null;

      if (!response.ok) {
        if (payload?.fieldErrors) {
          setFieldErrors(payload.fieldErrors);
        }
        setErrorMessage(
          payload?.error ||
            'Could not send your message right now. Please try again or email directly.'
        );
        setStatus('error');
        return;
      }

      setStatus('sent');
      setErrorMessage(null);
      setFieldErrors({});
      pushToast('Message sent', `${topic} — thanks ${trimmedName}, your inquiry was delivered!`);
      setName('');
      setEmail('');
      setMsg('');
      setWebsite('');
      sentTimerRef.current = window.setTimeout(() => {
        setStatus('idle');
        sentTimerRef.current = null;
      }, 4000);
    } catch {
      setErrorMessage(
        'Network error — could not reach the server. Please try again or email directly.'
      );
      setStatus('error');
    }
  };

  const isSubmitting = status === 'submitting';
  const isSent = status === 'sent';
  const mailtoHref = buildMailtoHref(name, email, topic, msg);
  const whatsAppHref = buildWhatsAppHref(name, email, topic, msg);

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
                      onClick={() => setTopic(tp)}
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

            <form onSubmit={handleSubmit} noValidate className="space-y-3 mt-1">
              {/* Honeypot spam trap — hidden from human visitors and assistive technology */}
              <div
                aria-hidden="true"
                className="absolute -left-[9999px] h-0 w-0 overflow-hidden opacity-0 pointer-events-none"
              >
                <label htmlFor="contact-website">Website</label>
                <input
                  id="contact-website"
                  name="website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                />
              </div>

              <div>
                <input
                  type="text"
                  name="name"
                  required
                  autoComplete="name"
                  placeholder={t.namePlaceholder}
                  aria-label="Your name"
                  value={name}
                  disabled={isSubmitting}
                  aria-invalid={Boolean(fieldErrors.name)}
                  aria-describedby={fieldErrors.name ? 'contact-name-error' : undefined}
                  onChange={(e) => {
                    setName(e.target.value);
                    clearFieldError('name');
                  }}
                  className="w-full min-h-[46px] rounded-xl border px-4 py-3 text-sm bg-transparent outline-none focus:border-[var(--accent)] disabled:opacity-60"
                  style={{
                    borderColor: fieldErrors.name ? '#EF4444' : 'var(--border)',
                    color: 'var(--fg)',
                  }}
                />
                {fieldErrors.name && (
                  <p
                    id="contact-name-error"
                    className="mt-1 text-xs font-medium"
                    style={{ color: theme === 'dark' ? '#F87171' : '#B91C1C' }}
                  >
                    {fieldErrors.name}
                  </p>
                )}
              </div>

              <div>
                <input
                  type="email"
                  name="email"
                  required
                  autoComplete="email"
                  placeholder={t.emailPlaceholder}
                  aria-label="Your email"
                  value={email}
                  disabled={isSubmitting}
                  aria-invalid={Boolean(fieldErrors.email)}
                  aria-describedby={fieldErrors.email ? 'contact-email-error' : undefined}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    clearFieldError('email');
                  }}
                  className="w-full min-h-[46px] rounded-xl border px-4 py-3 text-sm bg-transparent outline-none focus:border-[var(--accent)] disabled:opacity-60"
                  style={{
                    borderColor: fieldErrors.email ? '#EF4444' : 'var(--border)',
                    color: 'var(--fg)',
                  }}
                />
                {fieldErrors.email && (
                  <p
                    id="contact-email-error"
                    className="mt-1 text-xs font-medium"
                    style={{ color: theme === 'dark' ? '#F87171' : '#B91C1C' }}
                  >
                    {fieldErrors.email}
                  </p>
                )}
              </div>

              <div>
                <textarea
                  name="message"
                  required
                  rows={3}
                  placeholder={t.msgPlaceholder}
                  aria-label="Your message"
                  value={msg}
                  disabled={isSubmitting}
                  aria-invalid={Boolean(fieldErrors.message)}
                  aria-describedby={fieldErrors.message ? 'contact-message-error' : undefined}
                  onChange={(e) => {
                    setMsg(e.target.value);
                    clearFieldError('message');
                  }}
                  className="w-full rounded-xl border px-4 py-3 text-sm bg-transparent outline-none focus:border-[var(--accent)] resize-none disabled:opacity-60"
                  style={{
                    borderColor: fieldErrors.message ? '#EF4444' : 'var(--border)',
                    color: 'var(--fg)',
                  }}
                />
                {fieldErrors.message && (
                  <p
                    id="contact-message-error"
                    className="mt-1 text-xs font-medium"
                    style={{ color: theme === 'dark' ? '#F87171' : '#B91C1C' }}
                  >
                    {fieldErrors.message}
                  </p>
                )}
              </div>

              {status === 'error' && errorMessage && (
                <div
                  role="alert"
                  aria-live="assertive"
                  className="rounded-2xl border border-red-500/40 bg-red-500/10 p-3.5 text-xs space-y-2.5"
                >
                  <div
                    className="flex items-start gap-2 font-medium"
                    style={{ color: theme === 'dark' ? '#F87171' : '#B91C1C' }}
                  >
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <p className="leading-relaxed">{errorMessage}</p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 pt-0.5">
                    <a
                      href={mailtoHref}
                      className="inline-flex items-center gap-1.5 min-h-[36px] rounded-full px-3.5 py-1.5 font-semibold"
                      style={{
                        backgroundColor: 'var(--accent)',
                        color: 'var(--accent-fg)',
                      }}
                    >
                      <Mail className="w-3.5 h-3.5" />
                      Email {PROFILE.email}
                    </a>
                    <a
                      href={whatsAppHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 min-h-[36px] rounded-full border px-3.5 py-1.5 font-semibold"
                      style={{
                        borderColor: 'var(--accent-success)',
                        color: 'var(--accent-success)',
                      }}
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      WhatsApp
                    </a>
                    <button
                      type="button"
                      onClick={() =>
                        copyValue(
                          `Name: ${name.trim()}\nEmail: ${email.trim()}\nTopic: ${topic}\n\n${msg.trim()}`,
                          'Inquiry brief'
                        )
                      }
                      className="inline-flex items-center gap-1.5 min-h-[36px] rounded-full border px-3.5 py-1.5 font-semibold"
                      style={{
                        backgroundColor: 'var(--surface)',
                        borderColor: 'var(--border)',
                        color: 'var(--fg)',
                      }}
                    >
                      <Copy className="w-3.5 h-3.5" />
                      Copy Brief
                    </button>
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="inline-flex items-center gap-1.5 min-h-[36px] rounded-full border px-3.5 py-1.5 font-semibold hover:border-[var(--accent)] transition-colors disabled:opacity-60"
                      style={{
                        backgroundColor: 'var(--surface)',
                        borderColor: 'var(--border)',
                        color: 'var(--fg)',
                      }}
                    >
                      <RotateCcw className="w-3.5 h-3.5" style={{ color: 'var(--accent)' }} />
                      Retry
                    </button>
                  </div>
                </div>
              )}

              <motion.button
                type="submit"
                disabled={isSubmitting}
                aria-busy={isSubmitting}
                whileHover={isSubmitting ? undefined : { scale: 1.015 }}
                whileTap={isSubmitting ? undefined : { scale: 0.98 }}
                className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 rounded-full font-semibold text-sm py-3.5 shadow-lg disabled:opacity-60 disabled:cursor-not-allowed transition-opacity"
                style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-fg)' }}
              >
                {isSubmitting ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : isSent ? (
                  <DrawnCheck className="w-4 h-4" color="var(--accent-fg)" />
                ) : (
                  <Send className="w-4 h-4" />
                )}
                {isSubmitting ? 'Sending...' : isSent ? 'Sent!' : t.sendMessage}
              </motion.button>
            </form>

            {/* Live Delivery Confirmation Banner */}
            {isSent && (
              <div
                role="status"
                aria-live="polite"
                className="rounded-2xl border p-3.5 text-xs leading-relaxed flex items-start gap-2"
                style={{
                  backgroundColor: 'var(--surface)',
                  borderColor: 'var(--accent-success)',
                  color: 'var(--fg)',
                }}
              >
                <DrawnCheck className="w-4 h-4 shrink-0 mt-0.5" color="var(--accent-success)" />
                <span>Sent directly to {PROFILE.email}. I&apos;ll reply soon.</span>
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
                aria-label="Download sketch PNG"
                className="inline-flex items-center gap-1 min-h-[36px] px-3 rounded-lg border font-mono text-[11px] font-semibold hover:border-[var(--accent)]"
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
