# b333ps simulator — what is not ours

Every outside file in this game is listed here with where it came from and its licence, checked on its own page
before it was added (Plans/B333PS_SIMULATOR_PLAN.md section 7).

| What | Where it is | From | Licence |
|---|---|---|---|
| Rapier 3D physics, browser build 0.21.0 (`@dimforge/rapier3d-compat`) | `vendor/rapier.mjs` | https://www.npmjs.com/package/@dimforge/rapier3d-compat (Dimforge) | Apache-2.0: `vendor/RAPIER_LICENSE.txt` |
| three.js r165 | `/battlecards/vendor/three.module.min.js` (the site's own copy) | https://threejs.org | MIT |
| The road maps (`data/pawtucket.json`, `data/providence.json`, `data/eastprov.json`): street shapes, names and one-way directions | `data/` | OpenStreetMap, through the Overpass API; made into our own compressed map by `tools/b333ps_roads.mjs` | © OpenStreetMap contributors, ODbL (openstreetmap.org/copyright). The files in `data/` are a database made from theirs and are offered under the same licence. The game shows the credit. |

Everything drawn on the test lot (the car, the lot, the cones) is made by code in `js/lot.js`.

Beeps (`js/beeps.js`) and Maggie (`js/maggie.js`) are modelled by code from photos the owner sent (2026-12-01). The photos are not in the repo.
