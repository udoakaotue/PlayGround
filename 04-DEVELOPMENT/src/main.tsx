import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { registerGsapPlugins } from '@/animations/gsap';
import { App } from '@/app/App';
import '@/styles/index.css';

// Register GSAP & ScrollTrigger foundation once at application boot
registerGsapPlugins();

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error('Root element #root was not found in index.html');
}

createRoot(rootElement).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
