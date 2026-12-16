// High-frequency mutable input & combat runtime store so 60fps Rapier physics,
// input buffering, parry windows, and camera updates never trigger React re-renders.

export type PlayerAnimState =
  | 'idle'
  | 'walk'
  | 'run'
  | 'sprint'
  | 'jump'
  | 'fall'
  | 'land'
  | 'attack1'
  | 'attack2'
  | 'attackHeavy'
  | 'block'
  | 'parry'
  | 'dodge'
  | 'hit'
  | 'stagger'
  | 'kneel'
  | 'surrender'
  | 'playFlute';

export type AttackKind = 'light1' | 'light2' | 'heavy';

export interface InputState {
  forward: boolean;
  backward: boolean;
  left: boolean;
  right: boolean;
  sprint: boolean;
  jumpPressed: boolean;
  interactPressed: boolean;
  attackPressed: boolean;
  heavyAttackPressed: boolean; // Shift+Click / E-combat / KeyR
  blockHeld: boolean;
  blockJustPressed: boolean;
  specialPressed: boolean; // Q: Dodge / Relic / Surrender
  lockOnPressed: boolean; // Tab / Middle Mouse
  // Mouse / camera deltas
  yawDelta: number;
  pitchDelta: number;
  zoomDelta: number;
  pointerLocked: boolean;
  draggingCamera: boolean;
  // Mobile touch analog vector (-1..1)
  touchMoveX: number;
  touchMoveY: number;
}

export const inputState: InputState = {
  forward: false,
  backward: false,
  left: false,
  right: false,
  sprint: false,
  jumpPressed: false,
  interactPressed: false,
  attackPressed: false,
  heavyAttackPressed: false,
  blockHeld: false,
  blockJustPressed: false,
  specialPressed: false,
  lockOnPressed: false,
  yawDelta: 0,
  pitchDelta: 0,
  zoomDelta: 0,
  pointerLocked: false,
  draggingCamera: false,
  touchMoveX: 0,
  touchMoveY: 0,
};

// Shared mutable world position for player, combat & camera without Zustand overhead every frame
export const playerRuntime = {
  position: { x: 0, y: 1, z: 0 },
  velocity: { x: 0, y: 0, z: 0 },
  yaw: 0,
  cameraYaw: 0,
  cameraPitch: 0.35,
  cameraDistance: 6.2,
  grounded: true,
  wasGrounded: true,
  coyoteTimer: 0,
  landSquishTimer: 0,
  animState: 'idle' as PlayerAnimState,
  // Combat & buffering
  attackCooldown: 0,
  attackWindowTimer: 0,
  attackHitboxActive: false,
  attackKind: 'light1' as AttackKind,
  attackSwingId: 0,
  comboStep: 0,
  comboResetTimer: 0,
  // Input buffers (~180ms forgiveness)
  attackBufferTimer: 0,
  heavyBufferTimer: 0,
  dodgeBufferTimer: 0,
  jumpBufferTimer: 0,
  // Defense & timed parry
  parryWindowTimer: 0,
  parryCooldownTimer: 0,
  parrySuccessTimer: 0,
  dodgeTimer: 0,
  hitFlashTimer: 0,
  hitStopTimer: 0,
  invulnerableTimer: 0,
  // Lock-on target tracking
  lockOnActive: false,
  lockOnTargetAvailable: false,
  lockOnTargetPos: { x: 0, y: 1.2, z: 0 },
  // VFX burst event counter
  sparkEventId: 0,
  sparkEventPos: { x: 0, y: 1.1, z: 0 },
  sparkEventKind: 'hit' as 'hit' | 'parry' | 'ember',
  // Environment forces
  windForceX: 0,
  stealthCrouching: false,
  detectedByGuard: false,
  respawnPoint: { x: 0, y: 1.5, z: 0 },
};

export function triggerSparkBurst(x: number, y: number, z: number, kind: 'hit' | 'parry' | 'ember') {
  playerRuntime.sparkEventId += 1;
  playerRuntime.sparkEventPos.x = x;
  playerRuntime.sparkEventPos.y = y;
  playerRuntime.sparkEventPos.z = z;
  playerRuntime.sparkEventKind = kind;
}

export function resetPlayerRuntime(x: number, y: number, z: number, yaw = 0) {
  playerRuntime.position.x = x;
  playerRuntime.position.y = y;
  playerRuntime.position.z = z;
  playerRuntime.velocity.x = 0;
  playerRuntime.velocity.y = 0;
  playerRuntime.velocity.z = 0;
  playerRuntime.yaw = yaw;
  playerRuntime.cameraYaw = yaw;
  playerRuntime.cameraPitch = 0.32;
  playerRuntime.grounded = true;
  playerRuntime.wasGrounded = true;
  playerRuntime.coyoteTimer = 0;
  playerRuntime.landSquishTimer = 0;
  playerRuntime.animState = 'idle';
  playerRuntime.attackCooldown = 0;
  playerRuntime.attackWindowTimer = 0;
  playerRuntime.attackHitboxActive = false;
  playerRuntime.attackKind = 'light1';
  playerRuntime.attackSwingId = 0;
  playerRuntime.comboStep = 0;
  playerRuntime.comboResetTimer = 0;
  playerRuntime.attackBufferTimer = 0;
  playerRuntime.heavyBufferTimer = 0;
  playerRuntime.dodgeBufferTimer = 0;
  playerRuntime.jumpBufferTimer = 0;
  playerRuntime.parryWindowTimer = 0;
  playerRuntime.parryCooldownTimer = 0;
  playerRuntime.parrySuccessTimer = 0;
  playerRuntime.dodgeTimer = 0;
  playerRuntime.hitFlashTimer = 0;
  playerRuntime.hitStopTimer = 0;
  playerRuntime.invulnerableTimer = 0;
  playerRuntime.lockOnActive = false;
  playerRuntime.lockOnTargetAvailable = false;
  playerRuntime.windForceX = 0;
  playerRuntime.detectedByGuard = false;
  playerRuntime.respawnPoint = { x, y: y + 0.5, z };
}


// Clear every held control when the browser loses focus or the document is
// backgrounded. This prevents stuck movement, attacks, camera drag and touch
// input when the browser does not deliver matching keyup/mouseup events.
export function resetInputState() {
  inputState.forward = false;
  inputState.backward = false;
  inputState.left = false;
  inputState.right = false;
  inputState.sprint = false;
  inputState.jumpPressed = false;
  inputState.interactPressed = false;
  inputState.attackPressed = false;
  inputState.heavyAttackPressed = false;
  inputState.blockHeld = false;
  inputState.blockJustPressed = false;
  inputState.specialPressed = false;
  inputState.lockOnPressed = false;
  inputState.yawDelta = 0;
  inputState.pitchDelta = 0;
  inputState.zoomDelta = 0;
  inputState.pointerLocked = false;
  inputState.draggingCamera = false;
  inputState.touchMoveX = 0;
  inputState.touchMoveY = 0;
}
