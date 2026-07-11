---
name: pausepoint-design
description: >
  Visual and interaction design system for the Pausepoint mobile app: the
  calm, non-judgemental, friction-not-enforcement design language from docs/srs.md
  (§4.1, §7.2). Use when building or styling any Pausepoint UI screen, choosing
  colors/typography/spacing, or writing user-facing copy.
---

# Pausepoint Design Skill

The design language is a product constraint, not a styling preference. It is
derived from the original "Intentional Friction" extension and codified in
`docs/srs.md` §4.1 and §7.2.

## 1. Core Design Principles (immutable)

1. **Calm & non-judgemental.** The app interrupts autopilot, it does not scold.
   Tone is gentle, curious, neutral.
2. **Both outcomes are equal.** *Continue to [App]* and *Go back* are visually
   balanced — never "success" (green/check) vs "failure" (red/warning).
3. **Friction, not enforcement.** No hard blocks, no "hard mode", no lockouts.
   The pause is always dismissible.
4. **No dark patterns.** No guilt copy, no streak-shaming, no pay-to-bypass.
5. **Private by default.** UI should never imply surveillance or cloud tracking.

## 2. Color & Palette

- Base on a **soft, low-saturation** palette (muted blues/greens/sand, off-white
  backgrounds). Avoid pure red/alert colors for normal states.
- Define tokens in `src/theme/` (e.g. `colors.ts`): `background`, `surface`,
  `primary`, `onSurface`, `muted`, `neutralAction`. Two equal-weight action colors
  for Continue and Go back — neither should read as "good/bad".
- Support light & dark mode via `useColorScheme`; ensure ≥ 4.5:1 contrast.

## 3. Typography

- Humanist/system font; comfortable line-height (≥1.4). Generous sizes for the
  reflection question (it is the focal point of the pause screen).
- Honor OS dynamic type — never disable font scaling; test at max accessibility
  size. Chips and buttons must remain tappable (≥44dp) when text grows.

## 4. Pause Screen (the hero screen — §3.1, §4.1)

Layout, full-screen interstitial:
- Target app **icon + name** at top (neutral, informational).
- **Countdown ring or large number** as the visual anchor; disabled "Continue"
  until it reaches 0 (FR-4).
- **Reflection question** as primary text, editable per FR-14 (config-driven).
- **Quick-tap chips** (e.g. "Work", "Learning", "Just checking") + optional
  free-text field (FR-5, FR-15).
- Two actions, equal weight:
  - *Continue to [App]* — visible from start, disabled until countdown=0.
  - *Go back* — enabled immediately, returns to home, no message.

Motion: gentle fade/scale-in (<300 ms, NFR-1). No jarring shakes or alarms.

## 5. Spacing & Layout

- 8dp spacing scale. Comfortable padding; the pause screen should feel like a
  breath, not a wall.
- Center content vertically; avoid clutter. One focal question at a time.

## 6. Copy / Microcopy Guidelines

- Ask, don't tell: "Why are you going here — work, learning, or just filling
  time?" not "You're wasting time again."
- Neutral outcomes: after either action, no praise or admonishment.
- Onboarding (FR-13): explain the concept + *why* the OS permission is needed,
  and state plainly that uninstalling is always fine (FR-17) — no retention nags.
- Settings labels should be plain and configurable (FR-14/FR-15): "Pause length",
  "Daily soft limit", "Reflection prompt".

## 7. Components to Build (in `src/ui/` + `src/theme/`)

- `theme/`: `colors.ts`, `typography.ts`, `spacing.ts`, `components.ts` (Button,
  Chip, Card, CountdownRing).
- `ui/PauseScreen/`: the focal, most-polished screen.
- `ui/Onboarding/`, `ui/Dashboard/`, `ui/Statistics/`, `ui/Settings/`.
- Reusable `NeutralActionButton` so Continue/Go back share a balanced style.

## 8. Accessibility (NFR-7)

- All text scales with OS setting; contrast ≥ 4.5:1; touch targets ≥ 44dp;
  screen-reader labels on icon/buttons; respect reduced-motion.
