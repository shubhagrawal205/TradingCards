import { useCallback, useEffect, useMemo, useState } from 'react';
import type { PackCard, PackPayload, Rarity } from '../types';

type Props = {
  payload: PackPayload;
  onClose: () => void;
};

function rarityClass(r: Rarity): string {
  return `rarity-${r}`;
}

function playRevealSound(rarity: Rarity) {
  try {
    const ctx = new AudioContext();
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.connect(g);
    g.connect(ctx.destination);
    const base =
      rarity === 'legendary' ? 740 : rarity === 'epic' ? 620 : rarity === 'rare' ? 520 : rarity === 'custom' ? 440 : 380;
    o.frequency.value = base;
    o.type = 'sine';
    g.gain.value = 0.04;
    o.start();
    o.stop(ctx.currentTime + 0.06);
    o.onended = () => void ctx.close();
  } catch {
    /* ignore */
  }
}

export function PackOpening({ payload, onClose }: Props) {
  const [revealed, setRevealed] = useState(0);
  const [instant, setInstant] = useState(false);
  const cards = payload.cards;

  const allRevealed = instant || revealed >= cards.length;

  useEffect(() => {
    if (instant) return;
    if (revealed >= cards.length) return;
    const idx = revealed;
    const t = window.setTimeout(() => {
      const c = cards[idx];
      if (c) playRevealSound(c.rarity);
      setRevealed((n) => n + 1);
    }, 520);
    return () => window.clearTimeout(t);
  }, [cards, revealed, instant]);

  const revealAll = useCallback(() => {
    setInstant(true);
    setRevealed(cards.length);
  }, [cards.length]);

  const title = useMemo(() => payload.packLabel || 'Card Pack', [payload.packLabel]);

  return (
    <div className="tc-overlay">
      <div className="tc-panel tc-pack">
        <header className="tc-pack-header">
          <div>
            <div className="tc-kicker">Pack opened</div>
            <h1 className="tc-title">{title}</h1>
          </div>
          <div className="tc-pack-actions">
            <button type="button" className="tc-btn tc-btn-ghost" onClick={revealAll}>
              Reveal all
            </button>
            <button type="button" className="tc-btn tc-btn-primary" onClick={onClose} disabled={!allRevealed}>
              Continue
            </button>
          </div>
        </header>

        <div className="tc-pack-strip">
          {cards.map((c, idx) => (
            <PackCardView key={c.instanceId} card={c} visible={instant || idx < revealed} />
          ))}
        </div>

        <p className="tc-hint">{allRevealed ? 'Cards saved to your collection.' : 'Revealing cards…'}</p>
      </div>
    </div>
  );
}

function PackCardView({ card, visible }: { card: PackCard; visible: boolean }) {
  const spec = rarityClass(card.rarity);
  return (
    <div className={`tc-pack-card-wrap ${spec} ${visible ? 'is-visible' : ''}`}>
      <div className={`tc-card-frame ${spec} ${card.isDuplicate ? 'is-dup' : ''}`}>
        <div className="tc-card-media">
          <img src={card.imageUrl} alt="" draggable={false} />
          <div className="tc-card-shine" />
        </div>
        <div className="tc-card-meta">
          <div className="tc-card-name">{card.name}</div>
          <div className="tc-card-rarity">{card.rarity}</div>
          {card.isDuplicate && <div className="tc-dup-pill">Duplicate</div>}
        </div>
      </div>
    </div>
  );
}
