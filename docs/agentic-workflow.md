# Pausepoint — Spec-Based Agentic Workflow

*How an autonomous coding agent builds Pausepoint from `docs/srs.md` (v0.1).*

This document defines a **spec-driven, epic-by-epic agentic workflow** for implementing
Pausepoint (mobile, Android-first, React Native 0.86). Every unit of work traces
back to an SRS requirement ID (FR-/NFR-/§). The companion tracker is
[`docs/task-list.md`](./task-list.md).

---

## 1. Workflow Principles

1. **Spec is the source of truth.** The SRS (`docs/srs.md`) is the only authority for
   scope and acceptance. No feature is built without a matching requirement ID.
2. **Traceability.** Every epic/story cites the FR/NFR it satisfies. Every merged code
   change references the requirement ID in its commit/PR.
3. **Vertical slices over layers.** Prefer shipping a working end-to-end path
   (e.g. "add app → pause → proceed" on a real device) over finishing one layer
   (UI, then logic, then storage) in isolation.
4. **Verify before claiming done.** A story is only "Done" when it passes:
   `npm run lint`, `npm test`, a successful `npm run android` build, and its
   acceptance criteria (see §5).
5. **Fail-open by default (NFR-3).** The pause service must never crash/hang the
   target app; on error it lets the app open. The agent must write tests proving
   fail-open behaviour.
6. **Android-first, iOS-later.** Core logic lives in a platform-agnostic TS layer
   (NFR-6); only the interception/overlay is platform-specific. iOS epic (E10) is
   deferred until the Android pilot submission validates the approach (§2.6, §7.1).

---

## 2. Agent Operating Loop (per story)

```
READ spec requirement(s)
  → WRITE/EDIT code (TS core first, then native bridge, then UI)
  → RUN `npm run lint` and `npm test`
  → BUILD `npm run android` (smoke)
  → CHECK acceptance criteria (§5)
  → UPDATE docs/task-list.md status
  → COMMIT (message references FR-/NFR- ID)
```

The agent should not start UI work on the pause screen until the Android
interception mechanism (E4) is proven, per SRS §2.1 / §2.6.

---

## 3. Architecture Skeleton (the agent builds toward this)

```
src/
  core/                 # platform-agnostic TS (NFR-6)
    watchlist.ts        # WatchedApp model, add/remove
    pause.ts            # countdown + limit/escalation logic (FR-4, FR-9, FR-10)
    stats.ts            # aggregation for dashboard (FR-11)
    prompt.ts           # configurable prompt/chips (NFR-8, FR-14)
    storage/
      localDb.ts        # SQLite (expo-sqlite / react-native-quick-sqlite) (§6, FR-12)
  native/
    android/
      PauseAccessibilityService.kt   # foreground app detection (FR-3, §4.3)
      OverlayModule.kt               # SYSTEM_ALERT_WINDOW overlay (§4.3)
    bridge/             # RN TurboModule / NativeModule wrappers
  ui/
    Onboarding/  (FR-13)
    Dashboard/   (Home, FR-1/FR-2)
    PauseScreen/ (FR-3..FR-8)
    Statistics/  (FR-11)
    Settings/    (FR-14..FR-16)
  navigation/
```

---

## 4. Epic & Story Breakdown (mapped to SRS)

### E0 — Project Bootstrap & Architecture
| ID | Story | Req |
|---|---|---|
| E0.1 | Scaffold RN 0.86 app, folder structure, navigation, design tokens (calm/non-judgemental tone, §4.1) | §4.1 |
| E0.2 | Add local SQLite layer + entities (WatchedApp, PauseEvent, Settings) | §6, FR-12 |
| E0.3 | Core TS domain modules (watchlist, pause, stats, prompt) with unit tests | NFR-6, NFR-8 |

### E1 — Onboarding & Permission Flow
| ID | Story | Req |
|---|---|---|
| E1.1 | Welcome + concept explanation screens (non-judgemental copy) | FR-13, §4.1 |
| E1.2 | Android Accessibility permission request + in-app justification (Play policy, §7.1) | FR-13, §7.1 |
| E1.3 | Add first watched app from onboarding; uninstall-safety notice | FR-13, FR-17 |

### E2 — Watch-List Management
| ID | Story | Req |
|---|---|---|
| E2.1 | Dashboard home: list watched apps, today's pause-count summary | §4.1, FR-11 |
| E2.2 | Add app to watch list (installed-app picker, Android) | FR-1 |
| E2.3 | Remove app from watch list (effective immediately) | FR-2 |

