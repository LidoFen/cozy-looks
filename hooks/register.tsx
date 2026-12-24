import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register, ThemeMessageRule, ThemeSetArgs } from 'claude-code'

import type { Choice, LookName } from '../types'
import { cassette, speaker } from './cassette'
import { catNap } from './cat'
import { foxNap } from './fox'
import { lakeEvents } from './lake'
import { makeColors } from './make-colors.js'
import { MAPLE } from './maple'
import { NEON } from './neon'
import { pandaNap } from './panda'
import { SCENE } from './scene'
import { skyEvents } from './sky'
import { load, play, savedVolume, setVolume, stop } from './tape'

// A snowy pixel village: moonlit indigo by night, pale frost by day.
const snowColors = makeColors({
  label: 'Pixel snow',
  roles: { accent: '#1f8a78', danger: '#cc3f3a', success: '#4f9a45', warning: '#b57a1a', pro: '#5b6fc4' },
  light: {
    gray: {
      anchors: {
        'surface-0': '#e3eaf5',
        'surface-1': '#edf2fa',
        'surface-2': '#f7f9fd',
        'text-primary': '#18223c',
        'text-secondary': '#3a4662',
        'text-muted': '#4e5a77',
      },
    },
  },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#141931',
        'surface-1': '#1a203d',
        'surface-2': '#212849',
        'surface-3': '#262e52',
        'text-primary': '#eef0fa',
        'text-secondary': '#c5cbe4',
        'text-muted': '#a5add0',
      },
    },
  },
})

const SNOW: ThemeSetArgs = {
  colors: snowColors.theme,
  // No blur: a blur over moving snow is recomputed on every frame.
  backdrop: { scene: 'pixel-snow', glass: { blur: 0, opacity: 0.72 } },
}

// Square corners, a thick outline and a hard shadow, like a game's dialog box.
const BOX: ThemeMessageRule = {
  radius: 0,
  borderWidth: 2,
  shadow: { x: 3, y: 3, blur: 0, color: '#0a0e2259' },
  paddingX: 16,
  paddingY: 12,
}

const SNOW_STYLED: ThemeSetArgs = {
  ...SNOW,
  style: {
    Heading: { fontFamily: ['mono'], fontWeight: 'bold' },
    UserMessage: { ...BOX, fontFamily: ['mono'], backgroundColor: '#9c2b43', color: '#fff4f2', borderColor: '#f0b9b4' },
    AssistantMessage: { ...BOX, backgroundColor: 'surface-1', color: 'text-primary', borderColor: 'border-stronger' },
    ToolUse: { fontFamily: ['mono'], color: 'text-secondary', backgroundColor: 'surface-0', radius: 0, paddingX: 8 },
  },
}

// A rainy neon city, seen from a lamp-lit window. A night scene, so it is dark in both modes.
const neonColors = makeColors({
  label: 'Neon window',
  only: 'dark',
  roles: { accent: '#1b93a6', danger: '#d8453a', success: '#3f9f74', warning: '#d18f30', pro: '#8a6fe0' },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#130f22',
        'surface-1': '#1a152d',
        'surface-2': '#221b38',
        'surface-3': '#282041',
        'text-primary': '#f1ebf8',
        'text-secondary': '#cdc3df',
        'text-muted': '#aca0c4',
      },
    },
  },
})

const NEON_LOOK: ThemeSetArgs = {
  colors: neonColors.theme,
  overrideColorScheme: 'dark',
  // No blur here either, for the same reason.
  backdrop: { scene: 'neon-window', glass: { blur: 0, opacity: 0.74 } },
}

const NEON_STYLED: ThemeSetArgs = {
  ...NEON_LOOK,
  style: {
    Heading: { color: '#ffc58f', fontWeight: 'semibold' },
    UserMessage: {
      backgroundColor: '#4d2149',
      color: '#ffeef8',
      borderColor: '#e573b5',
      borderWidth: 1,
      radius: [16, 16, 4, 16],
      paddingX: 16,
      paddingY: 10,
      shadow: { x: 0, y: 0, blur: 14, color: '#e573b54d' },
    },
    AssistantMessage: {
      backgroundColor: 'surface-1',
      color: 'text-primary',
      borderColor: '#3b5a70',
      borderWidth: 1,
      radius: 16,
      paddingX: 18,
      paddingY: 14,
    },
    ToolUse: { fontFamily: ['mono'], color: 'text-secondary', backgroundColor: 'surface-0', radius: 8, paddingX: 8 },
  },
}

// A lake at dusk in autumn, cut from paper. Another evening scene, so dark in both modes.
const mapleColors = makeColors({
  label: 'Maple lake',
  only: 'dark',
  roles: { accent: '#bd5a24', danger: '#d23f4c', success: '#6f9a45', warning: '#d39a2c', pro: '#a86aa0' },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#1c1013',
        'surface-1': '#25161a',
        'surface-2': '#2f1d21',
        'surface-3': '#342125',
        'text-primary': '#fbf0e4',
        'text-secondary': '#dfccbd',
        'text-muted': '#c0a99b',
      },
    },
  },
})

