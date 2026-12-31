import { expect, test } from 'claude-code/testing'

import { catNap } from '../hooks/cat'
import { NEON } from '../hooks/neon'
import { foxNap } from '../hooks/fox'
import { lakeEvents } from '../hooks/lake'
import { MAPLE } from '../hooks/maple'
import { pandaNap } from '../hooks/panda'
import { SCENE } from '../hooks/scene'
import { skyEvents } from '../hooks/sky'

const BAND = {
  plugin: 'cozy-looks',
  component: 'AbovePrompt',
  surface: 'desktop',
  props: { hasSurvey: false, isCollapsed: false, isWorking: false, maxRows: 10, bodyColumns: 80, scroll: { offset: 0, bodyRows: 10 }, view: {} },
} as const

const fake = (on: any, start?: string, temp: string | undefined = 'C:/Temp') => {
  const seen = { scenes: [] as string[], store: { look: start } as Record<string, unknown>, playing: [] as unknown[], dial: [] as string[] }
  const states: Record<string, any> = {}
  on('theme.set', (_: any, e: any) => { seen.scenes.push(e.backdrop.scene); return { value: { isDrawn: true, requestId: 't' } } })
  on('store.get', (_: any, e: any) => ({ value: seen.store[e.key] }))
  on('store.set', (_: any, e: any) => { seen.store[e.key] = e.value; return { value: undefined } })
  on('state.get', (_: any, e: any) => ({ value: states[e.key] ?? { value: undefined, version: 0 } }))
  on('state.set', (_: any, e: any) => { const version = (states[e.key]?.version ?? 0) + 1; states[e.key] = { value: e.value, version }; if (e.key === 'isPlaying') seen.playing.push(e.value); return { value: { isSet: true, version } } })
  on('theme.clear', () => { seen.scenes.push('none'); return { value: { isDrawn: true, requestId: 't' } } })
  on('env.get', () => ({ value: temp }))
  on('fs.write', (_: any, e: any) => { seen.dial.push(e.text); return { value: undefined } })
  on('ui.toast', () => ({ value: undefined }))
  on('ui.log', () => ({ value: undefined }))
  on('command.register', () => ({ value: { command: 'look' } }))
  on('session.start', (_: any, e: any) => ({ cwd: e.cwd }))
  return seen
}
const start = { cwd: '/', surface: 'desktop', isInteractive: true } as const

test('every scene draws', async $ => {
  for (const scene of ['pixel-snow', 'neon-window', 'maple-lake']) {
    const ui = await $.ui.mount({ plugin: 'cozy-looks', surface: 'desktop', component: 'Backdrop', props: { scene } } as any)
    expect(await ui.find({ type: 'Svg' })).toBeDefined()
    await ui.unmount()
  }
})

test('a press switches the look and saves it', async ($, on) => {
  const seen = fake(on)
  await $.session.start(start)
  expect(seen.scenes.at(-1)).toBe('neon-window')
  const ui = await $.ui.mount(BAND as any)
  await ui.press({ key: 'snow' })
  expect(seen.scenes.at(-1)).toBe('pixel-snow')
  expect(seen.store.look).toBe('snow')
  await ui.press({ key: 'neon' })
  expect(seen.scenes.at(-1)).toBe('neon-window')
  expect(seen.store.look).toBe('neon')
  await ui.unmount()
})

test('a new session starts in the saved look', async ($, on) => {
  const seen = fake(on, 'snow')
  await $.session.start(start)
  expect(seen.scenes.at(-1)).toBe('pixel-snow')
})

test('play starts the tape, and one that ends by itself can be played again', async ($, on) => {
  const seen = fake(on)
  let started = 0
  on('process.spawn', async function* (_: any, e: any) {
    started += 1
    expect(e.env.COZY_TAPE.endsWith('/sounds/neon.wav')).toBe(true)
    yield { stream: 'stdout', text: 'playing' }
    return { value: { code: 0, signal: null } }
  } as any)
  await $.session.start(start)
  const ui = await $.ui.mount(BAND as any)
  await ui.press({ key: 'play' })
  expect(seen.playing).toEqual([false, true, false])
  await ui.press({ key: 'play' })
  expect(started).toBe(2)
  await ui.press({ key: 'stop' })
  expect(seen.playing.at(-1)).toBe(false)
  await ui.unmount()
})

