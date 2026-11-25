This is an Expo/React Native mobile application. Prioritize mobile-first patterns, performance, and cross-platform compatibility.

## Project workflow

- The active application is the Expo + TypeScript project at the repository root. Existing `XiCampus/`, `XiCampusTests/`, `Platform/`, `Package.swift` and `XiCampus.xcodeproj` are historical Swift work; do not mix their entry points with Expo.
- The user develops on macOS, previews with Expo Go and an iOS Simulator, and will install on their iPhone locally using Xcode and a free Apple ID with `npx expo run:ios --device --configuration Release`. Do not require EAS for this workflow.
- At stage 0, only the mock education client is implemented. All real network, storage, credential and synchronization modules remain explicit stubs. Never present mock results as real school data.
- Stage 5 implements `RealEduClient` for `/jsxsd/` login, semesters, timetable, exams and grades; see `docs/codex/EDU_API.md`. The app defaults to real mode (`src/config.ts`) with a development-only demo switch. Stage 5.1 adds SecureStore credentials/session restoration, file caching and foreground synchronization through the shared EduProvider; standalone SyncService/SyncScheduler and native background tasks remain stubs. Tests use sanitized capture excerpts, synthetic secrets and injected transports; do not attempt real school login.
- Follow `docs/codex/DESIGN.md` together with `docs/codex/DESIGN_V2.md`; V2 takes precedence on conflicts. Files 8 and 9 are the V2 design supplement and stage 5.1 task, processed together. Stage 5.1 was merged in PR #2 with user approval. The active requested stage is 5.2 (weekly timetable); stop after its specified commit and PR, and wait for the next user message.
- Run `npm test`, `npx tsc --noEmit`, and `npm run lint` before completing a change. Follow the user's stage boundary and stop when the requested stage is committed.

## 用户约定的后续执行顺序

- 开始相关开发前，确认 Codex 环境设置的 Internet access 已开启，以便查找 GitHub 开源项目、安装依赖。未实际确认时，不得声称已开启。
- 以下文件编号沿用用户提供的任务文件；收到对应文件后才实施，不推测文件内容。每一批完成并通过检查后创建 PR，在 GitHub Merge 后再进入下一批：
  1. 文件 8 + 文件 9 一起处理 → 创建 PR → Merge。
  2. 文件 10 → 创建 PR → Merge。
  3. 文件 11 → 创建 PR → Merge → 按本阶段 README 完成下述录制与提交。
  4. 文件 12 → 创建 PR → Merge。
  5. 文件 13 → 创建 PR → Merge。
  6. 文件 7（先按用户所指本文第四部分补充）→ 创建 PR → Merge。
- 文件 11 合并后的录制由用户在对应环境操作：在学校用 Mac 连接校园网，运行“教务补充”和“图书馆预约”两种模式；在家运行“学习通”模式。以该阶段 README 为准，不把已有录制视为这些模式已经完成。
- 录制后先用 README 中的 grep 命令检查没有残留密码、手机号，确认脱敏后再运行：

  ```bash
  git add docs/codex/login_capture
  git commit -m "录制结果：教务补充、图书馆、学习通"
  git push
  ```

- 合并后需要在本地看效果时，按顺序运行；新增依赖后使用 `-c` 清理缓存：

  ```bash
  git pull
  npm install
  npx expo start -c
  ```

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
