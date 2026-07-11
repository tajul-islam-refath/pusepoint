# Software Requirements Specification
## Pausepoint — Mobile App
*A mindful-pause tool for compulsive app opening*

**Version:** 0.1 (Draft)
**Prepared:** July 2026
**Status:** Draft for review

---

## Document Control

| Field | Value |
|---|---|
| Document Title | SRS — Pausepoint Mobile App |
| Version | 0.1 (Draft) |
| Based On | Intentional Friction Chrome extension (existing product; renamed to Pausepoint for mobile) |
| Author | Product Owner |
| Status | Draft — for stakeholder review |
| Build Priority | Android first |

---

## 1. Introduction

### 1.1 Purpose

This Software Requirements Specification (SRS) defines the functional and non-functional requirements for Pausepoint, the mobile version of the Intentional Friction Chrome extension. Pausepoint inserts a short, reflective pause before the user opens apps they have chosen to be mindful about (e.g. Facebook, YouTube, LinkedIn, TikTok). It does not block access; it interrupts autopilot. This document is intended for the design, engineering, QA, and product team building the Android (v1 priority) and later iOS app, and is derived directly from the existing browser-extension concept, adapted to the constraints of mobile operating systems.

### 1.2 Scope

The product, Pausepoint (mobile), will:

- Detect when the user opens an app from a user-defined "watch list."
- Show a brief (default 10-second) pause screen before the target app is allowed to open.
- Ask the user one or two short reflection questions ("Why are you going here — work, learning, or just filling time?" / "What's your plan once you're in?").
- Let the user proceed to the app or return to the home screen — both outcomes are treated as valid, with no guilt-inducing messaging.
- Never permanently block an app; it only ever adds friction, and only to apps the user opted in.
- Keep all data — watch list, pause logs, answers, statistics — stored locally on-device by default, with no account required.
- Let the user view simple personal statistics: how many times they paused, how many times they proceeded vs. turned back, and their own stated reasons over time.
- Support an optional daily limit per watched app; once exceeded, the pause duration increases, but the app is still never hard-blocked.

Out of scope for v1: cross-device sync, social/accountability features, account-based cloud storage, and enforcement mechanisms that cannot be dismissed by the user (this is a deliberate product principle, not a technical gap).

### 1.3 Definitions, Acronyms, and Abbreviations

| Term | Definition |
|---|---|
| Watch List | The set of apps the user has chosen to add friction to. |
| Pause Screen | The interstitial screen shown before a watched app opens. |
| Intentional Friction | The product's core mechanic: a brief, dismissible pause plus a reflective prompt, as opposed to blocking. |
| Soft Limit | A daily open-count Pausepoint per app that lengthens the pause once crossed, without blocking. |
| FR | Functional Requirement |
| NFR | Non-Functional Requirement |
| OS | Operating System (Android / iOS) |

### 1.4 References

- Intentional Friction — Chrome extension (existing product; source of the concept and UX tone for this SRS).
- Android UsageStatsManager / AccessibilityService documentation.
- Apple Screen Time API — Family Controls, Managed Settings, and DeviceActivity frameworks.

### 1.5 Overview

Section 2 describes the product at a high level. Section 3 lists functional requirements as system features. Section 4 covers external interfaces. Section 5 covers non-functional requirements. Section 6 outlines local data storage. Section 7 lists other constraints, including app-store policy risk, which is central to this product on mobile.

---

## 2. Overall Description

### 2.1 Product Perspective

The mobile app is a port of the existing Chrome extension. On desktop, a browser extension can intercept a site navigation directly. On mobile, no equivalent "intercept before open" hook exists at the OS level for arbitrary third-party apps; the mobile product must therefore be re-architected around the interception mechanisms each OS actually permits (see 2.4 and 4.3). This is the single biggest design constraint carried over from the extension and must be resolved before UI work starts. Given the Android-first decision, the Android interception mechanism should be validated before any iOS-specific design work begins.

### 2.2 Product Functions (Summary)

