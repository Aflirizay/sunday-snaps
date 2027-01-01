# Sunday snaps
2D football franchise game in the browser. Open `dist/index.html`.
- `data.js` teams, 23-player rosters, coaches, trades, playbook, league and season
- `engine.js` the football simulation
- `help.js` changeable controls and the tutorial coach
- `game.js` field, controls and drawing
- `mp.js` two-player games, on one device or on two through the artifact room
- `career.js` career mode, the start screen and the five saves
- `ui.js` menus and the play editor
- `build.sh` joins them into `dist/index.html`
- `server.js` serves the page and links the two devices in online games

Run it with `npm install` and `npm start`, then open http://localhost:3000. After changing a source file run `npm run build`. Tests: `npm test`.

Arm strength: quarterbacks have `arm` outside their rating (`armOf`). It sets the longest lob and bullet (`armYards`, `armRange`).

Sides: offense always runs toward +x in the engine. `mir` flips the screen, and `turned` changes ends after quarters 1 and 3.

Career: you make one player (name, position, three attributes) and control only them. The coach calls the plays, and snaps you are not on the field for are played by the computer. Your grade earns training points, and teams make offers after each season.

Saves: five slots, each a franchise or a career. Slot 1 uses the key from before slots existed, so older saves still open.

A free fan game, not connected to the league or its teams. All players are made up.
