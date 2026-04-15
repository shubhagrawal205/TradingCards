export function getResourceName(): string {
  const w = window as Window & { GetParentResourceName?: () => string };
  if (typeof w.GetParentResourceName === 'function') {
    return w.GetParentResourceName();
  }
  return 'TradingCards';
}

/**
 * In the browser dev server, `installFivemMocks()` wires `window.__TC_NUI_MOCK__`
 * so callbacks never hit `fetch`. Production + real FiveM use HTTPS NUI.
 */
export async function nuiPost<T>(event: string, body?: unknown): Promise<T> {
  if (import.meta.env.DEV && typeof window !== 'undefined' && window.__TC_NUI_MOCK__) {
    return (await window.__TC_NUI_MOCK__.handle(event, body)) as T;
  }
  const res = await fetch(`https://${getResourceName()}/${event}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=UTF-8' },
    body: JSON.stringify(body ?? {}),
  });
  return (await res.json()) as T;
}
