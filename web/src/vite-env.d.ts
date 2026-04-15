/// <reference types="vite/client" />

interface Window {
  GetParentResourceName?: () => string;
  /** Dev-only: see `src/dev/fivemMocks.ts` */
  __TC_NUI_MOCK__?: {
    handle(event: string, body?: unknown): Promise<unknown>;
  };
}
