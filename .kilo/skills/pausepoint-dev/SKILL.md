---
name: pausepoint-dev
description: >
  Pausepoint mobile app (React Native 0.86, Android-first) project conventions:
  directory structure, coding patterns, and design/philosophy guidelines derived
  from docs/srs.md. Use this skill whenever editing app source, adding features,
  creating native modules, or writing UI for Pausepoint.
---

# Pausepoint — Project Structures, Coding Patterns & Design Guidelines

These conventions are authoritative for the Pausepoint codebase. They are derived
from `docs/srs.md` (v0.1) and the existing React Native 0.86 scaffold. Follow them
whenever you write or modify code in this repository.

## 1. Project Snapshot

- **Framework:** React Native 0.86.0, React 19.2.3, TypeScript.
- **Platform priority:** Android first (v1). iOS (Family Controls) is deferred (E10).
- **Storage:** On-device only — no account, no server, no network for core flow
  (FR-12, NFR-4, §4.4). Use a local SQLite layer.
- **Spec authority:** `docs/srs.md`. Traceability: every change cites its FR-/NFR-/§ ID.
- **Workflow:** See `docs/agentic-workflow.md` and the status tracker `docs/task-list.md`.

## 2. Directory Structure (target layout)

```
src/
  core/                      # platform-agnostic TS — MUST NOT import 'react-native'
    watchlist.ts             # WatchedApp model + add/remove logic (FR-1, FR-2)
    pause.ts                 # countdown + soft-limit escalation (FR-4, FR-9, FR-10)
    stats.ts                 # aggregation for dashboard (FR-11)
    prompt.ts                # configurable prompt + chips (NFR-8, FR-14)
    types.ts                 # shared domain types
    storage/
      localDb.ts             # SQLite schema + CRUD (§6, FR-12)
  native/
    android/
      PauseAccessibilityService.kt   # foreground-app detection (FR-3, §4.3)
      OverlayModule.kt               # SYSTEM_ALERT_WINDOW overlay host
    bridge/                  # RN NativeModule / TurboModule wrappers
  ui/
    Onboarding/  Dashboard/  PauseScreen/  Statistics/  Settings/
  navigation/                # stack/tab navigators
  theme/                     # design tokens (calm, neutral palette)
```

Rules:
- `core/` stays pure TS so it can be unit-tested in Node/Jest and reused on iOS
  (NFR-6). Never import `react-native` there.
- Native interception lives only under `native/android/`; UI never calls Android
  APIs directly — go through a bridge module.
- Entities match `docs/srs.md` §6 exactly: `WatchedApp`, `PauseEvent`, `Settings`.

## 3. Coding Patterns

### 3.1 General (TS / RN)
- TypeScript strict mode (see `tsconfig.json`). No `any` in `core/`.
- Functional components + hooks only; use `react-native-safe-area-context` for
  insets (already a dependency).
- Co-locate component files: `Component.tsx` + `Component.test.tsx` + `styles.ts`.
- State: lightweight — `useState`/`useReducer` + a small store for `core/` if needed.
  Prefer explicit data flow over global singletons.

### 3.2 Native bridge
- Expose native detection/overlay via a typed NativeModule. Declare the interface
  in `core/` (platform-agnostic) and implement on Android under `native/android/`.
- The bridge MUST be fail-open (NFR-3): if the native service errors or is
  unavailable, the target app opens normally. Write a test that forces the error
  path and asserts the app is allowed through.

### 3.3 Storage
- All persistence through `core/storage/localDb.ts`. No `fetch` to remote in core
  paths. Export/reset (FR-16) writes/ deletes a local file only.
- Schema migrations must preserve user data on version bump.

### 3.4 Configuration (NFR-8)
- Prompt text, chip options, default durations, and escalation multiplier are
  **data in Settings**, never hard-coded literals in components. Read them from
  `core/prompt.ts` / `core/pause.ts`, seeded from `Settings`.

### 3.5 Tests & verification
- Unit tests (Jest) for all `core/` logic — countdown, limit escalation, stats
  aggregation, fail-open.
- Component tests with `react-test-renderer` for UI screens.
- Before marking a story Done: `npm run lint` + `npm test` + `npm run android` build
  must pass, and acceptance criteria in `docs/agentic-workflow.md` §5 must hold.

## 4. Design Guidelines (product philosophy — non-negotiable)

These are product principles carried from the original extension (SRS §7.2, §4.1):

1. **Calm & non-judgemental.** Neutral visual tone. No red "blocked" imagery, no
   shame/streak-shaming copy. Both outcomes — *Continue* and *Go back* — are
   visually equal, never styled as success vs. failure.
2. **Friction, never enforcement.** The app only ever adds a dismissible pause.
   No permanent blocking, no "hard mode" that removes Go-back (FR-8, §7.2).
3. **Fail open.** A broken pause service lets the app open; it never sticks or
   blocks the user (NFR-3, Appendix A).
4. **Private by default.** Nothing leaves the device unless a future feature is
   explicitly opt-in and disclosed (NFR-4, §4.4, §7.1).
5. **No monetisation of restraint.** Never gate bypassing the pause behind payment
   framed as "unlocking" self-control (§7.2).
6. **Accessible.** Support system font scaling, screen readers, and sufficient
   contrast on every screen (NFR-7).
7. **Deliberate latency.** Pause screen appears within 300 ms of detection so the
   interruption feels intentional, not glitchy (NFR-1).

## 5. When Adding a Feature

1. Find the matching epic/story in `docs/task-list.md`; update its Status to
   `In Progress`.
2. Identify the SRS ID(s); keep `core/` pure TS; add native only where required.
3. Implement + write/extend tests; run `npm run lint` and `npm test`.
4. Verify against `docs/agentic-workflow.md` §5 acceptance checklist.
5. Update the task Status to `In Review`/`Done` and cite the SRS ID in the commit.
