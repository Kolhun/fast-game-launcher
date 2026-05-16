# Fast Game Launcher

A desktop game launcher built with **Electron**: frameless custom window, game-client-style UI, and secure IPC between the renderer and the main process.

## Features

- Custom title bar: Moscow time (MSK), minimize / maximize / close
- Sidebar: Account, Support, Settings
- News block (three placeholder cards)
- Server selector **Fast (Live)** and **ИГРАТЬ** (Play) button
- Server status (currently mocked: **Fast: Russia**, offline)
- Game launch via the main process (demo or a real `.exe`)

## Requirements

- [Node.js](https://nodejs.org/) 18+ (LTS recommended)
- npm

## Install and run

```bash
git clone <repository-url>
cd fast-game-launcher
npm install
npm start
```

## Launching the game

By default, **ИГРАТЬ** performs a demo launch (toast message in the UI). To start a real executable, set the environment variable:

**Windows (PowerShell):**

```powershell
$env:GAME_EXECUTABLE = "C:\Path\To\game.exe"
npm start
```

**Windows (cmd):**

```cmd
set GAME_EXECUTABLE=C:\Path\To\game.exe
npm start
```

## Project structure

```
fast-game-launcher/
├── package.json
├── src/
│   ├── main/
│   │   ├── main.js          # BrowserWindow, IPC, game spawn
│   │   └── menu.js          # disable system menu
│   ├── preload/
│   │   └── preload.js       # contextBridge → window.launcher
│   ├── renderer/
│   │   ├── index.html
│   │   ├── styles/
│   │   │   ├── layout.css
│   │   │   └── components.css
│   │   └── js/
│   │       └── app.js       # UI, clock, status mocks
│   └── shared/
│       └── ipc-channels.js  # IPC channel names (main)
└── assets/
    └── placeholders/        # SVG placeholders for news cards
```

## Architecture

```mermaid
flowchart LR
  renderer[Renderer HTML/CSS/JS]
  preload[Preload contextBridge]
  main[Main process]
  renderer --> preload
  preload -->|ipcRenderer.invoke| main
  main -->|BrowserWindow| renderer
```

| Layer | Role |
|-------|------|
| **Renderer** | UI only. `nodeIntegration: false`, no direct Node.js access |
| **Preload** | Whitelisted API: `window.launcher.minimize`, `maximize`, `close`, `launchGame` |
| **Main** | Window management, IPC handlers, `GAME_EXECUTABLE` spawn via `child_process.spawn` |

### IPC channels

| Channel | Action |
|---------|--------|
| `window:minimize` | Minimize window |
| `window:maximize` | Maximize / restore |
| `window:close` | Close launcher |
| `game:launch` | Launch game (demo or exe) |

## Customizing the UI

- News text and server status: [`src/renderer/js/app.js`](src/renderer/js/app.js)
- Markup: [`src/renderer/index.html`](src/renderer/index.html)
- Styles: [`src/renderer/styles/`](src/renderer/styles/)
- Card placeholders: [`assets/placeholders/`](assets/placeholders/)

## Roadmap

Planned improvements (not implemented yet):

- Live server status API
- Auto-updates (electron-updater)
- Installer build (electron-builder)
- Settings screen and authentication

## License

Add a project license when publishing the repository.
