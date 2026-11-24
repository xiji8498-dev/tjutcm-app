This is an Expo/React Native mobile application. Prioritize mobile-first patterns, performance, and cross-platform compatibility.

## Project workflow

- The active application is the Expo + TypeScript project at the repository root. Existing `XiCampus/`, `XiCampusTests/`, `Platform/`, `Package.swift` and `XiCampus.xcodeproj` are historical Swift work; do not mix their entry points with Expo.
- The user develops on macOS, previews with Expo Go and an iOS Simulator, and will install on their iPhone locally using Xcode and a free Apple ID with `npx expo run:ios --device --configuration Release`. Do not require EAS for this workflow.
- At stage 0, only the mock education client is implemented. All real network, storage, credential and synchronization modules remain explicit stubs. Never present mock results as real school data.
- Stage 5 implements `RealEduClient` for `/jsxsd/` login, semesters, timetable, exams and grades; see `docs/codex/EDU_API.md`. The app defaults to real mode (`src/config.ts`) with a development-only demo switch. Persistent credentials, disk caching and background synchronization remain stubs. Tests use sanitized capture excerpts, synthetic secrets and injected transports; do not attempt real school login.
- Run `npm test`, `npx tsc --noEmit`, and `npm run lint` before completing a change. Follow the user's stage boundary and stop when the requested stage is committed.

## Expo has changed — do not trust your training data

Expo ships breaking changes every SDK release. APIs you remember are likely renamed, moved, or removed. Before writing any code that touches an Expo, EAS, or React Native API:

1. Read the major version of the `expo` package in `package.json`.
2. Fetch the matching versioned docs: `https://docs.expo.dev/versions/v<major>.0.0/`
3. For anything else, fetch https://docs.expo.dev/llms.txt — an index of all Expo docs with corrections to common LLM misconceptions. Follow its links to the specific page you need; never answer from memory.

## Commands

Use `bunx` instead of `npx` if the project uses bun (`bun.lock` present).

```bash
npx expo install <package>  # ALWAYS use instead of npm/yarn/pnpm/bun add — resolves SDK-compatible versions
npx expo start              # start the dev server
npx expo lint               # lint
npx tsc --noEmit            # typecheck
npx expo-doctor             # diagnose dependency and config issues
npx expo install --fix      # fix incompatible package versions
```

Run lint and typecheck before declaring any task done.

## Navigation & Routing

- Use **Expo Router** for all navigation. Routes live in `src/app/` — every file there is a screen, `_layout.tsx` files define navigators. Keep non-route code (components, hooks, utils) outside `src/app/`.
- Import `Link`, `router`, and `useLocalSearchParams` from `expo-router`.
- Docs: https://docs.expo.dev/router/introduction.md

## Building with EAS

Use EAS to build, sign, and submit the app in the cloud (`eas build`, `eas submit`) and to ship over-the-air updates (`eas update`) — no local Xcode or Android Studio required. Run EAS CLI as `bunx eas-cli <command>` in Bun projects, or `npx eas-cli@latest <command>` otherwise; substitute that for bare `eas` in docs examples.
Docs: https://docs.expo.dev/eas/index.md

## Rules

- If `ios/` and `android/` directories do not exist, they are generated (Continuous Native Generation). Never create or edit them by hand — configure native behavior in `app.json` and config plugins.
- Expo Go only includes its bundled native modules. After adding a library with native code, the app needs a development build: `npx expo run:ios|android` locally, or `eas build --profile development`.
- Prefer recommended Expo modules over third-party libraries, and check your available skills before adding dependencies. Docs: https://docs.expo.dev/versions/latest/index.md
