# Brief for Codex · Bangkok 3D concept sheets (Hikari v35)

> Owner's rule (29 Dec 2026): everything in Hikari is **our own design**. Other games are references for *quality and feel only*. Never copy their characters, models, pictures or layouts.
> Workflow: **Codex designs (concept sheets) → Claude models them in Blender → three.js game.**

## Goal
A 3D walkable slice of **Bangkok**: Rattanakosin island, the Chao Phraya River and the Thonburi bank around Wat Arun. Real streets and houses come from open map data (Claude builds them in code). Codex designs the **hero landmarks, characters and props** so Claude can model them in Blender.

## Style
- Hikari's own soft, warm, hand-drawn kawaii look (see `game/img/attr/`, `game/img/bg_trip_*`, the pet sprites).
- Stylized, not realistic. Rounded shapes, gentle bevels, warm pastel light, cosy.
- Mood words: calm, kind, golden evening, river breeze. No horror, no clutter.

## Deliverables
Put them in `docs/art/bkk3d/`, as PNG 2048 px on a plain light grey background. Each sheet is **model-ready**: orthographic views, consistent proportions and a hex colour swatch row.

### A. Characters in 3D: upgrade our own pets (most important)
The owner wants **all Hikari characters redesigned for 3D**, using the current 2D characters as the base.
- Keep who they are: name, species, colours and personality.
- Make them **as beautiful as possible**, with your best design work. Push the quality: appeal, silhouette, expressions, material feel.
- Do several rounds yourself and keep the best before you hand over.

**Cast**
- **Main pets:** Mew (grey/white cat), Pip (cream/tan puppy), Bunny (lop-eared rabbit), Hikari (light spirit).
- **Small friends:** bird, elephant, turtle.
- **Visitors:** the 11 cats and 6 dogs in `game/img/vcat_*` and `vdog_*` (one combined sheet is fine for these).

**For each main pet, deliver**
1. **Character bible (1 page):** personality in 3 words, what they love, how they comfort the player, voice/sound idea, and a signature pose.
2. **Turnaround:** front, side, back and 3/4 at the same scale. Use a neutral standing pose with legs slightly apart, which is rig-ready.
3. **Head detail:** eyes (big and glossy, with highlight shapes), nose, mouth, ears and fur patches, from front and side. Describe the **fur look**: soft and fluffy, in clumps or smooth, plus the length map: where fur is long and where it is short.
4. **Expressions sheet:** happy, sleepy, curious, content, shy, proud, comforting (gentle eyes).
5. **Proportions:** chibi head-to-body about 1:1, height in head units, a silhouette test, and a scale next to the other pets.
6. **Colour and material swatches:** 6–8 hex colours, plus notes on how the fur and eyes catch the light at golden hour and at night.
7. **Skills sheet (new):** each pet's abilities in the game, with one key pose per skill. Abilities must be gentle and wellness-friendly, not fighting or competing. Ideas to develop and improve:
   - Mew: finds hidden cosy spots, gentle purr that starts the breathing rest, climbs to viewpoints.
   - Pip: sniffs out collectibles and souvenirs, fetches, leads the way on walks.
   - Bunny: hops over small gaps, finds flowers and herbs, calm-listening ears.
   - Hikari: glows to light dark paths and lanterns, floats over water, carries messages.
   - Shared: walk, run, swim or paddle in the long-tail boat, sit, sleep, wave, take a photo pose, greet animals.
8. **Animation list:** the movement for each skill and each everyday action (idle, walk, run, sit, sleep, happy jump, paddle, swim). Add short notes on timing and feel, e.g. "slow, soft landing".
9. **Outfits and accessories:** at least 3 per pet, including one Thai outfit. Make the existing accessory items (`game/img/acc_*`) into 3D designs. Soft fabric, no logos.
10. **Growth and variants:** how a pet looks as it grows closer to the player, through small visual changes such as a scarf, glow or flower, with no stats pressure.

### B. Hero landmarks (our own stylized interpretation; true to the real place's main shapes)
1. **Wat Arun:** central prang plus 4 satellite prangs, terraces and stairs, mondops, the porcelain flower mosaic pattern. Include a front elevation, side elevation, top plan with rough proportions, and a detail sheet (mosaic tiles, bands, the top trident).
2. **Wat Phra Kaew / Grand Palace edge:** gilded chedi, the ubosot roof tiers with chofa and naga, and a palace roofline. Elevations plus a detail sheet.
3. **Tha Tien pier and ferry:** pier pavilion, cross-river ferry, long-tail boat.

### C. Props kit (one sheet, many small items, each in front and side view)
Street lamp, riverside railing, bench, food cart, tuk-tuk (generic, no brand), frangipani tree, rain tree, banana plant, potted plants, spirit house, lantern strings, krathong, pigeons, soi dog, temple cat.

### D. Mood boards (3 key frames, our own composition)
River at golden hour with Wat Arun · Rattanakosin street in the evening with lamps · Night with soft lights on the water.

## Rules
- Original art only. No photos, no Google imagery, no copying of any game, film or brand.
- Every sheet has a scale reference: a character standing next to the object.
- Add a short `docs/art/bkk3d/README.md` listing each sheet, and say which tool made the art.
- Work on branch `codex/bkk3d-concepts` and open a Pull Request. Do not merge.
- Do not touch game code, `safety.js`, chat files or the save format.
