import { useCallback, useState } from 'react';
import type { BinderPayload, PackPayload } from '../types';
import { buildMockBinderPayload, generateMockPackPayload } from './mockData';
import { resetMockCollection } from './mockStore';
import './devToolbar.css';

function postToApp(msg: { action: string; data?: PackPayload | BinderPayload }) {
  window.postMessage(msg, '*');
}

export function DevToolbar() {
  const [log, setLog] = useState<string>('');

  const pushPack = useCallback(() => {
    const data = generateMockPackPayload();
    postToApp({ action: 'packResult', data });
    setLog(`Pack: ${data.cards.length} cards (mock store updated)`);
  }, []);

  const pushBinder = useCallback(() => {
    const data = buildMockBinderPayload();
    postToApp({ action: 'binderData', data });
    setLog(`Binder: ${data.collection.length} unique cards`);
  }, []);

  const reset = useCallback(() => {
    resetMockCollection();
    postToApp({ action: 'reset' });
    setLog('Mock collection cleared + UI reset');
  }, []);

  return (
    <div className="tc-dev-toolbar" data-testid="fivem-dev-toolbar">
      <div className="tc-dev-toolbar__title">FiveM mock</div>
      <div className="tc-dev-toolbar__row">
        <button type="button" className="tc-dev-btn" onClick={pushPack}>
          Simulate pack open
        </button>
        <button type="button" className="tc-dev-btn" onClick={pushBinder}>
          Open binder
        </button>
        <button type="button" className="tc-dev-btn tc-dev-btn--danger" onClick={reset}>
          Reset mock data
        </button>
      </div>
      <div className="tc-dev-toolbar__hint">
        ESC closes the overlay. Binder order & “New” badges persist in this session until reset. Production builds omit this bar.
      </div>
      {log && <div className="tc-dev-toolbar__log">{log}</div>}
    </div>
  );
}
