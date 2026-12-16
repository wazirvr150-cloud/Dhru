# Dhruvendra AAA Upgrade – Repository Audit

Repository: `wazirvr150-cloud/Dhru`
Target branch: `chore/aaa-quality-upgrades`
Base: `main`

## Confirmed project structure

- React + TypeScript + Vite application.
- Three.js / React Three Fiber renderer.
- Rapier physics through `@react-three/rapier`.
- Zustand game state.
- Nine story chapters represented by separate realm components.
- Character system has procedural rigs and an optional GLB manifest loader.
- Audio system synthesizes musical motifs and sound effects with Web Audio.
- `bun.lock` is committed and should be used for reproducible installs.

## Confirmed asset limitation

`public/models/manifest.json` currently has all 12 character GLB slots set to `null`, and all 4 prop slots set to `null`. The game therefore uses its procedural character/prop fallbacks. The repository does not currently contain a production library of authored character GLBs in the inspected model folder. A code-only change cannot create professional sculpted meshes, motion-captured animation, or authored cinematic audio.

## Code issues corrected in this branch

- `GltfModelSlot` now clears a previous cloned model and stale animation actions when the slot key changes.
- Missing requested animation clips no longer fall through to an arbitrary first clip (which could be an attack or other inappropriate animation); the loader only uses a named idle clip as a fallback.
- The third-person camera ray now excludes the player's own Rapier rigid body, allowing the query to detect walls behind the character collider. The camera also applies a minimum clearance when an obstacle is very close.

## Dependency and build verification

The package manifest already declares the core project dependencies, and `bun.lock` is present. A GitHub Actions workflow is added to run:

1. `bun install --frozen-lockfile`
2. `bun run lint` (TypeScript no-emit check)
3. `bun run build` (Vite production build)

The local execution sandbox could not resolve `registry.npmjs.org` (DNS `EAI_AGAIN`), so no successful local dependency installation or local production build is claimed. The workflow must complete on GitHub Actions before those checks can be reported as passing.

## Remaining AAA production work

- Supply and integrate licensed, rigged GLB characters and props.
- Supply authored environment kits / hero assets and high-quality PBR texture sets.
- Add a tested named animation library and facial animation.
- Replace/augment procedural Web Audio motifs with original recorded or generated soundtrack assets.
- Run browser-based scene, camera, combat, physics, and performance QA across chapters.

## Safety and delivery

All edits are on `chore/aaa-quality-upgrades`. The `main` branch is not modified by this work.
