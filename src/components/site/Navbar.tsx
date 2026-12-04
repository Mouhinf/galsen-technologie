'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { X, ArrowRight, Phone } from 'lucide-react';
import Logo from '@/components/ui/Logo';
import { cn } from '@/lib/utils';
import { useTracking } from '@/lib/hooks/useTracking';
import { WHATSAPP_NUMBER } from '@/lib/constants';

const navLinks = [
  { name: 'Accueil', href: '/' },
  { name: 'Services', href: '/services' },
  { name: 'Réalisations', href: '/realisations' },
  { name: 'Formation', href: '/formation' },
  { name: 'Blog', href: '/blog' },
  { name: 'À propos', href: '/a-propos' },
  { name: 'Contact', href: '/contact' },
];

const isLinkActive = (pathname: string | null, href: string) => {
  if (!pathname) return false;
  if (href === '/') return pathname === '/';
  return pathname === href || pathname.startsWith(`${href}/`);
};

const Navbar = () => {
  const [scrolled, setScrolled] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [isMounted, setIsMounted] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const pathname = usePathname();
  const { trackEvent } = useTracking();

  const triggerRef = useRef<HTMLButtonElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLDivElement>(null);
  const returnFocusRef = useRef(false);
  const prevPathnameRef = useRef(pathname);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const closeMenu = useCallback((shouldRestoreFocus = false) => {
    returnFocusRef.current = shouldRestoreFocus;
    setIsOpen(false);
  }, []);

  // Close drawer automatically on route change
  useEffect(() => {
    if (prevPathnameRef.current !== pathname) {
      prevPathnameRef.current = pathname;
      if (isOpen) {
        returnFocusRef.current = false;
        setIsOpen(false);
      }
    }
  }, [pathname, isOpen]);

  // Close drawer automatically when resizing to desktop breakpoint (>= 1024px)
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1024 && isOpen) {
        returnFocusRef.current = false;
        setIsOpen(false);
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [isOpen]);

  // Smooth mount/unmount lifecycle for CSS transition (0 ghost focusable links when closed)
  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (isOpen) {
      setIsMounted(true);
      if (prefersReduced) {
        setIsVisible(true);
      } else {
        const raf = requestAnimationFrame(() => {
          requestAnimationFrame(() => setIsVisible(true));
        });
        return () => cancelAnimationFrame(raf);
      }
    } else if (isMounted) {
      setIsVisible(false);
      const delay = prefersReduced ? 0 : 240;
      const timer = setTimeout(() => {
        setIsMounted(false);
        if (returnFocusRef.current) {
          returnFocusRef.current = false;
          triggerRef.current?.focus();
        }
      }, delay);
      return () => clearTimeout(timer);
    }
  }, [isOpen, isMounted]);

  // Body scroll lock, WhatsApp coordination, Escape handler & keyboard focus trap
  useEffect(() => {
    if (!isOpen) return;

    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';
    document.documentElement.dataset.mobileMenuOpen = 'true';

    // Focus close button once drawer is mounted
    const focusTimer = setTimeout(() => {
      closeButtonRef.current?.focus();
    }, 40);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeMenu(true);
        return;
      }

      if (e.key === 'Tab' && drawerRef.current) {
        const focusables = drawerRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (focusables.length === 0) return;

        const first = focusables[0];
        const last = focusables[focusables.length - 1];

        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);

    return () => {
      clearTimeout(focusTimer);
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
      delete document.documentElement.dataset.mobileMenuOpen;
    };
  }, [isOpen, closeMenu]);

  return (
    <>
      <nav
        aria-label="Navigation principale"
        className={cn(
          'fixed top-0 left-0 w-full z-50 transition-all duration-300',
          scrolled || isOpen
            ? 'h-[64px] lg:h-[52px] bg-black/90 backdrop-blur-xl border-b border-white/10'
            : 'h-[64px] bg-black/35 backdrop-blur-md lg:bg-transparent lg:backdrop-blur-none'
        )}
      >
        <div className="max-w-[1320px] mx-auto h-full px-4 flex items-center justify-between gap-4">
          <Link
            href="/"
            aria-label="Accueil Galsen Technologie"
            className="flex-shrink-0 inline-flex items-center min-h-[44px] py-1 focus-visible:outline-2 focus-visible:outline-[var(--green-l)] rounded-lg"
          >
            <Logo size={42} priority />
          </Link>

          {/* Desktop Nav — preserved identically */}
          <div className="hidden lg:flex items-center gap-8">
            {navLinks.map((link) => {
              const active = isLinkActive(pathname, link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={active ? 'page' : undefined}
                  className={cn(
                    'text-[13px] font-medium tracking-wide transition-colors relative py-1',
                    active ? 'text-[var(--green-l)]' : 'text-white/70 hover:text-white'
                  )}
                >
                  {link.name}
                  {active && (
                    <div className="absolute bottom-0 left-0 w-full h-[1px] bg-[var(--green-l)] glow-green" />
                  )}
                </Link>
              );
            })}
          </div>

          <div className="hidden lg:block">
            <Link
              href="/contact"
              className="btn-primary text-[11px] px-5 py-2"
              onClick={() => trackEvent('cta_click', { label: 'navbar_rdv' })}
            >
              Prendre RDV
            </Link>
          </div>

          {/* Mobile Hamburger Toggle (>= 44x44px touch target, animated hamburger -> X) */}
          <button
            ref={triggerRef}
            type="button"
            aria-label={isOpen ? 'Fermer le menu de navigation' : 'Ouvrir le menu de navigation'}
            aria-expanded={isOpen}
            aria-controls="mobile-navigation-drawer"
            aria-haspopup="dialog"
            className={cn(
              'lg:hidden inline-flex items-center justify-center w-11 h-11 min-w-[44px] min-h-[44px] rounded-xl',
              'border border-white/15 bg-white/[0.04] text-white hover:bg-white/[0.1] hover:border-[var(--green-l)]/40',
              'transition-colors duration-200 touch-manipulation select-none'
            )}
            onClick={() => (isOpen ? closeMenu(true) : setIsOpen(true))}
          >
            <span className="relative w-5 h-4 flex flex-col justify-between items-center" aria-hidden="true">
              <span
                className={cn(
                  'block h-[2px] w-5 rounded-full bg-current transition-transform duration-200 ease-out motion-reduce:transition-none origin-center',
                  isOpen && 'translate-y-[7px] rotate-45'
                )}
              />
              <span
                className={cn(
                  'block h-[2px] w-5 rounded-full bg-current transition-opacity duration-200 ease-out motion-reduce:transition-none',
                  isOpen && 'opacity-0'
                )}
              />
              <span
                className={cn(
                  'block h-[2px] w-5 rounded-full bg-current transition-transform duration-200 ease-out motion-reduce:transition-none origin-center',
                  isOpen && '-translate-y-[7px] -rotate-45'
                )}
              />
            </span>
          </button>
        </div>
      </nav>

      {/* Mobile Navigation Side Drawer (Modal Dialog) */}
      {isMounted && (
        <div
          id="mobile-navigation-drawer"
          role="dialog"
          aria-modal="true"
          aria-label="Menu de navigation mobile"
          className="fixed inset-0 z-[100] lg:hidden"
        >
          {/* Backdrop */}
          <div
            aria-hidden="true"
            onClick={() => closeMenu(true)}
            className={cn(
              'fixed inset-0 bg-black/75 backdrop-blur-sm transition-opacity duration-200 ease-out motion-reduce:transition-none',
              isVisible ? 'opacity-100' : 'opacity-0'
            )}
          />

          {/* Sliding Drawer Panel */}
          <div
            ref={drawerRef}
            className={cn(
              'fixed top-0 right-0 z-[101] h-[100dvh] w-[min(86vw,360px)] max-w-full',
              'bg-[#060908]/[0.98] border-l border-white/10 shadow-[-24px_0_60px_rgba(0,0,0,0.9)]',
              'flex flex-col overflow-y-auto overscroll-contain',
              'transition-transform duration-[240ms] ease-out motion-reduce:transition-none',
              isVisible ? 'translate-x-0' : 'translate-x-full'
            )}
            style={{
              paddingTop: 'env(safe-area-inset-top, 0px)',
              paddingBottom: 'env(safe-area-inset-bottom, 0px)',
            }}
          >
            {/* Drawer Header */}
            <div className="flex items-center justify-between px-5 h-[64px] shrink-0 border-b border-white/10">
              <Link
                href="/"
                onClick={() => closeMenu(false)}
                aria-label="Accueil Galsen Technologie"
                className="inline-flex items-center gap-3 min-h-[44px]"
              >
                <Logo size={36} priority />
                <span className="font-display text-xs tracking-widest uppercase text-white/90">
                  Galsen Tech
                </span>
              </Link>
              <button
                ref={closeButtonRef}
                type="button"
                onClick={() => closeMenu(true)}
                aria-label="Fermer le menu"
                className="inline-flex items-center justify-center w-11 h-11 min-w-[44px] min-h-[44px] rounded-xl border border-white/15 bg-white/[0.04] text-white/80 hover:text-white hover:border-[var(--green-l)]/40 hover:bg-white/10 transition-colors duration-200 touch-manipulation"
              >
                <X size={20} aria-hidden="true" />
              </button>
            </div>

            {/* Navigation Links */}
            <nav aria-label="Navigation mobile" className="flex-1 px-4 py-5">
              <ul className="flex flex-col gap-2" role="list">
                {navLinks.map((link) => {
                  const active = isLinkActive(pathname, link.href);
                  return (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        aria-current={active ? 'page' : undefined}
                        onClick={() => closeMenu(false)}
                        className={cn(
                          'flex items-center justify-between min-h-[48px] px-4 py-3 rounded-xl text-base font-heading font-medium tracking-wide transition-colors duration-200 border',
                          active
                            ? 'bg-[#22C55E]/15 border-[#22C55E]/40 text-[var(--green-l)] font-semibold'
                            : 'bg-transparent border-transparent text-white/85 hover:text-white hover:bg-white/[0.05] hover:border-white/10'
                        )}
                      >
                        <span>{link.name}</span>
                        {active && (
                          <span
                            className="w-2 h-2 rounded-full bg-[var(--green-l)] glow-green shrink-0"
                            aria-hidden="true"
                          />
                        )}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>

            {/* Drawer Footer CTA */}
            <div className="px-5 py-5 shrink-0 border-t border-white/10 space-y-3 bg-black/40">
              <Link
                href="/contact"
                onClick={() => {
                  closeMenu(false);
                  trackEvent('cta_click', { label: 'mobile_rdv' });
                }}
                className="btn-primary w-full min-h-[48px] py-3 px-5 flex items-center justify-center gap-2 text-xs text-center"
              >
                <span>Prendre RDV</span>
                <ArrowRight size={15} aria-hidden="true" />
              </Link>
              <a
                href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent('Bonjour Galsen Technologie, je souhaite discuter de mon projet.')}`}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => closeMenu(false)}
                className="w-full min-h-[44px] py-2.5 px-4 rounded-lg border border-[#25D366]/35 bg-[#25D366]/10 text-[#4ADE80] hover:bg-[#25D366]/20 transition-colors duration-200 flex items-center justify-center gap-2 text-xs font-mono tracking-wider uppercase"
              >
                <Phone size={14} aria-hidden="true" />
                <span>WhatsApp direct</span>
              </a>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Navbar;
