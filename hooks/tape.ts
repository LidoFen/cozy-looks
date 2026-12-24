import { atom, update } from 'claude-code'
import type { EngineInterface } from 'claude-code'

import type { LookName } from '../types'

const isPlaying = atom({ plugin: 'cozy-looks', key: 'isPlaying' } as const, false)

// Windows' own player: it loops a whole file without a gap. The newest tape
// writes its number to a small file, and an older one, in any session, stops
// when it reads another's. It also stops once the session that started it is gone.
// The volume is a number from 0 to 100 in a second file, read as the tape plays.
const PLAYER = [
  "$ErrorActionPreference = 'Stop'",
  "$lock = Join-Path $env:TEMP 'cozy-looks-tape.txt'",
  "$dial = Join-Path $env:TEMP 'cozy-looks-volume.txt'",
  `Add-Type -Namespace Cozy -Name Mix -MemberDefinition '[DllImport("winmm.dll")] public static extern int waveOutSetVolume(IntPtr h, uint v);'`,
  '$last = -1',
  'function Set-Dial {',
  '  $text = Get-Content -LiteralPath $dial -ErrorAction SilentlyContinue',
  '  $at = 0',
  '  if (-not [int]::TryParse("$text", [ref]$at) -or $at -eq $script:last) { return }',
  '  $script:last = $at',
  '  $level = [uint32](65535 * [math]::Pow([math]::Min(100, [math]::Max(0, $at)) / 100, 2))',
  '  $null = [Cozy.Mix]::waveOutSetVolume([IntPtr]::Zero, $level * 65537)',
  '}',
  '$parent = Get-Process -Id (Get-CimInstance Win32_Process -Filter "ProcessId=$PID").ParentProcessId',
  '$player = New-Object System.Media.SoundPlayer $env:COZY_TAPE',
  '$player.Load()',
  'Set-Content -LiteralPath $lock -Value $PID',
  'Set-Dial',
  '$player.PlayLooping()',
  "[Console]::Out.WriteLine('playing')",
  'while (-not $parent.HasExited) {',
  '  Start-Sleep -Milliseconds 120',
  '  Set-Dial',
  '  $now = Get-Content -LiteralPath $lock -ErrorAction SilentlyContinue',
  '  if ($now -and $now -ne "$PID") { break }',
  '}',
  '$player.Stop()',
].join('\n')

let wanted: number | undefined
let isWriting = false

export async function savedVolume($: EngineInterface): Promise<number> {
  const value = await $.store.get('volume')

  return typeof value === 'number' ? value : 70
}

/** Turns the dial. While one write runs, only the newest value waits for the next. */
export async function setVolume($: EngineInterface, volume: number, isDone: boolean): Promise<void> {
  wanted = volume
  if (!isWriting) {
    isWriting = true
    try {
      const folder = await $.env.get('TEMP')
      while (wanted !== undefined) {
        const next: number = wanted
        wanted = undefined
        // Only Windows has this folder, and only Windows has the player.
        if (folder) await $.fs.write(`${folder}/cozy-looks-volume.txt`, String(next))
      }
    } finally {
      isWriting = false
    }
  }
  if (isDone) {
    await $.store.set('volume', volume)
  }
}

// Each look has its own tape.
let track: LookName = 'neon'
let isWanted = false
let current: { return: (value: any) => Promise<unknown> } | undefined

/** Starts the tape; resolves at once, and the tape runs on by itself. */
export async function play($: EngineInterface): Promise<void> {
  if (current) {
    return
  }
  if (!(await $.env.get('TEMP'))) {
    $.ui.toast('The tape needs Windows. The looks work without it.')
    return
  }
  isWanted = true
  await setVolume($, await savedVolume($), false)
  // Stopped, or started by another press, in the meantime.
  if (current || !isWanted) {
    return
  }
  const tape = $.process.spawn({
    argv: ['powershell.exe', '-NoProfile', '-NonInteractive', '-WindowStyle', 'Hidden', '-Command', PLAYER],
    env: { COZY_TAPE: `${$.plugin.root}/sounds/${track}.wav` },
  })
  current = tape
  await update($, isPlaying, () => true)

  void (async () => {
    let trouble = ''
    try {
      for await (const { stream, text } of tape) {
        if (stream === 'stderr') {
          trouble += text
        }
      }
    } catch (error) {
      trouble = String(error)
    }
    // Stopped by hand, or another tape has started since: nothing to tidy.
    if (current !== tape) {
      return
    }
    current = undefined
    isWanted = false
    await update($, isPlaying, () => false)
    if (trouble !== '') {
      $.ui.log(trouble)
      $.ui.toast("The tape couldn't play")
    }
  })()
}

export async function stop($: EngineInterface): Promise<void> {
  const tape = current
  current = undefined
  isWanted = false
  await update($, isPlaying, () => false)
  await tape?.return(undefined)
}

/** Puts a look's tape in the player. If one is playing, the new one takes over. */
export async function load($: EngineInterface, name: LookName): Promise<void> {
  if (track === name) {
    return
  }
  track = name
  const tape = current
  if (tape) {
    current = undefined
    await tape.return(undefined)
    if (isWanted) {
      await play($)
    }
  }
}
