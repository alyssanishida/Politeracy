import { useId, type ReactNode } from 'react'

export type GlowKind = 'oval' | 'dome' | 'sun' | 'pair' | 'people' | 'dial' | 'bars' | 'check' | 'talk'

/* [filter blur, shape]. Each shape is a dark body with brighter light laid on top, then blurred and broken into grain.
   No shape is only red or only blue, YES and NO get twin shapes, and people are always gray. */
const SHAPES: Record<GlowKind, ReactNode> = {
  oval: <g transform="rotate(-18 200 200)"><ellipse cx="200" cy="200" rx="165" ry="104" fill="#0c8f7d" /><path d="M40 190a165 104 0 0 1 300-52" stroke="#8ffbe0" strokeWidth="34" fill="none" /><path d="M70 262a165 104 0 0 0 292-40" stroke="#6b5cff" strokeWidth="44" fill="none" /><ellipse cx="200" cy="192" rx="92" ry="46" fill="#000" /></g>,
  dome: <g><circle cx="200" cy="270" r="188" fill="#4a3bff" /><path d="M14 262a188 188 0 0 1 340-104" stroke="#35e0c8" strokeWidth="34" fill="none" /><path d="M330 128a188 188 0 0 1 58 150" stroke="#ff8a3d" strokeWidth="40" fill="none" /><ellipse cx="250" cy="250" rx="90" ry="70" fill="#a04dff" /><ellipse cx="190" cy="430" rx="230" ry="120" fill="#000" /></g>,
  sun: <g><circle cx="200" cy="200" r="170" fill="#e0420f" /><path d="M52 150a158 158 0 0 1 296 0" stroke="#ffb850" strokeWidth="40" fill="none" /><path d="M66 278a158 158 0 0 0 268 0" stroke="#c22fe0" strokeWidth="44" fill="none" /><ellipse cx="200" cy="204" rx="132" ry="124" fill="#000" /></g>,
  pair: <g><rect x="50" y="90" width="130" height="220" rx="46" fill="#5a2be0" /><rect x="220" y="90" width="130" height="220" rx="46" fill="#5a2be0" /><ellipse cx="115" cy="140" rx="46" ry="40" fill="#e07bff" /><ellipse cx="285" cy="140" rx="46" ry="40" fill="#e07bff" /></g>,
  people: <g><circle cx="118" cy="205" r="82" fill="#5d6272" /><circle cx="282" cy="205" r="82" fill="#5d6272" /><ellipse cx="118" cy="168" rx="48" ry="36" fill="#f3f5fa" /><ellipse cx="282" cy="168" rx="48" ry="36" fill="#f3f5fa" /></g>,
  dial: <g><circle cx="200" cy="200" r="150" fill="#3b0f6e" /><ellipse cx="275" cy="200" rx="70" ry="118" fill="#ff4fc4" /><ellipse cx="318" cy="190" rx="26" ry="80" fill="#ffc06b" /><ellipse cx="82" cy="200" rx="26" ry="84" fill="#19c7b0" /></g>,
  bars: <g>{[[40, 70], [124, 150], [208, 215], [292, 262]].map(([x, y]) => <g key={x}><rect x={x} y={y} width="68" height={330 - y} rx="22" fill="#0a8f86" /><ellipse cx={x + 34} cy={y + 26} rx="26" ry="20" fill="#d9ff8a" /></g>)}</g>,
  check: <g fill="none" strokeLinecap="round" strokeLinejoin="round"><path d="m80 218 82 82 160-186" stroke="#0a9a6c" strokeWidth="84" /><path d="m84 200 78 76 152-180" stroke="#9dffd2" strokeWidth="30" /><path d="m110 270 54 52 60-66" stroke="#3f6bff" strokeWidth="30" /></g>,
  talk: <g><path d="M70 90h260q36 0 36 36v112q0 36-36 36H190l-74 66v-66H70q-36 0-36-36V126q0-36 36-36z" fill="#3730e8" /><ellipse cx="150" cy="130" rx="96" ry="32" fill="#27d3e6" /><ellipse cx="290" cy="220" rx="64" ry="42" fill="#ff7a4a" /></g>,
}

/** A soft shape made of light and film grain. Decoration only. */
export function Glow({ kind, className = '', blur = 13 }: { kind: GlowKind; className?: string; blur?: number }) {
  const id = useId()
  return (
    <svg aria-hidden viewBox="0 0 400 400" className={`pointer-events-none overflow-visible ${className}`}>
      <filter id={id} x="-30%" y="-30%" width="160%" height="160%" colorInterpolationFilters="sRGB">
        <feGaussianBlur stdDeviation={blur} result="soft" />
        <feTurbulence type="fractalNoise" baseFrequency="1.1" numOctaves="2" seed="4" result="noise" />
        <feDisplacementMap in="soft" in2="noise" scale="58" xChannelSelector="R" yChannelSelector="G" />
      </filter>
      <g filter={`url(#${id})`}>{SHAPES[kind]}</g>
    </svg>
  )
}
