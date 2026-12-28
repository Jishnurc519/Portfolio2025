# Salt Meridian

An original 3D real-time strategy game for phones. Plain HTML and JavaScript, no build step.

**Put it online:** upload this whole folder to any static host (Netlify Drop, GitHub Pages). It must be served over https for online play.

**Playing with friends:** create a game, then send the invite link. Phones connect directly to each other (WebRTC). The free public PeerJS service introduces them; no game data is stored anywhere. Players in a room can technically see each other's IP address, as with any direct connection. Saves stay in each player's own browser.

**Files:** `world.html` and `lore.js` the world guide, `art/` its pictures. `data.js` units, buildings, maps, commanders. `sim.js` battle rules. `missions.js` campaigns. `models.js`, `gfx.js`, `view.js` graphics. `ui.js` controls and menus. `net.js` shared battles. `webroom.js` connections. `save.js` saves.

Uses three.js r128 and PeerJS 1.5.4 (both MIT licensed).

**Cast, voices, music:** `faces.js` draws the characters, `talk.js` holds their lines, voices and the mixer. `music/` was composed for the game and played with GeneralUser GS, S. Christian Collins' free sound bank.
