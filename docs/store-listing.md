# Pausepoint — Store Listing (Play Store, §7.1)

Copy and disclosure for the Google Play listing. The Accessibility API usage must be
stated both in-store and in-app (already present via `pause_accessibility_service_config.xml`).

## Short description
> A mindful pause before the apps you open on autopilot. No blocking, no guilt — just a moment to decide.

## Long description
Pausepoint helps you be more intentional about the apps you reach for out of habit. Add any app to your watch list, and the next time you open it, Pausepoint shows a brief, reflective pause with one gentle question before the app opens. You can always continue or go back — both are fine.

- No blocking, no hard limits: the app is never locked away.
- Fully private: all data stays on your device. No account, no server, no tracking.
- Simple stats: see how often you paused, proceeded, or turned back, and why.
- Calm by design: neutral, judgement-free, no shame-based messaging.

## Accessibility API disclosure (required by Play policy, §7.1)
Pausepoint uses the Android Accessibility API **solely** to detect when a watched app moves to the foreground, so it can display its pause screen. The service:

- Inspects only the foreground app's **package name**.
- Does **not** read screen content, text, or any data inside other apps.
- Does **not** collect, transmit, or store any information obtained through the Accessibility service.
- Can be disabled at any time in system Settings; disabling it simply stops the pauses.

This disclosure is mirrored in-app via the onboarding screen and the Accessibility service description string.
