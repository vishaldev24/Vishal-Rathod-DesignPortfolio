import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Eye, Globe, RotateCcw, Type, X } from 'lucide-react';
import { LANGUAGES } from '../data/translations';
import { enLangProp, useWalkthrough, type CvdMode } from '../context/WalkthroughContext';
import { useModalFocusTrap } from '../hooks/useModalFocusTrap';

const CVD_OPTIONS: Array<{ id: CvdMode; label: string }> = [
  { id: 'none', label: 'Default' },
  { id: 'deuteranopia', label: 'Deuteranopia' },
  { id: 'protanopia', label: 'Protanopia' },
  { id: 'tritanopia', label: 'Tritanopia' },
  { id: 'grayscale', label: 'Grayscale' },
];

const TEXT_SCALES = [
  { value: 100, label: 'A' },
  { value: 112, label: 'A+' },
  { value: 125, label: 'A++' },
  { value: 138, label: 'XL' },
];

/* SVG Color-Blindness Filters + Interactive Reading Guide + Enhance Drawer */
export const AccessibilityPanel: React.FC = () => {
  const {
    enhanceOpen,
    setEnhanceOpen,
    lang,
    setLang,
    t,
    textScale,
    setTextScale,
    highContrast,
    setHighContrast,
    cvdMode,
    setCvdMode,
    dyslexia,
    setDyslexia,
    highlightLinks,
    setHighlightLinks,
    readingGuide,
    setReadingGuide,
    manualReduceMotion,
    setManualReduceMotion,
    reducedMotion,
    resetEnhancements,
    pushToast,
  } = useWalkthrough();

  const [mounted, setMounted] = useState(false);
  const [guideY, setGuideY] = useState(320);
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const enLang = enLangProp(lang);

  useEffect(() => setMounted(true), []);

  const closePanel = useCallback(() => setEnhanceOpen(false), [setEnhanceOpen]);

  useModalFocusTrap({
    isOpen: enhanceOpen,
    containerRef: dialogRef,
    initialFocusRef: closeBtnRef,
    onClose: closePanel,
  });

  useEffect(() => {
    if (!readingGuide) return;
    const onMove = (e: PointerEvent) => setGuideY(e.clientY);
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, [readingGuide]);

  return (
    <>
      {/* Hidden SVG feColorMatrix definitions for real color-blindness assistance */}
      <svg width="0" height="0" className="absolute pointer-events-none" aria-hidden="true">
        <defs>
          <filter id="cvd-deuteranopia">
            <feColorMatrix
              type="matrix"
              values="0.625 0.375 0 0 0  0.7 0.3 0 0 0  0 0.3 0.7 0 0  0 0 0 1 0"
            />
          </filter>
          <filter id="cvd-protanopia">
            <feColorMatrix
              type="matrix"
              values="0.567 0.433 0 0 0  0.558 0.442 0 0 0  0 0.242 0.758 0 0  0 0 0 1 0"
            />
          </filter>
          <filter id="cvd-tritanopia">
            <feColorMatrix
              type="matrix"
              values="0.95 0.05 0 0 0  0 0.433 0.567 0 0  0 0.475 0.525 0 0  0 0 0 1 0"
            />
          </filter>
        </defs>
      </svg>

      {/* Optional Translucent Reading Guide Ruler */}
      {readingGuide && (
        <div
          className="fixed left-0 right-0 z-[260] pointer-events-none border-y-2 border-[#007796] dark:border-[#22C8E8]"
          style={{
            top: guideY - 22,
            height: 44,
            backgroundColor: 'rgba(0, 119, 150, 0.08)',
          }}
          aria-hidden="true"
        />
      )}

      {/* Slide-Over Enhance & Accessibility Drawer */}
      {mounted &&
        createPortal(
          <AnimatePresence>
            {enhanceOpen && (
              <motion.div
                ref={dialogRef}
                id="enhance-accessibility-dialog"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={reducedMotion ? { duration: 0.01 } : undefined}
                onClick={(e) => {
                  if (e.target === e.currentTarget) setEnhanceOpen(false);
                }}
                className="fixed inset-0 z-[350] bg-black/50 backdrop-blur-sm flex justify-end"
                role="dialog"
                aria-modal="true"
                aria-labelledby="enhance-accessibility-title"
              >
                <motion.aside
                  initial={{ x: '100%' }}
                  animate={{ x: 0 }}
                  exit={{ x: '100%' }}
                  transition={
                    reducedMotion
                      ? { duration: 0.01 }
                      : { type: 'spring', stiffness: 360, damping: 32 }
                  }
                  className="w-full max-w-[420px] h-full overflow-y-auto border-l p-6 flex flex-col gap-6 shadow-2xl"
                  style={{
                    backgroundColor: 'var(--surface-elevated)',
                    borderColor: 'var(--border)',
                    color: 'var(--fg)',
                  }}
                >
                  <div className="flex items-center justify-between border-b pb-4" style={{ borderColor: 'var(--border)' }}>
                    <div>
                      <h2 id="enhance-accessibility-title" className="text-xl font-bold">{t.a11yTitle}</h2>
                      <p lang={enLang} className="text-xs mt-0.5" style={{ color: 'var(--muted)' }}>
                        Language, font size &amp; visual comfort controls
                      </p>
                    </div>
                    <button
                      ref={closeBtnRef}
                      type="button"
                      onClick={() => setEnhanceOpen(false)}
                      aria-label="Close Enhance panel"
                      className="h-9 w-9 rounded-full border flex items-center justify-center hover:border-[var(--accent)]"
                      style={{ borderColor: 'var(--border)' }}
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Language Switcher (7 Languages) */}
                  <div>
                    <div
                      id="a11y-lang-heading"
                      className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider mb-3"
                      style={{ color: 'var(--accent)' }}
                    >
                      <Globe className="w-4 h-4" aria-hidden="true" />
                      {t.a11yLang}
                    </div>
                    <div
                      className="grid grid-cols-2 gap-2"
                      role="group"
                      aria-labelledby="a11y-lang-heading"
                    >
                      {LANGUAGES.map((l) => {
                        const active = lang === l.code;
                        return (
                          <button
                            key={l.code}
                            type="button"
                            aria-pressed={active}
                            onClick={() => {
                              setLang(l.code);
                              pushToast(`Language: ${l.label}`, l.native);
                            }}
                            className="rounded-xl border px-3 py-2.5 text-left transition-colors"
                            style={{
                              borderColor: active ? 'var(--accent)' : 'var(--border)',
                              backgroundColor: active ? 'var(--surface)' : 'transparent',
                            }}
                          >
                            <div className="text-sm font-semibold" lang={l.code}>{l.native}</div>
                            <div className="text-xs" style={{ color: 'var(--muted)' }} lang={enLang}>{l.label}</div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Text Size Scale */}
                  <div>
                    <div
                      id="a11y-text-size-heading"
                      className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider mb-3"
                      style={{ color: 'var(--accent)' }}
                    >
                      <Type className="w-4 h-4" aria-hidden="true" />
                      {t.a11yTextSize} ({textScale}%)
                    </div>
                    <div
                      className="grid grid-cols-4 gap-2"
                      role="group"
                      aria-labelledby="a11y-text-size-heading"
                    >
                      {TEXT_SCALES.map((sc) => {
                        const active = textScale === sc.value;
                        return (
                          <button
                            key={sc.value}
                            type="button"
                            aria-pressed={active}
                            aria-label={`${t.a11yTextSize} ${sc.value}%`}
                            onClick={() => setTextScale(sc.value)}
                            className="rounded-xl border py-2.5 font-bold text-sm transition-colors"
                            style={{
                              borderColor: active ? 'var(--accent)' : 'var(--border)',
                              backgroundColor: active ? 'var(--accent)' : 'transparent',
                              color: active ? 'var(--accent-fg)' : 'var(--fg)',
                            }}
                          >
                            {sc.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Color-Blindness Filters */}
                  <div>
                    <div
                      id="a11y-vision-heading"
                      className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider mb-3"
                      style={{ color: 'var(--accent)' }}
                    >
                      <Eye className="w-4 h-4" aria-hidden="true" />
                      {t.a11yVision}
                    </div>
                    <div
                      className="flex flex-wrap gap-2"
                      role="group"
                      aria-labelledby="a11y-vision-heading"
                      lang={enLang}
                    >
                      {CVD_OPTIONS.map((opt) => {
                        const active = cvdMode === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            aria-pressed={active}
                            onClick={() => setCvdMode(opt.id)}
                            className="rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors"
                            style={{
                              borderColor: active ? 'var(--accent)' : 'var(--border)',
                              backgroundColor: active ? 'var(--accent)' : 'transparent',
                              color: active ? 'var(--accent-fg)' : 'var(--fg)',
                            }}
                          >
                            {opt.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Accessibility Toggles */}
                  <div className="space-y-2.5">
                    {[
                      { label: t.a11yHighContrast, val: highContrast, set: setHighContrast },
                      { label: t.a11yDyslexia, val: dyslexia, set: setDyslexia },
                      { label: t.a11yReduceMotion, val: manualReduceMotion, set: setManualReduceMotion },
                      { label: t.a11yLinks, val: highlightLinks, set: setHighlightLinks },
                      { label: t.a11yReadingGuide, val: readingGuide, set: setReadingGuide },
                    ].map((row) => (
                      <button
                        key={row.label}
                        type="button"
                        role="switch"
                        aria-checked={row.val}
                        onClick={() => row.set(!row.val)}
                        className="w-full flex items-center justify-between rounded-xl border px-4 py-3 text-left text-sm font-medium transition-colors"
                        style={{
                          borderColor: row.val ? 'var(--accent)' : 'var(--border)',
                          backgroundColor: row.val ? 'var(--surface)' : 'transparent',
                        }}
                      >
                        <span>{row.label}</span>
                        <span
                          className="inline-flex h-6 w-11 items-center rounded-full p-0.5 transition-colors"
                          style={{
                            backgroundColor: row.val ? 'var(--accent)' : 'var(--border)',
                            justifyContent: row.val ? 'flex-end' : 'flex-start',
                          }}
                        >
                          <span className="h-5 w-5 rounded-full bg-white shadow" />
                        </span>
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      resetEnhancements();
                      pushToast('Settings reset', 'Default view restored');
                    }}
                    className="mt-auto inline-flex items-center justify-center gap-2 rounded-xl border py-3 text-sm font-semibold hover:border-[var(--accent)]"
                    style={{ borderColor: 'var(--border)' }}
                  >
                    <RotateCcw className="w-4 h-4" />
                    {t.a11yReset}
                  </button>
                </motion.aside>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </>
  );
};
