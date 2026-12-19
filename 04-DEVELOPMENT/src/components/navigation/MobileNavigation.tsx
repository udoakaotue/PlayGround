import { useEffect, useRef } from 'react';
import { Container } from '@/components/layout/Container';
import { isSectionActive, SECTIONS, type SectionId } from '@/config/project';
import { gsap, MOTION_DURATION, MOTION_EASE } from '@/animations/gsap';
import { useReducedMotion } from '@/hooks/useReducedMotion';

export interface MobileNavigationProps {
  isOpen: boolean;
  activeSection: SectionId;
  onClose: () => void;
  onSelectSection: (id: SectionId) => void;
}

export function MobileNavigation({
  isOpen,
  activeSection,
  onClose,
  onSelectSection,
}: MobileNavigationProps) {
  const drawerRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const prefersReducedMotion = useReducedMotion();

  // Escape dismissal & initial focus handoff into drawer
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    closeBtnRef.current?.focus();

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  // Controlled GSAP entrance when drawer opens (respects reduced motion)
  useEffect(() => {
    if (!isOpen || !drawerRef.current || prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      gsap.from(drawerRef.current, {
        y: -14,
        opacity: 0,
        duration: MOTION_DURATION.fast,
        ease: MOTION_EASE.standard,
        clearProps: 'transform,opacity',
      });
    }, drawerRef);

    return () => ctx.revert();
  }, [isOpen, prefersReducedMotion]);

  if (!isOpen) return null;

  return (
    <>
      <div
        className="pg-mobile-backdrop"
        aria-hidden="true"
        onClick={onClose}
      />
      <div
        ref={drawerRef}
        id="pg-mobile-nav-drawer"
        className="pg-mobile-drawer pg-surface-ink"
        role="dialog"
        aria-modal="true"
        aria-label="Mobile navigation menu"
      >
        <Container>
          <div className="pg-mobile-drawer-top">
            <span className="pg-mono pg-mono--bold" style={{ color: 'var(--color-lime)' }}>
              [ NAVIGATION // 01–06 ]
            </span>
            <button
              ref={closeBtnRef}
              type="button"
              className="pg-mobile-close-btn pg-mono pg-mono--bold"
              onClick={onClose}
              aria-label="Close navigation menu"
            >
              [ × CLOSE ]
            </button>
          </div>

          <nav aria-label="Mobile sections">
            <ul className="pg-mobile-list">
              {SECTIONS.map((section) => {
                const enabled = isSectionActive(section.id);
                const isCurrent = enabled && activeSection === section.id;

                return (
                  <li key={section.id} className="pg-mobile-item">
                    {enabled ? (
                      <a
                        href={`#${section.id}`}
                        className={`pg-mobile-link pg-mono pg-mono--bold ${
                          isCurrent ? 'pg-mobile-link--active' : ''
                        }`.trim()}
                        aria-current={isCurrent ? 'location' : undefined}
                        onClick={(e) => {
                          e.preventDefault();
                          onSelectSection(section.id);
                          onClose();
                        }}
                      >
                        <span>{section.navLabel}</span>
                        <span className="pg-mobile-status-tag">
                          {isCurrent ? 'ACTIVE' : 'JUMP ↘'}
                        </span>
                      </a>
                    ) : (
                      <span
                        className="pg-mobile-link pg-mobile-link--upcoming pg-mono"
                        aria-disabled="true"
                      >
                        <span>{section.navLabel}</span>
                        <span className="pg-mobile-status-tag">NEXT STAGE</span>
                      </span>
                    )}
                  </li>
                );
              })}
            </ul>
          </nav>
        </Container>
      </div>
    </>
  );
}
