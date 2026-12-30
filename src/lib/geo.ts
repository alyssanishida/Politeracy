export type Point = [lat: number, lng: number]

/** Straight-line miles between two points. */
export function miles([a, b]: Point, [c, d]: Point) {
  const r = Math.PI / 180
  const h = Math.sin(((c - a) * r) / 2) ** 2 + Math.cos(a * r) * Math.cos(c * r) * Math.sin(((d - b) * r) / 2) ** 2
  return 7917.6 * Math.asin(Math.sqrt(h))
}

/** Flat map in miles around a center point: east is right, north is up. Good for one state or smaller. */
export const project = ([lat0, lng0]: Point) => ([lat, lng]: Point): [number, number] => [(lng - lng0) * 69.17 * Math.cos((lat0 * Math.PI) / 180), (lat0 - lat) * 69.05]

type Arc = [number, number][]
export interface CountyFile { transform: { scale: [number, number]; translate: [number, number] }; arcs: Arc[]; counties: [id: string, name: string, type: string, arcs: number[][] | number[][][]][] }
export interface CountyShape { id: string; name: string; rings: Point[][] }

/** Turns the shared-border format (TopoJSON) into plain outlines for the counties we ask for. */
export function countyShapes(file: CountyFile, wanted: (id: string) => boolean): CountyShape[] {
  const { scale: [sx, sy], translate: [tx, ty] } = file.transform
  const line = (i: number): Point[] => {
    let x = 0, y = 0
    const pts = file.arcs[i < 0 ? ~i : i].map(([dx, dy]): Point => { x += dx; y += dy; return [y * sy + ty, x * sx + tx] })
    return i < 0 ? pts.reverse() : pts
  }
  const ring = (arcs: number[]) => arcs.flatMap((i, k) => (k ? line(i).slice(1) : line(i)))
  return file.counties.filter(([id]) => wanted(id)).map(([id, name, type, arcs]) => ({ id, name, rings: type === 'M' ? (arcs as number[][][]).flatMap((p) => p.map(ring)) : (arcs as number[][]).map(ring) }))
}
