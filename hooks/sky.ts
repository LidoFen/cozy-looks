import { schedule } from './life'
import type { Move } from './life'

type Part = 'star' | 'sleigh' | 'cat'

const at = (x: number, y: number, opacity: number) => `opacity:${opacity};transform:translate(${x}px,${y}px)`

const REST: Record<Part, string> = { star: at(0, 0, 0), sleigh: at(-90, 26, 0), cat: at(0, 9, 0) }

const MOVES: readonly Move<Part>[] = [
  // a shooting star
  { seconds: 1.6, poses: { star: [[0, REST.star], [0.25, at(12, 4, 1)], [1, at(52, 17, 0.9)], [1.4, at(70, 23, 0)], [1.5, REST.star]] } },
  // the sleigh crosses the sky, past the moon
  {
    seconds: 24,
    poses: {
      sleigh: [
        [0, REST.sleigh], [0.1, at(-90, 26, 1)], [6, at(50, 14, 1)], [12, at(190, 24, 1)], [18, at(335, 22, 1)],
        [23.5, at(490, 4, 1)], [23.6, at(490, 4, 0)], [23.8, REST.sleigh],
      ],
    },
  },
  // someone looks out of the cabin window
  { seconds: 11, poses: { cat: [[0, REST.cat], [0.2, at(0, 9, 1)], [1.6, at(0, 0, 1)], [9, at(0, 0, 1)], [10.4, at(0, 9, 1)], [10.6, REST.cat]] } },
]

/** Now and then something happens around the cabin. */
export const skyEvents = (random?: () => number): string =>
  schedule({ name: 'sky', rest: REST, moves: MOVES, first: [14, 40], gap: [25, 80] }, random)
