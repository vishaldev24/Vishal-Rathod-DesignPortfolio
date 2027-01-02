import { useEffect, useRef, type RefObject } from 'react';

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

function getFocusableElements(container: HTMLElement): HTMLElement[] {
  return Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter((el) => {
    if (el.hasAttribute('disabled') || el.getAttribute('aria-disabled') === 'true') {
      return false;
    }
    if (el.closest('[inert], [hidden]')) {
      return false;
    }
    const style = window.getComputedStyle(el);
    if (style.display === 'none' || style.visibility === 'hidden') {
      return false;
    }
    return true;
  });
}

export interface UseModalFocusTrapOptions {
  isOpen: boolean;
  containerRef: RefObject<HTMLElement | null>;
  initialFocusRef?: RefObject<HTMLElement | null>;
  fallbackFocusRef?: RefObject<HTMLElement | null>;
  onClose: () => void;
  rootSelector?: string;
}

export function useModalFocusTrap({
  isOpen,
  containerRef,
  initialFocusRef,
  fallbackFocusRef,
  onClose,
  rootSelector = '#root',
}: UseModalFocusTrapOptions): void {
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!isOpen) return;

    const previousActiveElement =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const rootEl = document.querySelector<HTMLElement>(rootSelector);
    const containerAtOpen = containerRef.current;
    const shouldInertRoot = Boolean(
      rootEl && (!containerAtOpen || !rootEl.contains(containerAtOpen))
    );
    const prevInert = rootEl?.inert ?? false;
    const prevAriaHidden = rootEl?.getAttribute('aria-hidden') ?? null;

    if (shouldInertRoot && rootEl) {
      rootEl.inert = true;
      rootEl.setAttribute('aria-hidden', 'true');
    }

    const focusInitialElement = () => {
      const target = initialFocusRef?.current ?? containerRef.current;
      if (target) {
        target.focus();
      }
    };

    let rafId: number | null = null;
    if (initialFocusRef?.current || containerRef.current) {
      focusInitialElement();
    } else {
      rafId = window.requestAnimationFrame(focusInitialElement);
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onCloseRef.current();
        return;
      }

      if (event.key !== 'Tab') return;

      const container = containerRef.current;
      if (!container) return;

      const focusables = getFocusableElements(container);
      if (focusables.length === 0) {
        event.preventDefault();
        container.focus();
        return;
      }

      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      const active = document.activeElement instanceof HTMLElement ? document.activeElement : null;

      if (event.shiftKey) {
        if (!active || !container.contains(active) || active === first || active === container) {
          event.preventDefault();
          last.focus();
        }
      } else if (!active || !container.contains(active) || active === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);

    return () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = prevOverflow;

      if (shouldInertRoot && rootEl) {
        rootEl.inert = prevInert;
        if (prevAriaHidden === null) {
          rootEl.removeAttribute('aria-hidden');
        } else {
          rootEl.setAttribute('aria-hidden', prevAriaHidden);
        }
      }

      if (previousActiveElement && previousActiveElement.isConnected) {
        previousActiveElement.focus();
      } else if (fallbackFocusRef?.current && fallbackFocusRef.current.isConnected) {
        fallbackFocusRef.current.focus();
      } else {
        const mainEl = document.querySelector<HTMLElement>('main');
        if (mainEl) {
          if (!mainEl.hasAttribute('tabindex')) {
            mainEl.setAttribute('tabindex', '-1');
          }
          mainEl.focus();
        }
      }
    };
  }, [isOpen, containerRef, initialFocusRef, fallbackFocusRef, rootSelector]);
}
