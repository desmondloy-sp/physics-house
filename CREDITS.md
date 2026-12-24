# Physics House: asset credits

All assets are embedded in `assets/*.js` (base64) by `tools/build-assets.mjs`, so the house still
opens from a double-clicked `index.html`. Sources are listed in `tools/assets.json`.

| Asset | Source | Licence |
|---|---|---|
| Textures: laminate_floor_02, marble_01, painted_plaster_wall, oak_veneer_01, concrete_floor_worn_001, metal_plate_02 | [Poly Haven](https://polyhaven.com/textures) | CC0 |
| HDRIs: brown_photostudio_02 (reflections), greenwich_park (the view through the windows) | [Poly Haven](https://polyhaven.com/hdris) | CC0 |
| Models: lightbulb_01, wall_clock, retro_multimeter, vintage_electric_kettle, cardboard_box_01, wooden_crate_02, potted_plant_04, standing_chalkboard_01, steel_frame_shelves_01, metal_stool_01 | [Poly Haven](https://polyhaven.com/models) | CC0 |
| People: leonard, jody, lewis, kate, megan | [Mixamo](https://www.mixamo.com) characters (Adobe), downloaded by the owner for Virtual Land and converted there | Mixamo terms (Adobe): royalty-free inside a project, not for redistribution as standalone assets |
| Animations: Idle, Walk (three.js Soldier sample, Mixamo); Sitting Idle (Mixamo, owner's download) | [three.js examples](https://github.com/mrdoob/three.js/tree/r186/examples/models/gltf), Mixamo | Mixamo terms |
| three.js r0.186.0 (`vendor/three.bundle.js`) | [three.js](https://threejs.org) | MIT |

Changed from the originals: textures resized and re-encoded as WebP; models simplified, WebP
textures, meshopt-compressed, and transmission glass turned into plain alpha glass; people baked with
their clips retargeted in world space by Virtual Land's `retarget.ts` (`tools/bake-people.mjs`).
