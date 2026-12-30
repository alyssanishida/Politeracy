import { useId, type ReactNode } from 'react'

export type StickerSymbol = 'star' | 'check' | 'box' | 'oval' | 'calendar' | 'page' | 'people' | 'scale' | 'home' | 'words' | 'clock' | 'lock' | 'voted'

const line = { fill: 'none', stroke: 'currentColor', strokeWidth: 4, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const }
const STAR = 'M50 24l7.6 17 18.4 1.9-13.8 12.4 4 18.2L50 64.200l-16.200 9.300 4-18.200L24 42.900l18.400-1.900z'
const SYMBOLS: Record<StickerSymbol, ReactNode> = {
  star: <path d={STAR} fill="currentColor" />,
  check: <path d="M30 51l14 14 27-30" {...line} strokeWidth={8} />,
  box: <g {...line}><path d="M29 50h42v23H29z" /><path d="M39 50V27h22v23" /><path d="M23 50h54" /></g>,
  oval: <g><ellipse cx="50" cy="50" rx="24" ry="14" {...line} /><ellipse cx="50" cy="50" rx="15" ry="6.500" fill="currentColor" /></g>,
  calendar: <g {...line}><path d="M29 33h42v39H29zM29 45h42M39 25v13M61 25v13" /><path d="M42 58l6 6 11-12" /></g>,
  page: <g {...line}><path d="M33 26h34v47H33z" /><path d="M41 39h18M41 50h18M41 61h10" strokeWidth={4} /></g>,
  people: <g {...line}><circle cx="39" cy="39" r="8" /><circle cx="62" cy="39" r="8" /><path d="M25 70V58h27v12M52 58h23v12" /></g>,
  scale: <g {...line}><path d="M27 38h46M27 61h46" /><path d="M38 31v14M61 54v14" strokeWidth={8} /></g>,
  home: <g {...line}><path d="M25 49l25-22 25 22M32 45v28h36V45" /><path d="M50 73V58" /></g>,
  words: <text x="50" y="62" textAnchor="middle" fontSize="34" fontWeight="600" fill="currentColor">Aa</text>,
  clock: <g {...line}><circle cx="50" cy="50" r="22" /><path d="M50 37v14l9 6" /></g>,
  lock: <g {...line}><path d="M31 47h38v26H31zM39 47V37a11 11 0 0 1 22 0v10" /></g>,
  voted: <g><path d={STAR} fill="currentColor" transform="translate(29 14) scale(.42)" /><text x="50" y="62" textAnchor="middle" fontSize="19" fontWeight="600" letterSpacing="-1" fill="currentColor">I voted</text></g>,
}

const FOIL = ['#ff4352', '#ff8a8a', '#fff1f0', '#cfdcff', '#7d9dff', '#4a74ff']
const SILVER = ['#ffffff', '#aab1c2', '#eef1f7', '#8f97a9', '#dfe3ec', '#a4abbc']

/**
 * A round "I voted" style sticker in red, white, and blue foil. It is decoration, so screen readers skip it.
 * The foil always holds both colors. Use plain, the silver one, near anything about a candidate.
 */
export function Sticker({ symbol, text, plain = false, className = '' }: { symbol: StickerSymbol; text: string; plain?: boolean; className?: string }) {
  const id = useId()
  return (
    <svg aria-hidden viewBox="0 0 106 106" className={`shrink-0 select-none ${className}`}>
      <defs>
        <linearGradient id={`${id}f`} x1="0" y1="0" x2="1" y2="1">{(plain ? SILVER : FOIL).map((c, i) => <stop key={c} offset={i / 5} stopColor={c} />)}</linearGradient>
        <linearGradient id={`${id}g`} x1="0" y1="0" x2="1" y2=".7"><stop offset=".3" stopColor="#fff" stopOpacity="0" /><stop offset=".45" stopColor="#fff" stopOpacity=".55" /><stop offset=".52" stopColor="#fff" stopOpacity="0" /></linearGradient>
      </defs>
      <circle cx="53" cy="53" r="50" fill={`url(#${id}f)`} />
      <circle cx="53" cy="53" r="50" fill={`url(#${id}g)`} />
      <circle cx="53" cy="53" r="34" fill="#07080d" />
      <g transform="translate(3 3)">
        <path id={id} d="M50 50m0 38.500a38.500 38.500 0 1 1 .01 0" fill="none" />
        <text fontSize="9.200" fontWeight="700" fill="#07080d" textAnchor="middle" letterSpacing=".5"><textPath href={`#${id}`} startOffset="50%">{text}</textPath></text>
        <g fill="#07080d"><circle cx="50" cy="91.500" r="1.600" /><circle cx="42" cy="90.600" r="1.600" /><circle cx="58" cy="90.600" r="1.600" /></g>
        <g className="text-ink" color="#f3f5fa">{SYMBOLS[symbol]}</g>
      </g>
    </svg>
  )
}
