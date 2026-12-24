import { schedule } from './life'
import type { Move, Pose } from './life'

// The fox is drawn as whole pictures, as on a sprite sheet: one head and one tail show at a time.
const HEADS = ['asleep', 'twitchR', 'twitchL', 'half', 'awake', 'left', 'right', 'yawnSmall', 'yawnBig'] as const
const TAILS = ['down', 'up', 'middle'] as const

type Head = (typeof HEADS)[number]
type Tail = (typeof TAILS)[number]
type Part = `head-${number}` | `tail-${number}`

const ON = 'opacity:1'
const OFF = 'opacity:0'

const REST = Object.fromEntries([
  ...HEADS.map((_, i) => [`head-${i}`, i === 0 ? ON : OFF]),
  ...TAILS.map((_, i) => [`tail-${i}`, i === 0 ? ON : OFF]),
]) as Record<Part, string>

/** Turns "this picture from this moment" into each picture's own shows and hides. */
const strip = <Name extends string>(kind: 'head' | 'tail', names: readonly Name[], cues: readonly (readonly [number, Name])[]) => {
  const poses: Partial<Record<Part, Pose[]>> = {}
  let shown = names[0]!

  for (const [t, name] of cues) {
    if (name !== shown) {
      for (const [one, css] of [[shown, OFF], [name, ON]] as const) {
        const part = `${kind}-${names.indexOf(one)}` as Part
        poses[part] = [...(poses[part] ?? []), [t, css]]
      }
      shown = name
    }
  }

  return poses
}
const head = (cues: readonly (readonly [number, Head])[]) => strip('head', HEADS, cues)
const tail = (cues: readonly (readonly [number, Tail])[]) => strip('tail', TAILS, cues)

const MOVES: readonly Move<Part>[] = [
  // a swish of the tail
  {
    seconds: 3,
    poses: tail([[0, 'middle'], [0.25, 'up'], [0.9, 'middle'], [1.15, 'down'], [1.5, 'middle'], [1.75, 'up'], [2.4, 'middle'], [2.65, 'down']]),
  },
  // ears twitch at a sound
  { seconds: 1.4, poses: head([[0, 'twitchR'], [0.18, 'asleep'], [0.4, 'twitchR'], [0.6, 'asleep'], [1, 'twitchL'], [1.2, 'asleep']]) },
  // wakes, looks around, blinks slowly, goes back to sleep
  {
    seconds: 8.2,
    poses: {
      ...head([
        [0, 'half'], [0.9, 'awake'], [2, 'left'], [3.3, 'awake'], [3.6, 'right'], [4.9, 'awake'],
        [5.4, 'half'], [5.9, 'awake'], [6.8, 'half'], [7.8, 'asleep'],
      ]),
      ...tail([[4, 'middle'], [4.6, 'down']]),
    },
  },
  // a big yawn
  { seconds: 4.6, poses: head([[0, 'half'], [0.5, 'yawnSmall'], [1, 'yawnBig'], [2.7, 'yawnSmall'], [3.1, 'half'], [4.1, 'asleep']]) },
]

export const foxNap = (random?: () => number): string =>
  schedule({ name: 'fox', rest: REST, moves: MOVES, first: [5, 14], gap: [8, 40], isSprite: true }, random)