- Onboarding and permission setup.
- Watch-list management (add/remove apps to be paused).
- Pause-screen trigger and display, with countdown and reflection prompt.
- Proceed / turn-back decision handling.
- Soft daily limit per app, with escalating pause duration.
- Local, private statistics dashboard.
- Settings: pause duration, limits, prompt wording, notifications.

### 2.3 User Classes and Characteristics

| User Class | Description | Technical Level |
|---|---|---|
| Primary user (self-installer) | An individual who installs the app on their own phone to reduce compulsive app switching. | Low–medium |
| Power user | Wants to fine-tune pause durations, limits, and prompt wording per app. | Medium |

### 2.4 Operating Environment

Android and iOS smartphones. On Android, the pause screen is implemented via an Accessibility Service or a foreground-detection service combined with a system-alert-window overlay. On iOS, it is implemented via the Family Controls / DeviceActivity / ManagedSettings frameworks (Apple Screen Time API), which is the only sanctioned way for a third-party app to shield or delay another app's launch. Both mechanisms require explicit, user-granted OS-level permissions during onboarding; the app cannot function without them, and this must be communicated clearly and early.

### 2.5 Design and Implementation Constraints

- iOS: only apps the OS exposes through Family Controls' app-selection picker can be shielded; the picker deliberately hides which apps are selected from the developer (Apple's privacy design), which affects how the watch list and statistics can be implemented and labelled.
- Android: an Accessibility Service used for this purpose is a common trigger for Play Store review scrutiny; the store listing and in-app disclosure must clearly justify the usage to reduce rejection risk.
- No dark patterns: consistent with the extension's philosophy, the pause must never be effectively unremovable, and the app must not use guilt-based copy, streak-shaming, or forced delays beyond what the user themselves configured.
- Fully offline-capable: core pause/prompt/stats functionality must not require network access.

### 2.6 Assumptions and Dependencies

- Users are willing to grant Accessibility (Android) or Screen Time (iOS) permissions, understanding why they are required.
- The product deliberately does not compete on blocking strength; its value proposition is friction + reflection, not enforcement.
- App-store policy acceptance for both platforms is a dependency external to engineering and must be validated with a pilot submission early — for Android specifically, an early TestTrack/internal-testing submission is recommended to surface Accessibility Service review issues before broader build-out.

---

## 3. System Features (Functional Requirements)

Priority key: **Must** = required for v1 launch; **Should** = important, may slip one release; **Could** = nice-to-have.

| ID | Feature | Description | Priority |
|---|---|---|---|
| FR-1 | Add app to watch list | User can select from installed apps (Android) or the system app picker (iOS) to add to the watch list. | Must |
| FR-2 | Remove app from watch list | User can remove any app from the watch list at any time, effective immediately. | Must |
| FR-3 | Trigger pause on watched app open | When the user opens a watched app, the system displays the pause screen before the target app becomes usable. | Must |
| FR-4 | Countdown timer | Pause screen shows a visible countdown (default 10s, user-configurable 5–30s) before "Continue" becomes tappable. | Must |
| FR-5 | Reflection prompt | Pause screen asks a short, editable question (e.g. "Why are you going here — work, learning, or just filling time?") with quick-tap answer chips plus optional free text. | Must |
| FR-6 | Proceed action | User can tap "Continue to [App]" once the countdown ends, returning them to the target app. | Must |
| FR-7 | Turn-back action | User can tap "Go back" at any time, closing the pause screen and returning to the home/previous screen; no penalty or negative messaging shown. | Must |
| FR-8 | No permanent blocking | At no point does the app prevent the user from eventually reaching the watched app if they choose to proceed. | Must |
| FR-9 | Per-app daily limit (soft) | User can set an optional daily open-count limit per watched app. | Should |
| FR-10 | Escalated pause after limit | Once the daily limit is crossed, the pause duration for that app increases (user-configurable multiplier/cap) for the rest of the day; the app remains reachable. | Should |
| FR-11 | Local statistics dashboard | User can view, per app and in aggregate: number of pauses shown, proceed vs. turn-back counts, and their own selected reasons, by day/week. | Must |
| FR-12 | Local-only storage | All watch-list, prompt, and statistics data is stored on-device; no account, sign-in, or server sync in v1. | Must |
| FR-13 | Onboarding & permission flow | First-run flow explains the concept, requests the OS-level permission (Accessibility / Screen Time), and helps the user add their first watched app. | Must |
| FR-14 | Editable prompt wording | User can edit the reflection question(s) and the quick-tap answer options per app or globally. | Could |
| FR-15 | Pause-screen customization | User can adjust countdown duration and choose whether the free-text answer field is shown. | Could |
| FR-16 | Data export/reset | User can export their local statistics (e.g. as a file) and can reset/delete all local data from within Settings. | Should |
| FR-17 | Uninstall-safety notice | Because there is no blocking to "fight," no anti-uninstall or nag mechanism is implemented; onboarding explicitly states this is by design. | Must |

