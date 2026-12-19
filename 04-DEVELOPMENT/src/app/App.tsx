import { MasterStage } from '@/components/layout/MasterStage';
import { SkipLink } from '@/components/shared/SkipLink';

/**
 * PLAY//GROUND Application Root — Phase 4, Stage 3 (Unified Stacked Transitions).
 * Entrance, Navigation, and Shape Laboratory live as stacked layers inside one
 * pinned 100vw x 100dvh MasterStage controlled by a single ScrollTrigger.
 */
export function App() {
  return (
    <>
      <SkipLink />
      <main id="main-content" tabIndex={-1}>
        <MasterStage />
      </main>
    </>
  );
}

export default App;
