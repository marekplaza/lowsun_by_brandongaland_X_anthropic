# Low Sun, with an option to ride all night, even!

Grab a longboard, pick a road (Forest, Canyon or Coast) and bomb down it right in your browser. Sun going down? Keep riding, there's a lamp on your helmet.

![The same bend on Coast in four steps, from sunset to night with the head lamps on](docs/sunset-to-night.png)

## Original author

**Low Sun** was created by **Brandon Galang** ([@brandongalang](https://x.com/brandongalang) on X, credited on the game's page as "MTS @ Anthropic").

Original game: https://claude.ai/artifact/Ad1AgixsAzWAp4y6p6zkCA

This project is 100% inspired by Brandon Galang's post on X: https://x.com/brandongalang/status/2135105706399613052?s=20

This repository is an unofficial copy. **The after-dark mode, the head lamps and the light control are not in the original and are not the author's work**: they were added in this copy with the help of Claude. All rights to the original game and its assets belong to their owners, and this repository grants no licence to them.

## Running it

You need a browser with WebGPU, such as a current Chrome, and Python 3.

- **Mac:** double-click `start.command`.
- **Other systems:** run `python3 -m http.server 8123 --bind 127.0.0.1` in the `game` folder and open `http://localhost:8123`.

Opening `index.html` directly does not work, because the game has to be served over HTTP.

## What this copy adds

**Choose the hour on the start screen**, with the buttons or the `L` key:

- **Sunset:** the look of the original.
- **Dusk:** the sun has just gone down.
- **After dark:** stars, and a lamp on each rider's helmet. The cars drive with their lights on.

**Change it while you ride:**

| Key | Effect |
| --- | --- |
| `-` | darker |
| `+` or `=` | lighter |

Hold the key to keep going. The sun really sets, its shadows and colours change with it, and the lamps come on gradually. The game remembers the last setting.

The light reflected from the sky and the ground was computed in advance by the original author. It can be dimmed and tinted here, but its direction stays the same.

The code is in `game/night.js`, with small changes in `main.js`, `start.js` and `index.html` in the same folder.
