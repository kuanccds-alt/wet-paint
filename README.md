# Wet Paint

A 3D hide-and-seek body-painting game that runs in the browser, on a phone or a computer.

You are a Blank, a plain white plaster figure. Copy colours from the room, paint them onto your body, strike a pose and hold still while the Cleaner searches for you.

## Modes

- **Hide:** survive two and a half minutes while the computer Cleaner hunts you.
- **Hunt:** you are the Cleaner. Find seven painted Blanks before the time or the water runs out.
- **Pass & play:** paint yourself, then hand the device to a friend to find you.

## Maps

- **Gallery After Hours:** seven rooms, a library and a sculpture court
- **Downtown Dusk:** a shopping street, alleys and a market square
- **Lantern Square Station:** a platform, a train and a busy concourse
- **Blockytown Toy Shop:** giant blocks, a castle, a plush jungle and an arcade

## Painting and posing

Paint at any time, even during the hunt. Copy a colour from the room or mix your own with the colour wheel and the HSV or RGB sliders, save the ones you like, then set the brush size and flow. Mirror paints both sides at once, and Turn spins your figure so you can reach its back. There are 20 poses, and Tilt leans any of them.

## Run it

There is no build step. Serve this folder with any static web server and open it:

    npx http-server .

## Keyboard controls

| Key | Action |
| --- | --- |
| WASD or arrows | Move |
| Mouse drag | Look around |
| Mouse wheel or pinch | Zoom |
| Space | Jump |
| E | Cling to a wall, or let go |
| R | Poses |
| F | Paint, or spray when hunting |
| Q | Whistle |
| Z | Undo a brush stroke |

## Files

- `figure.js`: the figures, their poses and the paint brush
- `maps.js`: the maps and every texture, all drawn in code
- `thumbs/`: map pictures for the home screen
- `game.js`: rounds, controls, the computer players and sound
- `three.min.js`: [three.js](https://threejs.org) r160, MIT licence, see `THREE-LICENSE.txt`
