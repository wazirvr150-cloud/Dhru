# Dhruvendra AAA Upgrade – Repository Audit

Repository: `wazirvr150-cloud/Dhru`
Current target branch: `main`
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

## Stability improvements already merged to main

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

The stability work listed above is already present on `main`. Follow-up quality changes are developed on short-lived pull-request branches and merged after CI checks pass.
## 90% production target – measurable work packages

The 90% figure is a target for perceived presentation quality, not a guarantee or an industry certification. It requires authored assets and human playtesting in addition to code changes.

### Character acceptance gate

- Every hero / speaking NPC has a licensed, rigged GLB with a consistent scale and forward axis.
- Character GLBs contain a skinned mesh, a non-empty skeleton, and animation clips. The runtime now rejects assets that fail these checks and keeps the procedural fallback visible.
- Required animation coverage: idle, walk, run, sprint, jump/fall/land, light/heavy attacks, block/parry/dodge, hit/stagger, and story-specific gestures where relevant.
- Check skin weights, root orientation, foot contact, clip loop seams, weapon grip, facial rig and LODs in-engine.

### Environment acceptance gate

- Each chapter receives one authored hero vista, a coherent modular environment kit, PBR material set, readable navigation landmarks, and atmospheric VFX.
- Avoid repeating obvious procedural primitives as hero architecture; reserve them for background dressing and collision proxies.
- Validate light/shadow quality and exposure at gameplay camera height, not only in editor screenshots.

### Performance and gameplay acceptance gate

- Profile low / medium / high presets on representative integrated and discrete GPUs.
- Target stable frame pacing (not only peak FPS), no repeated shader compilation stalls during a chapter, no memory growth across chapter transitions, and no console errors.
- Playtest every chapter from a fresh save and a continued save; verify checkpoints, puzzle completion, boss states, and ending progression.
- Capture before/after screenshots and short gameplay recordings from the same camera positions for visual comparison.

### Honest current status

The new GLB validator improves reliability but does not increase visual fidelity by itself. With the current manifest empty, the character system still uses procedural fallbacks. Reaching the target depends on importing and reviewing the actual licensed art assets and on repeatable in-game visual QA.


## Runtime resilience improvements

- Browser blur and hidden-tab transitions clear all held keyboard, mouse, pointer-lock, and touch controls to prevent stuck movement or combat input.
- Browser backgrounding suspends the Web Audio context. Audio resumes through the next explicit user gesture, following browser autoplay restrictions.
- Keyboard shortcuts are ignored while a user is interacting with form controls or focused buttons, except Escape.
- A React error boundary now isolates renderer failures and provides retry / page reload recovery actions while preserving browser-local saves.

These changes improve stability and recoverability; they do not substitute for browser/device playtesting.


## Sound and VFX findings

- Realm changes now fade the previous procedural drone and ambient layer before stopping their nodes, avoiding abrupt music/ambience cut-offs.
- Combat spark position buffers are uploaded only while the burst is active and on the final expiration frame; they no longer send an unchanged buffer to the GPU indefinitely after the first combat hit.
- Dialogue currently triggers a short emotional audio cue. It does not yet contain recorded character voice performances or lip-synced dialogue. Add licensed/commissioned voice assets before marking the voice-acting pillar complete.


## Latest browser QA – December 16, 2026

A live browser smoke test was run against the deployed public site:

- WebGL 2 initialized on the diagnostics page at a 914 × 554 canvas size.
- Bare React Three Fiber rendering sustained approximately 61 reported frames per second during the observation window.
- The procedural character preview rendered at approximately 17 reported frames per second; this is a reason to profile character complexity on target hardware rather than assume a universal performance level.
- The environment hook test rendered at approximately 61 reported frames per second. The production environment hook is currently a no-op because image-based lighting remains disabled.
- The public title screen displayed the 3D character, circular arena, and particle effects.
- No persistent renderer-recovery overlay or visible console error was observed during this run.
- The run did not reach the prologue or Chapter 01. The menu actions did not yet expose stable DOM identifiers for browser automation, so gameplay-scene verification remains open.

The follow-up quality branch adds stable accessible identifiers to the menu actions and adds a dedicated post-processing isolation mode to `?rendererDiagnostic=1`. The new post-processing mode still needs a browser run after deployment.

## Current production gates

- Populate the 12 character and 4 prop slots with licensed, production-ready GLB assets, then verify each model and its animation coverage in the review studio.
- Add authored environment and material assets where procedural geometry is currently being used as hero art.
- Run a full chapter-by-chapter gameplay pass, including puzzles, combat, checkpoints, transitions, and save/continue.
- Profile the procedural character at realistic gameplay scale on representative low-, mid-, and high-tier devices.
- Verify post-processing independently before treating the high/ultra graphics presets as fully validated.
- Verify that the latest `main` commit is actually deployed by Render; repository configuration and GitHub CI success alone do not prove that a live deployment has completed.
