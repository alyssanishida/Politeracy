import { useId, type ReactNode } from 'react'

export type GlowKind = 'oval' | 'dome' | 'sun' | 'pair' | 'people' | 'dial' | 'bars' | 'check' | 'talk'

/* [filter blur, shape]. Each shape is a dark body with brighter light laid on top, then blurred and broken into grain.
   Every colored shape holds both red and blue, YES and NO get twin shapes, agree and disagree match, and people are always gray. */
const SHAPES: Record<GlowKind, ReactNode> = {
  oval: <g transform="rotate(-18 200 200)"><ellipse cx="200" cy="200" rx="165" ry="104" fill="#1f4bff" /><path d="M40 190a165 104 0 0 1 300-52" stroke="#c9d8ff" strokeWidth="30" fill="none" /><path d="M70 262a165 104 0 0 0 292-40" stroke="#ff2f3f" strokeWidth="46" fill="none" /><ellipse cx="200" cy="192" rx="92" ry="46" fill="#000" /></g>,
  dome: <g><circle cx="200" cy="270" r="188" fill="#1b3dff" /><path d="M14 262a188 188 0 0 1 262-162" stroke="#a9c4ff" strokeWidth="30" fill="none" /><path d="M268 96a188 188 0 0 1 120 182" stroke="#ff2f3f" strokeWidth="58" fill="none" /><ellipse cx="190" cy="430" rx="230" ry="120" fill="#000" /></g>,
  sun: <g><circle cx="200" cy="200" r="170" fill="#e3182b" /><path d="M52 150a158 158 0 0 1 296 0" stroke="#ff5a5f" strokeWidth="40" fill="none" /><path d="M36 214a166 166 0 0 0 328 0" stroke="#2450ff" strokeWidth="52" fill="none" /><path d="M100 318a154 154 0 0 0 200 0" stroke="#a9c4ff" strokeWidth="22" fill="none" /><ellipse cx="200" cy="204" rx="132" ry="124" fill="#000" /></g>,
  pair: <g><rect x="50" y="90" width="130" height="220" rx="46" fill="#1f45ff" /><rect x="220" y="90" width="130" height="220" rx="46" fill="#1f45ff" /><ellipse cx="115" cy="136" rx="50" ry="40" fill="#ff3d4b" /><ellipse cx="285" cy="136" rx="50" ry="40" fill="#ff3d4b" /></g>,
  people: <g><circle cx="118" cy="205" r="82" fill="#5d6272" /><circle cx="282" cy="205" r="82" fill="#5d6272" /><ellipse cx="118" cy="168" rx="48" ry="36" fill="#f3f5fa" /><ellipse cx="282" cy="168" rx="48" ry="36" fill="#f3f5fa" /></g>,
  dial: <g><circle cx="200" cy="200" r="150" fill="#1b3dff" /><ellipse cx="82" cy="200" rx="24" ry="84" fill="#b9ccff" /><ellipse cx="318" cy="200" rx="24" ry="84" fill="#b9ccff" /><ellipse cx="200" cy="200" rx="58" ry="128" fill="#ff2f3f" /></g>,
  bars: <g>{[[40, 70], [124, 150], [208, 215], [292, 262]].map(([x, y]) => <g key={x}><rect x={x} y={y} width="68" height={330 - y} rx="22" fill="#1f45ff" /><ellipse cx={x + 34} cy={y + 26} rx="26" ry="20" fill="#ff4a55" /></g>)}</g>,
  check: <g fill="none" strokeLinecap="round" strokeLinejoin="round"><path d="m80 218 82 82 160-186" stroke="#1f45ff" strokeWidth="84" /><path d="m84 200 78 76 152-180" stroke="#c9d8ff" strokeWidth="26" /><path d="m84 236 76 74 34-38" stroke="#ff2f3f" strokeWidth="34" /></g>,
  talk: <g><path d="M70 90h260q36 0 36 36v112q0 36-36 36H190l-74 66v-66H70q-36 0-36-36V126q0-36 36-36z" fill="#1f45ff" /><ellipse cx="150" cy="128" rx="96" ry="28" fill="#b9ccff" /><ellipse cx="290" cy="220" rx="66" ry="44" fill="#ff3342" /></g>,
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
