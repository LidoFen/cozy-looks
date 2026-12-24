import type { ClientSurface } from 'claude-code'

type Props = { volume: number; fill: string; track: string }
type State = { volume: number }

const clamp = (value: number) => Math.max(0, Math.min(100, Math.round(value)))

/** A volume slider: click or drag it, or click it and use the arrow keys. */
export default function Slider(props: Props, surface: ClientSurface<State>) {
  const { Box, Text } = surface.elements
  const volume = surface.state?.volume ?? props.volume
  const span = Math.max(1, surface.columns - 1)

  const move = (next: number, isDone: boolean) => {
    const value = clamp(next)
    surface.setState({ volume: value })
    surface.post({ volume: value, isDone })
  }

  surface.onPointer(e => {
    const isHeld = e.button === 'left' && (e.type === 'down' || e.type === 'move')

    if (isHeld || e.type === 'up') {
      move((((e.fine?.x ?? e.x + 0.5) - 0.5) / span) * 100, e.type === 'up')
    }
  })
  surface.onKey(e => {
    const step = { left: -5, down: -5, right: 5, up: 5 }[e.key]

    if (step !== undefined) {
      move(volume + step, true)
    }
  })

  const at = (volume / 100) * span

  return (
    <Box width="100%" height={1}>
      <Box position="absolute" top={0.38} left={0.5} width={span} height={0.24} backgroundColor={props.track} />
      <Box position="absolute" top={0.38} left={0.5} width={at} height={0.24} backgroundColor={props.fill} />
      <Box position="absolute" top={0} left={at}>
        <Text color={props.fill}>{'\u25CF'}</Text>
      </Box>
    </Box>
  )
}
