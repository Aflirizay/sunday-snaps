# Sunday snaps
2D football franchise game in the browser. Open `dist/index.html`.
- `data.js` teams, 23-player rosters, coaches, trades, playbook, league and season
- `engine.js` the football simulation
- `help.js` changeable controls and the tutorial coach
- `game.js` field, controls and drawing
- `mp.js` two-player games, on one device or on two through the artifact room
- `ui.js` menus and the play editor
- `build.sh` joins them into `dist/index.html`
- `server.js` serves the page and links the two devices in online games

Run it with `npm install` and `npm start`, then open http://localhost:3000. After changing a source file run `npm run build`. Tests: `npm test`.

A free fan game, not connected to the league or its teams. All players are made up.
