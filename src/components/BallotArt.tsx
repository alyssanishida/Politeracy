import { Sticker } from './Sticker'

const rows = ['My dates', 'My races', 'My measures']

/** A ballot and its box. `--p` runs from 0, a blank ballot, to 1, dropped in and stamped. */
export function BallotArt({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 600 720" className={className}>
      <defs>
        <clipPath id="slot"><rect x="0" y="-400" width="600" height="894" /></clipPath>
        <linearGradient id="foil" x1="0" x2="1">{['#ff4352', '#ff8a8a', '#fff1f0', '#cfdcff', '#7d9dff', '#4a74ff'].map((c, i) => <stop key={c} offset={i / 5} stopColor={c} />)}</linearGradient>
        <linearGradient id="glass" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#262c3b" /><stop offset="1" stopColor="#0c0e15" /></linearGradient>
        <linearGradient id="beam" x1="0" y1="1" x2="0" y2="0"><stop stopColor="#a9c0ff" stopOpacity=".5" /><stop offset="1" stopColor="#a9c0ff" stopOpacity="0" /></linearGradient>
        <filter id="blur" x="-50%" y="-300%" width="200%" height="700%"><feGaussianBlur stdDeviation="16" /></filter>
      </defs>
      <path d="M120 440h360l70 90H50z" fill="#1b202c" stroke="#ffffff40" />
      <path className="slot-light" d="M118 494h364l70-300H48z" fill="url(#beam)" />
      <path d="M118 486h364l10 16H108z" fill="#000" />
      <g clipPath="url(#slot)">
        <g className="drop">
          <rect x="140" y="40" width="320" height="420" rx="16" fill="#f3f5fa" />
          <rect x="140" y="40" width="320" height="420" rx="16" fill="none" stroke="url(#foil)" strokeWidth="3" />
          {Array.from({ length: 10 }, (_, i) => <rect key={i} x={163 + i * 28.600} y="62" width="14" height="6" rx="1" fill="#07080d" />)}
          <text x="162" y="128" fontSize="46" fontFamily="Instrument Serif, Georgia, serif" letterSpacing="-1" fill="#07080d">Sample ballot</text>
          {rows.map((r, i) => (
            <g key={r} transform={`translate(140 ${158 + i * 94})`}>
              <path d="M22 0h276" stroke="#07080d33" />
              <ellipse cx="50" cy="47" rx="26" ry="15" fill="none" stroke="#07080d" strokeWidth="2.500" />
              <ellipse cx="50" cy="47" rx="26" ry="15" fill="#07080d" style={{ opacity: `clamp(0, (var(--p) - ${0.04 + i * 0.09}) * 30, 1)` }} />
              <text x="96" y="57" fontSize="28" fontWeight="500" letterSpacing="-.8" fill="#07080d">{r}</text>
            </g>
          ))}
        </g>
      </g>
      <g className="slot-light"><path d="M108 498h384" stroke="url(#foil)" strokeWidth="26" filter="url(#blur)" /></g>
      <path d="M108 498h384" stroke="url(#foil)" strokeWidth="5" strokeLinecap="round" />
      <path d="M50 530l58-32h384l58 32z" fill="#1b202c" />
      <rect x="50" y="530" width="500" height="182" rx="18" fill="url(#glass)" stroke="#ffffff40" />
      <g className="stuck"><svg x="222" y="536" width="166" height="166" viewBox="0 0 106 106"><Sticker symbol="voted" text="EVERY VOTE COUNTS" /></svg></g>
    </svg>
  )
}
