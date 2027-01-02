import { useEffect, useRef, type RefObject } from 'react';

export interface UseModalFocusTrapOptions {
  isOpen: boolean;
  containerRef: RefObject<HTMLElement | null>;
  initialFocusRef?: RefObject<HTMLElement | null>;
  onClose: () => void;
  restoreFocusRef?: RefObject<HTMLElement | null>;
  lockScroll?: boolean;
}

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'area[href]',
  'button:not([disabled])',
  'input:not([disabled]):not([type="hidden"])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  'iframe',
  'object',
  'embed',
  '[contenteditable="true"]',
  '[tabindex]:not([tabindex="-1"])',
].join(', ');

function isVisibleFocusable(el: HTMLElement): boolean {
  if (el.hasAttribute('disabled') || el.closest('[inert], [hidden]')) return false;
  const style = window.getComputedStyle(el);
  if (style.display === 'none' || style.visibility === 'hidden') return false;
  return el.getClientRects().length > 0;
}

function getFocusableElements(container: HTMLElement): HTMLElement[] {
  const candidates = Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR));
  return candidates.filter(isVisibleFocusable);
}

// Reference-counted background inertness and body scroll lock so stacked modals never clobber each other
let activeModalLocks = 0;
let savedRootInert = false;
let savedRootAriaHidden: string | null = null;
let savedBodyOverflow = '';

function acquireModalLock(lockScroll: boolean): void {
  if (activeModalLocks === 0) {
    const rootEl = document.getElementById('root') as (HTMLElement & { inert: boolean }) | null;
    if (rootEl) {
      savedRootInert = Boolean(rootEl.inert);
      savedRootAriaHidden = rootEl.getAttribute('aria-hidden');
      rootEl.inert = true;
      rootEl.setAttribute('aria-hidden', 'true');
    }
    if (lockScroll) {
      savedBodyOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
    }
  }
  activeModalLocks += 1;
}

function releaseModalLock(lockScroll: boolean): void {
  activeModalLocks = Math.max(0, activeModalLocks - 1);
  if (activeModalLocks === 0) {
    const rootEl = document.getElementById('root') as (HTMLElement & { inert: boolean }) | null;
    if (rootEl) {
      rootEl.inert = savedRootInert;
      if (!savedRootInert) {
        rootEl.removeAttribute('inert');
      }
      if (savedRootAriaHidden === null) {
        rootEl.removeAttribute('aria-hidden');
      } else {
        rootEl.setAttribute('aria-hidden', savedRootAriaHidden);
      }
    }
    if (lockScroll) {
      document.body.style.overflow = savedBodyOverflow;
    }
  }
}

/**
 * Shared accessible modal focus-trap hook:
 * - Captures previously focused trigger element on open
 * - Marks #root inert (+ aria-hidden="true" fallback) and locks body scroll
 * - Moves focus to initialFocusRef or first visible focusable descendant
 * - Traps Tab / Shift+Tab inside containerRef and handles Escape to close
 * - Restores #root inertness and immediately restores focus to trigger on close
 *   (avoiding focus loss during Framer Motion AnimatePresence exit delays)
 */
export function useModalFocusTrap({
  isOpen,
  containerRef,
  initialFocusRef,
  onClose,
  restoreFocusRef,
  lockScroll = true,
}: UseModalFocusTrapOptions): void {
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!isOpen) return;

    const previousActive =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;

    acquireModalLock(lockScroll);

    let rafId = 0;
    let attempts = 0;

    const focusInitialElement = () => {
      const container = containerRef.current;
      if (!container) {
        if (attempts < 10) {
          attempts += 1;
          rafId = window.requestAnimationFrame(focusInitialElement);
        }
        return;
      }

      const preferred = initialFocusRef?.current;
      if (preferred && container.contains(preferred) && isVisibleFocusable(preferred)) {
        preferred.focus({ preventScroll: true });
        return;
      }

      const focusables = getFocusableElements(container);
      if (focusables.length > 0) {
        focusables[0].focus({ preventScroll: true });
        return;
      }

      if (!container.hasAttribute('tabindex')) {
        container.setAttribute('tabindex', '-1');
      }
      container.focus({ preventScroll: true });
    };

    focusInitialElement();

    const handleKeyDown = (e: KeyboardEvent) => {
      const container = containerRef.current;
      if (!container) return;

      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        onCloseRef.current();
        return;
      }

      if (e.key !== 'Tab') return;

      const focusables = getFocusableElements(container);
      if (focusables.length === 0) {
        e.preventDefault();
        container.focus({ preventScroll: true });
        return;
      }

      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      const active = document.activeElement as HTMLElement | null;

      if (!active || !container.contains(active)) {
        e.preventDefault();
        (e.shiftKey ? last : first).focus({ preventScroll: true });
      } else if (e.shiftKey && (active === first || active === container)) {
        e.preventDefault();
        last.focus({ preventScroll: true });
      } else if (!e.shiftKey && active === last) {
        e.preventDefault();
        first.focus({ preventScroll: true });
      }
    };

    const handleFocusIn = (e: FocusEvent) => {
      const container = containerRef.current;
      if (!container) return;
      const target = e.target as Node | null;
      if (target && !container.contains(target)) {
        const focusables = getFocusableElements(container);
        const fallback = focusables[0] ?? container;
        fallback.focus({ preventScroll: true });
      }
    };

    document.addEventListener('keydown', handleKeyDown, true);
    document.addEventListener('focusin', handleFocusIn);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      document.removeEventListener('keydown', handleKeyDown, true);
      document.removeEventListener('focusin', handleFocusIn);

      // Release #root inertness BEFORE restoring focus so the trigger can receive focus immediately
      releaseModalLock(lockScroll);

      const preferredRestore = restoreFocusRef?.current;
      const restoreTarget =
        (preferredRestore && preferredRestore.isConnected ? preferredRestore : null) ??
        (previousActive && previousActive.isConnected ? previousActive : null);

      restoreTarget?.focus({ preventScroll: true });
    };
  }, [isOpen, containerRef, initialFocusRef, restoreFocusRef, lockScroll]);
}
