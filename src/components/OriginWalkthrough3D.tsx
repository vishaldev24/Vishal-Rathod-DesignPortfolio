import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { ORIGIN_STOPS } from '../data/portfolio';
import { useWalkthrough } from '../context/WalkthroughContext';
import { SPRING_SPATIAL, TiltCard3D } from './SpatialPrimitives';

export const OriginWalkthrough3D: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const { isMobile, reducedMotion, textScale, t } = useWalkthrough();

  // Lazily load GSAP + ScrollTrigger ONLY on desktop (mobile stays native 120Hz & zero GSAP payload!)
  useEffect(() => {
    const sec = sectionRef.current;
    const track = trackRef.current;
    if (!sec || !track || isMobile || reducedMotion) return;

    let cancelled = false;
    let revertFn: (() => void) | null = null;

    Promise.all([import('gsap'), import('gsap/ScrollTrigger')]).then(
      ([{ default: gsap }, { ScrollTrigger }]) => {
        if (cancelled) return;
        gsap.registerPlugin(ScrollTrigger);

        const ctx = gsap.context(() => {
          const dist = () => Math.max(0, track.scrollWidth - window.innerWidth + 120);

          gsap.to(track, {
            x: () => -dist(),
            ease: 'none',
            scrollTrigger: {
              trigger: sec,
              start: 'top top',
              end: () => `+=${Math.max(1400, dist() + 420)}`,
              pin: true,
              scrub: 0.45,
              invalidateOnRefresh: true,
            },
          });

          const cards = gsap.utils.toArray<HTMLElement>('.origin-3d-card');
          cards.forEach((card, i) => {
            const availableHeadroom = Math.max(0, (window.innerHeight - card.offsetHeight) * 0.25);
            const maxSwing = Math.min(48, Math.max(0, Math.round(availableHeadroom)));
            const ySwing = i % 2 === 0 ? maxSwing : -maxSwing;
            gsap.fromTo(
              card,
              { y: ySwing, rotateY: 18, rotateZ: i % 2 === 0 ? -2 : 2, scale: 0.95 },
              {
                y: -ySwing,
                rotateY: -18,
                rotateZ: i % 2 === 0 ? 2 : -2,
                scale: 1,
                ease: 'none',
                scrollTrigger: {
                  trigger: sec,
                  start: 'top top',
                  end: () => `+=${Math.max(1400, dist() + 420)}`,
                  scrub: 0.55,
                  invalidateOnRefresh: true,
                },
              }
            );
          });
        }, sec);

        revertFn = () => ctx.revert();
      }
    );

    return () => {
      cancelled = true;
      revertFn?.();
    };
  }, [isMobile, reducedMotion, textScale]);

  return (
    <section
      id="origin"
      ref={sectionRef}
      className="relative z-10 min-h-[100svh] flex flex-col justify-center py-14 md:py-20 overflow-x-clip perspective-stage"
    >
      <div className="max-w-[1440px] w-full mx-auto px-5 md:px-10 mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <span
            className="font-mono text-xs font-semibold tracking-[0.14em] uppercase block mb-2"
            style={{ color: 'var(--accent)' }}
          >
            02 / 05 · 360° WALKTHROUGH
          </span>
          <h2>{t.originTitle}</h2>
        </div>

        <p className="text-[15px] max-w-[400px] leading-relaxed" style={{ color: 'var(--muted)' }}>
          {t.originSub}
        </p>
      </div>

      <div
        ref={trackRef}
        className={
          isMobile
            ? 'px-5 flex flex-col gap-5 max-w-[680px] mx-auto w-full'
            : 'flex items-stretch gap-10 px-12 w-max preserve-3d py-8'
        }
      >
        {ORIGIN_STOPS.map((stop, idx) => {
          const accent =
            idx === 0
              ? 'var(--accent)'
              : idx === 1
              ? 'var(--accent-violet)'
              : idx === 2
              ? 'var(--accent-gold)'
              : 'var(--accent-success)';
          return (
            <motion.div
              key={stop.id}
              initial={isMobile ? { opacity: 0, y: 18 } : undefined}
              whileInView={isMobile ? { opacity: 1, y: 0 } : undefined}
              viewport={{ once: true, amount: 0.2 }}
              transition={SPRING_SPATIAL}
              className={`origin-3d-card ${isMobile ? 'w-full' : 'w-[min(26rem,56vw)] shrink-0'} min-h-[18rem] flex flex-col`}
            >
              <TiltCard3D
                maxTilt={isMobile ? 0 : 10}
                className="rounded-3xl border p-5 sm:p-7 shadow-xl flex-1 min-h-full flex flex-col justify-between gap-5"
                style={{
                  backgroundColor: 'var(--surface-elevated)',
                  borderColor: 'var(--border)',
                }}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span
                    className="font-mono text-[11px] font-semibold tracking-[0.14em] px-3 py-1 rounded-full border"
                    style={{ borderColor: accent, color: accent }}
                  >
                    {stop.index} · {stop.period}
                  </span>
                  <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: accent }} />
                </div>

                <div className="min-w-0">
                  <div className="text-[clamp(1.25rem,6vw,1.875rem)] font-extrabold tracking-tight mb-2 break-words" style={{ color: accent }}>
                    {stop.metric}
                  </div>
                  <h3 className="text-xl sm:text-2xl font-bold tracking-tight break-words">{stop.title}</h3>
                  <p className="font-mono text-[11px] mt-1 mb-3 break-words" style={{ color: 'var(--muted)' }}>
                    {stop.subtitle}
                  </p>
                  <p className="text-sm leading-relaxed break-words" style={{ color: 'var(--muted)' }}>
                    {stop.detail}
                  </p>
                </div>
              </TiltCard3D>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
};
