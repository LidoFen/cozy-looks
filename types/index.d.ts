export type LookName = 'snow' | 'neon' | 'maple'

/** A look, or Claude as it comes. */
export type Choice = LookName | 'default'

declare module 'claude-code' {
  interface PluginState {
    'cozy-looks': { look: Choice | null; isPlaying: boolean; isSliderBroken: boolean }
  }
}
