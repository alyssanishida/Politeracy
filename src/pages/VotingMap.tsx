import { useEffect, useMemo, useRef, useState } from 'react'
import { Page } from '../components/Shell'
import { Sources } from '../components/Source'
import { Sticker } from '../components/Sticker'
import { Button, Card, Notice, OutLink, PageTitle, Tag, TextLink } from '../components/ui'
import { usePlace } from '../data/AppData'
import { zipTable } from '../data/us/local'
import { SITES, SITE_SOURCES, UNSURE_WARDS } from '../data/us/sites'
import { canLookUp, lookUpPlaces, type Place } from '../lib/civic'
import { countyShapes, miles, project, type CountyFile, type CountyShape, type Point } from '../lib/geo'

export const FIND = 'https://www.nass.org/can-i-vote/find-your-polling-place'
export const directions = (address: string) => `https://www.google.com/maps/dir/?${new URLSearchParams({ api: '1', destination: address })}`

interface Pin { key: string; label: string; name: string; point: Point }
interface City { zips: Record<string, number[][]>; roads: Record<string, number[][]> }
interface Shapes { counties: CountyShape[]; near: { zip: string; point: Point }[]; city: City | null }

async function loadShapes(state: string, center: Point, chicago: boolean): Promise<Shapes> {
  const [file, z, city] = await Promise.all([
    import('../data/us/counties.json', { with: { type: 'json' } }).then((m) => m.default as unknown as CountyFile), zipTable(),
    chicago ? import('../data/us/chicago-map.json', { with: { type: 'json' } }).then((m) => m.default as unknown as City) : null,
  ])
  const near = [...z.index].map(([zip, i]) => ({ zip: String(zip).padStart(5, '0'), point: [z.lat[i] / 100, -z.lng[i] / 100] as Point }))
    .filter((p) => Math.abs(p.point[0] - center[0]) < 1.500 && Math.abs(p.point[1] - center[1]) < 2)
  // A little past the state line, so the edge of the map is never blank.
  const shapes = countyShapes(file, () => true).filter((c) => c.id.startsWith(state) || c.rings.some((r) => r.some(([a, b]) => Math.abs(a - center[0]) < 2.500 && Math.abs(b - center[1]) < 3.500)))
  return { counties: shapes, near, city }
}

export interface SiteRow { key: string; kind: string; name: string; address: string; hours: string; point: Point | null; far: number | null }

/** Voting places near this ZIP code, closest first. */
export function useSites() {
  const b = usePlace()
  const point = b.local?.point ?? null
  const chicago = b.place.city === 'Chicago'
  const [found, setFound] = useState<Place[] | null>(null)
  const sites = useMemo<SiteRow[]>(() => {
    const from = point ?? [41.882, -87.6278] as Point
    const list = found ? found.map((p, i) => ({ key: `f${i}`, kind: p.kind, name: p.name, address: p.address, hours: p.hours, point: p.point }))
      : chicago ? SITES.map((s, i) => ({ key: `s${i}`, kind: s.ward ? `Ward ${s.ward}` : 'Downtown', name: s.name, address: `${s.address}, Chicago, IL`, hours: '', point: s.point })) : []
    return list.map((s) => ({ ...s, far: s.point ? miles(from, s.point) : null })).sort((x, y) => (x.far ?? 1e9) - (y.far ?? 1e9))
  }, [found, chicago, point])
  return { sites, point, chicago, found, setFound, state: b.rules.code === 'DC' ? 'D.C.' : b.rules.name }
}

