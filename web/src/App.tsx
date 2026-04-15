import { useCallback, useEffect, useState } from 'react';
import type { BinderPayload, NuiMessage, PackPayload } from './types';
import { Binder } from './components/Binder';
import { PackOpening } from './components/PackOpening';
import { nuiPost } from './nui';

type View =
  | { kind: 'idle' }
  | { kind: 'pack'; data: PackPayload }
  | { kind: 'binder'; data: BinderPayload };

export default function App() {
  const [view, setView] = useState<View>({ kind: 'idle' });

  const close = useCallback(() => {
    setView({ kind: 'idle' });
    void nuiPost('closeUi');
  }, []);

  useEffect(() => {
    const handler = (event: MessageEvent<NuiMessage>) => {
      const msg = event.data;
      if (!msg || typeof msg !== 'object') return;
      if (msg.action === 'packResult') {
        setView({ kind: 'pack', data: msg.data });
      } else if (msg.action === 'binderData') {
        setView({ kind: 'binder', data: msg.data });
      } else if (msg.action === 'reset') {
        setView({ kind: 'idle' });
      }
    };
    window.addEventListener('message', handler);
    return () => window.removeEventListener('message', handler);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        close();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [close]);

  if (view.kind === 'idle') {
    return null;
  }

  if (view.kind === 'pack') {
    return <PackOpening payload={view.data} onClose={close} />;
  }

  return (
    <Binder
      payload={view.data}
      onClose={close}
      onBinderUpdate={(data) => setView({ kind: 'binder', data })}
    />
  );
}
