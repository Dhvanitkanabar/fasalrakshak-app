# AI Development Rules for FasalRakshak (KisanDost)

> **MANDATORY**: Any AI agent or developer touching this codebase must strictly adhere to these rules.

## 1. Safety Net First
- Always create a backup branch or safety net before touching working code.
- Never force-push (`git push --force`) to any branch.
- Never delete existing files or screens unless explicitly requested by the user.

## 2. Minimal, Incremental Changes
- **NO MASS REWRITES**: Do NOT rewrite entire screens, navigators, or directories.
- One fix per commit with clear, descriptive commit messages.
- Root cause diagnosis must always be pinpointed to the exact file and line before applying changes.

## 3. Preserved Capabilities
The following production features must never be degraded or broken:
- **Multilingual Support**: Gujarati (`gu`), Hindi (`hi`), and English (`en`) translations across all screens.
- **Multimodal Input**: Voice advisory (audio recording & synthesis), Camera/Gallery image upload, and text search.
- **Offline-First & Resilience**: Cached weather data, offline diagnosis fallbacks, and graceful handling of server downtime.
- **AI Diagnostics & Explainability**: On-device TFLite model inference and Grad-CAM visual heatmaps.
- **Navigation Architecture**: CustomTabBar with elevated central scan orb button, SidebarDrawer modal, and route bridge files in `app/`.

## 4. Verification Pipeline
Before declaring any task done, run:
```bash
cd mobile
npx tsc --noEmit
npx expo export --output-dir dist_check
```
All commands must exit with code 0.

## 5. Network & Configuration Rules
- Never hardcode transient or dead tunnels.
- Use `EXPO_PUBLIC_API_URL` with automatic fallback to live backend in `src/constants/config.js` and `src/services/api.js`.
- Always wrap navigation dispatches with null checks or fallbacks to prevent `Cannot read property 'navigate' of undefined`.
