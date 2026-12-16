# Optional AAA GLTF / GLB Asset Slots

*Dhruvendra: The Treasure Seeker* ships with high-detail sculpted procedural character rigs, facial animation, layered cloth physics, and procedural PBR materials so the entire 9-chapter adventure plays cleanly offline with zero missing-asset errors.

To plug in custom sculpted & rigged `.glb` assets:

1. Place `.glb` files (Draco or standard GLB, Y-up, 1 unit = 1 meter, feet resting at `y = 0`, facing `+Z`) into `public/models/`.
2. Register the file URL inside `public/models/manifest.json` (for example, `"dhruvendra_prince": "/models/dhruvendra_prince.glb"`).
3. Include standard embedded animation clips for automatic `AnimationMixer` crossfade blending:
   - Locomotion: `Idle`, `Walk`, `Run`, `Sprint`, `Jump`, `Fall`, `Land`
   - Combat: `Attack1`, `Attack2`, `AttackHeavy`, `Block`, `Parry`, `Dodge`, `Hit`, `Stagger`
   - Narrative: `Kneel`, `Surrender`, `PlayFlute`

When a slot is `null` in `manifest.json`, the game seamlessly renders its upgraded sculpted procedural rig without attempting network requests.