test('the row says when the tape is playing', async ($, on) => {
  on('store.get', () => ({ value: undefined }))
  on('state.get', (_: any, e: any) => ({ value: { value: e.key === 'look' ? 'snow' : e.key === 'isPlaying', version: 1 } }))
  const ui = await $.ui.mount(BAND as any)
  expect(((await ui.find({ type: 'Svg' })) as any).props.alt).toMatch(/playing/)
  expect(((await ui.find({ key: 'play' })) as any).props.variant).toBe('primary')
  await ui.unmount()
})

test('dragging the slider turns the dial and saves it when let go', async ($, on) => {
  const seen = fake(on)
  await $.session.start(start)
  const ui = (await $.ui.mount(BAND as any)) as any
  await ui.resize({ columns: 14, rows: 1 } as any)
  await ui.pointer({ type: 'down', x: 13, y: 0, button: 'left' })
  await ui.pointer({ type: 'move', x: 40, y: 0, button: 'left' })
  await ui.pointer({ type: 'move', x: -3, y: 0, button: 'left' })
  expect(seen.store.volume).toBe(undefined)
  await ui.pointer({ type: 'up', x: 0, y: 0, button: 'left' })
  expect(seen.store.volume).toBe(0)
  expect(seen.dial.at(-1)).toBe('0')
  expect(seen.dial.includes('100')).toBe(true)
  await ui.key({ key: 'right', in: 'volume' })
  expect(seen.store.volume).toBe(5)
  await ui.unmount()
})

test('Default clears everything, stays in new sessions, and /look brings the last look back', async ($, on) => {
  const seen = fake(on, 'snow')
  on('ui.render', { component: 'AbovePrompt' }, () => ({ type: 'engine', ref: 0 }) as any)
  await $.session.start(start)
  const ui = await $.ui.mount(BAND as any)
  await ui.press({ key: 'snow' })
  await ui.press({ key: 'default' })
  expect(seen.scenes.at(-1)).toBe('none')
  expect(seen.store.look).toBe('default')
  await ui.unmount()
  const bare = await $.ui.mount(BAND as any)
  expect(await bare.find({ key: 'play' })).toBe(undefined)
  await bare.unmount()
  const before = seen.scenes.length
  await $.session.start(start)
  expect(seen.scenes.length).toBe(before)
  await $.command.run({ command: 'look', args: '' } as any)
  expect(seen.scenes.at(-1)).toBe('pixel-snow')
})

test('the cat has its own nap each time, and keeps it while the look is on', async ($, on) => {
  fake(on)
  const scene = async () => {
    const ui = await $.ui.mount({ plugin: 'cozy-looks', surface: 'desktop', component: 'Backdrop', props: { scene: 'neon-window' } } as any)
    const { source } = ((await ui.find({ type: 'Svg' })) as any).props
    await ui.unmount()
    return source as string
  }
  await $.session.start(start)
  const first = await scene()
  expect(first.includes('@keyframes cat-tail')).toBe(true)
  expect(first.length < 131072).toBe(true)
  expect(await scene()).toBe(first)
  await $.session.start(start)
  expect((await scene()) === first).toBe(false)
})

