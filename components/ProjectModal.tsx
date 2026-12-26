import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ExternalLink, Github, CheckCircle2, Info } from 'lucide-react';
import type { StudioProject } from '../data/portfolioData';

interface ProjectModalProps {
  project: StudioProject | null;
  onClose: () => void;
}

const ProjectModal: React.FC<ProjectModalProps> = ({ project, onClose }) => {
  useEffect(() => {
    if (!project) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [project, onClose]);

  if (typeof document === 'undefined') return null;

  return createPortal(
    <AnimatePresence>
      {project && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-[260] bg-black/80 backdrop-blur-lg flex items-center justify-center p-3 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label={`${project.title} details`}
        >
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.96 }}
            transition={{ duration: 0.22 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-3xl max-h-[88vh] flex flex-col rounded-2xl bg-paper-50 dark:bg-[#0D0E14] border border-black/15 dark:border-white/15 text-charcoal-950 dark:text-white shadow-2xl overflow-hidden"
          >
            <div className="px-5 sm:px-6 py-4 border-b border-black/10 dark:border-white/10 flex items-center justify-between gap-3 bg-paper-100 dark:bg-black/40">
              <div className="flex items-center gap-3 min-w-0">
                <span
                  className="text-xs font-mono font-bold px-2.5 py-1 rounded text-charcoal-950 shrink-0"
                  style={{ backgroundColor: project.accentColor }}
                >
                  {project.index}
                </span>
                <div className="min-w-0">
                  <h3 className="font-bold text-base truncate">{project.title}</h3>
                  <p className="text-[11px] font-mono text-neutral-500 dark:text-neutral-400 truncate">
                    {project.role} · {project.timeline}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close modal"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-black/15 dark:border-white/20 text-xs font-mono hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer shrink-0"
              >
                <X className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Close</span>
              </button>
            </div>

            <div className="p-5 sm:p-7 overflow-y-auto space-y-5">
              {/* Honest Ownership Callout */}
              <div
                className={`p-3.5 rounded-xl border flex items-start gap-2.5 text-xs ${
                  project.ownershipType === 'ux-led'
                    ? 'bg-blue-500/10 border-blue-500/30 text-blue-900 dark:text-blue-200'
                    : 'bg-amber-500/10 border-amber-500/30 text-amber-900 dark:text-amber-200'
                }`}
              >
                <Info className="w-4 h-4 shrink-0 mt-0.5" />
                <div>
                  <span className="font-mono font-bold uppercase tracking-wider text-[10px] block">
                    {project.ownershipLabel}
                  </span>
                  <span className="text-neutral-700 dark:text-neutral-200">
                    {project.ownershipType === 'ux-led'
                      ? 'Core UX research, flows, accessibility checks, and Figma design system executed directly by Vishal.'
                      : 'Product direction, UX decisions, critique, and QA review led by Vishal. Code and visual build executed with AI assistance.'}
                  </span>
                </div>
              </div>

              {project.coverImageUrl && (
                <div className="rounded-xl overflow-hidden border border-white/10 bg-black/50 p-2 flex items-center justify-center">
                  <img
                    src={project.coverImageUrl}
                    alt={`${project.title} preview`}
                    className={`rounded-lg max-h-64 ${
                      project.id === 'tarang' ? 'w-auto object-contain bg-white p-1' : 'w-full h-64 object-cover'
                    }`}
                  />
                </div>
              )}

              <p className="text-sm sm:text-base text-neutral-700 dark:text-neutral-200 leading-relaxed">
                {project.summary}
              </p>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                <div className="p-4 rounded-xl border border-black/10 dark:border-white/10 bg-paper-100 dark:bg-white/[0.03]">
                  <p className="text-[10px] font-mono uppercase tracking-wider text-neutral-500 dark:text-neutral-400 mb-1.5">
                    Problem
                  </p>
                  <p className="text-xs text-neutral-700 dark:text-neutral-200 leading-relaxed">{project.problem}</p>
                </div>
                <div className="p-4 rounded-xl border border-black/10 dark:border-white/10 bg-paper-100 dark:bg-white/[0.03]">
                  <p className="text-[10px] font-mono uppercase tracking-wider text-neutral-500 dark:text-neutral-400 mb-1.5">
                    Approach
                  </p>
                  <p className="text-xs text-neutral-700 dark:text-neutral-200 leading-relaxed">{project.solution}</p>
                </div>
                <div className="p-4 rounded-xl border border-black/10 dark:border-white/10 bg-paper-100 dark:bg-white/[0.03]">
                  <p className="text-[10px] font-mono uppercase tracking-wider text-emerald-700 dark:text-emerald-400 mb-1.5 flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3" />
                    <span>Outcome</span>
                  </p>
                  <p className="text-xs text-neutral-700 dark:text-neutral-200 leading-relaxed">{project.impact}</p>
                </div>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {project.skills.map((skill) => (
                  <span
                    key={skill}
                    className="px-2.5 py-1 rounded-full border border-black/12 dark:border-white/15 text-[11px] font-mono text-neutral-700 dark:text-neutral-300"
                  >
                    {skill}
                  </span>
                ))}
              </div>

              <div className="pt-4 border-t border-black/10 dark:border-white/10 flex flex-wrap gap-2.5">
                {project.caseStudyUrl && (
                  <a
                    href={project.caseStudyUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-charcoal-900 dark:bg-white text-white dark:text-charcoal-950 text-xs font-bold uppercase tracking-wider hover:opacity-90"
                  >
                    <span>Case Study</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
                {project.prototypeUrl && (
                  <a
                    href={project.prototypeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-charcoal-950 text-xs font-bold uppercase tracking-wider hover:opacity-90"
                    style={{ backgroundColor: project.accentColor }}
                  >
                    <span>Open Live</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
                {project.githubUrl && (
                  <a
                    href={project.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full border border-black/20 dark:border-white/20 text-charcoal-900 dark:text-white text-xs font-mono uppercase tracking-wider hover:bg-black/5 dark:hover:bg-white/10"
                  >
                    <Github className="w-3.5 h-3.5" />
                    <span>GitHub</span>
                  </a>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
};

export default ProjectModal;
