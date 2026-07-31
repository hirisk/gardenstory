export type Season = 'winter' | 'spring' | 'summer' | 'fall'

export type Clip = {
  id: string
  year: string
  season: Season
  url: string
  /** Exact capture time in ms, when known (from metadata/filename). */
  dateMs?: number
}

// Where each season starts within its year band (0..1).
export const SEASON_FRACTION: Record<Season, number> = {
  winter: 0,
  spring: 0.25,
  summer: 0.5,
  fall: 0.75,
}

export const SEASON_ORDER: Season[] = ['winter', 'spring', 'summer', 'fall']

/**
 * Horizontal position (0..1) of a clip on the timeline.
 *
 * The axis is divided into `numYears` equal bands. Within a year band, each
 * season occupies a quarter. When several clips share the same season, they are
 * spread evenly across that quarter so they don't overlap.
 */
/**
 * Position (0..1) of an exact date on the timeline axis, which spans from
 * Jan 1 of the first year to Jan 1 after the last year.
 */
export function datePosition(
  dateMs: number,
  startYear: number,
  numYears: number,
): number {
  const start = Date.UTC(startYear, 0, 1)
  const end = Date.UTC(startYear + numYears, 0, 1)
  const t = (dateMs - start) / (end - start)
  return Math.min(1, Math.max(0, t))
}

export function clipPosition(
  year: string,
  season: Season,
  indexInSlot: number,
  slotCount: number,
  startYear: number,
  numYears: number,
): number {
  const yearIndex = Number(year) - startYear
  const seasonSpread = ((indexInSlot + 0.5) / slotCount) * 0.25
  const timeInYears = yearIndex + SEASON_FRACTION[season] + seasonSpread
  return timeInYears / numYears
}
