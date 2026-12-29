import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { WalkthroughProvider, useWalkthrough } from './WalkthroughContext';
import { PROJECTS } from '../data/portfolio';

const ContextHarness: React.FC = () => {
  const {
    theme,
    toggleTheme,
    activeChapter,
    activeProjectIndex,
    activeProject,
    setActiveProjectIndex,
    toasts,
    pushToast,
    dismissToast,
    scrollTo,
  } = useWalkthrough();

  return (
    <div>
      <span data-testid="theme">{theme}</span>
      <span data-testid="chapter">{activeChapter}</span>
      <span data-testid="project-index">{activeProjectIndex}</span>
      <span data-testid="project-id">{activeProject.id}</span>
      <span data-testid="toast-count">{toasts.length}</span>
      {toasts.map((t) => (
        <div key={t.id} data-testid={`toast-${t.id}`}>
          <span>{t.title}</span>
          <button type="button" onClick={() => dismissToast(t.id)}>
            Dismiss {t.title}
          </button>
        </div>
      ))}
      <button type="button" onClick={() => toggleTheme()}>
        Toggle Theme
      </button>
      <button type="button" onClick={() => setActiveProjectIndex(-1)}>
        Wrap Prev
      </button>
      <button type="button" onClick={() => setActiveProjectIndex(PROJECTS.length)}>
        Wrap Next
      </button>
      <button type="button" onClick={() => pushToast('Saved', 'All good')}>
        Push Toast
      </button>
      <button type="button" onClick={() => scrollTo('contact')}>
        Scroll Contact
      </button>
      <button type="button" onClick={() => scrollTo('missing-section')}>
        Scroll Missing
      </button>
    </div>
  );
};

describe('WalkthroughContext', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('throws when useWalkthrough is called outside WalkthroughProvider', () => {
    const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const BrokenConsumer: React.FC = () => {
      useWalkthrough();
      return null;
    };

    expect(() => render(<BrokenConsumer />)).toThrow(
      'useWalkthrough must be used inside WalkthroughProvider'
    );
    consoleErrorSpy.mockRestore();
  });

  it('provides defaults and toggles light/dark theme', async () => {
    const user = userEvent.setup();
    render(
      <WalkthroughProvider>
        <ContextHarness />
      </WalkthroughProvider>
    );

    expect(screen.getByTestId('theme')).toHaveTextContent('light');
    expect(screen.getByTestId('chapter')).toHaveTextContent('1');
    expect(screen.getByTestId('project-index')).toHaveTextContent('0');
    expect(screen.getByTestId('project-id')).toHaveTextContent(PROJECTS[0]?.id ?? '');
    expect(document.documentElement.classList.contains('dark')).toBe(false);

    await user.click(screen.getByRole('button', { name: 'Toggle Theme' }));
    expect(screen.getByTestId('theme')).toHaveTextContent('dark');
    expect(document.documentElement.classList.contains('dark')).toBe(true);

    await user.click(screen.getByRole('button', { name: 'Toggle Theme' }));
    expect(screen.getByTestId('theme')).toHaveTextContent('light');
    expect(document.documentElement.classList.contains('dark')).toBe(false);
  });

  it('wraps activeProjectIndex safely for negative and out-of-bounds indices', async () => {
    const user = userEvent.setup();
    render(
      <WalkthroughProvider>
        <ContextHarness />
      </WalkthroughProvider>
    );

    await user.click(screen.getByRole('button', { name: 'Wrap Prev' }));
    expect(screen.getByTestId('project-index')).toHaveTextContent(String(PROJECTS.length - 1));
    expect(screen.getByTestId('project-id')).toHaveTextContent(
      PROJECTS[PROJECTS.length - 1]?.id ?? ''
    );

    await user.click(screen.getByRole('button', { name: 'Wrap Next' }));
    expect(screen.getByTestId('project-index')).toHaveTextContent('0');
    expect(screen.getByTestId('project-id')).toHaveTextContent(PROJECTS[0]?.id ?? '');
  });

  it('pushes and dismisses toasts', async () => {
    const user = userEvent.setup();
    render(
      <WalkthroughProvider>
        <ContextHarness />
      </WalkthroughProvider>
    );

    expect(screen.getByTestId('toast-count')).toHaveTextContent('0');

    await user.click(screen.getByRole('button', { name: 'Push Toast' }));
    expect(screen.getByTestId('toast-count')).toHaveTextContent('1');
    expect(screen.getByText('Saved')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Dismiss Saved' }));
    expect(screen.getByTestId('toast-count')).toHaveTextContent('0');
  });

  it('handles scrollTo for missing targets without throwing', async () => {
    const user = userEvent.setup();
    render(
      <WalkthroughProvider>
        <ContextHarness />
      </WalkthroughProvider>
    );

    await user.click(screen.getByRole('button', { name: 'Scroll Missing' }));
    expect(screen.getByTestId('chapter')).toHaveTextContent('1');
  });
});
