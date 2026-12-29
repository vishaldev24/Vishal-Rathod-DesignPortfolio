import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { WalkthroughProvider } from '../context/WalkthroughContext';
import { PROFILE } from '../data/portfolio';
import { ContactBay3D } from './ContactBay3D';
import { ToastStack } from './SpatialPrimitives';

const renderContactBay = () =>
  render(
    <WalkthroughProvider>
      <ContactBay3D />
      <ToastStack />
    </WalkthroughProvider>
  );

describe('ContactBay3D', () => {
  it('renders contact information and social links', () => {
    renderContactBay();

    expect(screen.getByRole('heading', { name: /build something lasting\./i })).toBeInTheDocument();
    expect(screen.getByText(PROFILE.email)).toBeInTheDocument();
    expect(screen.getByText(PROFILE.phone)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /linkedin/i })).toHaveAttribute(
      'href',
      PROFILE.linkedin
    );
    expect(screen.getByRole('link', { name: /github/i })).toHaveAttribute('href', PROFILE.github);
  });

  it('copies email to clipboard and displays confirmation toast', async () => {
    const user = userEvent.setup();
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText },
    });

    renderContactBay();

    await user.click(screen.getByRole('button', { name: new RegExp(PROFILE.email, 'i') }));

    expect(writeText).toHaveBeenCalledWith(PROFILE.email);
    expect(screen.getByText('COPIED')).toBeInTheDocument();
    expect(screen.getByText('Email copied')).toBeInTheDocument();
  });

  it('submits a valid inquiry, resets fields, and shows toast feedback', async () => {
    const user = userEvent.setup();
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      json: async () => ({ success: 'true' }),
    } as Response);

    try {
      renderContactBay();

      const nameInput = screen.getByLabelText('Your name');
      const emailInput = screen.getByLabelText('Your email');
      const messageInput = screen.getByLabelText('Your message');

      await user.type(nameInput, 'Alex');
      await user.type(emailInput, 'alex@example.com');
      await user.type(messageInput, 'Interested in discussing a design role.');
      await user.click(screen.getByRole('button', { name: /send message/i }));

      expect(await screen.findByText('Delivered!')).toBeInTheDocument();
      expect(screen.getByText('Inquiry delivered')).toBeInTheDocument();
      expect(nameInput).toHaveValue('');
      expect(emailInput).toHaveValue('');
      expect(messageInput).toHaveValue('');
    } finally {
      fetchSpy.mockRestore();
    }
  });

  it('supports sketchpad ink switching, drawing, clearing, and PNG download', async () => {
    localStorage.clear();
    const user = userEvent.setup();
    const { container } = renderContactBay();
    const canvas = container.querySelector('canvas');
    expect(canvas).not.toBeNull();

    vi.spyOn(canvas!, 'getBoundingClientRect').mockReturnValue({
      left: 0,
      top: 0,
      width: 400,
      height: 300,
      right: 400,
      bottom: 300,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    });

    const ctx = canvas!.getContext('2d');
    expect(ctx).not.toBeNull();

    await user.click(screen.getByRole('button', { name: 'Violet ink' }));
    fireEvent.pointerDown(canvas!, { pointerId: 1, clientX: 20, clientY: 30 });
    fireEvent.pointerMove(canvas!, { pointerId: 1, clientX: 50, clientY: 60 });
    fireEvent.pointerUp(canvas!, { pointerId: 1 });

    expect(ctx!.strokeStyle).toBe('#6222C4');
    expect(ctx!.beginPath).toHaveBeenCalled();
    expect(ctx!.lineTo).toHaveBeenCalled();
    expect(ctx!.stroke).toHaveBeenCalled();

    await user.click(screen.getByRole('button', { name: 'Clear sketch' }));
    expect(ctx!.clearRect).toHaveBeenCalledWith(0, 0, 400, 300);

    const anchorClickSpy = vi
      .spyOn(HTMLAnchorElement.prototype, 'click')
      .mockImplementation(() => {});
    await user.click(screen.getByRole('button', { name: 'Download sketch PNG' }));
    expect(anchorClickSpy).toHaveBeenCalled();
    expect(screen.getByText('Sketch saved')).toBeInTheDocument();
  });
});