export function VotingMap() {
  const b = usePlace()
  const { sites, point, chicago, found, setFound, state } = useSites()
  const [picked, setPicked] = useState<string | null>(null)
  const [all, setAll] = useState(false)
  const shown = all ? sites : sites.slice(0, 8)
  const pins = shown.flatMap((s, i): Pin[] => (s.point ? [{ key: s.key, label: String(i + 1), name: s.name, point: s.point }] : []))
  return (
    <Page>
      <PageTitle intro={<>{chicago ? 'Early voting places closest to you. In Chicago, you can vote early at any of them.' : `Where ${b.place.zip} is, and how to find your voting place in ${state}.`} <TextLink to="home">Change location</TextLink></>} sticker={<Sticker symbol="box" text="FIND YOUR BALLOT BOX" />}>Voting map</PageTitle>
      {point ? <SiteMap center={point} state={b.local!.fips.slice(0, 2)} home={b.local!.fips} zip={b.place.zip} pins={pins} chicago={chicago} picked={picked} onPick={setPicked} />
        : <Notice title="We can’t place this ZIP code on the map">{b.place.zip} may be only for mailboxes. {chicago ? 'The list below starts from downtown.' : 'Try the ZIP code where you live.'}</Notice>}
      {canLookUp && <Lookup onFound={setFound} />}
      {shown.length > 0 && (
        <section aria-label="Voting places">
          <h2 className="display text-5xl">{found ? 'Your voting places' : 'Closest places to vote early'}</h2>
          {!found && <p className="mt-3 max-w-3xl text-lg text-dim">These places were on both the 2023 city election list and the October 2026 list. The list for February 2027 is not out yet, so a place could change. Check the Board’s site before you go.</p>}
          <ol className="mt-5 grid gap-3 md:grid-cols-2">
            {shown.map((s, i) => (
              <Card as="li" key={s.key} className={`flex gap-4 p-5 ${picked === s.key ? 'border-ink! bg-raised' : ''}`}>
                <span aria-hidden className="flex h-10 w-10 shrink-0 items-center justify-center rounded-pill bg-ink text-lg font-semibold text-void">{i + 1}</span>
                <div className="min-w-0 flex-1">
                  <h3 className="text-2xl">{s.name}</h3>
                  <p className="mt-1 text-lg">{s.address}</p>
                  {s.hours && <p>{s.hours}</p>}
                  <p className="mt-2 flex flex-wrap items-center gap-2"><Tag>{s.kind}</Tag>{s.far !== null && <Tag>About {s.far < 10 ? s.far.toFixed(1) : Math.round(s.far)} miles</Tag>}</p>
                  <div className="mt-2 flex flex-wrap items-center gap-x-5"><OutLink url={directions(`${s.name}, ${s.address}`)}>Directions<span className="sr-only"> to {s.name}</span></OutLink>{s.point && point && <button type="button" className="min-h-11 font-medium text-blue underline decoration-1 underline-offset-4 hover:decoration-2" onClick={() => { setPicked(s.key); document.getElementById('map')?.scrollIntoView({ block: 'center' }) }}>Show on map<span className="sr-only">: {s.name}</span></button>}</div>
                </div>
              </Card>
            ))}
          </ol>
          <div className="mt-5 flex flex-wrap items-center gap-4">
            {sites.length > 8 && <Button tone="white" onClick={() => setAll(!all)}>{all ? 'Show the closest 8' : `Show all ${sites.length} places`}</Button>}
            {!found && <Sources urls={SITE_SOURCES.map((s) => s.url)} />}
          </div>
          {!found && <p className="mt-3 text-dim">Distances are straight lines from the middle of {b.place.zip}. Pins are estimates from the street numbers. We leave out wards {UNSURE_WARDS.join(' and ')}, because the two lists name different places.</p>}
        </section>
      )}
      <div className={`grid gap-4 ${chicago ? '' : 'md:grid-cols-2'}`}>
        <Card className="p-6">
          <h2 className="text-3xl">On Election Day</h2>
          <p className="mt-3 mb-5 text-lg text-dim">Your place to vote depends on your street address, and it can change. Look it up on the official site just before you go.</p>
          <OutLink button url={b.election?.lookup_url ?? FIND}>{b.election ? 'Look up my polling place' : 'Find my polling place'}</OutLink>
        </Card>
        {!chicago && <Card className="p-6">
          <h2 className="text-3xl">Why there are no pins here</h2>
          <p className="mt-3 mb-5 text-lg text-dim">Most voting places are announced a few weeks before each election. We could not find a current list for this area that two sources agree on, so we don’t guess.</p>
          <OutLink url={b.rules.office_url}>Official {state} election site</OutLink>
        </Card>}
      </div>
    </Page>
  )
}

