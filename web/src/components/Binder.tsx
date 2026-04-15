import { useCallback, useEffect, useMemo, useState } from 'react';
import type { BinderPayload, CardDef, Rarity, ThemeEntry } from '../types';
import { nuiPost } from '../nui';
import { CreateCardModal } from './CreateCardModal';

type Props = {
  payload: BinderPayload;
  onClose: () => void;
  onBinderUpdate: (data: BinderPayload) => void;
};

function mergeOwnedOrder(catalog: CardDef[], collectionIds: Set<string>, binderOrder: string[]): string[] {
  const ordered: string[] = [];
  const seen = new Set<string>();
  for (const id of binderOrder) {
    if (collectionIds.has(id) && !seen.has(id)) {
      ordered.push(id);
      seen.add(id);
    }
  }
  const rest = catalog.map((c) => c.cardId).filter((id) => collectionIds.has(id) && !seen.has(id));
  rest.sort();
  for (const id of rest) ordered.push(id);
  return ordered;
}

export function Binder({ payload, onClose, onBinderUpdate }: Props) {
  const catalogById = useMemo(() => {
    const m = new Map<string, CardDef>();
    for (const c of payload.catalog) m.set(c.cardId, c);
    return m;
  }, [payload.catalog]);

  const owned = useMemo(() => {
    const ids = new Set<string>();
    for (const e of payload.collection) {
      if (e.count > 0) ids.add(e.cardId);
    }
    return ids;
  }, [payload.collection]);

  const countMap = useMemo(() => {
    const m = new Map<string, number>();
    for (const e of payload.collection) m.set(e.cardId, e.count);
    return m;
  }, [payload.collection]);

  const newMap = useMemo(() => {
    const m = new Set<string>();
    for (const e of payload.collection) {
      if (e.isNew) m.add(e.cardId);
    }
    return m;
  }, [payload.collection]);

  const [order, setOrder] = useState<string[]>(() => mergeOwnedOrder(payload.catalog, owned, payload.binderOrder));

  useEffect(() => {
    setOrder(mergeOwnedOrder(payload.catalog, owned, payload.binderOrder));
  }, [payload.catalog, payload.binderOrder, owned]);

  const [filter, setFilter] = useState<Rarity | 'all'>('all');
  const [query, setQuery] = useState('');
  const [createOpen, setCreateOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(t);
  }, [toast]);

  const filteredIds = useMemo(() => {
    const q = query.trim().toLowerCase();
    return order.filter((id) => {
      const def = catalogById.get(id);
      if (!def) return false;
      if (filter !== 'all' && def.rarity !== filter) return false;
      if (q && !def.name.toLowerCase().includes(q) && !def.cardId.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [order, catalogById, filter, query]);

  const persistOrder = useCallback((next: string[]) => {
    setOrder(next);
    void nuiPost('saveBinderOrder', { order: next });
  }, []);

  const onDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const onDropOn = (dragId: string, targetId: string) => {
    if (!dragId || dragId === targetId) return;
    const idxFrom = order.indexOf(dragId);
    const idxTo = order.indexOf(targetId);
    if (idxFrom < 0 || idxTo < 0) return;
    const next = order.slice();
    next.splice(idxFrom, 1);
    next.splice(idxTo, 0, dragId);
    persistOrder(next);
  };

  const handleClose = () => {
    void nuiPost('clearNewBadges');
    onClose();
  };

  return (
    <div className="tc-overlay">
      <div className="tc-panel tc-binder">
        <header className="tc-binder-header">
          <div>
            <div className="tc-kicker">Collection</div>
            <h1 className="tc-title">Binder</h1>
          </div>
          <div className="tc-binder-controls">
            <input
              className="tc-input"
              placeholder="Search name or id…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <select className="tc-select" value={filter} onChange={(e) => setFilter(e.target.value as Rarity | 'all')}>
              <option value="all">All rarities</option>
              <option value="common">Common</option>
              <option value="rare">Rare</option>
              <option value="epic">Epic</option>
              <option value="legendary">Legendary</option>
              <option value="custom">Player made</option>
            </select>
            <button type="button" className="tc-btn" onClick={() => setCreateOpen(true)}>
              Create card
            </button>
            <button type="button" className="tc-btn tc-btn-primary" onClick={handleClose}>
              Close
            </button>
          </div>
        </header>

        <div className="tc-binder-grid">
          {filteredIds.length === 0 && <div className="tc-empty">No cards match your filters.</div>}
          {filteredIds.map((id) => {
            const def = catalogById.get(id);
            if (!def) return null;
            const count = countMap.get(id) ?? 0;
            const isNew = newMap.has(id);
            return (
              <BinderCard
                key={id}
                def={def}
                theme={payload.theme}
                count={count}
                isNew={isNew}
                onDragStart={(e) => {
                  e.dataTransfer.setData('text/plain', id);
                  e.dataTransfer.effectAllowed = 'move';
                }}
                onDragOver={onDragOver}
                onDrop={(e) => {
                  const from = e.dataTransfer.getData('text/plain');
                  onDropOn(from, id);
                }}
              />
            );
          })}
        </div>

        <p className="tc-hint">Drag cards to reorder. Filters hide cards without removing them from your collection.</p>

        {toast && <div className="tc-toast">{toast}</div>}
      </div>

      {createOpen && (
        <CreateCardModal
          onClose={() => setCreateOpen(false)}
          onCreated={(data) => {
            onBinderUpdate(data);
            setCreateOpen(false);
            setToast('Card created and added to your binder.');
          }}
        />
      )}
    </div>
  );
}

function BinderCard({
  def,
  theme,
  count,
  isNew,
  onDragStart,
  onDragOver,
  onDrop,
}: {
  def: CardDef;
  theme: Record<Rarity, ThemeEntry>;
  count: number;
  isNew: boolean;
  onDragStart: (e: React.DragEvent) => void;
  onDragOver: (e: React.DragEvent) => void;
  onDrop: (e: React.DragEvent) => void;
}) {
  const spec = `rarity-${def.rarity}`;
  const rarityLabel = theme[def.rarity]?.label ?? def.rarity;
  return (
    <div
      className={`tc-binder-cell ${spec}`}
      draggable
      onDragStart={onDragStart}
      onDragOver={onDragOver}
      onDrop={onDrop}
      onDragEnd={(e) => e.dataTransfer.clearData()}
    >
      <div className={`tc-card-frame ${spec}`}>
        <div className="tc-card-media">
          <img src={def.imageUrl} alt="" draggable={false} />
          <div className="tc-card-shine" />
          {def.isCustom && <div className="tc-player-made-badge">Player made</div>}
        </div>
        <div className="tc-card-meta">
          <div className="tc-card-name">{def.name}</div>
          <div className="tc-card-rarity">{rarityLabel}</div>
        </div>
        {count > 1 && <div className="tc-count-badge">×{count}</div>}
        {isNew && <div className="tc-new-badge">New</div>}
      </div>
    </div>
  );
}
