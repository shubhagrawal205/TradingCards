# TradingCards (FiveM)

Trading card packs, collection persistence, and a React NUI binder—including player-created custom cards.

## After cloning: how to run

### 1. Build the NUI (required before FiveM)

The game loads the UI from **`html/`**, which is built from **`web/`**:

```powershell
cd web
npm install
npm run build
```

This updates **`html/index.html`** and **`html/assets/`**. Skipping this step can leave the resource without a working UI.

### 2. Install the resource on your server

1. Place this folder (the one containing `fxmanifest.lua`) under your server’s **`resources`** directory, for example:  
   `server-data/resources/[local]/TradingCards`
2. In **`server.cfg`** (or your resource starter):

   ```cfg
   ensure TradingCards
   ```

   Use the **exact folder name** if you renamed the resource.

3. **Node.js is only needed on your machine to build** the `web/` app. The live server does not need Node at runtime—only the built **`html/`** files.

### 3. Start the server and test in-game

- Start **FXServer** as usual.
- Default keybinds (see `client/main.lua`):
  - **F7** — open binder
  - **F8** — open test pack

### 4. Optional: UI development in the browser (no FiveM)

For layout and mock flows without a game client:

```powershell
cd web
npm install
npm run dev
```

Open the URL Vite prints (e.g. `http://localhost:5173`). This does **not** replace the Lua server; use it for frontend work only.

---

## Quick checklist

| Step | Action |
|------|--------|
| Build | `cd web` → `npm install` → `npm run build` |
| Deploy | Folder includes `fxmanifest.lua`, `html/`, `client/`, `server/`, `config.lua`, `data/collections.json` |
| Run | `ensure TradingCards` in `server.cfg` |

**Persistence:** player data is written to **`data/collections.json`** inside the resource. Ensure the server process can write to that path.

---

## More documentation

- **[docs/STAKEHOLDER_AND_TECHNICAL_HANDOFF.md](docs/STAKEHOLDER_AND_TECHNICAL_HANDOFF.md)** — feature overview, architecture, events, data model, and stakeholder summary.