### 3.1 Feature Detail — Pause Screen (FR-3 to FR-8)

This is the core of the product and mirrors the extension's interstitial exactly in tone:

1. The moment the user opens a watched app, the OS-level hook (see 4.3) intercepts the launch and the pause screen is shown instead, full-screen, before any watched-app content is visible.
2. The screen shows: the target app's name/icon, a countdown ring or number, the reflection question, and two response areas — quick-tap chips (e.g. "Work", "Learning", "Just checking") and an optional short text field.
3. The "Continue to [App]" button is visible from the start but disabled/greyed until the countdown reaches zero; "Go back" is enabled immediately.
4. Whichever action the user takes is logged locally with a timestamp, the app name, and the answer given (if any); no value judgement is shown on either path — proceeding and turning back are both presented as fine outcomes, matching the extension's existing tone.

### 3.2 Feature Detail — Soft Daily Limit (FR-9, FR-10)

The limit is explicitly not a block. Example configuration: limit = 5 opens/day for Instagram; pauses 1–5 use the default 10s countdown; pause 6 onward uses an extended countdown (e.g. 30s, user-configurable) with the same reflection prompt. The user can always still proceed.

---

## 4. External Interface Requirements

### 4.1 User Interfaces

| Screen | Key Content / Behaviour |
|---|---|
| Onboarding | Welcome → concept explanation → permission request (Accessibility/Screen Time) → add first watched app → done. |
| Home / Dashboard | Watch list with quick add/remove, today's pause count summary, entry point to full statistics. |
| Pause Screen | Full-screen interstitial: app icon/name, countdown, reflection question, quick-tap chips, optional text field, Continue / Go back. |
| Statistics | Per-app and aggregate charts: pauses shown, proceed vs. turn-back split, top reasons selected, trend over time. |
| Settings | Countdown duration, per-app daily limits and escalation multiplier, prompt wording editor, data export, data reset, permission status. |

Visual tone follows the extension's existing voice: calm, non-judgemental, no red "blocked" imagery, no shame-based copy. Both outcomes (continue / go back) should be visually neutral — not styled as "success" vs. "failure."

### 4.2 Hardware Interfaces

Standard smartphone touchscreen input. No special hardware required.

### 4.3 Software Interfaces

| Platform | Mechanism | Notes |
|---|---|---|
| Android (v1 priority) | AccessibilityService (foreground app change detection) + SYSTEM_ALERT_WINDOW overlay, or a Usage Access-based foreground-app poller | Requires explicit user grant in system settings; must be justified clearly in-app and in the Play Store listing. |
| iOS (later phase) | Family Controls + ManagedSettings + DeviceActivity (Apple Screen Time API) | Apple restricts which app identities are visible to the developer; watch-list UI and statistics must be designed around this privacy boundary (e.g. showing OS-provided tokens/labels rather than raw identifiers where Apple requires it). |

### 4.4 Communication Interfaces

None required for core functionality (fully offline). If a future cloud-sync or crash-reporting feature is added, it must be opt-in and disclosed, consistent with the "no data leaves your device by default" principle carried over from the extension.

---

## 5. Non-Functional Requirements

