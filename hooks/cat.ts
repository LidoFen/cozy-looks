import { schedule } from './life'
import type { Move, Pose } from './life'

type Track = 'yawn' | 'tail' | 'head' | 'earL' | 'earR' | 'shut' | 'eyes' | 'look' | 'hop' | 'body' | 'legs' | 'puff' | Rat
type Rat = 'rat' | 'sniff' | 'stepA' | 'stepB'

const REST: Record<Track, string> = {
  yawn: 'opacity:0;transform:scale(.6,.1)',
  tail: 'transform:rotate(0deg)',
  head: 'transform:translate(0px,0px) rotate(0deg)',
  earL: 'transform:rotate(0deg)',
  earR: 'transform:rotate(0deg)',
  shut: 'opacity:1',
  eyes: 'opacity:0;transform:scaleY(.1)',
  look: 'transform:translateX(0px)',
  hop: 'transform:translate(0px,0px)',
  body: 'transform:scaleY(1)',
  legs: 'transform:scaleY(0)',
  puff: 'opacity:0;transform:scale(.8)',
  rat: 'opacity:0;transform:translate(1312px,827px)',
  sniff: 'transform:rotate(0deg)',
  stepA: 'transform:rotate(0deg)',
  stepB: 'transform:rotate(0deg)',
}

const turn = (degrees: number) => `transform:rotate(${degrees}deg)`
const gaze = (x: number) => `transform:translateX(${x}px)`
const nod = (x: number, y: number, degrees: number) => `transform:translate(${x}px,${y}px) rotate(${degrees}deg)`
const mouth = (x: number, y: number) => `opacity:1;transform:scale(${x},${y})`
const RAISED = nod(0, -15, 3)
const OPEN = 'opacity:1;transform:scaleY(1)'
const NARROW = 'opacity:1;transform:scaleY(.1)'

const hop = (x: number, y: number) => `transform:translate(${x}px,${y}px)`
const ratAt = (x: number, y: number) => `opacity:1;transform:translate(${x}px,${y}px)`
const GONE = 'opacity:0;transform:translate(-120px,852px)'
const WIDE = 'opacity:1;transform:scaleY(1.5)'
const DROWSY = 'opacity:1;transform:scaleY(.55)'
const BRISTLED = 'opacity:1;transform:scale(1)'
// Standing: the legs are this much taller than the sleeping cat.
const STANDING = -26

/** Little legs going back and forth from one second to another, `way` first. */
const scurry = (from: number, to: number, way: 1 | -1): Pose[] => {
  const count = Math.round((to - from) / 0.075)

  return [
    [from, REST.stepA],
    ...Array.from({ length: count - 1 }, (_, i): Pose => [from + ((i + 1) * (to - from)) / count, turn((i % 2 ? -38 : 38) * way)]),
    [to, REST.stepA],
  ]
}
const RUNS = [[1.5, 2.9], [3.8, 5.7]] as const
const shiver = Array.from({ length: 12 }, (_, i): Pose => [5 + i * 0.11, hop(i % 2 ? 11 : 14, STANDING)])

