import type { BinderPayload, CardDef, PackCard, PackPayload, Rarity, ThemeEntry } from '../types';
import { commitPull, getBinderOrder, getCollectionEntries, getCustomTemplates } from './mockStore';

export const MOCK_THEME: Record<Rarity, ThemeEntry> = {
  common: { label: 'Common', color: '#9ca3af' },
  rare: { label: 'Rare', color: '#38bdf8' },
  epic: { label: 'Epic', color: '#a78bfa' },
  legendary: { label: 'Legendary', color: '#fbbf24' },
  custom: { label: 'Player Made', color: '#34d399' },
};

/** Same shape as server `config.lua` catalog — keep in sync when you add cards. */
export const MOCK_CATALOG: CardDef[] = [
  {
    cardId: 'street_01',
    name: 'Downtown Drift',
    imageUrl: 'https://images.unsplash.com/photo-1514565131-fce0801e5785?w=600&h=840&fit=crop',
    rarity: 'common',
    description: 'A classic skyline at dusk.',
  },
  {
    cardId: 'street_02',
    name: 'Neon Alley',
    imageUrl: 'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=600&h=840&fit=crop',
    rarity: 'common',
    description: 'Rain-slick streets and glow.',
  },
  {
    cardId: 'muscle_01',
    name: 'V8 Thunder',
    imageUrl: 'https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?w=600&h=840&fit=crop',
    rarity: 'common',
    description: 'Muscle car heritage.',
  },
  {
    cardId: 'sport_01',
    name: 'Canyon Run',
    imageUrl: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=600&h=840&fit=crop',
    rarity: 'rare',
    description: 'Carve the switchbacks.',
  },
  {
    cardId: 'sport_02',
    name: 'Midnight Apex',
    imageUrl: 'https://images.unsplash.com/photo-1544636331-e26879cd4d9b?w=600&h=840&fit=crop',
    rarity: 'rare',
    description: 'Grip for days.',
  },
  {
    cardId: 'classic_01',
    name: 'Vintage Crown',
    imageUrl: 'https://images.unsplash.com/photo-1583121274602-3e2820c69888?w=600&h=840&fit=crop',
    rarity: 'rare',
    description: 'Timeless lines.',
  },
  {
    cardId: 'hyper_01',
    name: 'Carbon Mirage',
    imageUrl: 'https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?w=600&h=840&fit=crop',
    rarity: 'epic',
    description: 'Aerospace materials, asphalt soul.',
  },
  {
    cardId: 'hyper_02',
    name: 'Turbo Eclipse',
    imageUrl: 'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=600&h=840&fit=crop',
    rarity: 'epic',
    description: 'Boosted beyond reason.',
  },
  {
    cardId: 'mythic_01',
    name: 'Solar Flare GT',
    imageUrl: 'https://images.unsplash.com/photo-1494976388531-d1058494cdd8?w=600&h=840&fit=crop',
    rarity: 'legendary',
    description: 'The one they whisper about.',
  },
  {
    cardId: 'mythic_02',
    name: 'Obsidian Saint',
    imageUrl: 'https://images.unsplash.com/photo-1580273916550-e323be2ae537?w=600&h=840&fit=crop',
    rarity: 'legendary',
    description: 'Legend status unlocked.',
  },
];

const byRarity: Record<Rarity, CardDef[]> = {
  common: [],
  rare: [],
  epic: [],
  legendary: [],
};

for (const c of MOCK_CATALOG) {
  byRarity[c.rarity].push(c);
}

const RARITY_ORDER: Rarity[] = ['common', 'rare', 'epic', 'legendary'];
const WEIGHTS: Record<Rarity, number> = {
  common: 58,
  rare: 28,
  epic: 10,
  legendary: 4,
};

function rollRarity(): Rarity {
  const r = Math.floor(Math.random() * 100) + 1;
  let acc = 0;
  for (const rarity of RARITY_ORDER) {
    acc += WEIGHTS[rarity];
    if (r <= acc) return rarity;
  }
  return 'common';
}

function pickFromRarity(rarity: Rarity): CardDef {
  const pool = byRarity[rarity];
  if (!pool.length) return MOCK_CATALOG[Math.floor(Math.random() * MOCK_CATALOG.length)]!;
  return pool[Math.floor(Math.random() * pool.length)]!;
}

function packSize(): number {
  return Math.floor(Math.random() * (5 - 3 + 1)) + 3;
}

/**
 * Simulates server pack logic: sequential duplicate detection + store merge.
 */
export function generateMockPackPayload(): PackPayload {
  const n = packSize();
  const cards: PackCard[] = [];

  for (let i = 0; i < n; i++) {
    const rarity = rollRarity();
    const def = pickFromRarity(rarity);
    cards.push(commitPull(def));
  }

  return {
    packLabel: 'Standard Pack (mock)',
    cards,
    theme: MOCK_THEME,
  };
}

export function buildMockBinderPayload(): BinderPayload {
  return {
    catalog: [...MOCK_CATALOG, ...getCustomTemplates()],
    collection: getCollectionEntries(),
    binderOrder: getBinderOrder(),
    theme: MOCK_THEME,
  };
}
