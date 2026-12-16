# Character and Prop GLB Asset Slots

*Dhruvendra: The Treasure Seeker* uses built-in procedural character rigs and scene geometry by default. Optional authored GLB assets can replace individual character slots when supplied and registered below.

## Adding a character model

1. Place a licensed .glb file in public/models/.
2. Register its public path in public/models/manifest.json, for example:
   {
     "characters": {
       "dhruvendra_prince": "/models/dhruvendra_prince.glb"
     }
   }
3. Use a rigged skeletal model with Y-up orientation, approximately 1 unit = 1 metre, feet at y = 0, and the character facing +Z.
4. Include embedded animation clips where available. The runtime searches case-insensitively for these animation names/aliases:

   - Locomotion: Idle, Walk, Run, Sprint, Jump, Fall, Land
   - Combat: Attack1, Attack2, AttackHeavy, Block, Parry, Dodge, Hit, Stagger
   - Narrative: Kneel, Surrender, PlayFlute

If a manifest slot is null, or the registered model cannot be loaded, the corresponding procedural fallback remains visible. If a requested animation clip is unavailable, the runtime uses a named Idle clip when present; it does not start an unrelated animation.

## Current asset status

The checked-in manifest.json intentionally leaves the character and prop slots empty. No production character GLB files are bundled in this repository at this time. Replace the procedural fallbacks with appropriately licensed and tested assets as they become available.