const MAPLE_LOOK: ThemeSetArgs = {
  colors: mapleColors.theme,
  overrideColorScheme: 'dark',
  // A brighter picture than the others, so a little less of it shows through.
  backdrop: { scene: 'maple-lake', glass: { blur: 0, opacity: 0.8 } },
}

const MAPLE_STYLED: ThemeSetArgs = {
  ...MAPLE_LOOK,
  style: {
    Heading: { fontFamily: ['serif'], color: '#ffc98a', fontWeight: 'semibold' },
    UserMessage: {
      backgroundColor: '#7a2c26',
      color: '#fff3e6',
      borderColor: '#f0a060',
      borderWidth: 1,
      radius: [20, 4, 20, 4],
      paddingX: 18,
      paddingY: 11,
      shadow: { x: 0, y: 3, blur: 8, color: '#12060a66' },
    },
    AssistantMessage: {
      backgroundColor: 'surface-1',
      color: 'text-primary',
      borderColor: '#7a4a38',
      borderWidth: 1,
      radius: [4, 20, 4, 20],
      paddingX: 18,
      paddingY: 14,
      shadow: { x: 0, y: 3, blur: 8, color: '#12060a66' },
    },
    ToolUse: { fontFamily: ['mono'], color: 'text-secondary', backgroundColor: 'surface-0', radius: 6, paddingX: 8 },
  },
}

// `plain` is what a build that takes no `style` still draws.
const LOOKS = {
  snow: { fill: '#f0b9b4', track: '#4a5078', label: '\u2744 Snow', styled: SNOW_STYLED, plain: SNOW, alt: 'Snow falling on a pixel art cabin, a Christmas tree and a fox asleep by a campfire' },
  neon: { fill: '#58dfe6', track: '#4a3f66', label: '\u263E Neon', styled: NEON_STYLED, plain: NEON_LOOK, alt: 'Rain on a neon city beyond a lamp-lit window, a cat asleep on the sill' },
  maple: { fill: '#ffb45e', track: '#5c3a34', label: '\u2766 Maple', styled: MAPLE_STYLED, plain: MAPLE_LOOK, alt: 'Maple leaves falling on a lake at dusk, a red panda asleep on a branch' },
} as const

const NAMES: readonly LookName[] = ['snow', 'neon', 'maple']
const isLook = (value: unknown): value is LookName => NAMES.some(name => name === value)

const look = atom({ plugin: 'cozy-looks', key: 'look' } as const, null)
const isSliderBroken = atom({ plugin: 'cozy-looks', key: 'isSliderBroken' } as const, false)
const isPlaying = atom({ plugin: 'cozy-looks', key: 'isPlaying' } as const, false)

// Drawn up once for each time a look is put on: a new one restarts the scene.
let neonScene = NEON
let snowScene = SCENE
let mapleScene = MAPLE

const apply = async ($: EngineInterface, name: LookName) => {
  if (name === 'neon') {
    neonScene = NEON.replace('/*cat*/', catNap())
  } else if (name === 'maple') {
    mapleScene = MAPLE.replace('/*maple*/', pandaNap() + lakeEvents())
  } else {
    snowScene = SCENE.replace('/*life*/', foxNap() + skyEvents())
  }
  try {
    await $.theme.set(LOOKS[name].styled)
  } catch (error) {
    $.ui.log(String(error))
    await $.theme.set(LOOKS[name].plain)
  }
  await update($, look, () => name)
  await load($, name)
}

const saved = async ($: EngineInterface): Promise<Choice> => {
  const value = await $.store.get('look')

  return isLook(value) || value === 'default' ? value : 'neon'
}

// Claude as it comes: no scene, colors, message boxes, music or row of buttons.
const clear = async ($: EngineInterface) => {
  await stop($)
  await $.theme.clear()
  await update($, look, () => 'default' as const)
}

