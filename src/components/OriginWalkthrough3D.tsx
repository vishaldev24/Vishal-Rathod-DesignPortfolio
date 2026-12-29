import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { motion } from 'framer-motion';
import { ORIGIN_STOPS } from '../data/portfolio';
import { useWalkthrough } from '../context/WalkthroughContext';
import { SPRING_SPATIAL, TiltCard3D } from './SpatialPrimitives';

gsap.registerPlugin(ScrollTrigger);

export const OriginWalkthrough3D: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const { isMobile, reducedMotion } = useWalkthrough();

  useEffect(() => {
    const sec = sectionRef.current;
    const track = trackRef.current;
    if (!sec || !track || isMobile || reducedMotion) return;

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
        const ySwing = i % 2 === 0 ? 52 : -52;
        gsap.fromTo(
          card,
          { y: ySwing, rotateY: 22, rotateZ: i % 2 === 0 ? -2.5 : 2.5, scale: 0.94 },
          {
            y: -ySwing,
            rotateY: -22,
            rotateZ: i % 2 === 0 ? 2.5 : -2.5,
            scale: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: sec,
              start: 'top top',
              end: () => `+=${Math.max(1400, dist() + 420)}`,
              scrub: 0.55,
            },
          }
        );
      });
    }, sec);

    return () => ctx.revert();
  }, [isMobile, reducedMotion]);

  return (
    <section
      id="origin"
      ref={sectionRef}
      className="relative z-10 min-h-[100svh] flex flex-col justify-center py-24 overflow-hidden perspective-stage"
    >
      <div className="max-w-[1440px] w-full mx-auto px-5 md:px-10 mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="font-mono text-[11px] tracking-[0.16em] uppercase text-[#18B8D8] block mb-2">
            02 / 05 · 360° ORIGIN WALKTHROUGH
          </span>
          <h2 className="text-[clamp(2.2rem,5vw,4.4rem)] font-extrabold tracking-[-0.03em] leading-[0.95]">
            Quality Systems →<br />
            Digital Products
          </h2>
        </div>

        <p className="text-sm max-w-[380px]" style={{ color: 'var(--muted)' }}>
          {isMobile
            ? 'Scroll down through all four chapters from civil engineering & QA leadership into product design.'
            : 'Scroll to glide left-to-right and up-and-down through 3D space across every career milestone →'}
        </p>
      </div>

      <div
        ref={trackRef}
        className={
          isMobile
            ? 'px-5 flex flex-col gap-6 max-w-[680px] mx-auto w-full'
            : 'flex items-center gap-10 px-12 w-max preserve-3d py-14'
        }
      >
        {ORIGIN_STOPS.map((stop, idx) => {
          const accent =
            idx === 0 ? '#18B8D8' : idx === 1 ? '#8B5CF6' : idx === 2 ? '#F5C451' : '#10B981';
          return (
            <motion.div
              key={stop.id}
              initial={isMobile ? { opacity: 0, x: idx % 2 === 0 ? -32 : 32 } : undefined}
              whileInView={isMobile ? { opacity: 1, x: 0 } : undefined}
              viewport={{ once: true, amount: 0.25 }}
              transition={SPRING_SPATIAL}
              className={`origin-3d-card ${isMobile ? 'w-full' : 'w-[410px] shrink-0'}`}
            >
              <TiltCard3D
                maxTilt={12}
                className="rounded-3xl border p-7 backdrop-blur-xl shadow-2xl h-full flex flex-col justify-between gap-5"
                style={{
                  backgroundColor: 'color-mix(in srgb, var(--surface-elevated) 84%, transparent)',
                  borderColor: 'var(--border)',
                }}
              >
                <div className="flex items-center justify-between">
                  <span
                    className="font-mono text-[11px] font-semibold tracking-[0.14em] px-3 py-1 rounded-full border"
                    style={{ borderColor: accent, color: accent }}
                  >
                    {stop.index} · {stop.period}
                  </span>
                  <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: accent }} />
                </div>

                <div>
                  <div
                    className="text-3xl font-extrabold tracking-tight mb-2"
                    style={{ color: accent }}
                  >
                    {stop.metric}
                  </div>
                  <h3 className="text-2xl font-bold tracking-tight">{stop.title}</h3>
                  <p className="font-mono text-[11px] mt-1 mb-3" style={{ color: 'var(--muted)' }}>
                    {stop.subtitle}
                  </p>
                  <p className="text-sm leading-relaxed" style={{ color: 'var(--muted)' }}>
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
