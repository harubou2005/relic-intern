/** 先生が赤ペンで書く「花丸」。うずまきのあとに花びらを一筆書きする */
const PATH = (() => {
  const pts: string[] = []
  const add = (r: number, t: number) => pts.push(`${(60 + r * Math.cos(t)).toFixed(1)} ${(60 + r * Math.sin(t)).toFixed(1)}`)
  const turns = Math.PI * 2 * 2.6
  for (let t = 0; t <= turns; t += 0.15) add(3 + (t / turns) * 31, t)
  for (let t = 0; t <= Math.PI * 2 + 0.05; t += 0.04) add(38 + 14 * Math.abs(Math.sin(t * 4)), turns + t)
  return `M${pts.join('L')}`
})()

export function Hanamaru({ className, animate = false }: { className?: string; animate?: boolean }) {
  return (
    <svg viewBox="0 0 120 120" className={className} role="img" aria-label="花丸">
      <path
        d={PATH}
        pathLength={1}
        strokeDasharray={1}
        strokeDashoffset={animate ? 1 : 0}
        className={animate ? 'animate-draw' : undefined}
        fill="none"
        stroke="#D43F2A"
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}
