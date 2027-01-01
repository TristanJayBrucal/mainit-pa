# Mainit Pa!

A Filipino-inspired 3D running game for phones and computers. Carry hot pandesal to Lola, race rivals, or outrun the street dogs in endless mode.

Plain HTML and JavaScript, no build step. three.js is included in `vendor/`.

- `sim.js`, `endless.js`: the rules. Every run can be replayed exactly from the keys pressed, which is how the leaderboard checks times.
- `art.js`, `chase.js`, `places.js`, `fx.js`: the drawing.
- `game.js`: menus, controls, saving.
- `cloud.js`, `config.js`, `firestore.rules`: the open leaderboard on Firebase. Paste `firestore.rules` into the Firebase console under Firestore > Rules.
- `sw.js`, `manifest.webmanifest`: installing and playing offline.
