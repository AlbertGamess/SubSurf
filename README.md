# SubSurf

![SubSurf](cover.png)

A free 3D endless runner that plays in your browser. No account, nothing to install.

- Nine worlds with giant creatures, rainbow loops, hoverboards and Titan bosses
- Live races for 2 to 6 players with a party code: vote for the world, the track and the time
- A track builder with share codes
- Works on computers, phones and tablets. Swipe, or use the arrow keys

## How it is made

Plain HTML and JavaScript, no build step. `index.html` is the whole game.

- `lib/party.js`: live party rooms, browser to browser
- `lib/three.min.js`: [three.js](https://threejs.org) r128 (MIT)
- `lib/peerjs.min.js`: [PeerJS](https://peerjs.com) 1.5.5 (MIT)
- `fonts/`: Bowlby One and Rubik (SIL Open Font License)

Progress is saved only on the device you play on. In a live race the players' browsers connect to each other directly, so only share party codes with people you know.
