import { handleMockNuiCallback } from './mockNuiBridge';

/**
 * Call once before React mounts (dev only).
 * Removes the need for a running FXServer / CEF NUI fetch bridge.
 */
export function installFivemMocks(): void {
  const w = window as Window & {
    GetParentResourceName?: () => string;
    __TC_NUI_MOCK__?: {
      handle(event: string, body?: unknown): Promise<unknown>;
    };
  };

  w.GetParentResourceName = () => 'TradingCards';

  w.__TC_NUI_MOCK__ = {
    handle(event: string, body?: unknown) {
      return Promise.resolve(handleMockNuiCallback(event, body));
    },
  };
}