### E3 — Pause Detection (Android Interception)
| ID | Story | Req |
|---|---|---|
| E3.1 | AccessibilityService: detect foreground app change | FR-3, §4.3 |
| E3.2 | SYSTEM_ALERT_WINDOW overlay host for pause screen | §4.3, NFR-1 |
| E3.3 | Fail-open safety: service errors let app open; battery-friendly (NFR-5) | NFR-3, NFR-5 |
| E3.4 | <300 ms pause appearance from detection | NFR-1 |

### E4 — Pause Screen (core mechanic)
| ID | Story | Req |
|---|---|---|
| E4.1 | Full-screen interstitial: app icon/name, countdown ring, prompt, chips, optional text | FR-3..FR-5, §3.1, §4.1 |
| E4.2 | Disabled "Continue" until countdown=0; always-enabled "Go back" | FR-4, FR-7 |
| E4.3 | Proceed action → return to target app | FR-6, FR-8 |
| E4.4 | Turn-back action → home; neutral messaging, no guilt | FR-7, §4.1 |
| E4.5 | Log PauseEvent (timestamp, app, answer, outcome) locally | §3.1, FR-12, §6 |

### E5 — Soft Daily Limit & Escalation
| ID | Story | Req |
|---|---|---|
| E5.1 | Per-app daily open-count limit setting | FR-9 |
| E5.2 | Escalated countdown after limit crossed (configurable multiplier/cap) | FR-10, §3.2 |
| E5.3 | Reset of daily counts at local midnight | FR-9, FR-10 |

### E6 — Statistics Dashboard
| ID | Story | Req |
|---|---|---|
| E6.1 | Per-app & aggregate charts: pauses, proceed vs turn-back, top reasons | FR-11 |
| E6.2 | Day/week trend views | FR-11 |
| E6.3 | Honor OS font scaling, screen readers, contrast (a11y) | NFR-7 |

### E7 — Settings, Customization & Data
| ID | Story | Req |
|---|---|---|
| E7.1 | Global settings: default countdown (5–30s), escalation multiplier | FR-15, NFR-8 |
| E7.2 | Editable prompt wording & chip options (per-app/global) | FR-14, NFR-8 |
| E7.3 | Toggle free-text answer field | FR-15 |
| E7.4 | Data export (local CSV/JSON file) | FR-16 |
| E7.5 | Data reset/delete all local data | FR-16 |

### E8 — Quality, Compliance & Polish
| ID | Story | Req |
|---|---|---|
| E8.1 | Accessibility pass on all screens (NFR-7) | NFR-7 |
| E8.2 | Performance pass (<300 ms, NFR-1; battery NFR-5) | NFR-1, NFR-5 |
| E8.3 | Privacy review: nothing leaves device (NFR-4, §4.4) | NFR-4 |
| E8.4 | Play Store listing + in-app Accessibility disclosure (§7.1) | §7.1 |

### E9 — Validation Gate (pilot submission)
| ID | Story | Req |
|---|---|---|
| E9.1 | Internal/Test-track submission to surface Accessibility review issues | §2.6, §7.1 |
| E9.2 | On-device end-to-end acceptance test of full pause→proceed/turn-back loop | §3.1 |

### E10 — iOS (Deferred, post-Android validation)
| ID | Story | Req |
|---|---|---|
| E10.1 | Family Controls / ManagedSettings / DeviceActivity integration | §4.3 |
| E10.2 | App-selection picker respecting Apple privacy boundary | §4.3, §7.1 |
| E10.3 | Reuse core TS layer; iOS-specific stats/watch-list labelling | NFR-6 |

---

## 5. Acceptance Criteria Checklist (applied per story)

- [ ] Lint passes (`npm run lint`); tests pass (`npm test`).
- [ ] Android build succeeds (`npm run android`).
- [ ] Maps to ≥1 SRS ID; traceability noted in commit.
- [ ] No network calls for core functionality (NFR-4, §4.4) unless feature explicitly opt-in.
- [ ] Fail-open verified by a test that forces a service error.
- [ ] No guilt/shame copy; both outcomes visually neutral (§4.1, §7.2).

---

## 6. Status Conventions (used in `docs/task-list.md`)

`Todo` → `In Progress` → `In Review` → `Done` / `Blocked`.
`Blocked` requires a note (e.g. waiting on E3.1 before E4 UI).
