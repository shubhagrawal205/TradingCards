import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './styles.css';

void (async function bootstrap() {
  if (import.meta.env.DEV) {
    const { installFivemMocks } = await import('./dev/fivemMocks');
    installFivemMocks();
  }

  const DevToolbar = import.meta.env.DEV ? (await import('./dev/DevToolbar')).DevToolbar : null;

  ReactDOM.createRoot(document.getElementById('root')!).render(
    <React.StrictMode>
      <App />
      {import.meta.env.DEV && DevToolbar ? <DevToolbar /> : null}
    </React.StrictMode>,
  );
})();
