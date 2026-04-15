export type Rarity = 'common' | 'rare' | 'epic' | 'legendary' | 'custom';

export interface ThemeEntry {
  label: string;
  color: string;
}

export interface CardDef {
  cardId: string;
  name: string;
  imageUrl: string;
  rarity: Rarity;
  description?: string;
  /** Set when the card was created by a player (binder / NUI). */
  isCustom?: boolean;
}

export interface PackCard extends CardDef {
  instanceId: string;
  isDuplicate: boolean;
}

export interface CollectionEntry {
  cardId: string;
  count: number;
  isNew: boolean;
}

export interface BinderPayload {
  catalog: CardDef[];
  collection: CollectionEntry[];
  binderOrder: string[];
  theme: Record<Rarity, ThemeEntry>;
}

export interface PackPayload {
  packLabel: string;
  cards: PackCard[];
  theme: Record<Rarity, ThemeEntry>;
}

export type NuiMessage =
  | { action: 'packResult'; data: PackPayload }
  | { action: 'binderData'; data: BinderPayload }
  | { action: 'reset' };

export type CreateCardResponse =
  | { ok: true; binderData: BinderPayload }
  | { ok: false; error: string };