test('every nap has all four moves, in order of time', () => {
  for (let i = 0; i < 40; i += 1) {
    const css = catNap()
    for (const part of ['tail', 'head', 'earR', 'look', 'yawn']) {
      const frames = css.split(`@keyframes cat-${part}{`)[1]!.split('}}')[0]!
      const times = [...frames.matchAll(/([\d.]+)%\{/g)].map(m => Number(m[1]))
      expect(times.length > 4).toBe(true)
      expect(times.every((t, n) => n === 0 || t > times[n - 1]!)).toBe(true)
    }
    expect(css.length < 80000).toBe(true)
  }
})

test('now and then a rat runs by, and the cat jumps while it is there', () => {
  const css = catNap()
  const poses = (part: string) =>
    [...css.split(`@keyframes cat-${part}{`)[1]!.split('}}')[0]!.matchAll(/([\d.]+)%\{([^}]*)/g)].map(m => ({ at: Number(m[1]) * 9, css: m[2]! }))
  const rat = poses('rat')
  const comes = rat.filter((pose, i) => pose.css.startsWith('opacity:1') && rat[i - 1]!.css.startsWith('opacity:0')).map(pose => pose.at)
  const leaps = poses('hop').filter(pose => pose.css.includes(',-84px')).map(pose => pose.at)
  expect(comes.length > 0 && comes.length < 7).toBe(true)
  expect(leaps.length).toBe(comes.length)
  expect(leaps.every((at, i) => at - comes[i]! > 4 && at - comes[i]! < 5.5)).toBe(true)
  // It crosses back to its hiding place unseen.
  expect(rat.every((pose, i) => !pose.css.includes('(-120px') || pose.css.startsWith('opacity:0') || rat[i + 1]!.css.startsWith('opacity:0'))).toBe(true)
  for (const part of ['rat', 'sniff', 'stepA', 'stepB', 'hop', 'body', 'legs', 'puff']) {
    expect(NEON.includes(`cat-${part}`)).toBe(true)
    const times = poses(part).map(pose => pose.at)
    expect(times.every((t, i) => i === 0 || t > times[i - 1]!)).toBe(true)
  }
  for (let i = 0; i < 60; i += 1) expect(NEON.length + catNap().length < 131072).toBe(true)
})

test('the snow scene comes alive too, and always fits', async ($, on) => {
  fake(on, 'snow')
  await $.session.start(start)
  const ui = await $.ui.mount({ plugin: 'cozy-looks', surface: 'desktop', component: 'Backdrop', props: { scene: 'pixel-snow' } } as any)
  const { source } = ((await ui.find({ type: 'Svg' })) as any).props
  expect(source.includes('@keyframes fox-head-8')).toBe(true)
  expect(source.includes('@keyframes sky-sleigh')).toBe(true)
  await ui.unmount()
  for (let i = 0; i < 60; i += 1) {
    expect(SCENE.length + foxNap().length + skyEvents().length < 131072).toBe(true)
  }
})

test('the fox always shows exactly one head and one tail', () => {
  const css = foxNap()
  for (const [part, count] of [['head', 9], ['tail', 3]] as const) {
    const cues: [number, number, number][] = []
    for (let i = 0; i < count; i += 1) {
      const frames = css.split(`@keyframes fox-${part}-${i}{`)[1]!.split('}}')[0]!
      for (const m of frames.matchAll(/([\d.]+)%\{opacity:([01])/g)) cues.push([Number(m[1]), i, Number(m[2])])
    }
    const shown = new Set<number>([0])
    const times = [...new Set(cues.map(c => c[0]))].sort((a, b) => a - b)
    for (const t of times) {
      for (const [at, i, isOn] of cues) if (at === t) isOn ? shown.add(i) : shown.delete(i)
      expect(shown.size).toBe(1)
    }
  }
})

test('no colour in the snow scene shares its name with something that moves', () => {
  const css = SCENE.slice(0, SCENE.indexOf('</style>'))
  const named = (rule: RegExp) => new Set([...css.matchAll(rule)].flatMap(m => m[1]!.split(',')))
  const colours = named(/((?:\.[\w-]+,?)+)\{fill:/g)
  const moving = named(/((?:\.[\w-]+,?)+)\{[^}]*animation:/g)
  expect(colours.size > 20).toBe(true)
  expect(moving.size > 5).toBe(true)
  // The smoke is the one thing that is both, on purpose.
  expect([...colours].filter(name => moving.has(name) && name !== '.sm')).toEqual([])
})

test('the Maple scene comes alive too, and always fits', async ($, on) => {
  fake(on, 'maple')
  await $.session.start(start)
  const ui = await $.ui.mount({ plugin: 'cozy-looks', surface: 'desktop', component: 'Backdrop', props: { scene: 'maple-lake' } } as any)
  const { source } = ((await ui.find({ type: 'Svg' })) as any).props
  for (const part of ['panda-tail', 'panda-eyes', 'lake-koi', 'lake-boat', 'lake-geese']) {
    expect(source.includes(`@keyframes ${part}`)).toBe(true)
    expect(source.includes(`class="${part}"`)).toBe(true)
  }
  await ui.unmount()
  for (let i = 0; i < 60; i += 1) {
    const css = pandaNap() + lakeEvents()
    expect(MAPLE.length + css.length < 131072).toBe(true)
    expect([...css.matchAll(/([\d.]+)%\{/g)].every(m => Number(m[1]) <= 100)).toBe(true)
  }
})

test('a bare /look goes round all three', async ($, on) => {
  const seen = fake(on, 'snow')
  await $.session.start(start)
  for (const scene of ['neon-window', 'maple-lake', 'pixel-snow']) {
    await $.command.run({ command: 'look', args: '' } as any)
    expect(seen.scenes.at(-1)).toBe(scene)
  }
})

test('switching looks while a tape plays changes the tape', async ($, on) => {
  const seen = fake(on)
  const tapes: string[] = []
  let release = () => {}
  on('process.spawn', async function* (_: any, e: any) {
    tapes.push(e.env.COZY_TAPE.split('/').at(-1))
    const end = new Promise<void>(done => { release = done })
    yield { stream: 'stdout', text: 'playing' }
    await end
    return { value: { code: 0, signal: null } }
  } as any)
  await $.session.start(start)
  const ui = await $.ui.mount(BAND as any)
  await ui.press({ key: 'maple' })
  expect(tapes).toEqual([])
  await ui.press({ key: 'play' })
  expect(tapes).toEqual(['maple.wav'])
  const switching = ui.press({ key: 'snow' })
  // Let the switch reach the player before the old tape lets go.
  for (let i = 0; i < 3000; i += 1) await Promise.resolve()
  release()
  await switching
  expect(tapes).toEqual(['maple.wav', 'snow.wav'])
  expect(seen.playing.at(-1)).toBe(true)
  const stopping = ui.press({ key: 'stop' })
  for (let i = 0; i < 3000; i += 1) await Promise.resolve()
  release()
  await stopping
  expect(seen.playing.at(-1)).toBe(false)
  await ui.press({ key: 'neon' })
  expect(tapes.length).toBe(2)
  await ui.unmount()
})

test('every scheduled move is CSS a browser accepts', () => {
  for (const css of [catNap(), foxNap(), skyEvents(), pandaNap(), lakeEvents()]) {
    const names = [...css.matchAll(/@keyframes ([\w-]+)\{/g)].map(m => m[1])
    const played = [...css.matchAll(/\.([\w-]+)\{animation:([\w-]+) 900s (?:steps\(1\)|ease-in-out) infinite\}/g)]
    expect(names.length > 2).toBe(true)
    expect(played.map(m => m[2])).toEqual(names)
    expect(played.every(m => m[1] === m[2])).toBe(true)
  }
})

test('without Windows, play says so and starts nothing', async ($, on) => {
  let started = 0
  on('process.spawn', async function* () { started += 1; return { value: { code: 0, signal: null } } } as any)
  const seen = fake(on, 'neon', '')
  await $.session.start(start)
  const ui = await $.ui.mount(BAND as any)
  await ui.press({ key: 'play' })
  expect(started).toBe(0)
  expect(seen.playing.includes(true)).toBe(false)
  await ui.unmount()
})
