---
name: react-native-best-practices
description: >
  General React Native (0.86+, New Architecture, TypeScript) engineering
  best practices: component structure, performance, native modules, testing,
  navigation, and store/submission hygiene. Use when writing or reviewing any
  React Native code, not specific to one app.
---

# React Native Best Practices

Applies to React Native 0.86+ with the New Architecture and TypeScript.

## 1. Components & Styling

- **Functional components + hooks only.** Avoid class components.
- **Co-locate:** `Component.tsx` + `Component.test.tsx` + `styles.ts` (or inline
  `StyleSheet.create`). Keep styles out of render when static.
- **StyleSheet over inline objects** for performance (avoids re-creating style
  identities on every render). Memoize dynamic styles with `useMemo`.
- **Avoid nesting > 2 levels of `View`** where a `Flex`/layout primitive helps;
  flatten when possible for shallow view hierarchy (perf + a11y).
- **Pixels:** RN uses density-independent pixels (dp) by default — no `px`.
- **Safe areas:** always wrap screens in `SafeAreaProvider` / `useSafeAreaInsets`
  (Pausepoint already depends on `react-native-safe-area-context`).

## 2. Performance (re-render & thread discipline)

- Wrap heavy/pure subtrees in `React.memo`; split state so unrelated UI doesn't
  re-render. Use `useCallback`/`useMemo` for stable references passed to children.
- **Keep the JS thread free:** never do synchronous heavy work (parsing, crypto,
  large loops) on the render path. Move to a worker/`useEffect`/native module.
- **Lists:** use `FlatList`/`SectionList` with `getItemLayout` when item heights
  are fixed, `keyExtractor`, and stable keys. Avoid `ScrollView` for long lists.
- **Images:** prefer `resizeMode`, cache aggressively, use `@2x/@3x` or
  vector (SVG) assets; avoid base64-in-JS for large images.
- **Animations:** use `react-native-reanimated` (or `Animated` with
  `useNativeDriver: true`) so they run off the JS thread. Avoid layout-causing
  animations on the JS thread.

## 3. Native Modules & Bridge

- Prefer the **New Architecture** (TurboModules / Fabric) over legacy native
  modules where available.
- Define a typed JS interface; implement platform code under
  `android/` and `ios/`. Guard `Platform.OS` branches; never import a platform
  module that isn't installed.
- **Fail open / degrade gracefully:** if a native capability is unavailable or
  errors, the app must keep working (see Pausepoint NFR-3).
- Release native resources in `onDestroy`/`invalidate` to avoid leaks/battery
  drain (relevant to background detection services, NFR-5).

## 4. State & Data

- Local-only first: SQLite (e.g. `expo-sqlite` / `react-native-quick-sqlite`) or
  `AsyncStorage` for small key-values. Keep a clear migration path.
- Prefer explicit props/context over global mutable singletons. If a store is
  needed, keep it minimal (Zustand/Redux Toolkit) and colocate selectors.
- Never block the first paint on async storage reads; show a loading state.

## 5. Navigation

- Use `@react-navigation` (stack + bottom-tabs). Keep navigators shallow; pass
  params typed. Deep-link/screen configs centralized.
- Avoid mounting all screens at once; rely on lazy screen rendering.

## 6. Accessibility (a11y)

- Every interactive element needs an `accessibilityLabel`/`accessibilityRole`.
- Support dynamic type: never hard-cap font sizes; test with largest accessibility
  text size. Ensure ≥ 4.5:1 contrast and visible focus/touch targets (≥44dp).
- Respect `AccessibilityInfo`/reduced-motion for animations.

## 7. Testing & Quality

- **Jest + `react-test-renderer`** for unit/component tests. Mock native modules.
- Test pure logic separately from UI (business rules in framework-free modules).
- Run `eslint` (RN config) + `tsc --noEmit` in CI; keep type coverage high.
- Smoke-build `npm run android` / `ios` before claiming done.

## 8. Store / Release Hygiene

- Declare only the permissions you use; justify sensitive ones (Accessibility,
  Overlay) in listing + in-app (Play/App Store policy).
- Keep `package.json` scripts standard (`android`, `ios`, `start`, `lint`,
  `test`). Pin versions; review lockfile diffs.
