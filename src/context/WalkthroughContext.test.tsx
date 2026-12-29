// @vitest-environment jsdom
import React, { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.hoisted(() => {
  if (typeof window !== 'undefined' && typeof window.matchMedia !== 'function') {
    Object.defineProperty(window, 'matchMedia', {
      writable: true,
      configurable: true,
      value: (query: string) => ({
        matches: false,
        media: query,
        onchange: null,
        addEventListener: () => {},
        removeEventListener: () => {},
        addListener: () => {},
        removeListener: () => {},
        dispatchEvent: () => false,
      }),
    });
  }
  if (typeof globalThis.ResizeObserver === 'undefined') {
    globalThis.ResizeObserver = class ResizeObserver {
      observe() {}
      unobserve() {}
      disconnect() {}
    };
  }
});

import { WalkthroughProvider, useWalkthrough } from './WalkthroughContext';
import { SpatialNav } from '../components/SpatialPrimitives';

// Enable React 18 act() environment in Vitest/JSDOM
(globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

function mockMatchMedia(reducedMotion: boolean) {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    configurable: true,
    value: vi.fn().mockImplementation((query: string) => ({
      matches: query === '(prefers-reduced-motion: reduce)' ? reducedMotion : false,
      media: query,
      onchange: null,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  });
}

describe('WalkthroughProvider ref-based telemetry & cached chapter offsets', () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
    mockMatchMedia(true);

    Object.defineProperty(window, 'innerHeight', { writable: true, configurable: true, value: 1000 });
    Object.defineProperty(window, 'innerWidth', { writable: true, configurable: true, value: 1440 });
    Object.defineProperty(window, 'scrollY', { writable: true, configurable: true, value: 0 });
    Object.defineProperty(document.documentElement, 'scrollHeight', {
      writable: true,
      configurable: true,
      value: 5000,
    });
  });

  afterEach(() => {
    act(() => {
      root.unmount();
    });
    container.remove();
    vi.restoreAllMocks();
  });

  it('does not re-render reducedMotion-only consumers or query getBoundingClientRect during scroll ticks', () => {
    let reducedMotionRenders = 0;
    let latestCtx: ReturnType<typeof useWalkthrough> | null = null;
    const progressEvents: number[] = [];

    const ReducedMotionConsumer: React.FC = () => {
      const { reducedMotion } = useWalkthrough();
      reducedMotionRenders += 1;
      return <div data-testid="rm">{String(reducedMotion)}</div>;
    };

    const TelemetryHarness: React.FC = () => {
      const ctx = useWalkthrough();
      latestCtx = ctx;
      React.useEffect(() => ctx.subscribeScrollProgress((p) => progressEvents.push(p)), [ctx]);
      return null;
    };

    const rectSpies: Array<ReturnType<typeof vi.spyOn>> = [];
    const Chapters: React.FC = () => (
      <div>
        {['hero', 'origin', 'work', 'craft', 'contact'].map((id) => (
          <section key={id} id={id} />
        ))}
      </div>
    );

    act(() => {
      root.render(
        <WalkthroughProvider>
          <Chapters />
          <ReducedMotionConsumer />
          <TelemetryHarness />
        </WalkthroughProvider>
      );
    });

    const chapterTops: Record<string, number> = {
      hero: 0,
      origin: 1000,
      work: 2000,
      craft: 3000,
      contact: 4000,
    };

    for (const [id, top] of Object.entries(chapterTops)) {
      const el = document.getElementById(id)!;
      const spy = vi.spyOn(el, 'getBoundingClientRect').mockImplementation(() => ({
        top: top - window.scrollY,
        bottom: top + 1000 - window.scrollY,
        left: 0,
        right: 1440,
        width: 1440,
        height: 1000,
        x: 0,
        y: top - window.scrollY,
        toJSON: () => ({}),
      }));
      rectSpies.push(spy);
    }

    // Trigger one resize to populate cached offsets with our mocked rects
    vi.spyOn(window, 'requestAnimationFrame').mockImplementation((cb) => {
      cb(0);
      return 1;
    });
    act(() => {
      window.dispatchEvent(new Event('resize'));
    });

    // Clear spy call counts after initial layout measurement
    rectSpies.forEach((spy) => spy.mockClear());
    const baselineRenders = reducedMotionRenders;

    // Scroll multiple times within chapter 1 (scrollY + 440 < 1000)
    for (const y of [100, 250, 400, 520]) {
      act(() => {
        Object.defineProperty(window, 'scrollY', { writable: true, configurable: true, value: y });
        window.dispatchEvent(new Event('scroll'));
      });
    }

    // Zero re-renders for reducedMotion-only consumer
    expect(reducedMotionRenders).toBe(baselineRenders);
    // Zero getBoundingClientRect calls during scroll ticks
    const totalRectCallsDuringScroll = rectSpies.reduce((sum, s) => sum + s.mock.calls.length, 0);
    expect(totalRectCallsDuringScroll).toBe(0);
    // scrollProgressRef and listeners updated accurately (520 / 4000 = 0.13)
    expect(latestCtx!.scrollProgressRef.current).toBeCloseTo(520 / 4000, 5);
    expect(progressEvents.length).toBeGreaterThanOrEqual(4);
    expect(latestCtx!.activeChapter).toBe(1);

    // Scroll into chapter 3 (#work starts at 2000; threshold is scrollY + 440 >= 2000 -> scrollY = 1600)
    act(() => {
      Object.defineProperty(window, 'scrollY', { writable: true, configurable: true, value: 1600 });
      window.dispatchEvent(new Event('scroll'));
    });

    expect(latestCtx!.activeChapter).toBe(3);
    expect(latestCtx!.workVisibleRef.current).toBe(true);
    expect(rectSpies.reduce((sum, s) => sum + s.mock.calls.length, 0)).toBe(0);
  });

  it('updates phoneOrbitOffsetRef without re-rendering consumers', () => {
    let consumerRenders = 0;
    let latestCtx: ReturnType<typeof useWalkthrough> | null = null;

    const Consumer: React.FC = () => {
      const ctx = useWalkthrough();
      latestCtx = ctx;
      consumerRenders += 1;
      return <div />;
    };

    act(() => {
      root.render(
        <WalkthroughProvider>
          <Consumer />
        </WalkthroughProvider>
      );
    });

    const baseline = consumerRenders;
    act(() => {
      latestCtx!.setPhoneOrbitOffset(1.25);
      latestCtx!.phoneOrbitOffsetRef.current = 2.5;
    });

    expect(latestCtx!.phoneOrbitOffsetRef.current).toBe(2.5);
    expect(consumerRenders).toBe(baseline);
  });

  it('imperatively updates SpatialNav progress bar and 360 degree readout on scroll without re-rendering', () => {
    let navRenders = 0;
    const TrackedNav: React.FC = () => {
      navRenders += 1;
      return <SpatialNav />;
    };

    vi.spyOn(window, 'requestAnimationFrame').mockImplementation((cb) => {
      cb(0);
      return 1;
    });

    act(() => {
      root.render(
        <WalkthroughProvider>
          <section id="hero" />
          <TrackedNav />
        </WalkthroughProvider>
      );
    });

    const baselineNavRenders = navRenders;

    // Scroll to 50% (2000 / 4000)
    act(() => {
      Object.defineProperty(window, 'scrollY', { writable: true, configurable: true, value: 2000 });
      window.dispatchEvent(new Event('scroll'));
    });

    const bar = container.querySelector('.origin-left') as HTMLDivElement | null;
    expect(bar).not.toBeNull();
    expect(bar!.style.transform).toBe('scaleX(0.5)');
    expect(container.textContent).toContain('360° · 180°');
    expect(navRenders).toBe(baselineNavRenders);
  });
});
