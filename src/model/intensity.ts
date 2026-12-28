/* How strongly a thread is felt in a scene: from 1 to 5, in half steps. */

export const INTENSITY = {
  lowest: 1,
  highest: 5,
  step: 0.5,
  /** Where a scene counts and shows until the writer sets it. */
  unset: 3,
};

/** The nearest value that an intensity can have. */
export function toIntensity(value: number): number {
  const { lowest, highest, step } = INTENSITY;
  return Math.max(lowest, Math.min(highest, Math.round(value / step) * step));
}
