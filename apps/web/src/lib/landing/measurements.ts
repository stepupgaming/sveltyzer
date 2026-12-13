/**
 * Numbers shown on the landing page. Each one was measured, not estimated:
 * Windows 11, release build of apps/native (LTO, opt-level "s", stripped), 2026-12-13.
 * Re-measure and update this file when the shell changes.
 */
export const measurements = {
  /** sveltyzer.exe on disk. */
  binaryMb: "4.4",
  /** Process start to first contentful paint, warm start (first launch: 0.6 s). */
  firstPaintS: "0.4",
  /** Private memory of the app and its WebView2 processes, 8 s after launch, default 1100 by 720 window. */
  idleMemoryMb: "178",
} as const;
