# Hikari v35 · Bangkok 3D concept sheets

Original concept art for the Rattanakosin / Chao Phraya / Wat Arun walkable slice, prepared for the Blender modeling hand-off. This is an **art-only** package: the PNGs are references, not production meshes, textures, rigs, maps or animation files.

## A · Characters

Each main-pet packet has a character bible, neutral same-scale turnaround (front/right/back/three-quarter), head and seven expression studies, gentle skills and animation list, three outfits including Thai attire plus cosmetic closeness variants, and a material/lighting supplement.

| Pet | Bible | Turnaround & proportion | Head & expressions | Skills & animation | Outfits & growth | Material |
|---|---|---|---|---|---|---|
| Mew | [01](mew-01-bible.png) | [02](mew-02-turnaround.png) | [03](mew-03-face-expressions.png) | [04](mew-04-skills-animation.png) | [05](mew-05-outfits-growth.png) | [06](mew-06-material.png) |
| Pip | [01](pip-01-bible.png) | [02](pip-02-turnaround.png) | [03](pip-03-face-expressions.png) | [04](pip-04-skills-animation.png) | [05](pip-05-outfits-growth.png) | [06](pip-06-material.png) |
| Bunny | [01](bunny-01-bible.png) | [02](bunny-02-turnaround.png) | [03](bunny-03-face-expressions.png) | [04](bunny-04-skills-animation.png) | [05](bunny-05-outfits-growth.png) | [06](bunny-06-material.png) |
| Hikari | [01](hikari-01-bible.png) | [02](hikari-02-turnaround.png) | [03](hikari-03-face-expressions.png) | [04](hikari-04-skills-animation.png) | [05](hikari-05-outfits-growth.png) | [06](hikari-06-material.png) |

- [Shared motion 1](shared-motion-1.png) · idle, walk, run, sit, sleep, happy jump.
- [Shared motion 2](shared-motion-2.png) · paddle, swim, wave, photo pose, greet animals.
- [Small friends](small-friends.png) · bird, elephant, turtle; front, right, back, 3/4.
- [Visitor cats](visitors-cats.png) · all eleven identities in the existing `vcat_*` sprites.
- [Visitor dogs](visitors-dogs.png) · all six identities in the existing `vdog_*` sprites.
- [Accessory atlas 1](accessory-atlas-1.png) and [accessory atlas 2](accessory-atlas-2.png) · 38 existing `acc_*` designs, detached front/right studies.

## B · Hero landmarks

- [Wat Arun elevations](wat-arun-elevations.png) · five-prang layout, terraces, stairs, mondops, front/right/3/4 and top plan.
- [Wat Arun details](wat-arun-details.png) · floral porcelain mosaic, tier bands, trident.
- [Wat Phra Kaew / palace edge elevations](palace-edge-elevations.png) · gilded chedi, tiered ubosot, palace roofline.
- [Palace edge details](palace-edge-details.png) · roof tier joint, chofa, naga.
- [Tha Tien pier and boats](tha-tien-pier-ferry.png) · pier pavilion, cross-river ferry, long-tail boat; front/end/top.

## C · Props

- [Riverside props](riverside-props.png) · street lamp, railing, bench, food cart, tuk-tuk, frangipani, rain tree, banana, pots, spirit house, lantern string, krathong, pigeon, soi dog, temple cat; front/right.

## D · Mood boards

- [Golden river](mood-golden-river.png) · Wat Arun across the river.
- [Evening street](mood-evening-street.png) · Rattanakosin walk with lamps.
- [Night water](mood-night-water.png) · lanterns and broken warm reflections.

## Design selection and modeling notes

**Art tools:** Blender 4.3.2, original procedurally constructed sculpt/blockout geometry, materials and orthographic renders; Inkscape 1.x for finished layout, typography, color chips and original mood-frame sky shapes. Existing Hikari sprites and `game/img/bg_trip_*` were inspected only for identity and art direction. No photographs, third-party game art, Google imagery, copied models or logos are embedded. The brief also refers to `game/img/attr/`; that directory was not present on the source branch.

Design rounds: (1) compact head/small eyes; (2) exaggerated eyes; (3) balanced proportions but separate face patches; (4) integrated markings, sculpted ears and calmer faces; (5) smoothed coat gradients, corrected fabric fit, verified sheet spacing and selected the final views. The first four studies were discarded rather than committed. Mood compositions were reviewed and street/night cameras revised for readable foregrounds and quiet lighting.

All sheets are square **2048 × 2048 PNG** on neutral light-grey sheet backgrounds; mood sheets contain a framed original scene. Colors are sRGB hex material starting points. The shared pet height targets (Mew 0.48 m, Pip 0.45 m, Bunny 0.44 m, Hikari 0.39 m including crown) are proposed visual scale references, not existing game constants. Architecture and prop forms are stylized relative proportions for modeling, not measured surveys; large landmarks use an enlarged pet-scale inset for readability. Head/body masses target a chibi ~1:1 split; Hikari is a continuous hovering orb. Fur lengths, material roughness, glow and movement timings are art-direction targets to tune in the production rig. Outfits and coat markings are concept approximations; Claude should refine topology, seams, skinning, ear/tail clearance and material texture, then test performance in three.js.
