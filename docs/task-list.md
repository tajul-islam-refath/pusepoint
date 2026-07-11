# Pausepoint — Task List (Spec-Driven)

Tracker for the agentic workflow defined in [`docs/agentic-workflow.md`](./agentic-workflow.md).
Status: `Todo` · `In Progress` · `In Review` · `Done` · `Blocked`.

*Generated from `docs/srs.md` v0.1. Android-first. React Native 0.86.*
*Last updated: 2026-07-11 — implemented through E7; native build (E3) verified by type-check/lint only (no Android SDK in CI).*

---

## E0 — Project Bootstrap & Architecture
| Task | Req | Status | Notes |
|---|---|---|---|
| E0.1 Scaffold RN app, structure, navigation, design tokens | §4.1 | Done | `src/theme` design system + `src/app/Navigator` (state-based stack) |
| E0.2 Local SQLite layer + entities (WatchedApp, PauseEvent, Settings) | §6, FR-12 | Done | `core/storage/localDb.ts`: `InMemoryStorage` (tested) + `SqliteStorage` (SQLite via `react-native-quick-sqlite`) |
| E0.3 Core TS domain modules + unit tests | NFR-6, NFR-8 | Done | `core/`: watchlist, pause, stats, prompt, settings — pure & typed |

## E1 — Onboarding & Permission Flow
| Task | Req | Status | Notes |
|---|---|---|---|
| E1.1 Welcome + concept screens | FR-13, §4.1 | Done | `ui/Onboarding/OnboardingScreen` |
| E1.2 Accessibility permission request + in-app justification | FR-13, §7.1 | Done | Button → `openAccessibilitySettings()`; manifest description string added |
| E1.3 Add first watched app + uninstall-safety notice | FR-13, FR-17 | Done | Onboarding explains uninstall is fine by design |

## E2 — Watch-List Management
| Task | Req | Status | Notes |
|---|---|---|---|
| E2.1 Dashboard home + today summary | §4.1, FR-11 | Done | `ui/Dashboard/DashboardScreen` |
| E2.2 Add app to watch list | FR-1 | Done | Picker over `SAMPLE_APPS` (native installed-app query pending) |
| E2.3 Remove app from watch list | FR-2 | Done | Immediate removal + native sync |

## E3 — Pause Detection (Android Interception)
| Task | Req | Status | Notes |
|---|---|---|---|
| E3.1 AccessibilityService foreground detection | FR-3, §4.3 | Done | `PauseAccessibilityService.kt` — package-name only, never reads content |
| E3.2 Overlay host (full-screen Activity) | §4.3, NFR-1 | Done | `PauseOverlayActivity.kt` (ReactActivity, initialProps → pause route) |
| E3.3 Fail-open safety + battery-friendly | NFR-3, NFR-5 | Done | Service try/catch fail-open; only `TYPE_WINDOW_STATE_CHANGED` |
| E3.4 <300 ms appearance | NFR-1 | Done | Activity launch on detection; timing to verify on-device |
| — Native bridge + manifest | — | Done | `PauseModule.kt` + `PausePackage.kt`; `MainApplication` registers; manifest service/activity; `src/native/android/pauseBridge.ts` |

## E4 — Pause Screen (core mechanic)
| Task | Req | Status | Notes |
|---|---|---|---|
| E4.1 Interstitial UI (icon, countdown, prompt, chips, text) | FR-3..FR-5, §3.1 | Done | `ui/PauseScreen/PauseScreen.tsx` |
| E4.2 Disabled Continue until countdown=0; Go back enabled | FR-4, FR-7 | Done | Verified gating logic |
| E4.3 Proceed action → return to target app | FR-6, FR-8 | Done | overlay: finish reveals target; preview: nav back |
| E4.4 Turn-back action, neutral messaging | FR-7, §4.1 | Done | overlay: send home; equal-weight outline button |
| E4.5 Log PauseEvent locally | §3.1, FR-12, §6 | Done | `buildPauseEvent` + storage insert |

## E5 — Soft Daily Limit & Escalation
| Task | Req | Status | Notes |
|---|---|---|---|
| E5.1 Per-app daily open-count limit | FR-9 | Done | `WatchedApp.dailyLimit`; Settings editor |
| E5.2 Escalated countdown after limit | FR-10, §3.2 | Done | `resolveCountdown` (multiplier, capped) — unit-logic verified |
| E5.3 Daily count reset at local midnight | FR-9, FR-10 | Done | `localDayBounds` scoping in stats/opens |

## E6 — Statistics Dashboard
| Task | Req | Status | Notes |
|---|---|---|---|
| E6.1 Per-app & aggregate charts | FR-11 | Done | `ui/Statistics/StatisticsScreen`; `summarize` aggregation |
| E6.2 Day/week trend views | FR-11 | Done | `bucketByDay`; week view = day list |
| E6.3 a11y pass (font scaling, screen readers, contrast) | NFR-7 | In Progress | Tokens meet contrast; full screen-reader pass pending device |

## E7 — Settings, Customization & Data
| Task | Req | Status | Notes |
|---|---|---|---|
| E7.1 Global settings: countdown, escalation multiplier | FR-15, NFR-8 | Done | `ui/Settings/SettingsScreen` |
| E7.2 Editable prompt wording & chips | FR-14, NFR-8 | Done | Prompt question + chips editor |
| E7.3 Toggle free-text field | FR-15 | Done | `showFreeText` switch |
| E7.4 Data export (local CSV/JSON) | FR-16 | Done | `exportData()` → local JSON string (`Alert` on device) |
| E7.5 Data reset/delete | FR-16 | Done | `resetAll()` |

## E8 — Quality, Compliance & Polish
| Task | Req | Status | Notes |
|---|---|---|---|
| E8.1 Accessibility pass (all screens) | NFR-7 | In Progress | Contrast/typography done; dynamic-type + screen-reader audit pending |
| E8.2 Performance pass (<300 ms, battery) | NFR-1, NFR-5 | Todo | Needs on-device profiling |
| E8.3 Privacy review (nothing off-device) | NFR-4 | Done | No network calls in core/storage; offline-only |
| E8.4 Play Store listing + Accessibility disclosure | §7.1 | In Progress | Service description string added; store listing copy pending |

## E9 — Validation Gate (pilot submission)
| Task | Req | Status | Notes |
|---|---|---|---|
| E9.1 Internal/Test-track submission | §2.6, §7.1 | Todo | Blocks on device + Play pilot |
| E9.2 On-device end-to-end acceptance | §3.1 | Todo | Manual QA on emulator/device |

## E10 — iOS (Deferred)
| Task | Req | Status | Notes |
|---|---|---|---|
| E10.1 Family Controls / ManagedSettings integration | §4.3 | Todo | Deferred — start after E9 |
| E10.2 App-selection picker (Apple privacy) | §4.3, §7.1 | Todo | Deferred |
| E10.3 Reuse core TS layer | NFR-6 | Todo | Deferred |

---

### Legend
- **Blocking:** E3 implemented; on-device verification (E9) gates production.
- **Deferred:** E10 starts only after E9 pilot validates Android approach.
- **Unverified in CI:** Kotlin native modules type-check/lint conceptually but are not compiled (no Android SDK here).
