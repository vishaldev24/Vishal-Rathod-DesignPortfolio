import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { App } from './App';

vi.mock('./components/BlenderStage3D', () => ({
  BlenderStage3D: () => <div data-testid="mock-blender-stage" />,
}));

describe('App', () => {
  it('renders root navigation, all five chapters, and mocked 3D stage', async () => {
    const { container } = render(<App />);

    expect(await screen.findByTestId('mock-blender-stage')).toBeInTheDocument();
    expect(screen.getByRole('navigation', { name: 'Primary' })).toBeInTheDocument();

    const main = container.querySelector('main');
    expect(main).not.toBeNull();
    expect(container.querySelector('#hero')).not.toBeNull();
    expect(container.querySelector('#origin')).not.toBeNull();
    expect(container.querySelector('#work')).not.toBeNull();
    expect(container.querySelector('#craft')).not.toBeNull();
    expect(container.querySelector('#contact')).not.toBeNull();
  });

  it('toggles studio theme from the top navigation bar', async () => {
    localStorage.clear();
    const user = userEvent.setup();
    render(<App />);

    const toDarkToggle = screen.getByRole('button', {
      name: 'Switch to dark mode',
    });
    expect(toDarkToggle).toBeInTheDocument();

    await user.click(toDarkToggle);
    expect(
      screen.getByRole('button', {
        name: 'Switch to light mode',
      })
    ).toBeInTheDocument();
  });
});
