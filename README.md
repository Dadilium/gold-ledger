# The Gold Ledger

WoW Forever auction house deal finder (EU Normal, Horde, Alchemy + Blacksmithing).
Live prices from the Umbral Market API, fetched in the browser.

- `index.html` — page layout
- `style.css` — look
- `app.js` — data loading, profit maths, deals, shopping list, history chart

Open `index.html` in a browser, or serve the folder with GitHub Pages.

## Farming view (`#farming`)

- `farm.js` — herb/ore picker, top 4 zones by spawn spots, loop route (nearest neighbour + 2-opt)
- `data/nodes.json` — spawn spots per node and zone, built by `tools/build_nodes.py` from
  [QuestieDB](https://github.com/Questie/QuestieDB) `data/Forever/foreverObjectDB.lua` (GPL-3.0)
- `maps/<zoneId>.jpg` — Forever zone maps stitched by `tools/build_maps.py` from the `forever` branch of
  [Gethe/wow-ui-textures](https://github.com/Gethe/wow-ui-textures)

## Updating

GitHub Pages caches files for ~10 minutes. Bump the `?v=` stamps in `index.html` (and the
`nodes.json` fetch in `farm.js` if the data changed) on every release so browsers pick up new code.
