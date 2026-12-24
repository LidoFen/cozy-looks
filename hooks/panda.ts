import { schedule } from './life'
import type { Move } from './life'

type Track = 'tail' | 'head' | 'earL' | 'earR' | 'shut' | 'eyes' | 'look' | 'yawn'

const REST: Record<Track, string> = {
  tail: 'transform:rotate(0deg)',
  head: 'transform:translate(0px,0px) rotate(0deg)',
  earL: 'transform:rotate(0deg)',
  earR: 'transform:rotate(0deg)',
  shut: 'opacity:1',
  eyes: 'opacity:0;transform:scaleY(.1)',
  look: 'transform:translateX(0px)',
  yawn: 'opacity:0;transform:scale(.6,.1)',
}

const turn = (degrees: number) => `transform:rotate(${degrees}deg)`
const gaze = (x: number) => `transform:translateX(${x}px)`
const nod = (x: number, y: number, degrees: number) => `transform:translate(${x}px,${y}px) rotate(${degrees}deg)`
const mouth = (x: number, y: number) => `opacity:1;transform:scale(${x},${y})`
const OPEN = 'opacity:1;transform:scaleY(1)'
const NARROW = 'opacity:1;transform:scaleY(.1)'
const TILTED = nod(-4, -12, -9)

const MOVES: readonly Move<Track>[] = [
  // the hanging tail swings, a little less each time
  { seconds: 6, poses: { tail: [[0, REST.tail], [0.9, turn(13)], [2, turn(-8)], [3.2, turn(7)], [4.4, turn(-3)], [6, REST.tail]] } },
  // the ears flick at a falling leaf
  {
    seconds: 1.6,
    poses: {
      earL: [[0, REST.earL], [0.1, turn(-16)], [0.24, turn(4)], [0.38, turn(-12)], [0.65, REST.earL]],
      earR: [[0.8, REST.earR], [0.92, turn(15)], [1.25, REST.earR]],
    },
  },
  // wakes, tilts its head at you, blinks, and dozes off
  {
    seconds: 9,
    poses: {
      head: [[0, REST.head], [1.2, nod(0, -12, 0)], [3.2, nod(0, -12, 0)], [4, TILTED], [6.4, TILTED], [9, REST.head]],
      shut: [[0.8, REST.shut], [0.9, 'opacity:0'], [7.3, 'opacity:0'], [7.4, REST.shut]],
      eyes: [[0.8, REST.eyes], [0.85, NARROW], [1.4, OPEN], [4.9, OPEN], [5.1, NARROW], [5.35, OPEN], [6.5, OPEN], [7.3, NARROW], [7.4, REST.eyes]],
      look: [[1.9, REST.look], [2.2, gaze(-3)], [3.2, gaze(-3)], [3.6, gaze(2.4)], [5.8, gaze(2.4)], [6.2, REST.look]],
      tail: [[4, REST.tail], [5, turn(7)], [6.4, REST.tail]],
    },
  },
  // a big yawn
  {
    seconds: 5.4,
    poses: {
      head: [[0, REST.head], [1.3, nod(2, -14, 7)], [2.9, nod(2, -16, 8)], [3.9, nod(0, -6, 2)], [5.4, REST.head]],
      yawn: [[0.6, REST.yawn], [0.7, mouth(0.6, 0.1)], [1.6, mouth(1.1, 1.05)], [2.8, mouth(1.15, 1.1)], [3.5, mouth(0.6, 0.1)], [3.6, REST.yawn]],
      earL: [[0.8, REST.earL], [1.6, turn(-14)], [2.9, turn(-14)], [3.7, REST.earL]],
      earR: [[0.8, REST.earR], [1.6, turn(14)], [2.9, turn(14)], [3.7, REST.earR]],
    },
  },
]

/** The red panda's next fifteen minutes, as CSS. */
export const pandaNap = (random?: () => number): string =>
  schedule({ name: 'panda', rest: REST, moves: MOVES, first: [5, 14], gap: [8, 40] }, random)
