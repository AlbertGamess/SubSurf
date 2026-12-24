# Albert Games

All our games live here, one folder each. The home page is `index.html`.

## SubSurf

![SubSurf](subsurf/cover.jpg)

A free 3D endless runner that plays in your browser. No account, nothing to install.

- Nine worlds with giant creatures, rainbow loops, hoverboards and Titan bosses
- Live races for 2 to 6 players with a party code: vote for the world, the track and the time
- A track builder with share codes
- Works on computers, phones and tablets. Swipe, or use the arrow keys

### How it is made

Plain HTML and JavaScript, no build step. `subsurf/index.html` is the whole game.

- `subsurf/lib/party.js`: live party rooms, browser to browser
- `subsurf/lib/three.min.js`: [three.js](https://threejs.org) r128 (MIT)
- `subsurf/lib/peerjs.min.js`: [PeerJS](https://peerjs.com) 1.5.5 (MIT)
- `subsurf/fonts/`: Bowlby One and Rubik (SIL Open Font License)

Progress is saved only on the device you play on. In a live race the players' browsers connect to each other directly, so only share party codes with people you know.

## Bad Kitty

![Bad Kitty](badkitty/cover.jpg)

You are the naughty cat. Smash the house, the city, Japan and Mars, and don't get caught.

- Works on computers (WASD or arrow keys) and on phones and tablets (joystick and buttons)
- `badkitty/index.html` is the whole game: plain HTML and JavaScript, no libraries
- Your best score is saved only on the device you play on (`badkitty-best`)
- `badkitty/fonts/`: Lilita One and Nunito (SIL Open Font License)

## Mom's house

![Mom's house](momshouse/cover.jpg)

A slightly scary 3D escape game. Find keys, notes and tools, hide in the wardrobes and open the front door before Mom catches you with her slipper.

- Works on computers (keyboard and mouse) and on phones and tablets
- `momshouse/index.html` is the whole game; `momshouse/lib/three.min.js` is three.js r128 (MIT)
- Best times, settings and the game you are playing are saved only on your device. The keys start with `momshouse-`
- `momshouse/fonts/`: Londrina Solid and Nunito (SIL Open Font License)

## Caca Time

![Caca Time](cacatime/cover.jpg)

You are a poo. Slide down ten crazy pipes, rescue baby poos, beat King Toilet and pop up in the neighbour's loo.

- Works with touch, mouse or keyboard
- `cacatime/index.html` is the whole game: plain HTML and JavaScript, no libraries. The `.mp3` files are the song and the voices
- Your level, best score and current game are saved only on your device. The keys start with `cacatime-`
- `cacatime/fonts/`: Chango and Nunito (SIL Open Font License)
