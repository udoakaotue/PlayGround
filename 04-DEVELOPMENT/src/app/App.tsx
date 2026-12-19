import { MasterStage } from '@/components/layout/MasterStage';
import { CustomCursor } from '@/components/shared/CustomCursor';
import { SkipLink } from '@/components/shared/SkipLink';

/**
 * PLAY//GROUND Application Root — Stages 1–7 Complete.
 * Single pinned 100vw x 100dvh MasterStage containing Sections 01–06,
 * plus the separate flat CustomCursor layer above everything.
 */
export function App() {
  return (
    <>
      <SkipLink />
      <CustomCursor />
      <main id="main-content" tabIndex={-1}>
        <MasterStage />
      </main>
    </>
  );
}

export default App;
