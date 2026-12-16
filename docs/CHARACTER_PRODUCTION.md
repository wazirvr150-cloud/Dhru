# Dhruvendra Character Production — Milestone 01

## Milestone scope

This first pass is limited to Dhruvendra's existing procedural character rig and the prince outfit. It does not modify NPC designs, chapter environments, combat timing, player scale, weapon attachment points, or story logic.

## Visual identity

- **Silhouette:** young Indian prince / wandering seeker; athletic but not heavily armoured.
- **Prince palette:** ivory primary garments, deep crimson mantle, antique gold metalwork, ruby accents.
- **Signature details:** royal circlet, understated peacock-feather crest, forehead tilak, five-petal lotus chest insignia.
- **Material intent:** matte woven cloth, slightly rough leather, polished but restrained gold, translucent/reflective gem accents.
- **Continuity:** traveler and awakened outfit palettes remain distinct; shared body scale and animation pivots remain unchanged.

## Implemented in this pass

- Increased tessellation on torso, limbs, robe and tunic procedural lathe geometries.
- Increased facial mesh resolution and added eye catchlights.
- Added prince-only chest lotus insignia with gold petal details and ruby centre.
- Refined the royal circlet with secondary band details, side stones and peacock-feather accent.
- Added a restrained forehead tilak and gold/ruby details to the belt and forearm cuffs.
- Added gold edge piping to the prince cloak panels.
- Preserved existing character ID, animation state, weapon, camera and collision interfaces.

## Follow-up procedural fabric pass — 16 December 2026

- Added a shared radial-pleat deformation pass to robe and tunic skirt meshes so folds read in the silhouette and catch studio lighting.
- Increased skirt radial subdivisions to support the fold profile without adding per-frame geometry work.
- Added a restrained antique-gold hem ring to Dhruvendra's prince outfit for costume continuity.
- Pleat geometry is generated once in the existing shared geometry cache; animation updates do not recalculate the cloth mesh.

## Not yet complete

The game still uses the original procedural Three.js character geometry. This is a visual identity / silhouette refinement, not a professionally sculpted production GLB, mocap animation set, facial rig, or photoreal PBR asset. No third-party character model has been added in this milestone. A generic superhero asset was rejected as a poor art-direction match for the prince.

## Production GLB acceptance gate

Before replacing the procedural fallback, a final Dhruvendra model must:
1. Be supplied as a redistributable and correctly licensed GLB.
2. Match the game's 1-unit/metre, Y-up, forward +Z convention.
3. Include a tested humanoid skeleton and skin weights.
4. Support idle, walk, run, sprint, jump, fall, land, combat and story-specific animation states.
5. Preserve weapon grip alignment and foot contact.
6. Fit prince, traveler and awakened costume continuity (separate mesh variants or modular outfit parts).
7. Be tested in the actual game camera and every relevant chapter outfit.

## Validation

The branch must pass `bun install --frozen-lockfile`, `bun run lint`, and `bun run build` before this milestone is considered merge-ready. In-engine visual review remains a separate requirement because compilation alone cannot validate character appearance or animation quality.
