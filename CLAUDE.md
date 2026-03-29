# Trail Camera Downloader

A macOS CLI tool written in TypeScript that monitors for SD card insertions, downloads media files from the `DCIM` folder to date-organized directories, erases the card, and safely ejects it.

## Tech Stack

- **Runtime**: Node.js 16+, TypeScript (`module: node16`, `target: es2022`)
- **Key deps**: `commander` (CLI), `chokidar` (filesystem watching)
- **macOS-specific**: Uses `diskutil` and `afplay` — will not run on other platforms

## Project Structure

```
src/
├── index.ts           # CLI entry point (commander), orchestrates the workflow
├── volumeMonitor.ts   # Watches /Volumes via chokidar, detects removable media with DCIM folders
├── downloadManager.ts # Copies files from DCIM to date-named destination folder (YYYY-MM-DD/)
├── cleanup.ts         # Erases DCIM contents and unmounts the volume via diskutil
├── permissions.ts     # Checks Full Disk Access and destination writability
└── utils.ts           # Shared helpers: file I/O, formatting, beep, stats
```

## Build & Run

```bash
npm install          # install dependencies
npm run build        # compile TypeScript → dist/
npm start <dest>     # build + run
npm run dev <dest>   # run via ts-node (no build step, development only)
```

No tests are currently configured (`npm test` exits with error).

## Key Behaviors & Conventions

- **Import paths** must use `.js` extensions (Node ESM, `module: node16`), e.g. `import { ... } from './utils.js'`
- Destination files are organized as `<dest>/YYYY-MM-DD/<relative-path-from-DCIM>`
- A volume is only processed if `diskutil info` confirms it is removable/external USB/SD
- The `processedVolumes` set in `VolumeMonitor` prevents double-processing within a session; it is cleared on `unlinkDir` (unmount)
- `eraseDCIMContents` deletes files then removes empty subdirectories — it does **not** delete the DCIM folder itself
- Audio feedback uses `afplay /System/Library/Sounds/Glass.aiff`
- Full Disk Access to `/Volumes` is required; checked at startup via `checkFullDiskAccess()`

## TypeScript Strictness

`strict: true` and `noUncheckedIndexedAccess: true` are enabled. Array index access returns `T | undefined` — always guard with `if (!item) continue` or similar before use.
