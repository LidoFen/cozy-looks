export type Pose = readonly [seconds: number, css: string]
export type Move<Part extends string> = { seconds: number; poses: Partial<Record<Part, readonly Pose[]>> }

type Plan<Part extends string> = {
  /** Class and keyframe names are `<name>-<part>`. */
  name: string
  /** How each part looks between moves. A move starts and ends there. */
  rest: Record<Part, string>
  moves: readonly Move<Part>[]
  /** Seconds before the first move, and between moves: at least, and at most. */
  first: readonly [number, number]
  gap: readonly [number, number]
  /** Sprites change from one picture to the next, with nothing in between. */
  isSprite?: boolean
}

export const LENGTH = 900

/**
 * The next fifteen minutes of something alive, as CSS: one move at a time, in a
 * random order that uses every move before any comes round again, with a random
 * wait between. Between moves nothing changes, so nothing is drawn for it.
 */
export const schedule = <Part extends string>(plan: Plan<Part>, random: () => number = Math.random): string => {
  const parts = Object.keys(plan.rest) as Part[]
  const tracks = Object.fromEntries(parts.map(part => [part, [] as Pose[]])) as Record<Part, Pose[]>
  const between = ([least, most]: readonly [number, number]) => least + random() * (most - least)
  let left: Move<Part>[] = []

  for (let at = between(plan.first); at < LENGTH - 30; ) {
    if (left.length === 0) {
      left = [...plan.moves]
    }
    const move = left.splice(Math.floor(random() * left.length), 1)[0]!
    for (const part of parts) {
      tracks[part].push(...(move.poses[part] ?? []).map(([t, css]) => [at + t, css] as const))
    }
    at += move.seconds + between(plan.gap)
  }

  return parts
    .map(part => {
      const name = `${plan.name}-${part}`
      const rest = plan.rest[part]
      const poses = tracks[part]
      const frames = poses.map(([t, css], i) => {
        const isHeld = plan.isSprite || css === (poses[i + 1]?.[1] ?? css)
        const timing = !plan.isSprite && isHeld ? ';animation-timing-function:steps(1)' : ''

        return `${((t / LENGTH) * 100).toFixed(3)}%{${css}${timing}}`
      })

      return (
        `.${name}{animation:${name} ${LENGTH}s ${plan.isSprite ? 'steps(1)' : 'ease-in-out'} infinite}` +
        `@keyframes ${name}{0%{${rest}${plan.isSprite ? '' : ';animation-timing-function:steps(1)'}}${frames.join('')}100%{${rest}}}`
      )
    })
    .join('')
}
