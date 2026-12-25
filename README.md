# Wet Paint

A 3D hide-and-seek body-painting game that runs in the browser, on a phone or a computer.

You are a Blank, a plain white plaster figure. Copy colours from the room, paint them onto your body, strike a pose and hold still while the Cleaner searches for you.

## Modes

- **Hide:** survive two minutes while the computer Cleaner hunts you.
- **Hunt:** you are the Cleaner. Find five painted Blanks before the time or the water runs out.
- **Pass & play:** paint yourself, then hand the device to a friend to find you.

## Maps

Gallery After Hours, Downtown Dusk, Lantern Square Station and Blockytown Toy Shop.

## Run it

There is no build step. Serve this folder with any static web server and open it:

    npx http-server .

## Keyboard controls

| Key | Action |
| --- | --- |
| WASD or arrows | Move |
| Mouse drag | Look around |
| Space | Jump |
| E | Cling to a wall, or let go |
| R | Poses |
| F | Paint, or spray when hunting |
| Q | Whistle |
| Z | Undo a brush stroke |

## Files

- `figure.js`: the figures, their poses and the paint brush
- `maps.js`: the maps and every texture, all drawn in code
- `game.js`: rounds, controls, the computer players and sound
- `three.min.js`: [three.js](https://threejs.org) r160, MIT licence, see `THREE-LICENSE.txt`
