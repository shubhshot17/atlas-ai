import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { AtlasAuthProvider } from '@/lib/auth';

const container = document.getElementById('root');

if (!container) {
  throw new Error('Root element "#root" was not found in index.html.');
}

createRoot(container).render(
  <StrictMode>
    <AtlasAuthProvider>
      <App />
    </AtlasAuthProvider>
  </StrictMode>,
);
