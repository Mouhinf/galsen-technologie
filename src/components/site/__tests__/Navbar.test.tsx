import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import Navbar from '../Navbar';

jest.mock('next/navigation', () => ({
  usePathname: () => '/realisations',
}));

jest.mock('@/lib/hooks/useTracking', () => ({
  useTracking: () => ({ trackEvent: jest.fn() }),
}));

beforeAll(() => {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: jest.fn().mockImplementation((query: string) => ({
      matches: true, // reduced motion for deterministic synchronous teardown in unit tests
      media: query,
      onchange: null,
      addListener: jest.fn(),
      removeListener: jest.fn(),
      addEventListener: jest.fn(),
      removeEventListener: jest.fn(),
      dispatchEvent: jest.fn(),
    })),
  });
});

describe('Navbar mobile drawer accessibility & behavior', () => {
  it('renders hamburger button with proper ARIA attributes and no dialog when closed', () => {
    render(<Navbar />);
    const toggle = screen.getByRole('button', { name: /ouvrir le menu/i });
    expect(toggle).toHaveAttribute('type', 'button');
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(toggle).toHaveAttribute('aria-controls', 'mobile-navigation-drawer');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('opens modal drawer, locks body scroll, marks active page, and closes on Escape restoring scroll', async () => {
    render(<Navbar />);
    const toggle = screen.getByRole('button', { name: /ouvrir le menu/i });

    fireEvent.click(toggle);
    const dialog = await screen.findByRole('dialog');
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    expect(document.body.style.overflow).toBe('hidden');
    expect(document.documentElement.dataset.mobileMenuOpen).toBe('true');

    // Active link inside drawer has aria-current="page"
    const activeLinks = screen.getAllByRole('link', { name: 'Réalisations' });
    expect(activeLinks.some((a) => a.getAttribute('aria-current') === 'page')).toBe(true);

    // Close via Escape
    fireEvent.keyDown(document, { key: 'Escape' });
    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });
    expect(document.body.style.overflow).toBe('');
    expect(document.documentElement.dataset.mobileMenuOpen).toBeUndefined();
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
  });
});
