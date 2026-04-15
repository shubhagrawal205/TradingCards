import { buildMockBinderPayload } from './mockData';
import { clearNewBadges, commitCustomCard, getCustomTemplates, setBinderOrder } from './mockStore';

export type NuiMockResult = unknown;

function looksLikeHttpUrl(raw: string): boolean {
  try {
    const u = new URL(raw.trim());
    return u.protocol === 'http:' || u.protocol === 'https:';
  } catch {
    return false;
  }
}

/**
 * Handles the same NUI callback names the Lua client registers.
 * Only used when `installFivemMocks()` is active (dev).
 */
export function handleMockNuiCallback(event: string, body: unknown): NuiMockResult {
  switch (event) {
    case 'closeUi':
      return { ok: true };
    case 'clearNewBadges':
      clearNewBadges();
      return { ok: true };
    case 'saveBinderOrder': {
      const order = (body as { order?: string[] } | undefined)?.order;
      setBinderOrder(Array.isArray(order) ? order : []);
      return { ok: true };
    }
    case 'createCard': {
      const b = body as { name?: string; imageUrl?: string; description?: string } | undefined;
      const name = (b?.name ?? '').trim();
      const imageUrl = (b?.imageUrl ?? '').trim();
      const description = typeof b?.description === 'string' ? b.description : undefined;
      if (!name || name.length > 80) {
        return { ok: false, error: 'Card name is required (max 80 characters).' };
      }
      if (!looksLikeHttpUrl(imageUrl)) {
        return { ok: false, error: 'Image URL must start with http:// or https://' };
      }
      if (description && description.trim().length > 500) {
        return { ok: false, error: 'Description is too long (max 500 characters).' };
      }
      const dup = name.toLowerCase();
      for (const c of getCustomTemplates()) {
        if (c.name.toLowerCase() === dup) {
          return { ok: false, error: 'You already have a custom card with this name.' };
        }
      }
      commitCustomCard(name, imageUrl, description);
      return { ok: true, binderData: buildMockBinderPayload() };
    }
    default:
      return { ok: true };
  }
}
