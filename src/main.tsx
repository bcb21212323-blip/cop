import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

// Suppress benign developer environment HMR websocket failures to keep console & workspace clean
if (typeof window !== 'undefined') {
  window.addEventListener('unhandledrejection', (event) => {
    const reason = event.reason?.message || String(event.reason);
    if (
      reason.includes('WebSocket') || 
      reason.includes('websocket') || 
      reason.includes('HMR') ||
      reason.includes('vite')
    ) {
      event.preventDefault(); // Prevent standard browser crash overlays
      console.warn('Suppressed benign HMR WS rejection:', reason);
    }
  });

  window.addEventListener('error', (event) => {
    const msg = event.message || '';
    if (
      msg.includes('WebSocket') || 
      msg.includes('websocket') || 
      msg.includes('HMR') ||
      msg.includes('vite')
    ) {
      event.preventDefault();
      console.warn('Suppressed benign HMR error:', msg);
    }
  });
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
