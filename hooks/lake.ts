import { schedule } from './life'
import type { Move } from './life'

type Part = 'koi' | 'ring' | 'boat' | 'geese'

const fish = (x: number, y: number, degrees: number, opacity: number) => `opacity:${opacity};transform:translate(${x}px,${y}px) rotate(${degrees}deg)`
const ring = (size: number, opacity: number) => `opacity:${opacity};transform:scale(${size})`
const at = (x: number, y: number, opacity: number) => `opacity:${opacity};transform:translate(${x}px,${y}px)`

const REST: Record<Part, string> = { koi: fish(-70, 60, -62, 0), ring: ring(0.2, 0), boat: at(650, 0, 0), geese: at(-60, 330, 0) }

const MOVES: readonly Move<Part>[] = [
  // a koi leaps, and leaves a ring on the water
  {
    seconds: 5,
    poses: {
      koi: [[0, REST.koi], [0.05, fish(-70, 60, -62, 1)], [0.55, fish(-34, -66, -34, 1)], [0.85, fish(0, -84, 4, 1)], [1.15, fish(32, -64, 42, 1)], [1.7, fish(66, 62, 68, 1)], [1.75, fish(66, 62, 68, 0)], [1.9, REST.koi]],
      ring: [[1.4, REST.ring], [1.45, ring(0.25, 0.9)], [4.6, ring(1.7, 0)], [4.8, REST.ring]],
    },
  },
  // a lantern boat drifts along the far side
  { seconds: 28, poses: { boat: [[0, REST.boat], [3, at(610, 2, 1)], [14, at(430, -2, 1)], [25, at(250, 2, 1)], [27.6, at(208, 0, 0)], [27.9, REST.boat]] } },
  // geese fly south across the sun
  { seconds: 26, poses: { geese: [[0, REST.geese], [0.1, at(-60, 330, 1)], [12, at(700, 270, 1)], [25, at(1720, 130, 1)], [25.1, at(1720, 130, 0)], [25.4, REST.geese]] } },
]

/** Now and then something happens on the lake. */
export const lakeEvents = (random?: () => number): string =>
  schedule({ name: 'lake', rest: REST, moves: MOVES, first: [10, 30], gap: [20, 70] }, random)
