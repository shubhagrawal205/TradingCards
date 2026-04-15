# Trading Cards — stakeholder summary & technical handoff

This document is written for **management** (what shipped, why it matters) and **engineering** (how it works, how to operate it). You can share the first section as an email or talking points; the rest is reference for implementation and maintenance.

---

## 1. Executive summary (for your manager)

**What it is:** A **FiveM (CFX)** resource that gives players a **digital trading card** experience: opening packs, collecting cards, and viewing them in a **binder** UI built with **React** inside the game (NUI).

**What was added:** **Player-created trading cards.** Players can design a card in-game by entering a **name**, an **image URL** (hosted image link; no file upload yet), and an optional **description**. The server stores the card, ties it to that player’s account (identifier), and the card **appears immediately** in their binder next to official catalog cards.

**Why it matters:** It extends retention and creativity without a separate art pipeline—players supply their own image URLs. The system stays **backward compatible** with existing packs and collections.

**Risks / constraints (be transparent):** Images load from **external URLs** (trust, broken links, inappropriate content policies are server/community decisions). There is a **per-player cap** on how many distinct custom templates they can create (default: 32). **Duplicate custom names** per player are blocked.

**Deliverable:** Code in this repo; persistence in `data/collections.json`; UI built to `html/` from `web/` via Vite.

---

## 2. User-facing behavior

| Action | Result |
|--------|--------|
| Open binder | Full collection view: official cards + player-made cards, search, rarity filter, drag-to-reorder, copy counts (×N), “New” badges. |
| **Create card** | Opens a modal: required name & HTTPS/HTTP image URL, optional description, live preview, validation, loading state, success/error messages. |
| After successful create | Modal closes, binder refreshes with the new card, short success toast. Player-made cards show a **“Player made”** tag and use the **custom** rarity styling. |
| Packs | Unchanged: still draw only from the static catalog in `config.lua`. Custom cards are **not** in pack pools. |

Default keybinds (client): **F7** — binder; **F8** — test pack (dev-style command also registered).

---

## 3. Architecture (high level)

```mermaid
flowchart LR
  subgraph client [Client Lua]
    NUI[NUI / React]
    CB[NUI callbacks]
  end
  subgraph server [Server Lua]
    EV[Net events]
    ST[storage.lua + collections.json]
  end
  NUI -->|fetch POST /callback| CB
  CB -->|TriggerServerEvent| EV
  EV --> ST
  EV -->|TriggerClientEvent| NUI
```

- **React (NUI)** talks to **client Lua** through `fetch('https://<resourceName>/<callback>', …)` (e.g. `createCard`, `saveBinderOrder`).
- **Client Lua** forwards to **server Lua** with `RegisterNetEvent` / `TriggerServerEvent`.
- **Server** reads/writes **`data/collections.json`** via `LoadResourceFile` / `SaveResourceFile` (see `server/storage.lua`).

---

## 4. Data model (collections)

File: **`data/collections.json`**

Top-level shape:

```json
{
  "players": {
    "<primary_identifier>": {
      "counts": { "<cardId>": <number> },
      "binderOrder": ["<cardId>", "..."],
      "pendingNew": ["<cardId>", "..."],
      "customCards": [
        {
          "cardId": "custom_<hex>",
          "name": "...",
          "imageUrl": "https://...",
          "rarity": "custom",
          "description": "... or omitted",
          "creator": "<same identifier>",
          "createdAt": <unix_seconds>
        }
      ]
    }
  }
}
```

- **Official cards** live in **`config.lua`** (`Config.Cards`); counts reference `cardId` values from that catalog.
- **Custom cards** have `cardId` prefixed with `custom_`; each template is one object in **`customCards`**, and **`counts`** holds owned quantity (currently +1 on create; same model as catalog for future “copies”).

---

## 5. Events & NUI callbacks (reference)

### Client → Server (network)

| Event | Purpose |
|-------|---------|
| `tradingcards:server:openPack` | Open a pack (`packKey`, e.g. `default`). |
| `tradingcards:server:getBinder` | Request binder payload for NUI. |
| `tradingcards:server:clearNewBadges` | Clear “New” markers. |
| `tradingcards:server:saveBinderOrder` | Persist binder order (sanitized to known card IDs). |
| **`tradingcards:server:createCard`** | Create a player card; payload: `{ name, imageUrl, description? }`. |

### Server → Client

| Event | Purpose |
|-------|---------|
| `tradingcards:client:packResult` | Pack opening UI payload. |
| `tradingcards:client:binderData` | Full binder payload (merged catalog + collection + theme + order). |
| **`tradingcards:client:createCardResult`** | Result of create: `{ ok: true, binderData }` or `{ ok: false, error }`. |

### NUI callbacks (POST body JSON)

| Callback | Notes |
|----------|--------|
| `closeUi` | Release focus, reset UI. |
| `clearNewBadges` | Server clears pending new. |
| `saveBinderOrder` | Body: `{ order: string[] }`. |
| **`createCard`** | Body: `{ name, imageUrl, description? }`. Response matches `createCardResult` (used to refresh binder in one round trip). |

---

## 6. Configuration (`config.lua`)

| Setting | Role |
|---------|------|
| `Config.Cards` | Official catalog (packs + binder metadata). |
| `Config.RarityWeights` / `Config.RarityTheme` | Roll weights and NUI colors/labels. **`custom`** tier = player-made label. |
| **`Config.MaxCustomCardsPerPlayer`** | Max distinct custom templates per player (default **32**). |
| `Config.Packs` | Pack profiles (e.g. `default`). |

---

## 7. Frontend (React) — important paths

| Path | Role |
|------|------|
| `web/src/components/Binder.tsx` | Binder grid, filters, create button, toast, drag-reorder. |
| `web/src/components/CreateCardModal.tsx` | Create-card form, preview, validation, `nuiPost('createCard')`. |
| `web/src/types.ts` | Types including `Rarity` (`custom`), `CardDef.isCustom`, payloads. |
| `web/src/nui.ts` | `getResourceName()`, `nuiPost()` for NUI `fetch`. |
| `web/src/styles.css` | Global styles (including binder **select** contrast for CEF). |

Build: from `web/`, run **`npm run build`** → output to **`html/`** (see `web/vite.config.ts`).

---

## 8. Testing (short)

- **Local UI:** `cd web && npm run dev` — mock toolbar can open binder and exercise create flow without a server.
- **In-game:** `ensure <ResourceName>`; **F7** binder, use **Create card** with a valid `https://` image URL; confirm persistence in `data/collections.json` after restart.

---

## 9. Suggested roadmap (not implemented)

- File upload / server-hosted images instead of raw URLs.
- Moderation (blocklist, admin delete, reporting).
- Theming per server or per season.
- Optional: custom cards in special packs, trading between players, marketplace.

---

## 10. One-paragraph “send to manager” copy (optional paste)

We extended the in-game **Trading Cards** system so players can **create their own cards** with a name, optional description, and an **image URL**, stored server-side and shown in the same **binder** as official cards. Creation is capped per player, duplicate names per player are prevented, and packs still only award **catalog** cards—so existing balance is preserved. The UI includes validation, preview, and clearer form controls for FiveM’s browser. Technical details, events, and data layout are documented in **`docs/STAKEHOLDER_AND_TECHNICAL_HANDOFF.md`** for handoff and audits.

---

*Document version: aligned with repo state at time of writing. Update this file when behavior or contracts change.*
