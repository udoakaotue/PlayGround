import { useCallback, useEffect, useRef, useState } from 'react';
import { Container } from '@/components/layout/Container';
import { ASSETS } from '@/config/assets';
import {
  isSectionActive,
  PROJECT_IDENTITY,
  SECTIONS,
  type SectionId,
} from '@/config/project';
import type { FilmNavStateDetail } from '@/sections/ShapeLaboratory/ShapeLaboratoryAnimations';
import { MobileNavigation } from './MobileNavigation';
import './Navigation.css';

export function Navigation() {
  const [activeSection, setActiveSection] = useState<SectionId>('enter');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [phase, setPhase] = useState<FilmNavStateDetail['phase']>('entrance');
  const [revealedOnScrollUp, setRevealedOnScrollUp] = useState(false);
  const lastScrollYRef = useRef(0);
  const upTravelRef = useRef(0);
  const downTravelRef = useRef(0);
  const revealedRef = useRef(false);
  const phaseRef = useRef<FilmNavStateDetail['phase']>('entrance');
  const toggleBtnRef = useRef<HTMLButtonElement>(null);

  const handleCloseMenu = useCallback(() => {
    setIsMobileMenuOpen(false);
    requestAnimationFrame(() => {
      toggleBtnRef.current?.focus();
    });
  }, []);

  const navigateToSection = useCallback((sectionId: SectionId) => {
    setActiveSection(sectionId);
    if (
      sectionId === 'enter' ||
      sectionId === 'play' ||
      sectionId === 'type' ||
      sectionId === 'experiment' ||
      sectionId === 'remix' ||
      sectionId === 'exit'
    ) {
      const hashName = sectionId === 'experiment' ? 'experiments' : sectionId;
      window.history.replaceState(null, '', `#${hashName}`);
      window.dispatchEvent(
        new CustomEvent('pg:navigate-section', {
          detail: { sectionId, smooth: true },
        }),
      );
    }
  }, []);

  // Automatically close mobile drawer if viewport expands into desktop layout
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(min-width: 960px)');
    const onDesktopChange = (e: MediaQueryListEvent) => {
      if (e.matches) setIsMobileMenuOpen(false);
    };
    mq.addEventListener('change', onDesktopChange);
    return () => mq.removeEventListener('change', onDesktopChange);
  }, []);

  // Coordinate nav visibility, layering & active section with the unified MasterStage timeline
  useEffect(() => {
    if (typeof window === 'undefined') return;
    lastScrollYRef.current = window.scrollY;

    const setRevealed = (next: boolean) => {
      if (revealedRef.current === next) return;
      revealedRef.current = next;
      setRevealedOnScrollUp(next);
    };

    const onFilmNavState = (e: Event) => {
      const detail = (e as CustomEvent<FilmNavStateDetail>).detail;
      if (!detail) return;
      const prevPhase = phaseRef.current;
      phaseRef.current = detail.phase;
      setPhase(detail.phase);
      setActiveSection(detail.activeSection);
      if (detail.phase === 'transitioning' || (prevPhase !== 'playing' && detail.phase === 'playing')) {
        upTravelRef.current = 0;
        downTravelRef.current = 0;
        setRevealed(false);
      }
    };

    // Hysteresis thresholds: ignore tiny trackpad reversals & inertia tails.
    // Require >= 96px of sustained upward scroll to reveal nav while pinned,
    // and >= 96px of sustained downward scroll to hide it again.
    const HYSTERESIS_PX = 96;
    const NOISE_DEADZONE_PX = 2;

    const onScroll = () => {
      const y = window.scrollY;
      const delta = y - lastScrollYRef.current;
      lastScrollYRef.current = y;

      if (phaseRef.current !== 'playing' || isMobileMenuOpen) {
        upTravelRef.current = 0;
        downTravelRef.current = 0;
        return;
      }

      if (Math.abs(delta) < NOISE_DEADZONE_PX) {
        return;
      }

      if (delta < 0) {
        // Scrolling up: accumulate upward travel, bleed downward accumulator
        upTravelRef.current += -delta;
        downTravelRef.current = Math.max(0, downTravelRef.current + delta);
        if (!revealedRef.current && upTravelRef.current >= HYSTERESIS_PX) {
          upTravelRef.current = 0;
          downTravelRef.current = 0;
          setRevealed(true);
        }
      } else {
        // Scrolling down: accumulate downward travel, bleed upward accumulator
        downTravelRef.current += delta;
        upTravelRef.current = Math.max(0, upTravelRef.current - delta);
        if (revealedRef.current && downTravelRef.current >= HYSTERESIS_PX) {
          upTravelRef.current = 0;
          downTravelRef.current = 0;
          setRevealed(false);
        }
      }
    };

    window.addEventListener('pg:film-nav-state', onFilmNavState);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('pg:film-nav-state', onFilmNavState);
      window.removeEventListener('scroll', onScroll);
    };
  }, [isMobileMenuOpen]);

  const isFadingInTransition = phase === 'transitioning' && !isMobileMenuOpen;
  const isHiddenInPlay = phase === 'playing' && !revealedOnScrollUp && !isMobileMenuOpen;
  const isElevated =
    isMobileMenuOpen ||
    phase === 'finale' ||
    (phase === 'playing' && revealedOnScrollUp);

  const headerClass = [
    'pg-header',
    isFadingInTransition ? 'pg-header--fading' : '',
    isHiddenInPlay ? 'pg-header--hidden' : '',
    isElevated ? 'pg-header--elevated' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <header
      className={headerClass}
      onFocus={() => {
        if (phaseRef.current === 'playing') {
          revealedRef.current = true;
          setRevealedOnScrollUp(true);
        }
      }}
    >
      <Container>
        <div className="pg-nav-bar">
          <a
            href="#enter"
            className="pg-nav-brand"
            aria-label={`${PROJECT_IDENTITY.name} — Return to Entrance`}
            onClick={(e) => {
              e.preventDefault();
              navigateToSection('enter');
              if (isMobileMenuOpen) setIsMobileMenuOpen(false);
            }}
          >
            <img
              src={ASSETS.brand.wordmarkPrimaryDark}
              alt={PROJECT_IDENTITY.name}
              width={213}
              height={20}
              className="pg-nav-brand-full"
            />
            <img
              src={ASSETS.brand.wordmarkCompactDark}
              alt={PROJECT_IDENTITY.compactName}
              width={100}
              height={22}
              className="pg-nav-brand-compact"
            />
          </a>

          <nav className="pg-nav-desktop" aria-label="Primary navigation">
            <ul className="pg-nav-list">
              {SECTIONS.map((section) => {
                const enabled = isSectionActive(section.id);
                const isCurrent = enabled && activeSection === section.id;

                return (
                  <li key={section.id}>
                    {enabled ? (
                      <a
                        href={`#${section.id}`}
                        className="pg-nav-link pg-mono pg-mono--bold"
                        aria-current={isCurrent ? 'location' : undefined}
                        onClick={(e) => {
                          e.preventDefault();
                          navigateToSection(section.id);
                        }}
                      >
                        {isCurrent && (
                          <span className="pg-nav-active-dot" aria-hidden="true" />
                        )}
                        <span>{section.navLabel}</span>
                      </a>
                    ) : (
                      <span
                        className="pg-nav-link pg-nav-link--upcoming pg-mono pg-mono--bold"
                        aria-disabled="true"
                        title={`${section.title} — scheduled for upcoming stage`}
                      >
                        {section.navLabel}
                      </span>
                    )}
                  </li>
                );
              })}
            </ul>
          </nav>

          <button
            ref={toggleBtnRef}
            type="button"
            className="pg-nav-toggle pg-mono pg-mono--bold"
            aria-expanded={isMobileMenuOpen}
            aria-controls="pg-mobile-nav-drawer"
            aria-label={isMobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            onClick={() => setIsMobileMenuOpen((prev) => !prev)}
          >
            {isMobileMenuOpen ? '[ × CLOSE ]' : '[ MENU ]'}
          </button>
        </div>
      </Container>

      <MobileNavigation
        isOpen={isMobileMenuOpen}
        activeSection={activeSection}
        onClose={handleCloseMenu}
        onSelectSection={navigateToSection}
      />
    </header>
  );
}
