# Dhruvendra Character Review Studio

## Launch

Start the Vite development server, then open:

`http://localhost:3000/?characterReview=1`

The query flag opens a dedicated character review studio. Remove the query string or use **Return to game** to return to the normal game menu.

## Review controls

- **Costume:** Prince, Traveler, Awakened.
- **Camera presets:** Front, 3/4, Profile, Back.
- **Orbit:** Drag to rotate the camera around the character.
- **Zoom:** Use the mouse wheel or trackpad.
- **Turntable:** Optional slow rotation for checking the silhouette.
- **Animation preview:** Idle, locomotion, combat and story gesture states.

## What the studio renders

The page renders the same `CharacterRig` used by the player controller. It does not use a separate art mockup or substitute character. This allows visual inspection of costume variants and the current procedural rig in a neutral studio-lighting setup.

## Review checklist

1. Check front, side and rear silhouette for each outfit.
2. Check head, shoulder, hand and foot proportions.
3. Inspect the circlet, tilak, lotus insignia, cloak trim and bracers.
4. Preview idle, movement, attack, block/parry and story poses.
5. Check weapon placement and cloth/weapon intersections.
6. Record visual issues before the next character-code change.

## Current asset status

The studio currently displays the procedural character rig. The review page is not evidence of a professional authored GLB, motion-captured animation library or final production materials. Those remain later asset-production requirements.
