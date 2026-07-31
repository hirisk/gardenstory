import { getPayload } from 'payload'
import config from '@payload-config'
import { GardenPlayer } from './components/GardenPlayer'
import type { Clip } from './components/types'
import { parseCaptureDate, seasonFromDate, yearFromDate } from '@/lib/videoDate'

export const dynamic = 'force-dynamic'

const YEARS = ['2022', '2023', '2024', '2025', '2026'] as const

export default async function HomePage() {
  const payloadConfig = await config
  const payload = await getPayload({ config: payloadConfig })

  const { docs } = await payload.find({
    collection: 'garden-clips',
    limit: 500,
    sort: 'createdAt',
    // Only show clips that have been published; drafts stay hidden here.
    where: { _status: { equals: 'published' } },
  })

  // Every clip with a known date (or year+season) becomes its own dot.
  // capturedAt is the source of truth; fall back to parsing the filename so
  // clips uploaded before the date feature still position correctly.
  const clips: Clip[] = []
  for (const doc of docs) {
    if (!doc.url) continue
    const fileDate = parseCaptureDate(doc.filename)
    const captured = doc.capturedAt ? new Date(doc.capturedAt as string) : fileDate
    const dateMs = captured && !Number.isNaN(captured.getTime()) ? captured.getTime() : undefined

    const year = doc.year ? String(doc.year) : captured ? yearFromDate(captured) : undefined
    const season = (doc.season as Clip['season']) ?? (captured ? seasonFromDate(captured) : undefined)

    // Need at least a date or a year to place the dot. A year with no season
    // lands at the start of that year until it's tagged more precisely.
    if (dateMs === undefined && !year) continue

    clips.push({
      id: String(doc.id),
      year: year ?? '',
      season: (season ?? 'winter') as Clip['season'],
      url: doc.url as string,
      dateMs,
    })
  }
  clips.sort((a, b) => (a.dateMs ?? 0) - (b.dateMs ?? 0))

  return (
    <main className="page">
      <h1 className="title">A Garden Story</h1>
      <GardenPlayer clips={clips} years={[...YEARS]} />
    </main>
  )
}
