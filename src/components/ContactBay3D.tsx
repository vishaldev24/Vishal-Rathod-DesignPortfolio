import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  AlertCircle,
  Clock,
  Copy,
  FileText,
  Loader2,
  Mail,
  MessageCircle,
  Phone,
  Send,
} from 'lucide-react';
import { PROFILE } from '../data/portfolio';
import { useWalkthrough } from '../context/WalkthroughContext';
import { DrawnCheck, SPRING_SPATIAL, TiltCard3D } from './SpatialPrimitives';

const TOPICS = ['Product Design Role', 'Design Systems', 'Concept Collab', 'Quick Chat'];
const FORMSUBMIT_ENDPOINT = `https://formsubmit.co/ajax/${PROFILE.email}`;

type SubmitState = 'idle' | 'sending' | 'sent' | 'fallback';

export const ContactBay3D: React.FC = () => {
  const { pushToast, t } = useWalkthrough();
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

  // Abort any pending contact request on unmount
  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      submitAbortRef.current?.abort();
      submitAbortRef.current = null;
    };
  }, []);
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

  return (
    <section
      id="contact"
      className="relative z-10 max-w-[1440px] mx-auto px-5 md:px-10 py-20 md:py-24 flex flex-col justify-between gap-10 perspective-stage"
    >
      {/* Header with live Hyderabad clock + Avatar Badge */}
      <div className="flex flex-wrap items-center justify-between gap-5">
        <div className="flex items-center gap-4">
          <img
            src="/assets/vishal-avatar.webp"
            alt="Vishal Rathod illustrated avatar"
            width={64}
            height={64}
            loading="lazy"
            decoding="async"
            className="h-14 w-14 sm:h-16 sm:w-16 rounded-2xl object-cover border-2 shadow-lg shrink-0"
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

      {/* Focused 2-Column Editorial Contact Layout (Sketchpad removed for clarity & speed) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-stretch">
        {/* Left: Direct Channels, Availability & Links */}
        <motion.div
          initial={{ opacity: 0, x: -24 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={SPRING_SPATIAL}
          className="lg:col-span-5"
        >
          <TiltCard3D
            maxTilt={5}
            className="rounded-3xl border p-6 sm:p-8 backdrop-blur-xl shadow-2xl flex flex-col justify-between gap-6 h-full"
            style={{
              backgroundColor: 'color-mix(in srgb, var(--surface-elevated) 92%, transparent)',
              borderColor: 'var(--border)',
            }}
          >
            <div className="flex flex-col gap-4">
              <div>
                <span
                  className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] block mb-2"
                  style={{ color: 'var(--accent)' }}
                >
                  Direct Channels
                </span>
                <h3 className="text-2xl mb-2">Open for Product Design &amp; UI/UX roles</h3>
                <p className="text-sm leading-relaxed" style={{ color: 'var(--muted)' }}>
                  Available immediately for onsite (Hyderabad), hybrid, or remote teams. Reach out directly or send a quick brief using the form.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => copyValue(PROFILE.email, 'Email', 'email')}
                  className="w-full min-h-[48px] flex items-center justify-between gap-2 rounded-xl border px-4 py-3 text-left hover:border-[var(--accent)] transition-colors"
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
                  className="w-full min-h-[48px] flex items-center justify-between gap-2 rounded-xl border px-4 py-3 text-left hover:border-[var(--accent-violet)] transition-colors"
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
            </div>

            <div
              className="flex flex-wrap gap-3 pt-4 border-t font-mono text-xs"
              style={{ borderColor: 'var(--border)', color: 'var(--muted)' }}
            >
              <a
                href={PROFILE.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 min-h-[40px] rounded-full border px-4 py-2 font-semibold hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors"
                style={{ borderColor: 'var(--border)', backgroundColor: 'var(--surface)' }}
              >
                LinkedIn ↗
              </a>
              <a
                href={PROFILE.github}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 min-h-[40px] rounded-full border px-4 py-2 font-semibold hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors"
                style={{ borderColor: 'var(--border)', backgroundColor: 'var(--surface)' }}
              >
                GitHub ↗
              </a>
              <a
                href={PROFILE.resumeUrl}
                download
                className="inline-flex items-center gap-1.5 min-h-[40px] rounded-full border px-4 py-2 font-semibold hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors"
                style={{ borderColor: 'var(--border)', backgroundColor: 'var(--surface)' }}
              >
                <FileText className="w-3.5 h-3.5" /> Resume PDF
              </a>
            </div>
          </TiltCard3D>
        </motion.div>

        {/* Right: Real Inquiry Form */}
        <motion.div
          initial={{ opacity: 0, x: 24 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={SPRING_SPATIAL}
          className="lg:col-span-7 rounded-3xl border p-6 sm:p-8 backdrop-blur-xl shadow-2xl flex flex-col gap-5"
          style={{
            backgroundColor: 'color-mix(in srgb, var(--surface-elevated) 92%, transparent)',
            borderColor: 'var(--border)',
          }}
        >
          <div>
            <span
              className="font-mono text-[11px] font-semibold tracking-[0.14em] uppercase block mb-2"
              style={{ color: 'var(--accent)' }}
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
                    className="min-h-[38px] px-4 py-1.5 rounded-full border font-mono text-[11px] font-semibold transition-all"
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

          <form onSubmit={handleSubmit} className="space-y-3.5 flex-1 flex flex-col">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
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
                className="w-full min-h-[48px] rounded-xl border px-4 py-3 text-sm bg-transparent outline-none focus:border-[var(--accent)]"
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
                className="w-full min-h-[48px] rounded-xl border px-4 py-3 text-sm bg-transparent outline-none focus:border-[var(--accent)]"
                style={{ borderColor: 'var(--border)', color: 'var(--fg)' }}
              />
            </div>

            <textarea
              required
              rows={5}
              placeholder={t.msgPlaceholder}
              aria-label="Your message"
              value={msg}
              onChange={(e) => {
                resetSentState();
                setMsg(e.target.value);
              }}
              className="w-full flex-1 min-h-[140px] rounded-xl border px-4 py-3 text-sm bg-transparent outline-none focus:border-[var(--accent)] resize-y"
              style={{ borderColor: 'var(--border)', color: 'var(--fg)' }}
            />

            <motion.button
              type="submit"
              disabled={submitState === 'sending'}
              whileHover={submitState === 'sending' ? undefined : { scale: 1.01 }}
              whileTap={submitState === 'sending' ? undefined : { scale: 0.985 }}
              className="w-full min-h-[50px] inline-flex items-center justify-center gap-2 rounded-full font-semibold text-sm py-3.5 shadow-lg disabled:opacity-75"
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

          {submitState !== 'idle' && (
            <div
              role="status"
              aria-live="polite"
              className="rounded-2xl border p-4 text-xs leading-relaxed flex flex-col gap-3"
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
                    className="inline-flex items-center gap-1.5 min-h-[40px] rounded-full px-4 py-1.5 font-semibold"
                    style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-fg)' }}
                  >
                    <Mail className="w-3.5 h-3.5" /> Open Email App
                  </a>
                  <a
                    href={formatWhatsAppUrl(lastBrief)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 min-h-[40px] rounded-full border px-4 py-1.5 font-semibold"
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
                    className="inline-flex items-center gap-1.5 min-h-[40px] rounded-full border px-4 py-1.5 font-semibold"
                    style={{ borderColor: 'var(--border)', color: 'var(--fg)' }}
                  >
                    <Copy className="w-3.5 h-3.5" /> Copy Brief
                  </button>
                </div>
              )}
            </div>
          )}
        </motion.div>
      </div>

      <footer
        className="border-t pt-6 pb-2 flex flex-wrap items-center justify-between gap-3 font-mono text-xs"
        style={{ borderColor: 'var(--border)', color: 'var(--muted)' }}
      >
        <span>© {new Date().getFullYear()} Vishal Rathod DesignPortfolio</span>
        <span>Accessible PWA · Paper &amp; Obsidian</span>
      </footer>
    </section>
  );
};
