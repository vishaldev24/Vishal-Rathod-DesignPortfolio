import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  AlertCircle,
  Copy,
  Download,
  Eraser,
  FileText,
  Loader2,
  Mail,
  Phone,
  RotateCcw,
  Send,
} from 'lucide-react';
import { PROFILE } from '../data/portfolio';
import { useWalkthrough } from '../context/WalkthroughContext';
import { DrawnCheck, SPRING_SPATIAL, TiltCard3D } from './SpatialPrimitives';

type SubmitStatus = 'idle' | 'submitting' | 'sent' | 'error';

interface FieldErrors {
  name?: string;
  email?: string;
  message?: string;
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

function buildMailtoHref(name: string, email: string, message: string): string {
  const trimmedName = name.trim();
  const trimmedEmail = email.trim();
  const trimmedMsg = message.trim();
  const subject = trimmedName
    ? `Portfolio inquiry from ${trimmedName}`
    : 'Portfolio inquiry';
  const bodyParts = [
    trimmedMsg,
    trimmedName || trimmedEmail ? '' : null,
    trimmedName ? `From: ${trimmedName}` : null,
    trimmedEmail ? `Reply-to: ${trimmedEmail}` : null,
  ].filter((part): part is string => part !== null);
  const body = bodyParts.join('\n').trim().slice(0, 1500);
  return `mailto:${PROFILE.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export const ContactBay3D: React.FC = () => {
  const { theme, pushToast } = useWalkthrough();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [msg, setMsg] = useState('');
  const [website, setWebsite] = useState('');
  const [status, setStatus] = useState<SubmitStatus>('idle');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [copied, setCopied] = useState(false);

  const sentTimerRef = useRef<number | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);
  const [ink, setInk] = useState(0);
  const [weight, setWeight] = useState(3);

  const inks = ['#18B8D8', '#8B5CF6', '#F5C451'];

  useEffect(() => {
    return () => {
      if (sentTimerRef.current !== null) {
        window.clearTimeout(sentTimerRef.current);
      }
    };
  }, []);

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
      pushToast('Message sent', `Thanks ${trimmedName} — your inquiry was delivered!`);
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
  const mailtoHref = buildMailtoHref(name, email, msg);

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
                  placeholder="Your name"
                  value={name}
                  disabled={isSubmitting}
                  aria-invalid={Boolean(fieldErrors.name)}
                  aria-describedby={fieldErrors.name ? 'contact-name-error' : undefined}
                  onChange={(e) => {
                    setName(e.target.value);
                    clearFieldError('name');
                  }}
                  className="w-full rounded-xl border px-4 py-3 text-sm bg-transparent outline-none focus:border-[#18B8D8] disabled:opacity-60"
                  style={{ borderColor: fieldErrors.name ? '#EF4444' : 'var(--border)' }}
                />
                {fieldErrors.name && (
                  <p id="contact-name-error" className="mt-1 text-xs text-red-400">
                    {fieldErrors.name}
                  </p>
                )}
              </div>

              <div>
                <input
                  type="email"
                  name="email"
                  required
                  placeholder="Your email"
                  value={email}
                  disabled={isSubmitting}
                  aria-invalid={Boolean(fieldErrors.email)}
                  aria-describedby={fieldErrors.email ? 'contact-email-error' : undefined}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    clearFieldError('email');
                  }}
                  className="w-full rounded-xl border px-4 py-3 text-sm bg-transparent outline-none focus:border-[#18B8D8] disabled:opacity-60"
                  style={{ borderColor: fieldErrors.email ? '#EF4444' : 'var(--border)' }}
                />
                {fieldErrors.email && (
                  <p id="contact-email-error" className="mt-1 text-xs text-red-400">
                    {fieldErrors.email}
                  </p>
                )}
              </div>

              <div>
                <textarea
                  name="message"
                  required
                  rows={3}
                  placeholder="Tell me about the role or product..."
                  value={msg}
                  disabled={isSubmitting}
                  aria-invalid={Boolean(fieldErrors.message)}
                  aria-describedby={fieldErrors.message ? 'contact-message-error' : undefined}
                  onChange={(e) => {
                    setMsg(e.target.value);
                    clearFieldError('message');
                  }}
                  className="w-full rounded-xl border px-4 py-3 text-sm bg-transparent outline-none focus:border-[#18B8D8] resize-none disabled:opacity-60"
                  style={{ borderColor: fieldErrors.message ? '#EF4444' : 'var(--border)' }}
                />
                {fieldErrors.message && (
                  <p id="contact-message-error" className="mt-1 text-xs text-red-400">
                    {fieldErrors.message}
                  </p>
                )}
              </div>

              {status === 'error' && errorMessage && (
                <div
                  role="alert"
                  aria-live="assertive"
                  className="rounded-xl border border-red-500/40 bg-red-500/10 p-3.5 text-xs space-y-2.5"
                >
                  <div className="flex items-start gap-2 text-red-400">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <p className="leading-relaxed">{errorMessage}</p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 pt-0.5">
                    <a
                      href={mailtoHref}
                      className="inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 font-mono text-[11px] hover:border-[#18B8D8] transition-colors"
                      style={{
                        backgroundColor: 'var(--surface)',
                        borderColor: 'var(--border)',
                      }}
                    >
                      <Mail className="w-3.5 h-3.5 text-[#18B8D8]" />
                      Email {PROFILE.email}
                    </a>
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 font-mono text-[11px] hover:border-[#18B8D8] transition-colors disabled:opacity-60"
                      style={{
                        backgroundColor: 'var(--surface)',
                        borderColor: 'var(--border)',
                      }}
                    >
                      <RotateCcw className="w-3.5 h-3.5 text-[#18B8D8]" />
                      Retry
                    </button>
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                aria-busy={isSubmitting}
                className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#18B8D8] to-[#8B5CF6] text-white font-semibold text-sm py-3.5 shadow-lg shadow-[#18B8D8]/25 disabled:opacity-60 disabled:cursor-not-allowed transition-opacity"
              >
                {isSubmitting ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : isSent ? (
                  <DrawnCheck className="w-4 h-4" color="#FFFFFF" />
                ) : (
                  <Send className="w-4 h-4" />
                )}
                {isSubmitting ? 'Sending...' : isSent ? 'Sent!' : 'Send Message'}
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
