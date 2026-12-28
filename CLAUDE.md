# albertgames.com

This project is the website https://albertgames.com, a home page with free browser games. GitHub Pages serves the `main` branch as it is: no build step, and a push is online about a minute later.

The owner is young. Use short, simple sentences and explain new words. Say what you tested and what you could not test.

## What is where

- `index.html`: the home page. Every game has one `<a class="game">` card.
- `<game>/index.html`: one folder per game, lowercase, no spaces. The folder name is the link: `albertgames.com/<game>/`.
- `fonts/`, `icon.png`: used by the home page.
- `CNAME`: the web address. Never change or delete it.
- `404.html`: shown when a link is wrong.

## Adding a game

1. Only add a game when the owner says which one. Get it from their artifact in Claude, or from a file they attach.
2. Make it work without Claude. `window.claude` does not exist here, so replace saving with `localStorage`, and take out or replace anything that needs a Claude account, including texts that mention it.
3. Put the libraries and fonts it needs inside its own folder instead of loading them from other sites.
4. `localStorage` is shared by every game on this address, so start each key with the game's name.
5. Add a `cover.jpg` (1200 x 630), the same picture as `small.jpg` (480 x 252, for the list with all games), an `icon.png`, a card on the home page, a title, a description and a link back to `../`.
6. Test it on a phone size and a computer size, check that progress survives a reload, and check that the other games still open.
7. Commit with a short message and push to `main`.

## Every game has

- **English and Spanish.** `play.js` (the same file in every folder) translates the page, the canvas and the voice. The texts are in `<game>/lang.js`, one per line: `English¦Spanish`, with `§` for anything that changes. On the website the two buttons only show on the home page, never inside a game: the owner wants it tidy. `<div data-langs></div>` stays in each game's menu, because in Claude the games have no home page and show the buttons there. The choice is saved in `albertgames-lang` for the whole website.
- **Sound on iPhone.** `play.js` wakes the sound after a touch and plays it with the silent switch on. Load `play.js` and `lang.js` first in `<head>`, before the game.
- **Light and effects.** `shine.js` (the same file in every folder, loaded after `play.js` and after `three.min.js`) adds glow, light, floating dust or snow, button sparkles and confetti. Each game sets its own look on the script tag. It switches itself off on slow devices. `play.js` also sends all sound through one mixer. `christmas/` uses neither.
- **Friends.** Games made with Claude's `room` get `lib/friends.js` (with `party.js` and `peerjs.min.js`): it shows a box to make or type a code and gives the game the same `room`. Used by Block Home, Coast Racers, The Moth House, Sun Ruins and Brainrot Heist.
- **The new 3D games.** Every folder with both a `base.js` and a `look.js` (Poke the Bum!, Find Your Boyfriend, Cure the Kitten and about 30 more) is made of the same parts: `base.js` (sky, light, shapes), `props.js` (trees, tents, lamps), `sound.js`, `ui.js` (menu, levels, shop, coins, pause) are the same file in each folder. Only `look.js` (colours, places, music, shop) and `game.js` are different. Change a shared file in all of them. Penguin Hop and Crazy Balloons are older cousins with their own files.
- **iPhone screens.** Test 375 x 553, 390 x 664, 390 x 844 and 750 x 342 (sideways, with the notch). Nothing may be covered or cut off.
- **The same changes in Claude.** When a game changes here, update its artifact in Claude too, and the other way round.

## Names

Game names are in English, also when the page is in Spanish. Four games had a Spanish name before. The old folders (`chispatv`, `islabrasa`, `ultimamarea`, `vacas`) only send people to the new ones, and the games still save with the old key names: do not change them.

"Sleepover at Cam's" always uses the name Cam on the website, also when a new version comes from Claude. In "Run from Ruby" the doll is called Ruby, and in "Hawaii Trip" the family is Nani, Kai and Lulu. In Claude these two have other names: never copy those names here.

## Safety

- No real names, photos, ages, schools or addresses of anybody. Nicknames only.
- Climb to the star, Naranjas y mandarinas, Block Garden and Dream Village are not on the website: they are made with photos of a real home. Only add them after every photo is replaced.
- No open chat with strangers, no ads, no tracking, no collecting data.
- Original characters, names, music and art only.
- Never put passwords, keys or save codes in this project. Everything here is public.

## SubSurf

- `subsurf/index.html` is the whole game: three.js r128, plain JavaScript. Its keys start with `subsurf`.
- `subsurf/lib/party.js` makes live parties: PeerJS, a six-character code, one player's page is the host, up to six players. Other games can use a copy of it: Floating Islands, Pupis Shit and Sleepover at Cam's do (`lib/duo.js` makes the buttons).
- Progress can be moved between devices with the code in Profile, Move my game. Keep the names of the saved fields, or old saves break.
- An older version lives in Claude as an artifact called SubSurf. The two are separate; the website is the main one.
