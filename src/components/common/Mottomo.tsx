type Mood = 'sure' | 'caught' | 'happy'

/** 自信満々に「もっともらしい」ことを言うAIキャラクター、モットモ。頭がふきだしの形 */
export function Mottomo({ mood = 'sure', className }: { mood?: Mood; className?: string }) {
  const ink = '#1E2A4A'
  return (
    <svg viewBox="0 0 120 120" className={className} role="img" aria-label="AIキャラクターのモットモ">
      <g fill="none" stroke={ink} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
        <path d="M60 18V8" />
        <circle cx="60" cy="6" r="4" fill="#D43F2A" />
        <path d="M44 88h32v18a6 6 0 0 1-6 6H50a6 6 0 0 1-6-6z" fill="#fff" />
        {mood === 'sure' && <path d="M44 96 30 88M76 96l14-14" />}
        {mood === 'caught' && <path d="M44 96 26 78M76 96l18-18" />}
        {mood === 'happy' && <path d="M44 96 30 102M76 96l14 6" />}
        <path d="M28 18h64a14 14 0 0 1 14 14v36a14 14 0 0 1-14 14H46L30 96V82h-2a14 14 0 0 1-14-14V32a14 14 0 0 1 14-14z" fill="#FFD23F" />
        {mood === 'sure' && (
          <>
            <path d="M34 36l14-3M86 36l-14-3" />
            <path d="M46 62q16 12 30-4" />
          </>
        )}
        {mood === 'caught' && (
          <>
            <ellipse cx="60" cy="66" rx="7" ry="6" fill={ink} />
            <path d="M94 28q7 9 0 12q-7-3 0-12z" fill="#7DB8FF" strokeWidth="3" />
          </>
        )}
        {mood === 'happy' && (
          <>
            <path d="M36 50q6-9 12 0M72 50q6-9 12 0" />
            <path d="M46 60q14 16 28 0z" fill={ink} />
          </>
        )}
      </g>
      {mood !== 'happy' && (
        <g fill={mood === 'caught' ? '#fff' : ink} stroke={ink} strokeWidth="4">
          <circle cx="42" cy="48" r={mood === 'caught' ? 8 : 4} />
          <circle cx="78" cy="48" r={mood === 'caught' ? 8 : 4} />
        </g>
      )}
      {mood === 'caught' && (
        <g fill={ink}>
          <circle cx="42" cy="48" r="3" />
          <circle cx="78" cy="48" r="3" />
        </g>
      )}
    </svg>
  )
}
