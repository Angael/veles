type StartupTiming = {
  endTime?: number | null;
  initializeRuntimeStart?: number | null;
  startTime?: number | null;
};

declare global {
  interface Performance {
    /** React Native only. All values are in ms on the `performance.now()` clock. */
    readonly rnStartupTiming?: StartupTiming;
  }
}

/**
 * Milliseconds from the start of React Native to now. Call it when the first screen is visible.
 * It leaves out the short time Android needs to create the app process.
 */
export function readStartupTime() {
  const timing = performance.rnStartupTiming;
  const startedAt = timing?.startTime ?? timing?.initializeRuntimeStart;
  if (startedAt === null || startedAt === undefined) return null;
  return Math.round(performance.now() - startedAt);
}
