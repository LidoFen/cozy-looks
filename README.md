# Cozy looks

Three animated looks for Claude Code in the Claude desktop app, each with its own lo-fi tape. Pick a look, press play, get cozy.

| Snow | Neon | Maple |
| --- | --- | --- |
| ![Snow: a pixel art cabin, a Christmas tree and a fox by the campfire](assets/snow.png) | ![Neon: a rainy neon city beyond a window, with a cat on the sill](assets/neon.png) | ![Maple: a paper-cut lake at dusk, with a red panda on a branch](assets/maple.png) |
| A pixel art evening with falling snow, a cabin and a fox by the campfire. | Rain on a neon city, seen from a lamp-lit window with a sleepy cat. | A paper-cut lake in autumn, with koi, lanterns and a sleepy red panda. |
| **Tape:** a slow music box waltz. | **Tape:** late-night electric piano and sax. | **Tape:** plucked strings and a bamboo flute. |

The animals wake up, look around and yawn at random, and now and then something else happens. Keep an eye on the sky, the water, and the table the cat sleeps on.

## Install

In the desktop app: click + next to the prompt box, then Plugins, then Add marketplace with `LidoFen/cozy-looks`, then Add plugin.

In a terminal session:

```
/plugin install cozy-looks --marketplace LidoFen/cozy-looks
```

Then quit the desktop app fully and open it again.

If the background doesn't show on Windows, turn on Settings > Personalization > Colors > Transparency effects.

## Use

A row above the message box has everything:

- Snow, Neon, Maple and Default buttons switch the look. Default brings back plain Claude and hides the row.
- Play, stop and volume work the tape. Switching looks while it plays changes the tape too.

Commands do the same: `/look snow`, `/look neon`, `/look maple`, `/look default`, and `/look` alone for the next one. `/tape play` and `/tape stop` work the tape.

## What it needs

- A recent Claude Code with support for mods. It was made and tested with version 2.1.354, in the Windows desktop app.
- Windows, for the tapes. The looks don't depend on Windows, but they haven't been tested on a Mac or on Linux.

## What it runs and stores

Nothing leaves your computer: the mod makes no network requests and collects no data. It doesn't look at your prompts, your files or Claude's answers. It does run when you send a message, but only to check whether you picked another look in a different session; the message passes through untouched.

- **When you press play**, it starts Windows PowerShell in a hidden window. That uses Windows' own sound player to loop one WAV file from the `sounds` folder, and calls the Windows function `waveOutSetVolume` for the volume slider. It ends when you press stop, or when Claude closes. The whole script is in `hooks/tape.ts`.
- **In your temp folder**, it writes two tiny files: `cozy-looks-volume.txt` holds the volume, and `cozy-looks-tape.txt` holds the player's process number, so that only one tape plays at a time.
- **In the plugin's own storage**, it saves the look you picked and the volume.

It sets the theme each time a session starts. Default, or removing the plugin, brings your usual theme back.

## How it was made

The art is SVG drawn by scripts, and the music is synthesized from scratch by scripts. They're all in `recipes`, and Claude doesn't need them to run. From the `recipes` folder:

```
node snow-scene.mjs ../hooks/scene.ts
node neon-scene.mjs ../hooks/neon.ts
node maple-scene.mjs ../hooks/maple.ts

node tapes-more.mjs snow snow.wav
node tape-neon.mjs neon.wav
node tapes-more.mjs maple maple.wav
```

Then shrink each tape for the `sounds` folder, for example `node pack-tape.mjs snow.wav ../sounds/snow.wav`.

Made by LidoFen with Claude Code.

## License

MIT, see `LICENSE`. The exception is `hooks/make-colors.js` and `hooks/make-colors.d.ts`: Anthropic's color helper, which Claude Code provides for use in mods.
