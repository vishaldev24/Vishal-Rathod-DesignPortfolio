import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, ChevronLeft, ChevronRight, Layers, Rotate3D, X } from 'lucide-react';
import { PROJECTS } from '../data/portfolio';
import { useWalkthrough } from '../context/WalkthroughContext';
import { SPRING_SPATIAL, TiltCard3D } from './SpatialPrimitives';

export const WorkOrbit3D: React.FC = () => {
  const {
    activeProject,
    activeProjectIndex,
    setActiveProjectIndex,
    phoneOrbitOffset,
    setPhoneOrbitOffset,
    drawerProject,
    setDrawerProject,
  } = useWalkthrough();

  const [mounted, setMounted] = useState(false);
  const dragRef = useRef<{ on: boolean; startX: number; startAngle: number }>({
    on: false,
    startX: 0,
    startAngle: 0,
  });

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!drawerProject) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDrawerProject(null);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [drawerProject, setDrawerProject]);

  return (
    <section
      id="work"
      className="relative z-10 min-h-[100svh] max-w-[1440px] mx-auto px-5 md:px-10 py-24 flex flex-col justify-between gap-10 perspective-stage"
    >
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="font-mono text-[11px] tracking-[0.16em] uppercase text-[#18B8D8] block mb-2">
            03 / 05 · CUBE → MOBILE MORPH &amp; 360° ORBIT
          </span>
          <h2 className="text-[clamp(2.2rem,5vw,4.4rem)] font-extrabold tracking-[-0.03em] leading-[0.95]">
            Spatial Case Studies
          </h2>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveProjectIndex(activeProjectIndex - 1)}
            aria-label="Previous project"
            className="h-10 w-10 rounded-full border flex items-center justify-center hover:border-[#18B8D8]"
            style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setActiveProjectIndex(activeProjectIndex + 1)}
            aria-label="Next project"
            className="h-10 w-10 rounded-full border flex items-center justify-center hover:border-[#18B8D8]"
            style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Center Stage: Left Info + Center 360° Blender Phone Orbit + Right Quick Switch */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <motion.div
          key={activeProject.id}
          initial={{ opacity: 0, x: -30, rotateY: 16 }}
          animate={{ opacity: 1, x: 0, rotateY: 0 }}
          transition={SPRING_SPATIAL}
          className="lg:col-span-4"
        >
          <TiltCard3D
            maxTilt={10}
            className="rounded-3xl border p-6 backdrop-blur-xl shadow-2xl"
            style={{
              backgroundColor: 'color-mix(in srgb, var(--surface-elevated) 84%, transparent)',
              borderColor: 'var(--border)',
            }}
          >
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <span
                className="font-mono text-[10px] font-semibold tracking-[0.12em] uppercase px-2.5 py-1 rounded-full border"
                style={{ borderColor: activeProject.accent, color: activeProject.accent }}
              >
                {activeProject.ownershipLabel}
              </span>
              <span className="font-mono text-[10px]" style={{ color: 'var(--muted)' }}>
                {activeProject.index} / 07
              </span>
            </div>

            <h3 className="text-3xl font-extrabold tracking-tight">{activeProject.title}</h3>
            <p className="font-mono text-[11px] mt-1 mb-3" style={{ color: 'var(--muted)' }}>
              {activeProject.subtitle}
            </p>
            <p className="text-sm leading-relaxed mb-5" style={{ color: 'var(--muted)' }}>
              {activeProject.summary}
            </p>

            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => setDrawerProject(activeProject)}
                className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#18B8D8] to-[#8B5CF6] text-white text-xs font-semibold px-4 py-2.5 shadow-lg shadow-[#18B8D8]/20"
              >
                <Layers className="w-3.5 h-3.5" />
                Full Case Study
              </button>
              {(activeProject.caseStudyUrl || activeProject.prototypeUrl) && (
                <a
                  href={activeProject.caseStudyUrl || activeProject.prototypeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full border text-xs font-mono px-4 py-2.5 hover:border-[#18B8D8]"
                  style={{ borderColor: 'var(--border)' }}
                >
                  Open Live
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              )}
            </div>
          </TiltCard3D>
        </motion.div>

        <div
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            dragRef.current = { on: true, startX: e.clientX, startAngle: phoneOrbitOffset };
          }}
          onPointerMove={(e) => {
            if (!dragRef.current.on) return;
            const dx = e.clientX - dragRef.current.startX;
            setPhoneOrbitOffset(dragRef.current.startAngle + dx * 0.012);
          }}
          onPointerUp={() => {
            dragRef.current.on = false;
          }}
          onPointerCancel={() => {
            dragRef.current.on = false;
          }}
          className="lg:col-span-5 h-[330px] md:h-[400px] flex items-end justify-center pb-2 cursor-grab active:cursor-grabbing select-none touch-pan-y"
        >
          <div
            className="inline-flex items-center gap-2 rounded-full border px-4 py-1.5 backdrop-blur-md font-mono text-[10px] tracking-[0.14em] uppercase"
            style={{
              backgroundColor: 'color-mix(in srgb, var(--bg) 80%, transparent)',
              borderColor: 'var(--border)',
              color: 'var(--muted)',
            }}
          >
            <Rotate3D className="w-3.5 h-3.5 text-[#18B8D8]" />
            Drag to spin Blender phone 360°
          </div>
        </div>

        <div className="hidden lg:flex lg:col-span-3 flex-col gap-2">
          {PROJECTS.map((p, idx) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setActiveProjectIndex(idx)}
              className="flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-left transition-all hover:translate-x-1"
              style={{
                backgroundColor:
                  idx === activeProjectIndex
                    ? 'var(--surface-elevated)'
                    : 'color-mix(in srgb, var(--surface) 50%, transparent)',
                borderColor: idx === activeProjectIndex ? '#18B8D8' : 'var(--border)',
              }}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="font-mono text-[10px]" style={{ color: 'var(--muted)' }}>
                  {p.index}
                </span>
                <span className="text-sm font-semibold truncate">{p.title}</span>
              </div>
              <span
                className="h-2 w-2 rounded-full shrink-0"
                style={{ backgroundColor: p.accent }}
              />
            </button>
          ))}
        </div>
      </div>

      {/* ALL 7 Project Cards in Rich Interactive 3D Spatial Wave Grid (more visible project cards!) */}
      <div className="pt-4">
        <div className="flex items-center justify-between mb-4">
          <span className="font-mono text-[11px] tracking-[0.14em] uppercase text-[#8B5CF6]">
            All 7 Works · Spatial Interactive Gallery
          </span>
          <span className="font-mono text-[10px]" style={{ color: 'var(--muted)' }}>
            Click any card to focus on the 3D phone or inspect details
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {PROJECTS.map((project, idx) => {
            const isActive = idx === activeProjectIndex;
            return (
              <motion.div
                key={project.id}
                initial={{
                  opacity: 0,
                  y: idx % 2 === 0 ? 34 : -22,
                  x: idx % 2 === 0 ? -18 : 18,
                  rotateY: idx % 2 === 0 ? 12 : -12,
                }}
                whileInView={{ opacity: 1, y: 0, x: 0, rotateY: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ ...SPRING_SPATIAL, delay: idx * 0.045 }}
              >
                <TiltCard3D
                  maxTilt={12}
                  className="rounded-2xl border p-5 backdrop-blur-xl shadow-xl h-full flex flex-col justify-between gap-4 cursor-pointer transition-colors"
                  style={{
                    backgroundColor: isActive
                      ? 'var(--surface-elevated)'
                      : 'color-mix(in srgb, var(--surface) 74%, transparent)',
                    borderColor: isActive ? '#18B8D8' : 'var(--border)',
                  }}
                >
                  <button
                    type="button"
                    onClick={() => setActiveProjectIndex(idx)}
                    className="text-left flex flex-col gap-2 w-full"
                  >
                    <div className="flex items-center justify-between w-full">
                      <span
                        className="font-mono text-[10px] tracking-widest"
                        style={{ color: project.accent }}
                      >
                        {project.index} · {project.timeline}
                      </span>
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: project.accent }}
                      />
                    </div>
                    <h4 className="text-lg font-extrabold tracking-tight leading-tight">
                      {project.title}
                    </h4>
                    <p
                      className="text-xs leading-relaxed line-clamp-2"
                      style={{ color: 'var(--muted)' }}
                    >
                      {project.subtitle}
                    </p>
                  </button>

                  <div
                    className="flex items-center justify-between pt-2 border-t text-[10px] font-mono"
                    style={{ borderColor: 'var(--border)' }}
                  >
                    <span style={{ color: 'var(--muted)' }}>
                      {project.ownershipType === 'ux-led' ? 'UX Hands-On' : 'AI-Directed'}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveProjectIndex(idx);
                        setDrawerProject(project);
                      }}
                      className="text-[#18B8D8] hover:underline font-semibold"
                    >
                      Inspect →
                    </button>
                  </div>
                </TiltCard3D>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Portaled 3D Case Study Drawer (z-[300], Esc closes) */}
      {mounted &&
        createPortal(
          <AnimatePresence>
            {drawerProject && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={(e) => {
                  if (e.target === e.currentTarget) setDrawerProject(null);
                }}
                className="fixed inset-0 z-[300] bg-black/75 backdrop-blur-md flex justify-end"
                role="dialog"
                aria-modal="true"
                aria-label={`${drawerProject.title} case study`}
              >
                <motion.aside
                  initial={{ x: '100%', rotateY: -12 }}
                  animate={{ x: 0, rotateY: 0 }}
                  exit={{ x: '100%', rotateY: -12 }}
                  transition={SPRING_SPATIAL}
                  className="w-full max-w-[600px] h-full overflow-y-auto border-l p-6 pb-12 md:p-10 md:pb-12 flex flex-col gap-5"
                  style={{
                    backgroundColor: 'var(--bg)',
                    borderColor: 'var(--border)',
                    color: 'var(--fg)',
                  }}
                >
                  <div
                    className="flex items-center justify-between border-b pb-4"
                    style={{ borderColor: 'var(--border)' }}
                  >
                    <span
                      className="font-mono text-xs tracking-[0.14em]"
                      style={{ color: drawerProject.accent }}
                    >
                      {drawerProject.index} / 07 · {drawerProject.timeline} ·{' '}
                      {drawerProject.ownershipLabel}
                    </span>
                    <button
                      type="button"
                      onClick={() => setDrawerProject(null)}
                      aria-label="Close drawer"
                      className="h-9 w-9 rounded-full border flex items-center justify-center hover:border-[#18B8D8]"
                      style={{ borderColor: 'var(--border)' }}
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <div>
                    <h3 className="text-4xl font-extrabold tracking-tight">
                      {drawerProject.title}
                    </h3>
                    <p className="font-mono text-xs mt-1" style={{ color: 'var(--muted)' }}>
                      {drawerProject.category} · {drawerProject.role}
                    </p>
                  </div>

                  {drawerProject.coverImage && (
                    <div
                      className="rounded-2xl overflow-hidden border"
                      style={{ borderColor: 'var(--border)' }}
                    >
                      <img
                        src={drawerProject.coverImage}
                        alt={drawerProject.title}
                        className="w-full h-56 object-cover"
                      />
                    </div>
                  )}

                  <div className="grid grid-cols-1 gap-4 text-sm leading-relaxed">
                    <div
                      className="rounded-2xl border p-4"
                      style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
                    >
                      <span className="font-mono text-[10px] uppercase tracking-widest text-[#18B8D8] block mb-1">
                        Problem
                      </span>
                      {drawerProject.problem}
                    </div>
                    <div
                      className="rounded-2xl border p-4"
                      style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
                    >
                      <span className="font-mono text-[10px] uppercase tracking-widest text-[#8B5CF6] block mb-1">
                        Solution
                      </span>
                      {drawerProject.solution}
                    </div>
                    <div
                      className="rounded-2xl border p-4"
                      style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
                    >
                      <span className="font-mono text-[10px] uppercase tracking-widest text-[#F5C451] block mb-1">
                        Impact
                      </span>
                      {drawerProject.impact}
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {drawerProject.skills.map((s) => (
                      <span
                        key={s}
                        className="font-mono text-[11px] px-3 py-1 rounded-full border"
                        style={{
                          borderColor: 'var(--border)',
                          backgroundColor: 'var(--surface-elevated)',
                        }}
                      >
                        {s}
                      </span>
                    ))}
                  </div>

                  <div className="mt-auto pt-4 flex flex-wrap gap-3">
                    {drawerProject.caseStudyUrl && (
                      <a
                        href={drawerProject.caseStudyUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#18B8D8] to-[#8B5CF6] text-white text-sm font-semibold px-5 py-3"
                      >
                        Case Study <ArrowUpRight className="w-4 h-4" />
                      </a>
                    )}
                    {drawerProject.prototypeUrl && (
                      <a
                        href={drawerProject.prototypeUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 rounded-full border text-sm font-mono px-5 py-3 hover:border-[#18B8D8]"
                        style={{ borderColor: 'var(--border)' }}
                      >
                        Prototype <ArrowUpRight className="w-4 h-4" />
                      </a>
                    )}
                    {drawerProject.githubUrl && (
                      <a
                        href={drawerProject.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 rounded-full border text-sm font-mono px-5 py-3 hover:border-[#18B8D8]"
                        style={{ borderColor: 'var(--border)' }}
                      >
                        GitHub <ArrowUpRight className="w-4 h-4" />
                      </a>
                    )}
                  </div>
                </motion.aside>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </section>
  );
};