export function Lookup({ onFound }: { onFound: (places: Place[]) => void }) {
  const [address, setAddress] = useState('')
  const [status, setStatus] = useState('')
  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setStatus('Looking…')
    try {
      const places = await lookUpPlaces(address)
      setStatus(places.length ? '' : 'No places are posted for that address yet. They usually come out a few weeks before an election.')
      if (places.length) onFound(places)
    } catch { setStatus('The lookup did not work. Please try again, or use the official site below.') }
  }
  return (
    <form onSubmit={submit} className="rounded-box border border-line bg-panel p-5">
      <label htmlFor="exact" className="text-xl font-semibold">Find your exact voting place</label>
      <div className="mt-3 flex flex-col gap-3 sm:flex-row"><input id="exact" value={address} onChange={(e) => setAddress(e.target.value)} autoComplete="street-address" className="rounded-box min-h-14 w-full border bg-panel px-4 text-lg" /><Button type="submit" disabled={address.trim().length < 8}>Search</Button></div>
      <p role="status" className="mt-2 font-medium empty:hidden">{status}</p>
      <p className="mt-2 text-dim">This sends the address to Google’s voting information service. We don’t save it.</p>
    </form>
  )
}

/** Our own map: official outlines, no outside map service, so no one else learns where you looked. */
export function SiteMap({ fill = false, center, state, home, zip, pins, chicago, picked, onPick }: { /** Take up the whole screen, with pinch to zoom, as in the phone app. */ fill?: boolean; center: Point; state: string; home: string; zip: string; pins: Pin[]; chicago: boolean; picked: string | null; onPick: (key: string) => void }) {
  const [shapes, setShapes] = useState<Shapes | null>(null)
  const [failed, setFailed] = useState(false)
  const start = (chicago ? 9 : 60) * (fill ? 1.200 : 1)
  // In the app, cards cover the bottom of the map, so the middle of the view sits higher.
  const lift = fill ? 0.170 : 0
  const home0 = start * lift
  const fingers = useRef(new Map<number, [number, number]>())
  /** Center of the view in miles from the ZIP code, and how many miles tall it is. */
  const [view, setView] = useState({ x: 0, y: home0, tall: start })
  const box = useRef<SVGSVGElement>(null)
  const drag = useRef<{ x: number; y: number } | null>(null)
  useEffect(() => { let live = true; loadShapes(state, center, chicago).then((s) => live && setShapes(s), () => live && setFailed(true)); return () => { live = false } }, [state, center, chicago])
  const flat = useMemo(() => project(center), [center])
  const drawn = useMemo(() => {
    if (!shapes) return null
    const path = (rings: Point[][], close = true) => rings.map((r) => `M${r.map((p) => flat(p).map((v) => v.toFixed(2)).join(' ')).join('L')}${close ? 'z' : ''}`).join('')
    const packed = (a: number[]): Point[] => Array.from({ length: a.length / 2 }, (_, i) => [a[2 * i + 1] / 1e4, a[2 * i] / 1e4])
    return {
      counties: shapes.counties.map((c) => ({ ...c, d: path(c.rings), mid: flat(c.rings.reduce((a, r) => (r.length > a.length ? r : a)).reduce(([a, b], [x, y], _, all) => [a + x / all.length, b + y / all.length] as Point, [0, 0])) })),
      zips: Object.entries(shapes.city?.zips ?? {}).map(([id, rings]) => ({ id, d: path(rings.map(packed)) })),
      roads: Object.entries(shapes.city?.roads ?? {}).map(([id, lines]) => ({ id, d: path(lines.map(packed), false) })),
      near: shapes.near.map((n) => ({ zip: n.zip, at: flat(n.point) })),
    }
  }, [shapes, flat])
  const wide = 1.600
  const unit = view.tall / 100
  const move = (dx: number, dy: number) => setView((v) => ({ ...v, x: v.x + dx * v.tall, y: v.y + dy * v.tall }))
  const zoom = (by: number) => setView((v) => ({ ...v, tall: Math.min(700, Math.max(1.500, v.tall * by)) }))
  useEffect(() => { const p = pins.find((x) => x.key === picked); if (p) { const [x, y] = flat(p.point); setView((v) => { const tall = Math.min(v.tall, start); return { x, y: y + tall * lift, tall } }) } }, [picked]) // eslint-disable-line
  const inside = ([x, y]: [number, number]) => Math.abs(x - view.x) < (view.tall * wide) / 2 && Math.abs(y - view.y) < view.tall / 2
  // Label only ZIP codes with room around them, closest to you first.
  const labels = useMemo(() => {
    const kept: { zip: string; at: [number, number] }[] = []
    if (view.tall > 160) return kept
    for (const n of [...(drawn?.near ?? [])].filter((x) => x.zip !== zip && inside(x.at)).sort((a, b) => Math.hypot(...a.at) - Math.hypot(...b.at))) {
      if (kept.length < 16 && Math.hypot(...n.at) > unit * 12 && kept.every((k) => Math.hypot(k.at[0] - n.at[0], k.at[1] - n.at[1]) > unit * 16)) kept.push(n)
    }
    return kept
  }, [drawn, view]) // eslint-disable-line
  const homeCounty = drawn?.counties.find((c) => c.id === home)
  const button = 'flex h-11 w-11 items-center justify-center rounded-pill border border-edge bg-void/90 text-2xl leading-none hover:bg-hover'
  if (failed) return <Notice title="The map did not load">The list below still works.</Notice>
  return (
    <section id="map" aria-label="Map" className={fill ? 'absolute inset-0' : 'rounded-box foil-edge relative border border-line bg-panel'}>
      <svg ref={box} viewBox={`${view.x - (view.tall * wide) / 2} ${view.y - view.tall / 2} ${view.tall * wide} ${view.tall}`} preserveAspectRatio="xMidYMid slice" role="img"
        aria-label={`Map centered on ZIP code ${zip}${homeCounty ? ` in ${homeCounty.name} County` : ''}. ${pins.length ? `It shows ${pins.length} voting places, listed below in the same order.` : 'No voting places are shown.'}`}
        className={`block w-full cursor-grab active:cursor-grabbing ${fill ? 'h-full touch-none' : 'h-[26rem] touch-pan-y sm:h-[34rem]'}`}
        onPointerDown={(e) => { fingers.current.set(e.pointerId, [e.clientX, e.clientY]); drag.current = { x: e.clientX, y: e.clientY }; if (e.pointerType === 'mouse') e.currentTarget.setPointerCapture(e.pointerId) }}
        onPointerMove={(e) => {
          const f = fingers.current
          if (fill && f.size === 2 && f.has(e.pointerId)) {
            const gap = () => { const [p, q] = [...f.values()]; return Math.hypot(p[0] - q[0], p[1] - q[1]) }
            const before = gap()
            f.set(e.pointerId, [e.clientX, e.clientY])
            zoom(before / Math.max(gap(), 1))
            drag.current = null
            return
          }
          if (!drag.current) return; const per = view.tall / box.current!.clientHeight; const dx = (drag.current.x - e.clientX) * per, dy = (drag.current.y - e.clientY) * per; drag.current = { x: e.clientX, y: e.clientY }; setView((v) => ({ ...v, x: v.x + dx, y: v.y + dy })) }}
        onPointerUp={(e) => { fingers.current.delete(e.pointerId); drag.current = null }} onPointerCancel={(e) => { fingers.current.delete(e.pointerId); drag.current = null }}>
        <g fill="#12151d" stroke="#ffffff30" strokeWidth={unit * 0.250} strokeLinejoin="round">
          {drawn?.counties.map((c) => <path key={c.id} d={c.d} fill={c.id === home ? '#1d2230' : c.id.startsWith(state) ? '#12151d' : '#0a0c11'} />)}
        </g>
        {chicago && <g fill="#262d3f" stroke="#ffffff4d" strokeWidth={unit * 0.200}>{drawn?.zips.map((z) => <path key={z.id} d={z.d} fill={z.id === zip ? '#3f4f7a' : '#20263a'} />)}</g>}
        <g fill="none" stroke="#8d97ad" strokeWidth={unit * 0.600} strokeLinecap="round" opacity=".7">{drawn?.roads.map((r) => <path key={r.id} d={r.d} />)}</g>
        {homeCounty && !chicago && <path d={homeCounty.d} fill="none" stroke="#7393ff" strokeWidth={unit * 0.500} />}
        <g fill="#a9b0c0" textAnchor="middle" fontFamily="Geist Mono Variable, monospace" fontSize={unit * 2.300} className="select-none">
          {labels.map((l) => <text key={l.zip} x={l.at[0]} y={l.at[1]}>{l.zip}</text>)}
          {!chicago && view.tall > 25 && drawn?.counties.filter((c) => inside(c.mid) && view.tall < 260 && Math.hypot(...c.mid) > unit * 9 && !(fill && labels.some((l) => Math.abs(l.at[1] - c.mid[1]) < unit * 3 && Math.abs(l.at[0] - c.mid[0]) < unit * 14))).map((c) => <text key={c.id} x={c.mid[0]} y={c.mid[1]} fill={c.id === home ? '#f3f5fa' : '#7f879a'} fontSize={unit * 2.700} fontFamily="Geist Variable, sans-serif">{c.name}</text>)}
        </g>
        <g className="select-none">
          <circle r={unit * 5} fill="#7393ff" opacity=".25" /><circle r={unit * 1.800} fill="#7393ff" stroke="#fff" strokeWidth={unit * 0.500} />
          <text y={unit * -4} textAnchor="middle" fontSize={unit * 3} fontWeight="600" fill="#fff" stroke="#000" strokeWidth={unit * 0.700} paintOrder="stroke" fontFamily="Geist Variable, sans-serif">{zip}</text>
          {[...pins].reverse().map((p) => { const [x, y] = flat(p.point); const on = p.key === picked; const r = unit * (on ? 3.600 : 2.800); return (
            <g key={p.key} transform={`translate(${x} ${y})`} onClick={() => onPick(p.key)} className="cursor-pointer">
              <title>{p.name}</title>
              <circle r={r} fill={on ? '#ff5f66' : '#f3f5fa'} stroke="#000" strokeWidth={unit * 0.400} />
              <text textAnchor="middle" dominantBaseline="central" fontSize={r * 1.050} fontWeight="700" fill="#000" fontFamily="Geist Variable, sans-serif">{p.label}</text>
            </g>
          ) })}
        </g>
      </svg>
      {!drawn && <p role="status" className="absolute inset-0 flex items-center justify-center text-xl font-medium">Drawing the map…</p>}
      <div role="group" aria-label="Move the map" className={`absolute right-4 grid gap-2 ${fill ? 'top-3' : 'top-4'}`}>
        <button type="button" className={button} aria-label="Zoom in" onClick={() => zoom(0.600)}>+</button>
        <button type="button" className={button} aria-label="Zoom out" onClick={() => zoom(1.700)}>−</button>
        {!fill && ([['Move up', '↑', 0, -0.250], ['Move left', '←', -0.250, 0], ['Move right', '→', 0.250, 0], ['Move down', '↓', 0, 0.250]] as const).map(([label, mark, dx, dy]) => <button key={label} type="button" className={button} aria-label={label} onClick={() => move(dx, dy)}>{mark}</button>)}
        <button type="button" className={button} aria-label="Back to my ZIP code" onClick={() => setView({ x: 0, y: home0, tall: start })}><span className="h-3 w-3 rounded-pill bg-blue" /></button>
      </div>
      {!fill && <p className="border-t border-line bg-raised px-4 py-2 font-mono text-sm text-dim">Blue dot: middle of {zip}{pins.length > 0 && '. White pins: voting places, closest first'}. Outlines from the U.S. Census Bureau.</p>}
    </section>
  )
}
