import * as THREE from 'three';
import { VfxViewportController, VfxEventCallbacks } from './components/VfxViewportController';
import { parseVfxJson, resolveChainedVfxState } from './engine/vfxImport';
import { createInitialVfxState, applyVfxPreset, VFX_PRESET_DEFINITIONS } from './engine/vfxPresets';
import { createInitialProjectState } from './engine/presets';
import type { ParticleProjectState } from './types/particle';
import type { VfxProjectState, VfxSpawnTarget } from './types/vfx';
import type { ColliderBox } from './engine/particleKinematics';

export const MC_TO_WOM_SCALE = 0.65;

export interface ColorRampPreset {
  id: string;
  label: string;
  color1: string; // Primary
  color2: string; // Secondary
  color3: string; // Accent
}

export const COLOR_RAMP_PRESETS: ColorRampPreset[] = [
  { id: 'lightblue', label: 'Lightblue', color1: '#38bdf8', color2: '#0284c7', color3: '#e0f2fe' },
  { id: 'hydro_blue', label: 'Hydro Blue', color1: '#0ea5e9', color2: '#1d4ed8', color3: '#bae6fd' },
  { id: 'navy_blue', label: 'Navy Blue', color1: '#1e3a8a', color2: '#0b1437', color3: '#60a5fa' },
  { id: 'black', label: 'Black', color1: '#18181b', color2: '#050507', color3: '#52525b' },
  { id: 'black_red', label: 'Black Red', color1: '#991b1b', color2: '#090507', color3: '#ef4444' },
  { id: 'black_purple', label: 'Black Purple', color1: '#4c1d95', color2: '#09050f', color3: '#a855f7' },
  { id: 'purple', label: 'Purple', color1: '#a855f7', color2: '#581c87', color3: '#f3e8ff' },
  { id: 'pink', label: 'Pink', color1: '#ec4899', color2: '#9d174d', color3: '#fbcfe8' },
  { id: 'orange', label: 'Orange', color1: '#f97316', color2: '#c2410c', color3: '#fed7aa' },
  { id: 'yellow', label: 'Yellow', color1: '#eab308', color2: '#a16207', color3: '#fef08a' },
  { id: 'white', label: 'White', color1: '#f8fafc', color2: '#cbd5e1', color3: '#ffffff' },
  { id: 'green', label: 'Green', color1: '#22c55e', color2: '#15803d', color3: '#bbf7d0' },
  { id: 'dark_green', label: 'Dark Green', color1: '#166534', color2: '#052e16', color3: '#4ade80' },
  { id: 'forest_green', label: 'Forest Green', color1: '#15803d', color2: '#052e16', color3: '#86efac' },
  { id: 'red', label: 'Red', color1: '#ef4444', color2: '#7f1d1d', color3: '#fecaca' },
  { id: 'brown', label: 'Brown', color1: '#92400e', color2: '#3b1a07', color3: '#f59e0b' },
];

export interface WomVfxOverrides {
  color1?: string;
  color2?: string;
  color3?: string;
  scaleX?: number;
  scaleY?: number;
  direction?: number; // 1 = +X (right), -1 = -X (left)
  mcToWomScale?: number;
  anchorMode?: 'world' | 'editor';
  customColliders?: { blocks: ColliderBox[]; entities: ColliderBox[] };
}

export function cloneVfxState(state: VfxProjectState): VfxProjectState {
  return JSON.parse(JSON.stringify(state)) as VfxProjectState;
}

export function applyColorRampToVfxState(
  state: VfxProjectState,
  color1?: string,
  color2?: string,
  color3?: string,
  recursive = true
): VfxProjectState {
  if (color1) state.shader.primaryColor = color1;
  if (color2) state.shader.secondaryColor = color2;
  if (color3) state.shader.accentColor = color3;

  if (recursive && state.events) {
    const slots = ['atStart', 'atImpact', 'atPeak', 'atEnd'] as const;
    for (const slot of slots) {
      const cfg = state.events[slot]?.spawnVfx?.importedConfig;
      if (cfg) {
        applyColorRampToVfxState(cfg, color1, color2, color3, true);
      }
    }
  }
  return state;
}

export class WomVfxInstance {
  public readonly controller: VfxViewportController;
  public readonly rootGroup: THREE.Group;
  public state: VfxProjectState;
  public envState: ParticleProjectState & {
    customColliders?: { blocks: ColliderBox[]; entities: ColliderBox[] };
  };
  private direction = 1;
  private mcToWomScale = MC_TO_WOM_SCALE;
  private scaleX = 1.0;
  private scaleY = 1.0;
  private anchorMode: 'world' | 'editor' = 'world';
  private baseOffsetY: number;

