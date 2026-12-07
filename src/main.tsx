import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './shell/App';
import './styles.css';
import { loadSettings } from './kit/storage';

// Load settings early so sounds etc. know the parent's choices from the first tap.
void loadSettings();

// Kid-proofing: no long-press context menu (it opens "Save image", "Inspect", etc.).
window.addEventListener('contextmenu', (e) => e.preventDefault());

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