// A rat peeks out from behind the books, stops for a sniff, and bolts past the
// cat, who leaps up bristling, glares after it, and goes back to sleep.
const RAT: Move<Track> = {
  seconds: 12,
  poses: {
    rat: [[0, REST.rat], [0.05, ratAt(1312, 827)], [0.5, ratAt(1284, 827)], [1.5, ratAt(1284, 827)], [2.9, ratAt(790, 848)], [3.8, ratAt(790, 848)], [5.7, ratAt(-120, 852)], [5.72, GONE], [5.8, REST.rat]],
    sniff: [[0.6, REST.sniff], [0.8, turn(7)], [1, REST.sniff], [1.2, turn(7)], [1.4, REST.sniff], [2.9, REST.sniff], [3.15, turn(17)], [3.3, turn(12)], [3.45, turn(17)], [3.75, REST.sniff]],
    stepA: RUNS.flatMap(([from, to]) => scurry(from, to, 1)),
    stepB: RUNS.flatMap(([from, to]) => scurry(from, to, -1)),
    earR: [[2.5, REST.earR], [2.62, turn(20)], [2.8, REST.earR], [4.5, REST.earR], [4.62, turn(26)], [7.8, turn(26)], [8.4, REST.earR]],
    earL: [[4.5, REST.earL], [4.62, turn(-26)], [7.8, turn(-26)], [8.4, REST.earL]],
    shut: [[3.1, REST.shut], [3.2, 'opacity:0'], [11.1, 'opacity:0'], [11.2, REST.shut]],
    eyes: [[3.1, REST.eyes], [3.15, NARROW], [3.6, DROWSY], [4.4, DROWSY], [4.5, WIDE], [7.4, WIDE], [7.9, OPEN], [9.4, OPEN], [9.7, NARROW], [10, OPEN], [10.4, OPEN], [11.1, NARROW], [11.2, REST.eyes]],
    look: [[3.5, REST.look], [3.7, gaze(3)], [4.5, gaze(3)], [4.8, gaze(-3)], [8.2, gaze(-3)], [8.5, gaze(2.6)], [9.3, gaze(2.6)], [9.6, REST.look]],
    head: [[4.45, REST.head], [4.62, nod(2, -16, 5)], [5, nod(-3, -10, -4)], [8, nod(-3, -10, -4)], [8.8, RAISED], [10.2, RAISED], [11.6, REST.head]],
    hop: [[4.45, REST.hop], [4.66, hop(6, -84)], [4.9, hop(12, STANDING)], ...shiver, [6.4, hop(12, STANDING)], [8, hop(12, STANDING)], [8.8, REST.hop]],
    body: [[4.45, REST.body], [4.6, 'transform:scaleY(1.2)'], [8, 'transform:scaleY(1.2)'], [8.8, REST.body]],
    legs: [[4.45, REST.legs], [4.6, 'transform:scaleY(1)'], [8, 'transform:scaleY(1)'], [8.8, REST.legs]],
    puff: [[4.45, REST.puff], [4.6, BRISTLED], [7.6, BRISTLED], [8.4, REST.puff]],
    tail: [[4.45, REST.tail], [4.55, 'transform:rotate(0deg) scale(.05)'], [8.2, 'transform:rotate(0deg) scale(.05)'], [8.9, REST.tail]],
  },
}

// Each part starts and ends a move at rest.
const NAP: readonly Move<Track>[] = [
  // a lazy swish of the tail
  { seconds: 3.4, poses: { tail: [[0, REST.tail], [0.6, turn(17)], [1.3, turn(3)], [2, turn(13)], [3.4, REST.tail]] } },
  // an ear twitch
  {
    seconds: 1.5,
    poses: {
      earR: [[0, REST.earR], [0.1, turn(20)], [0.24, turn(-3)], [0.36, turn(16)], [0.6, REST.earR]],
      earL: [[0.8, REST.earL], [0.92, turn(-17)], [1.2, REST.earL]],
    },
  },
  // wakes, looks around, blinks slowly and goes back to sleep
  {
    seconds: 8.4,
    poses: {
      head: [[0, REST.head], [1.1, RAISED], [6.9, RAISED], [8.4, REST.head]],
      shut: [[0.8, REST.shut], [0.9, 'opacity:0'], [6.7, 'opacity:0'], [6.8, REST.shut]],
      eyes: [[0.8, REST.eyes], [0.85, NARROW], [1.3, OPEN], [4.4, OPEN], [4.75, NARROW], [5.2, OPEN], [6.2, OPEN], [6.7, NARROW], [6.8, REST.eyes]],
      look: [[1.8, REST.look], [2.1, gaze(-2.4)], [3.1, gaze(-2.4)], [3.5, gaze(2.6)], [5.4, gaze(2.6)], [5.8, REST.look]],
      earR: [[2.4, REST.earR], [2.52, turn(14)], [2.8, REST.earR]],
    },
  },
  // a big yawn: the head tips back, the mouth opens wide, the ears fold
  {
    seconds: 5.6,
    poses: {
      head: [[0, REST.head], [1.4, nod(2, -17, 9)], [3, nod(3, -19, 11)], [4, nod(0, -8, 2)], [5.6, REST.head]],
      yawn: [[0.6, REST.yawn], [0.7, mouth(0.6, 0.1)], [1.7, mouth(1.15, 1.2)], [2.9, mouth(1.2, 1.3)], [3.6, mouth(0.6, 0.1)], [3.7, REST.yawn]],
      earL: [[0.8, REST.earL], [1.7, turn(-20)], [3, turn(-20)], [3.8, REST.earL]],
      earR: [[0.8, REST.earR], [1.7, turn(20)], [3, turn(20)], [3.8, REST.earR]],
    },
  },
]

// The rat stays a surprise: once for every two rounds of the rest.
const MOVES = [...NAP, ...NAP, RAT]

/** The sleeping cat's next fifteen minutes, as CSS. */
export const catNap = (random?: () => number): string =>
  schedule({ name: 'cat', rest: REST, moves: MOVES, first: [5, 14], gap: [8, 45] }, random)