const choose = async ($: EngineInterface, name: Choice) => {
  if (name === 'default') {
    await clear($)
    $.ui.toast('Back to default Claude. Type /look to bring the looks back.')
  } else {
    await apply($, name)
    await $.store.set('lastLook', name)
  }
  await $.store.set('look', name)
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    for (const line of [...snowColors.problems, ...neonColors.problems, ...mapleColors.problems]) {
      if (line.startsWith("Desktop won't paint")) {
        $.ui.log(line)
      }
    }
    // A reload ends the player, so the tape starts out stopped.
    await update($, isPlaying, () => false)
    const name = await saved($)
    if (name === 'default') {
      await update($, look, () => name)
    } else {
      await apply($, name)
    }
    await $.command.register({ name: 'tape', description: 'Lo-fi cassette: /tape play or /tape stop' })
    await $.command.register({ name: 'look', description: 'Switch the look: /look snow, /look neon, /look maple or /look default' })

    return next(e)
  })

  // Another session may have switched: catch up when this one is next used.
  on('prompt.submit', async ($, e, next) => {
    const name = await saved($)

    if (name !== (await read($, look))) {
      await (name === 'default' ? clear($) : apply($, name))
    }

    return next(e)
  })

  on('command.run', { command: 'look' }, async ($, e) => {
    const asked = (e.args ?? '').trim().toLowerCase()

    if (asked !== '' && asked !== 'default' && !isLook(asked)) {
      return { text: 'Use /look snow, /look neon, /look maple or /look default.' }
    }
    const now = await read($, look)
    const last = await $.store.get('lastLook')
    // From default, a bare /look brings back the look that was on before it.
    const other = now === 'default' ? (isLook(last) ? last : 'neon') : NAMES[(NAMES.indexOf(now ?? 'neon') + 1) % NAMES.length]!
    const name = asked === 'default' || isLook(asked) ? asked : other
    await choose($, name)

    return { text: `Look: ${name}` }
  })

  on('command.run', { command: 'tape' }, async ($, e) => {
    const asked = (e.args ?? '').trim().toLowerCase()
    const isStart = asked === 'play' || (asked === '' && !(await read($, isPlaying)))

    if (!isStart && asked !== '' && asked !== 'stop') {
      return { text: 'Use /tape play or /tape stop.' }
    }
    await (isStart ? play($) : stop($))

    return { text: isStart ? 'Tape playing.' : 'Tape stopped.' }
  })

  on('ui.message', async ($, e, next) => {
    const data = e.data as { volume?: unknown; isDone?: unknown } | null

    if (e.element === 'volume' && typeof data?.volume === 'number') {
      await setVolume($, data.volume, data.isDone === true)
    }

    return next(e)
  })

  // Where the slider can't run, the row gets two buttons in its place.
  on('ui.fault', async ($, e, next) => {
    $.ui.log(e.reason)
    await update($, isSliderBroken, () => true)

    return next(e)
  })

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    if ((e.surface !== 'desktop' && e.surface !== 'mobile') || e.props.hasSurvey) {
      return next(e)
    }
    const current = await read($, look)
    if (current === 'default') {
      return next(e)
    }
    const isOn = await read($, isPlaying)
    const name = current ?? 'neon'
    const { Box, Button } = $.ui.resolve(e)
    const switcher = (
      <Box gap="xs">
        {NAMES.map(one => (
          <Button
            key={one}
            label={LOOKS[one].label}
            variant={one === current ? 'primary' : 'secondary'}
            onPress={() => choose($, one)}
          />
        ))}
        <Button key="default" label="Default" variant="secondary" onPress={() => choose($, 'default')} />
      </Box>
    )

    // The tape plays on the computer, so a phone gets the looks alone.
    if (e.surface !== 'desktop') {
      return <Box justifyContent="flex-end">{switcher}</Box>
    }

    const { Client, Svg } = $.ui.resolve(e)
    const volume = await savedVolume($)
    const { fill, track } = LOOKS[name]

    return (
      <Box justifyContent="space-between" alignItems="center">
        <Box gap="xs" alignItems="center">
          <Svg
            source={cassette(name, isOn)}
            alt={isOn ? 'Lo-fi cassette, playing' : 'Lo-fi cassette, stopped'}
            width={64}
            height={40}
            isInteractive
          />
          <Button key="play" label="Play" variant={isOn ? 'primary' : 'secondary'} onPress={() => play($)}>
            {'\u25B6\uFE0E'}
          </Button>
          <Button key="stop" label="Stop" variant="secondary" onPress={() => stop($)}>
            {'\u25A0'}
          </Button>
          <Svg source={speaker(fill)} alt="Volume" width={18} height={18} />
          {(await read($, isSliderBroken)) ? (
            <Box gap="xs" alignItems="center">
              <Button key="quieter" label="Quieter" onPress={() => setVolume($, Math.max(0, volume - 10), true)}>
                {'\u2212'}
              </Button>
              <Button key="louder" label="Louder" onPress={() => setVolume($, Math.min(100, volume + 10), true)}>
                +
              </Button>
            </Box>
          ) : (
            <Client key="volume" module="./slider.tsx" props={{ volume, fill, track }} width={14} height={1} />
          )}
        </Box>
        {switcher}
      </Box>
    )
  })

  on('ui.render', { component: 'Backdrop' }, ($, e, next) => {
    if (e.surface !== 'desktop' && e.surface !== 'mobile') {
      return next(e)
    }
    const { Svg } = $.ui.resolve(e)

    if (e.props.scene === 'pixel-snow') {
      return <Svg source={snowScene} alt={LOOKS.snow.alt} isInteractive />
    }
    if (e.props.scene === 'neon-window') {
      return <Svg source={neonScene} alt={LOOKS.neon.alt} isInteractive />
    }
    if (e.props.scene === 'maple-lake') {
      return <Svg source={mapleScene} alt={LOOKS.maple.alt} isInteractive />
    }

    return next(e)
  })
}
