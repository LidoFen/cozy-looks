import type { LookName } from '../types'

type Ink = { shell: string; edge: string; label: string; stripe: string; window: string; reel: string; round: number }

const INKS: Record<LookName, Ink> = {
  snow: { shell: '#9c2b43', edge: '#f0b9b4', label: '#fff4f2', stripe: '#1f8a78', window: '#141931', reel: '#fff4f2', round: 0 },
  neon: { shell: '#1d1733', edge: '#58dfe6', label: '#4d2149', stripe: '#ff6fb5', window: '#0d0a1c', reel: '#ffc27a', round: 5 },
  maple: { shell: '#7a2c26', edge: '#ffc27a', label: '#ffe9cf', stripe: '#d9482b', window: '#2b1218', reel: '#ffd486', round: 8 },
}

const reel = (x: number, color: string) =>
  `<g transform="translate(${x} 25)"><g class="reel"><circle r="6" fill="none" stroke="${color}" stroke-width="1.8"/>` +
  `<path d="M0 -5V-2M4.3 2.5L1.7 1M-4.3 2.5L-1.7 1" stroke="${color}" stroke-width="1.8"/></g></g>`

/** A small cassette. Its reels turn while the tape plays. */
export const cassette = (name: LookName, isPlaying: boolean): string => {
  const c = INKS[name]
  const spin = isPlaying
    ? '<style>.reel{animation:turn 3s steps(90) infinite;will-change:transform}@keyframes turn{to{transform:rotate(-360deg)}}' +
      '@media (prefers-reduced-motion:reduce){.reel{animation:none}}</style>'
    : ''

  return (
    `<svg xmlns="http://www.w3.org/2000/svg" width="80" height="50" viewBox="0 0 80 50">${spin}` +
    `<rect x="1" y="1" width="78" height="48" rx="${c.round}" fill="${c.shell}" stroke="${c.edge}" stroke-width="1.6"/>` +
    `<rect x="7" y="6" width="66" height="29" rx="${c.round / 2}" fill="${c.label}"/><path d="M7 10.5H73" stroke="${c.stripe}" stroke-width="3"/>` +
    `<rect x="16" y="16" width="48" height="18" rx="${c.round ? 9 : 0}" fill="${c.window}"/>${reel(26, c.reel)}${reel(54, c.reel)}` +
    `<path d="M20 49L24 40H56L60 49" fill="none" stroke="${c.edge}" stroke-width="1.6"/></svg>`
  )
}

export const speaker = (color: string): string =>
  '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 18 18">' +
  `<path d="M2 7H5L9 3.5V14.5L5 11H2Z" fill="${color}"/>` +
  `<path d="M11.5 6.5Q13.5 9 11.5 11.5M13.8 4.5Q17 9 13.8 13.5" fill="none" stroke="${color}" stroke-width="1.5" stroke-linecap="round"/></svg>`