| ID | Category | Requirement |
|---|---|---|
| NFR-1 | Performance | The pause screen must appear within 300 ms of the watched app launch being detected, so the interruption feels intentional rather than glitchy. |
| NFR-2 | Usability | A first-time user must be able to complete onboarding and add their first watched app in under 2 minutes without external help. |
| NFR-3 | Reliability | The pause mechanism must not crash or hang the target app; a failure in the pause service must fail open (i.e. let the app open normally) rather than fail closed. |
| NFR-4 | Privacy & Security | No watch-list data, reflection answers, or statistics are transmitted off-device by default. Any future optional sync must use encrypted transport and require explicit opt-in. |
| NFR-5 | Battery / Resource Use | The background detection mechanism must have negligible measurable impact on battery life, consistent with OS best practices for Accessibility/DeviceActivity usage. |
| NFR-6 | Portability | Core product logic (prompt configuration, statistics model, limit logic) should be shared across Android and iOS where the platform-specific interception layer allows. |
| NFR-7 | Accessibility (a11y) | Pause screen must support system font scaling, screen readers, and sufficient colour contrast. |
| NFR-8 | Maintainability | Reflection prompt text, chip options, and default durations must be externally configurable (not hard-coded) to allow easy iteration. |

---

## 6. Data Requirements (Local Storage)

All persistent data is stored in an on-device database (e.g. local SQLite/Room on Android, Core Data/SQLite on iOS). Indicative entities:

| Entity | Key Fields | Notes |
|---|---|---|
| WatchedApp | app_id, display_name, daily_limit, countdown_seconds, added_at | One row per app the user is being mindful about. |
| PauseEvent | id, app_id, timestamp, countdown_used, answer_reason, answer_text, outcome (proceeded/turned_back) | One row per time the pause screen was shown. |
| Settings | key, value | Global settings: default countdown, escalation multiplier, prompt wording, export/reset actions. |

No personally identifying account data is collected. Data export (FR-16) produces a local file (e.g. CSV/JSON) the user can save or delete; there is no server-side copy in v1.

---

## 7. Other Requirements

### 7.1 Regulatory / Store Policy

- Android: Accessibility Service usage must comply with Play Store's Accessibility API policy — the app must state, in-store and in-app, that the service is used solely to detect app foreground/launch events for the pause feature, and must not collect unrelated data through it.
- iOS: Family Controls usage must comply with Apple's Screen Time API guidelines, including its restrictions on exposing selected-app identities to the developer.

### 7.2 Product Principle Constraints

- The app must never present a state that the user cannot get out of within the configured countdown; there is no "hard mode" that removes the Go-back option.
- No monetisation mechanic may make bypassing the pause a paid feature framed as "unlocking" restraint — this would conflict with the product's stated philosophy carried over from the extension.

### 7.3 Future Considerations (Out of Scope for v1)

- Optional cross-device sync of watch list/settings (not statistics, to preserve privacy) via an opt-in account.
- Home-screen widget showing today's pause count.
- Shareable, anonymised weekly reflection summary.
- iOS build, once Android v1 is validated.

---

## Appendix A: Glossary

- **Autopilot opening** — opening an app out of habit rather than a conscious decision, the behaviour this product targets.
- **Fail open** — a safety principle where, if the pause mechanism itself errors, the target app is allowed to open rather than being stuck or blocked.

## Appendix B: Traceability to the Original Extension

This SRS intentionally mirrors the Chrome extension's mechanics feature-for-feature, adapted to mobile constraints:

| Extension Concept | Mobile Requirement |
|---|---|
| 10-second pause before entering a chosen site | FR-3, FR-4 — pause screen with configurable countdown before a watched app opens |
| "Why are you going here?" prompt | FR-5 — reflection prompt with quick-tap chips and free text |
| No blocking, user always decides | FR-6, FR-7, FR-8, 7.2 — proceed/go-back always available, no hard block |
| Fully private, no account, local only | FR-12, NFR-4, Section 6 — on-device storage only |
| Personal stats: how often paused, why | FR-11 — local statistics dashboard |
| Optional daily limit lengthens pause | FR-9, FR-10 — soft limit with escalating countdown |