  constructor(
    scene: THREE.Scene,
    vfxJsonOrState: string | Record<string, unknown> | VfxProjectState,
    overrides: WomVfxOverrides = {}
  ) {
    this.controller = new VfxViewportController(scene);
    this.rootGroup = this.controller.rootGroup;

    if (
      typeof vfxJsonOrState === 'object' &&
      vfxJsonOrState !== null &&
      'shape' in vfxJsonOrState &&
      'shader' in vfxJsonOrState &&
      !('blockstorm_vfx' in vfxJsonOrState)
    ) {
      this.state = cloneVfxState(vfxJsonOrState as VfxProjectState);
    } else {
      this.state = parseVfxJson(vfxJsonOrState as string | Record<string, unknown>);
    }

    this.baseOffsetY = this.state.directional.offsetY;
    this.envState = createInitialProjectState();
    this.envState.blockEnvironment = 'ground';
    this.envState.mobEntity = 'none';
    this.envState.location.followGizmo = false;
    this.envState.location.rotX = 0;
    this.envState.location.rotY = 0;
    this.envState.location.rotZ = 0;

    this.applyOverrides(overrides);
  }

  public applyOverrides(overrides: WomVfxOverrides = {}) {
    if (overrides.color1 || overrides.color2 || overrides.color3) {
      applyColorRampToVfxState(
        this.state,
        overrides.color1,
        overrides.color2,
        overrides.color3,
        true
      );
    }
    if (typeof overrides.scaleX === 'number' && Number.isFinite(overrides.scaleX)) {
      this.scaleX = Math.max(0.1, overrides.scaleX);
    }
    if (typeof overrides.scaleY === 'number' && Number.isFinite(overrides.scaleY)) {
      this.scaleY = Math.max(0.1, overrides.scaleY);
    }
    if (typeof overrides.direction === 'number') {
      this.direction = overrides.direction < 0 ? -1 : 1;
    }
    if (typeof overrides.mcToWomScale === 'number' && Number.isFinite(overrides.mcToWomScale)) {
      this.mcToWomScale = overrides.mcToWomScale;
    }
    if (overrides.anchorMode) {
      this.anchorMode = overrides.anchorMode;
    }
    if (overrides.customColliders) {
      this.envState.customColliders = overrides.customColliders;
    } else if (this.anchorMode === 'world' && !this.envState.customColliders) {
      this.envState.customColliders = { blocks: [], entities: [] };
    }

    // Center world-mode VFX vertically around WOM entity origin instead of MC's +1.5 eye height.
    // VfxViewportController already subtracts 1.5 from offsetY when ground-snapping is active.
    const usesGroundSnap =
      this.state.collision.snapToGround || this.state.directional.aimMode === 'ground_projected';
    if (this.anchorMode === 'world' && !usesGroundSnap) {
      this.state.directional.offsetY = this.baseOffsetY - 1.5;
    } else {
      this.state.directional.offsetY = this.baseOffsetY;
    }

    // Re-scale MC block space -> WOM block space * user X/Y stretch
    const sx = this.mcToWomScale * this.scaleX;
    const sy = this.mcToWomScale * this.scaleY;
    this.rootGroup.scale.set(sx, sy, sx);

    // Align Blockstorm +Z forward axis with WOM horizontal ±X axis
    this.rootGroup.rotation.y = this.direction === 1 ? Math.PI / 2 : -Math.PI / 2;
  }

  public setWorldPosition(x: number, y: number, z: number) {
    this.rootGroup.position.set(x, y, z);
  }

  public setDirection(dir: number) {
    this.direction = dir < 0 ? -1 : 1;
    this.rootGroup.rotation.y = this.direction === 1 ? Math.PI / 2 : -Math.PI / 2;
  }

  public setColliders(blocks: ColliderBox[], entities: ColliderBox[]) {
    this.envState.customColliders = { blocks, entities };
  }

  public resetCycle() {
    this.controller.resetCycle();
  }

  public step(
    dt: number,
    isPlaying: boolean,
    playbackMode: 'loop' | 'once',
    callbacks: VfxEventCallbacks = {}
  ): boolean {
    return this.controller.step(dt, isPlaying, playbackMode, this.state, this.envState, callbacks);
  }

  public dispose(scene?: THREE.Scene) {
    const parent = scene || this.rootGroup.parent;
    if (parent) {
      parent.remove(this.rootGroup);
    }
    this.controller.dispose();
  }
}

export function resolveChainedTarget(
  target: VfxSpawnTarget | undefined,
  library?: Record<string, VfxProjectState>
): VfxProjectState | null {
  return resolveChainedVfxState(target, library);
}

export function getBuiltinPresetList(): string[] {
  return Object.keys(VFX_PRESET_DEFINITIONS);
}

export function createPresetState(presetName: keyof typeof VFX_PRESET_DEFINITIONS): VfxProjectState {
  return applyVfxPreset(createInitialVfxState(), presetName);
}

export {
  parseVfxJson,
  createInitialVfxState,
  applyVfxPreset,
  VfxViewportController,
};

const BlockstormRuntime = {
  MC_TO_WOM_SCALE,
  COLOR_RAMP_PRESETS,
  cloneVfxState,
  applyColorRampToVfxState,
  WomVfxInstance,
  resolveChainedTarget,
  getBuiltinPresetList,
  createPresetState,
  parseVfxJson,
  createInitialVfxState,
  applyVfxPreset,
  VfxViewportController,
};

if (typeof globalThis !== 'undefined') {
  (globalThis as unknown as { BlockstormRuntime: typeof BlockstormRuntime }).BlockstormRuntime =
    BlockstormRuntime;
}

