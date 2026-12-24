import { schedule } from './life'
import type { Move } from './life'

type Track = 'yawn' | 'tail' | 'head' | 'earL' | 'earR' | 'shut' | 'eyes' | 'look'

const REST: Record<Track, string> = {
  yawn: 'opacity:0;transform:scale(.6,.1)',
  tail: 'transform:rotate(0deg)',
  head: 'transform:translate(0px,0px) rotate(0deg)',
  earL: 'transform:rotate(0deg)',
  earR: 'transform:rotate(0deg)',
  shut: 'opacity:1',
  eyes: 'opacity:0;transform:scaleY(.1)',
  look: 'transform:translateX(0px)',
}

const turn = (degrees: number) => `transform:rotate(${degrees}deg)`
const gaze = (x: number) => `transform:translateX(${x}px)`
const nod = (x: number, y: number, degrees: number) => `transform:translate(${x}px,${y}px) rotate(${degrees}deg)`
const mouth = (x: number, y: number) => `opacity:1;transform:scale(${x},${y})`
const RAISED = nod(0, -15, 3)
const OPEN = 'opacity:1;transform:scaleY(1)'
const NARROW = 'opacity:1;transform:scaleY(.1)'

// Each part starts and ends a move at rest.
const MOVES: readonly Move<Track>[] = [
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

/** The sleeping cat's next fifteen minutes, as CSS. */
export const catNap = (random?: () => number): string =>
  schedule({ name: 'cat', rest: REST, moves: MOVES, first: [5, 14], gap: [8, 45] }, random)
