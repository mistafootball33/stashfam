import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import { ErrorBoundary } from './components/ErrorBoundary';
import { StashfamProvider } from './state/StashfamProvider';
import { ToastProvider } from './state/ToastProvider';

import './styles/tokens.css';
import './styles/global.css';
import './styles/components.css';
import './styles/app.css';
import './styles/site.css';
import './styles/auth.css';
import './styles/report.css';
import './styles/design-system.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary>
      <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <StashfamProvider>
          <ToastProvider>
            <App />
          </ToastProvider>
        </StashfamProvider>
      </BrowserRouter>
    </ErrorBoundary>
  </StrictMode>,
);
