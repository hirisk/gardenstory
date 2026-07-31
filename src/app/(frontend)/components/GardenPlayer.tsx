'use client'

import { useMemo, useRef, useState } from 'react'
import { SeasonTimeline } from './SeasonTimeline'
import { SEASON_ORDER, type Clip } from './types'

type Props = {
  clips: Clip[]
  years: string[]
}

export function GardenPlayer({ clips, years }: Props) {
  // Clips in chronological order — the playback sequence.
  const ordered = useMemo(() => {
    return [...clips].sort((a, b) => {
      if (a.dateMs !== undefined && b.dateMs !== undefined) return a.dateMs - b.dateMs
      if (a.year !== b.year) return a.year.localeCompare(b.year)
      return SEASON_ORDER.indexOf(a.season) - SEASON_ORDER.indexOf(b.season)
    })
  }, [clips])

  const [selectedId, setSelectedId] = useState<string | null>(ordered[0]?.id ?? null)
  const videoRef = useRef<HTMLVideoElement>(null)

  // Fully disable audio: if a viewer tries to unmute or raise the volume,
  // force it straight back to muted so no sound ever plays.
  const enforceMuted = () => {
    const el = videoRef.current
    if (el && !el.muted) el.muted = true
  }

  const current = selectedId ? clips.find((c) => c.id === selectedId) : undefined

  // When a clip finishes, advance to the next one in order (wrapping to the
  // start after the last), so the timeline plays through as a sequence.
  const handleEnded = () => {
    if (ordered.length === 0) return
    const idx = ordered.findIndex((c) => c.id === selectedId)
    const next = ordered[(idx + 1) % ordered.length]
    if (next) setSelectedId(next.id)
  }

  return (
    <>
      <div className="stage">
        {current ? (
          <video
            key={current.url}
            ref={videoRef}
            src={current.url}
            controls
            controlsList="nodownload"
            autoPlay
            muted
            playsInline
            onVolumeChange={enforceMuted}
            onEnded={handleEnded}
          />
        ) : (
          <p className={`placeholder${clips.length === 0 ? ' dim' : ''}`}>
            {clips.length === 0 ? 'Video placeholder' : 'Select a video'}
          </p>
        )}
      </div>

      <SeasonTimeline
        years={years}
        clips={clips}
        selectedId={selectedId}
        onSelect={setSelectedId}
      />
    </>
  )
}
