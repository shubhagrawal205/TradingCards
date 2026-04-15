import type { CardDef, CollectionEntry, PackCard } from '../types';

let counts: Record<string, number> = {};
const pendingNew = new Set<string>();
let binderOrder: string[] = [];
let customTemplates: CardDef[] = [];

function makeInstanceId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `inst_${Math.random().toString(36).slice(2)}_${Date.now().toString(36)}`;
}

export function resetMockCollection(): void {
  counts = {};
  pendingNew.clear();
  binderOrder = [];
  customTemplates = [];
}

function makeCardId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `custom_${crypto.randomUUID()}`;
  }
  return `custom_${Math.random().toString(36).slice(2)}_${Date.now().toString(36)}`;
}

/**
 * Dev-only: mirrors server custom card creation for the mock NUI bridge.
 */
export function commitCustomCard(name: string, imageUrl: string, description?: string): CardDef {
  const cardId = makeCardId();
  const def: CardDef = {
    cardId,
    name,
    imageUrl,
    rarity: 'custom',
    description: description?.trim() ? description.trim() : undefined,
    isCustom: true,
  };
  customTemplates.push(def);
  const prev = counts[cardId] ?? 0;
  counts[cardId] = prev + 1;
  if (prev === 0) {
    pendingNew.add(cardId);
  }
  return def;
}

export function getCustomTemplates(): CardDef[] {
  return customTemplates.slice();
}

/**
 * One pack pull — mirrors server sequential duplicate / “new” handling.
 */
export function commitPull(def: CardDef): PackCard {
  const prev = counts[def.cardId] ?? 0;
  counts[def.cardId] = prev + 1;
  if (prev === 0) {
    pendingNew.add(def.cardId);
  }
  return {
    cardId: def.cardId,
    name: def.name,
    imageUrl: def.imageUrl,
    rarity: def.rarity,
    description: def.description,
    instanceId: makeInstanceId(),
    isDuplicate: prev > 0,
  };
}

export function clearNewBadges(): void {
  pendingNew.clear();
}

export function setBinderOrder(order: string[]): void {
  binderOrder = order.slice();
}

export function getBinderOrder(): string[] {
  return binderOrder.slice();
}

export function getCollectionEntries(): CollectionEntry[] {
  const out: CollectionEntry[] = [];
  for (const [cardId, count] of Object.entries(counts)) {
    if (count <= 0) continue;
    out.push({
      cardId,
      count,
      isNew: pendingNew.has(cardId),
    });
  }
  out.sort((a, b) => a.cardId.localeCompare(b.cardId));
  return out;
}
