'use client'

import { clipPosition, datePosition, type Clip, type Season } from './types'

type Props = {
  years: string[]
  clips: Clip[]
  selectedId: string | null
  onSelect: (id: string) => void
}

const seasonLabel = (s: Season) => s.charAt(0).toUpperCase() + s.slice(1)

const dateLabel = (ms: number) =>
  new Date(ms).toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  })

export function SeasonTimeline({ years, clips, selectedId, onSelect }: Props) {
  const startYear = Number(years[0])
  const numYears = years.length

  // Group by year+season so clips sharing a season can be spread apart.
  const slotCounts = new Map<string, number>()
  for (const c of clips) {
    const key = `${c.year}-${c.season}`
    slotCounts.set(key, (slotCounts.get(key) ?? 0) + 1)
  }
  const slotSeen = new Map<string, number>()

  return (
    <section className="timeline" aria-label="Timeline of garden videos">
      <div className="year-markers">
        {years.map((y, i) => (
          <span
            key={y}
            className="year-mark"
            style={{ left: `${(i / numYears) * 100}%` }}
          >
            {y}
          </span>
        ))}
      </div>

      <div className="track">
        <div className="rail" />
        {years.map((y, i) => (
          <div
            key={`tick-${y}`}
            className="year-tick"
            style={{ left: `${(i / numYears) * 100}%` }}
          />
        ))}
        {clips.map((clip) => {
          const key = `${clip.year}-${clip.season}`
          const idx = slotSeen.get(key) ?? 0
          slotSeen.set(key, idx + 1)
          // Prefer exact-date positioning; fall back to season buckets.
          const pos =
            (clip.dateMs !== undefined
              ? datePosition(clip.dateMs, startYear, numYears)
              : clipPosition(
                  clip.year,
                  clip.season,
                  idx,
                  slotCounts.get(key) ?? 1,
                  startYear,
                  numYears,
                )) * 100
          const active = clip.id === selectedId
          const label =
            clip.dateMs !== undefined
              ? dateLabel(clip.dateMs)
              : `${seasonLabel(clip.season)} ${clip.year}`
          return (
            <button
              key={clip.id}
              type="button"
              className={`dot${active ? ' active' : ''}`}
              style={{ left: `${pos}%` }}
              aria-pressed={active}
              aria-label={label}
              onClick={() => onSelect(clip.id)}
            >
              <span className="dot-tooltip" role="tooltip">
                {label}
              </span>
            </button>
          )
        })}
      </div>
    </section>
  )
}
