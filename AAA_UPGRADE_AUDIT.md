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

Two live browser sessions against the public Render site produced inconsistent results, so the renderer is not considered stable yet:

- The first session initialized WebGL 2 at 914 × 554 and observed approximately 61 reported frames per second for the bare R3F and environment-hook tests, and approximately 17 for the procedural character preview. The title screen displayed a 3D character, circular arena, and particles.
- After the latest merge, the menu's stable IDs and the fourth post-processing diagnostic mode were present on the live site.
- In the second session, selecting the post-processing diagnostic immediately displayed the renderer-recovery overlay. Subsequent bare and procedural-character modes in that same session showed blank output.
- The same second session reached both the prologue and Chapter 01 via the new menu identifiers, but neither scene showed visible 3D world geometry.
- Because the two sessions disagree, these results are recorded as a reproducible-risk signal rather than proof that every device fails. Production rendering requires another fresh-session browser pass after the mitigation below.

Production mitigation in this follow-up branch:
- Removed EffectComposer / UnrealBloomPass from the normal gameplay canvas. High/ultra presets no longer activate this unverified renderer path.
- Kept post-processing available only on the isolated renderer diagnostics page.
- Reused the same diagnostic WebGL canvas when switching test layers instead of remounting it for every selection, reducing unnecessary WebGL context creation/disposal.

## Current production gates

- Populate the 12 character and 4 prop slots with licensed, production-ready GLB assets, then verify each model and its animation coverage in the review studio.
- Add authored environment and material assets where procedural geometry is currently being used as hero art.
- Run a full chapter-by-chapter gameplay pass, including puzzles, combat, checkpoints, transitions, and save/continue.
- Profile the procedural character at realistic gameplay scale on representative low-, mid-, and high-tier devices.
- Verify post-processing independently before treating the high/ultra graphics presets as fully validated.
- Verify that the latest `main` commit is actually deployed by Render; repository configuration and GitHub CI success alone do not prove that a live deployment has completed.


## WebGL capability and recovery hardening – December 16, 2026

- The software-GPU detector now probes WebGL 2 specifically. Three.js `WebGLRenderer` has required WebGL 2 since r163, so a WebGL 1-only context is not treated as renderer support.
- The main game provides a clear fallback when a WebGL 2 renderer cannot be initialized instead of leaving the scene area blank.
- The active game canvas reports context loss and restoration. A recoverable interruption displays a reload action while retaining browser-local save data.
- The diagnostics page reports a WebGL 2 preflight result separately from successful R3F renderer creation, making capability and renderer initialization failures easier to distinguish.

These changes improve detection and failure handling; they do not emulate 3D rendering on devices or browser sessions where WebGL 2 is unavailable.
