import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const THREE = require('three');

const ROOT = process.cwd();

function loadBlockstormRuntimeInVm() {
  const runtimePath = path.join(ROOT, 'Warriors_Of_Multiverse', 'blockstorm_vfx_runtime.js');
  const runtimeCode = fs.readFileSync(runtimePath, 'utf8');
  const sandbox = {
    THREE,
    console,
    Math,
    Date,
    setTimeout,
    clearTimeout,
    performance,
    window: {},
    globalThis: null,
  };
  sandbox.globalThis = sandbox;
  sandbox.self = sandbox;
  vm.runInNewContext(runtimeCode, sandbox, { filename: 'blockstorm_vfx_runtime.js' });
  return sandbox.BlockstormRuntime;
}

test('Thunder Dome JSON parses and spawns crackling arc dome in BlockstormRuntime', () => {
  const BlockstormRuntime = loadBlockstormRuntimeInVm();
  assert.ok(BlockstormRuntime, 'BlockstormRuntime should expose on global scope');

  const thunderJsonPath = path.join(ROOT, 'public', 'assets', 'aistudio', 'thunder_dome.vfx_e1b3a356.json');
  const rawJson = JSON.parse(fs.readFileSync(thunderJsonPath, 'utf8'));

  const parsed = BlockstormRuntime.parseVfxJson(rawJson, { fallbackFilename: 'thunder_dome.vfx.json' });
  assert.equal(parsed.preset, 'Thunder Dome');
  assert.equal(parsed.archetype, 'thunder_dome');
  assert.equal(parsed.collision.snapToGround, true);

  const scene = new THREE.Scene();
  const inst = new BlockstormRuntime.WomVfxInstance(scene, rawJson, {
    anchorMode: 'world',
    direction: 1,
    scaleX: 1,
    scaleY: 1,
  });

  // Verify ground-snap offsetY wasn't double-subtracted by -1.5 in WomVfxInstance.applyOverrides
  assert.equal(inst.state.directional.offsetY, 1);

  inst.setWorldPosition(0, 0, 0);
  const completed1 = inst.step(0.016, true, 'once');
  const completed2 = inst.step(0.05, true, 'once');

  const group = inst.controller.effectGroup;
  assert.equal(group.visible, true);
  assert.equal(group.children.length, 3, 'Thunder Dome should render baseRing + arcsA + arcsB');
  const firstUniforms = group.children[0].material && group.children[0].material.uniforms;
  assert.equal(firstUniforms && firstUniforms.uArchetype && firstUniforms.uArchetype.value, 109);
  assert.ok(
    group.position.y > -0.6 && group.position.y < -0.3,
    `Expected ground-snapped effectGroup.position.y near -0.47, got ${group.position.y}`
  );
  assert.equal(completed1, false, 'Thunder Dome should not be completed on initial frame');
  assert.equal(completed2, false, 'Thunder Dome should not be completed on subsequent frame');

  inst.dispose();
  assert.equal(scene.children.length, 0, 'dispose() should cleanly detach VFX group from scene');
});

test('Builtin VFX DB entries all parse cleanly through BlockstormRuntime', () => {
  const BlockstormRuntime = loadBlockstormRuntimeInVm();
  const dbPath = path.join(ROOT, 'Warriors_Of_Multiverse', 'builtin_vfx_db.js');
  const dbCode = fs.readFileSync(dbPath, 'utf8');
  const sandbox = { window: {} };
  vm.runInNewContext(dbCode, sandbox, { filename: 'builtin_vfx_db.js' });

  const entries = sandbox.window.WOM_BUILTIN_VFX_FILES;
  assert.ok(Array.isArray(entries) && entries.length > 0, 'Builtin VFX DB should contain entries');
  for (const entry of entries) {
    const parsed = BlockstormRuntime.parseVfxJson(entry.json, { fallbackFilename: entry.filename });
    assert.ok(parsed.archetype, `Builtin VFX ${entry.name} should resolve an archetype`);
  }
});

test('Warriors Of Multiverse HTML wires non-blocking Level Editor exit and match cleanup', () => {
  const htmlPath = path.join(ROOT, 'Warriors_Of_Multiverse', 'warriors_of_multiverse.html');
  const html = fs.readFileSync(htmlPath, 'utf8');

  // Extract LevelEditor.exit block and ensure it does not use blocking confirm() and calls cleanupSceneState(true)
  const exitMatch = html.match(/exit:\s*function\(\)\s*\{[\s\S]*?document\.getElementById\('main-menu'\)\.style\.display\s*=\s*'flex';\s*\}/);
  assert.ok(exitMatch, 'LevelEditor.exit method should exist');
  assert.equal(/\bconfirm\s*\(/.test(exitMatch[0]), false, 'LevelEditor.exit must not block on window.confirm()');
  assert.match(exitMatch[0], /this\.cleanupSceneState\(true\)/);

  // Verify cleanupSceneState resets editor state and hides ghostMesh / removes axisHelper
  const cleanupMatch = html.match(/cleanupSceneState:\s*function\(clearBlocks\s*=\s*true\)\s*\{[\s\S]*?\n\s*\},/);
  assert.ok(cleanupMatch, 'LevelEditor.cleanupSceneState should exist');
  assert.match(cleanupMatch[0], /this\.isOpen\s*=\s*false/);
  assert.match(cleanupMatch[0], /Game\.scene\.remove\(this\.axisHelper\)/);
  assert.match(cleanupMatch[0], /this\.ghostMesh\.visible\s*=\s*false/);

  // Verify Arcade/Multiplayer match starts & LevelManager play mode call cleanupSceneState
  assert.match(html, /startMatchFromSetup:[\s\S]{0,300}LevelEditor\.cleanupSceneState\(true\)/);
  assert.match(html, /startMatch:[\s\S]{0,200}LevelEditor\.cleanupSceneState\(false\)/);
  assert.match(html, /quitMatch:[\s\S]{0,1800}LevelEditor\.cleanupSceneState\(true\)/);
  assert.match(html, /if\s*\(mode\s*===\s*'play'\s*&&[^)]*LevelEditor\.cleanupSceneState/);
});

const WOMBalance = require('./wom_balance.js');

test('WOMBalance constants match Balance System Update', () => {
  assert.ok(Math.abs(WOMBalance.BALANCE_CONSTANTS.AURA_CHARGE_PER_SEC - (100 / 7)) < 1e-6);
  assert.equal(WOMBalance.BALANCE_CONSTANTS.MAX_ATK_KNOCKBACK, 0.1);
  assert.deepEqual(WOMBalance.BALANCE_CONSTANTS.VFX_SLOT_KNOCKBACK.vfx_ability, 0.25);
  assert.deepEqual(WOMBalance.BALANCE_CONSTANTS.VFX_SLOT_KNOCKBACK.vfx_special, 0.45);
  assert.deepEqual(WOMBalance.BALANCE_CONSTANTS.VFX_SLOT_KNOCKBACK.vfx_finisher, 0.45);
  assert.deepEqual(WOMBalance.BALANCE_CONSTANTS.COSTS.ability, { aura: 25, stamina: 15 });
  assert.deepEqual(WOMBalance.BALANCE_CONSTANTS.COSTS.special, { aura: 50, stamina: 30 });
  assert.deepEqual(WOMBalance.BALANCE_CONSTANTS.COSTS.finisher, { aura: 70, stamina: 50 });
  assert.deepEqual(WOMBalance.BALANCE_CONSTANTS.COSTS.burst, { aura: 80, stamina: 50 });
  assert.deepEqual(WOMBalance.BALANCE_CONSTANTS.MELEE.atk1, { stamina: 10, damage: 3 });
  assert.deepEqual(WOMBalance.BALANCE_CONSTANTS.MELEE.atk2, { stamina: 15, damage: 8 });
  assert.deepEqual(WOMBalance.BALANCE_CONSTANTS.MELEE.atk3, { stamina: 20, damage: 12 });
  assert.deepEqual(WOMBalance.BALANCE_CONSTANTS.MELEE.air_atk, { stamina: 8, damage: 4 });
});

test('WOMBalance enforces Target Type -> Blur Archetype Matrix and Boss Finisher lock', () => {
  assert.deepEqual(
    WOMBalance.getDisabledArchetypesForTarget('random').sort(),
    ['caster:berserker', 'caster:dash_grab', 'caster:hyper_speed', 'caster:telekinesis_slam', 'physics:ground_quake'].sort()
  );
  assert.deepEqual(
    WOMBalance.getDisabledArchetypesForTarget('forwards').sort(),
    ['caster:berserker', 'caster:hyper_speed'].sort()
  );
  assert.deepEqual(
    WOMBalance.getDisabledArchetypesForTarget('homing').sort(),
    ['caster:berserker', 'caster:dash_grab', 'caster:hyper_speed', 'caster:telekinesis_slam'].sort()
  );
  assert.deepEqual(
    WOMBalance.getDisabledArchetypesForTarget('wander').sort(),
    ['caster:berserker', 'caster:dash_grab', 'caster:hyper_speed'].sort()
  );
  assert.deepEqual(
    WOMBalance.getDisabledArchetypesForTarget('reach').sort(),
    ['caster:berserker', 'caster:hyper_speed'].sort()
  );

  const bossVfx = { isSummon: true, powerArchetype: 'summon', summonIsBoss: true };
  assert.equal(WOMBalance.canEquipVfxInSlot(bossVfx, 'vfx_ability').allowed, false);
  assert.equal(WOMBalance.canEquipVfxInSlot(bossVfx, 'vfx_special').allowed, false);
  assert.equal(WOMBalance.canEquipVfxInSlot(bossVfx, 'vfx_finisher').allowed, true);
});

test('WOMBalance calculates Summon costs, <12s discount, None/Buff no-damage & Burst overrides', () => {
  // Summon Boss: 12 Aura per Summon Count (no <12s discount for Boss)
  const bossProf = WOMBalance.computeVfxCombatProfile({
    powerArchetype: 'summon', isSummon: true, summonIsBoss: true, summonCount: 3, summonTime: 6
  }, 'vfx_finisher');
  assert.equal(bossProf.auraCost, 70 + 36);

  // Summon Ally 15 Aura, Minion 10 Aura, Stand 5 Aura; <12s grants +5 discount
  assert.equal(WOMBalance.computeVfxCombatProfile({
    powerArchetype: 'summon', isSummon: true, summonTime: 15
  }, 'vfx_ability').auraCost, 25 + 15);
  assert.equal(WOMBalance.computeVfxCombatProfile({
    powerArchetype: 'summon', isSummon: true, summonTime: 8
  }, 'vfx_ability').auraCost, 25 + 10);
  assert.equal(WOMBalance.computeVfxCombatProfile({
    powerArchetype: 'summon', isSummon: true, isMinion: true, summonTime: 8
  }, 'vfx_ability').auraCost, 25 + 5);
  assert.equal(WOMBalance.computeVfxCombatProfile({
    powerArchetype: 'summon', isSummon: true, isStand: true, summonTime: 8
  }, 'vfx_ability').auraCost, 25 + 0);

  // None, Berserker, Hyper Speed deal 0 damage and blur Damage Type; Is Loop adds 0 on None and +20 otherwise
  const noneProf = WOMBalance.computeVfxCombatProfile({ powerArchetype: 'none', isLoop: true, hitRangeX: 5 }, 'vfx_ability');
  assert.equal(noneProf.damagePerHit, 0);
  assert.equal(noneProf.damageBlurred, true);
  assert.equal(noneProf.auraCost, 25);

  const hyperProf = WOMBalance.computeVfxCombatProfile({ powerArchetype: 'caster:hyper_speed', targetType: 'anchor' }, 'vfx_special');
  assert.equal(hyperProf.damagePerHit, 0);
  assert.equal(hyperProf.damageBlurred, true);
  assert.equal(hyperProf.auraCost, 50 + 20);
  assert.equal(hyperProf.staminaCost, 30 + 10);
  assert.equal(WOMBalance.getHyperSpeedDuration('vfx_ability'), 5.0);
  assert.equal(WOMBalance.getHyperSpeedDuration('vfx_special'), 10.0);
  assert.equal(WOMBalance.getHyperSpeedDuration('vfx_finisher'), 15.0);

  // Burst overrides Damage Type & blurs it
  for (const [cnt, expectedDmg] of [['1', 18], ['3', 15], ['5', 12], ['8', 10], ['12', 8]]) {
    const burstProf = WOMBalance.computeVfxCombatProfile({ powerArchetype: 'standard', projectileCount: cnt, damageType: 'instant_multiple' }, 'vfx_ability');
    assert.equal(burstProf.damageBlurred, true);
    assert.equal(burstProf.damagePerHit, expectedDmg);
    assert.equal(burstProf.projectileCount, Number(cnt));
  }
});

test('WOMBalance computes Physics/Caster parameter costs, caps, Damage Types, and removes Execute Snap', () => {
  // Damage Types
  const instMulti = WOMBalance.computeVfxCombatProfile({ powerArchetype: 'standard', damageType: 'instant_multiple' }, 'vfx_ability');
  assert.equal(instMulti.damagePerHit, 2);
  assert.equal(instMulti.maxHits, 10);
  assert.equal(instMulti.isMultiple, true);
  assert.equal(instMulti.isConstant, false);

  const constMulti = WOMBalance.computeVfxCombatProfile({ powerArchetype: 'standard', damageType: 'constant_multiple' }, 'vfx_ability');
  assert.equal(constMulti.damagePerHit, 2);
  assert.equal(constMulti.maxHits, 10);
  assert.equal(constMulti.isMultiple, true);
  assert.equal(constMulti.isConstant, true);

  // Black Hole +1 per radius > 10 and +1 per +0.10 force > 0.10
  const bhProf = WOMBalance.computeVfxCombatProfile({
    powerArchetype: 'physics:pull_slow',
    archetypeParams: { pullRadius: 13, pullStrength: 0.40 }
  }, 'vfx_special');
  assert.equal(bhProf.extraAura, 6);

  // Tornado orbitRadius capped at 3.15, Capture Radius +1 per +0.25 > 2.25
  const torn = { powerArchetype: 'physics:orbit_trap', archetypeParams: { trapRadius: 3.0, orbitRadius: 9.0 } };
  WOMBalance.sanitizeVfxCompatibility(torn);
  assert.equal(torn.archetypeParams.orbitRadius, 3.15);
  assert.equal(WOMBalance.computeVfxCombatProfile(torn, 'vfx_ability').extraAura, 3);

  // Freeze +10/+5; Warp +10/+5; Shadow Teleport +0/+0
  assert.equal(WOMBalance.computeVfxCombatProfile({ powerArchetype: 'physics:freeze_trap' }, 'vfx_ability').extraAura, 10);
  assert.equal(WOMBalance.computeVfxCombatProfile({ powerArchetype: 'physics:freeze_trap' }, 'vfx_ability').extraStamina, 5);
  assert.equal(WOMBalance.computeVfxCombatProfile({ powerArchetype: 'physics:warp' }, 'vfx_ability').extraAura, 10);
  assert.equal(WOMBalance.computeVfxCombatProfile({ powerArchetype: 'physics:shadow_teleport' }, 'vfx_ability').extraAura, 0);

  // Berserker min 10% HP -> max 2s Rage, higher HP drain scales allowed duration
  assert.equal(WOMBalance.getMaxBerserkerDuration(10), 2);
  assert.equal(WOMBalance.getMaxBerserkerDuration(40), 8);

  // Dash Grab >= 1.5s charge increases damage multiplier
  assert.equal(WOMBalance.getDashGrabDamageMultiplier(1.5), 1.0);
  assert.equal(WOMBalance.getDashGrabDamageMultiplier(3.5), 2.0);

  // TK Slam (+2 Aura / +1 Dmg per height) vs TK Throw (+2 Aura / +0 Dmg per dist)
  const slamProf = WOMBalance.computeVfxCombatProfile({
    powerArchetype: 'caster:telekinesis_slam',
    damageType: 'instant_single',
    archetypeParams: { slamHeight: 5 }
  }, 'vfx_ability');
  assert.equal(slamProf.extraAura, 10);
  assert.equal(slamProf.damagePerHit, 25);

  const throwProf = WOMBalance.computeVfxCombatProfile({
    powerArchetype: 'caster:telekinesis_throw',
    damageType: 'instant_single',
    archetypeParams: { throwRange: 8 }
  }, 'vfx_ability');
  assert.equal(throwProf.extraAura, 16);
  assert.equal(throwProf.damagePerHit, 20);

  // Execute Snap legacy migration removes caster:thanos_snap
  const legacySnap = { powerArchetype: 'caster:thanos_snap', casterEffect: 'thanos_snap' };
  WOMBalance.sanitizeVfxCompatibility(legacySnap);
  assert.equal(legacySnap.powerArchetype, 'standard');
  assert.equal(legacySnap.casterEffect, 'none');
});

test('Warriors Of Multiverse HTML wires Run 1 combat mechanics cleanly', () => {
  const htmlPath = path.join(ROOT, 'Warriors_Of_Multiverse', 'warriors_of_multiverse.html');
  const html = fs.readFileSync(htmlPath, 'utf8');

  assert.match(html, /'AURA_BURST'/);
  assert.match(html, /Game\.spawnText\("Eh\?",\s*this\.pos/);
  assert.match(html, /EffectFactory\.spawnPuff\(this\.pos\)/);
  assert.match(html, /applyFreezeStatus\(/);
  assert.match(html, /applySnareStatus\(/);
  assert.match(html, /performAuraBurst\(/);
  assert.match(html, /shadow_teleport/);
  assert.equal(html.includes('Execute Snap'), false, 'Execute Snap should be removed from UI');
});

const WOMVfxHelpers = require('./wom_vfx_helpers.js');

test('WOMVfxHelpers migrates legacy sfx/hitSfx/doubleVfx and resolves merged runtime library chains', () => {
  const legacyVfx = {
    name: 'Shadow Slash',
    sfx: 'slash_whoosh',
    hitSfx: 'heavy_hit',
    doubleVfx: 'ExplosionBurst',
  };
  const migrated = WOMVfxHelpers.normalizeVfxEvents(legacyVfx, null);
  assert.equal(migrated.atStart.playSfx.enabled, true);
  assert.equal(migrated.atStart.playSfx.sfxName, 'slash_whoosh');
  assert.equal(migrated.atImpact.playSfx.enabled, true);
  assert.equal(migrated.atImpact.playSfx.sfxName, 'heavy_hit');
  assert.equal(migrated.atImpact.spawnVfx.enabled, true);
  assert.equal(migrated.atImpact.spawnVfx.targetName, 'ExplosionBurst');

  const BlockstormRuntime = loadBlockstormRuntimeInVm();
  const customA = {
    name: 'Custom Alpha',
    blockstormJson: BlockstormRuntime.createInitialVfxState(),
    events: WOMVfxHelpers.createEmptyVfxEvents(),
  };
  const customB = {
    name: 'Custom Beta',
    blockstormJson: BlockstormRuntime.createInitialVfxState(),
    events: WOMVfxHelpers.createEmptyVfxEvents(),
  };
  customA.events.atEnd.spawnVfx = { enabled: true, sourceType: 'imported', targetName: 'Custom Beta' };

  const lib = WOMVfxHelpers.buildMergedRuntimeLibrary({
    vfxList: [customA, customB],
    parseVfxJson: BlockstormRuntime.parseVfxJson,
    createInitialVfxState: BlockstormRuntime.createInitialVfxState,
  });
  assert.ok(lib['Custom Alpha'], 'Runtime library should include Custom Alpha from vfxList');
  assert.ok(lib['Custom Beta'], 'Runtime library should include Custom Beta from vfxList');

  WOMVfxHelpers.syncVfxEventsToRecord(customA, lib, BlockstormRuntime.getBuiltinPresetList());
  assert.equal(customA.blockstormJson.events.atEnd.spawnVfx.enabled, true);
  assert.equal(customA.blockstormJson.events.atEnd.spawnVfx.importedIdentifier, 'Custom Beta');
  assert.ok(customA.blockstormJson.events.atEnd.spawnVfx.importedConfig);

  // Self-cycle and indirect cycle detection
  assert.equal(WOMVfxHelpers.detectVfxChainCycle('Custom Alpha', 'Custom Alpha', [customA, customB]), true);
  assert.equal(WOMVfxHelpers.detectVfxChainCycle('Custom Beta', 'Custom Alpha', [customA, customB]), true);
  assert.equal(WOMVfxHelpers.detectVfxChainCycle('Custom Beta', 'Laser Beam', [customA, customB]), false);

  // Strip self-reference on sync
  customB.events.atStart.spawnVfx = { enabled: true, sourceType: 'imported', targetName: 'Custom Beta' };
  WOMVfxHelpers.syncVfxEventsToRecord(customB, lib, BlockstormRuntime.getBuiltinPresetList());
  assert.equal(customB.events.atStart.spawnVfx.enabled, false);
});

test('WOMVfxHelpers strips Blockstorm Aim/Events, clamps transforms & peakProgress 10-90%, and computes relative child/hitbox math', () => {
  const BlockstormRuntime = loadBlockstormRuntimeInVm();
  const st = BlockstormRuntime.createInitialVfxState();
  st.directional.aimMode = 'custom';
  st.directional.yaw = 42;
  st.directional.pitch = -18;
  st.directional.roll = 15;
  st.directional.offsetX = 3.5;
  st.directional.offsetY = 4.2;
  st.directional.followGizmo = true;
  st.events.atStart.spawnVfx = { enabled: true, presetName: 'Laser Beam' };

  const stripped = WOMVfxHelpers.stripBlockstormAimAndEvents(st);
  assert.equal(st.directional.yaw, 42, 'Original input state must not be mutated');
  assert.equal(stripped.directional.aimMode, 'forward');
  assert.equal(stripped.directional.yaw, 0);
  assert.equal(stripped.directional.pitch, 0);
  assert.equal(stripped.directional.roll, 0);
  assert.equal(stripped.directional.offsetX, 0);
  assert.equal(stripped.directional.offsetY, 1.5);
  assert.equal(stripped.directional.followGizmo, false);
  assert.equal(stripped.events.atStart.spawnVfx.enabled, false);

  const clampedTr = WOMVfxHelpers.clampNodeTransform({
    offset: { x: 99, y: -99, z: 3.12345 },
    rotation: { x: 500, y: -500, z: 45 },
    scale: 12,
  });
  assert.deepEqual(clampedTr.offset, { x: 12, y: -8, z: 3.123 });
  assert.deepEqual(clampedTr.rotation, { x: 180, y: -180, z: 45 });
  assert.equal(clampedTr.scale, 5.0);

  const normEvLow = WOMVfxHelpers.normalizeVfxEvents({ events: { atPeak: { peakProgress: 0.01 } } });
  const normEvHigh = WOMVfxHelpers.normalizeVfxEvents({ events: { atPeak: { peakProgress: 0.99 } } });
  assert.equal(normEvLow.atPeak.peakProgress, 0.1);
  assert.equal(normEvHigh.atPeak.peakProgress, 0.9);

  const fwdBox = WOMVfxHelpers.computeHitboxDimensions({
    targetType: 'forwards',
    travelDistance: 6.0,
    hitboxSizeY: 2.0,
    hitboxSizeZ: 1.5,
    rootVisual: { scale: 2.5 },
  });
  // Visual Gizmo scale does NOT inflate hit/reach bounds
  assert.deepEqual(fwdBox.hit, { width: 2, height: 4, depth: 3 });
  assert.deepEqual(fwdBox.reach, { width: 12, height: 4, depth: 3 });
  assert.equal(fwdBox.travelMax, 6.0);

  const reachBox = WOMVfxHelpers.computeHitboxDimensions({
    targetType: 'reach',
    areaReachX: 7.0,
  });
  assert.deepEqual(reachBox.hit, { width: 14, height: 2, depth: 1.6 });
  assert.equal(reachBox.travelMax, 0);

  const homingBox = WOMVfxHelpers.computeHitboxDimensions({
    targetType: 'homing',
    maxTravelDistance: 8.0,
  });
  assert.deepEqual(homingBox.reach, { width: 16, height: 16, depth: 5.6 });
  assert.equal(homingBox.hit.depth, 5.6);

  const relRight = WOMVfxHelpers.computeRelativeChildTransform({ x: 2, y: 1, z: 0 }, { offset: { x: 1.5, y: 0.5, z: -0.5 }, rotation: { x: 10, y: 20, z: 30 }, scale: 1.25 }, 1);
  assert.deepEqual(relRight.position, { x: 3.5, y: 1.5, z: -0.5 });
  assert.equal(relRight.scale, 1.25);

  const relLeft = WOMVfxHelpers.computeRelativeChildTransform({ x: 2, y: 1, z: 0 }, { offset: { x: 1.5, y: 0.5, z: -0.5 } }, -1);
  assert.deepEqual(relLeft.position, { x: 0.5, y: 1.5, z: -0.5 });
});

test('WOMVfxHelpers HSV/Hexagon Color Wheel, ColorMap presets, Preview Camera, and Audio Mute persistence', () => {
  const BlockstormRuntime = loadBlockstormRuntimeInVm();
  assert.equal(WOMVfxHelpers.hsvToHex(0, 1, 1), '#ff0000');
  assert.equal(WOMVfxHelpers.hsvToHex(120, 1, 1), '#00ff00');
  assert.equal(WOMVfxHelpers.hsvToHex(240, 1, 1), '#0000ff');
  const hsv = WOMVfxHelpers.hexToHsv('#00ff00');
  assert.equal(Math.round(hsv.h), 120);
  assert.equal(Math.round(hsv.s), 1);
  assert.equal(Math.round(hsv.v), 1);

  assert.equal(WOMVfxHelpers.isInsideUnitHexagon(0, 0), true);
  assert.equal(WOMVfxHelpers.isInsideUnitHexagon(1.1, 0), false);
  const centerSample = WOMVfxHelpers.sampleHexagonWheelColor(0, 0, 1.0);
  assert.equal(centerSample.valid, true);
  assert.equal(centerSample.hex, '#ffffff');
  const outSample = WOMVfxHelpers.sampleHexagonWheelColor(0.95, 0.5, 1.0);
  assert.equal(outSample.valid, false);

  const st = BlockstormRuntime.createInitialVfxState();
  const origPrimary = st.shader.primaryColor;
  WOMVfxHelpers.applyColorMapToVfxState(st, { presetId: 'native', color1: '#112233', color2: '#445566', color3: '#778899' }, BlockstormRuntime.applyColorRampToVfxState);
  assert.equal(st.shader.primaryColor, origPrimary, 'Native preset must keep original colors');

  WOMVfxHelpers.applyColorMapToVfxState(st, { presetId: 'custom', color1: '#112233', color2: '#445566', color3: '#778899' }, BlockstormRuntime.applyColorRampToVfxState);
  assert.equal(st.shader.primaryColor, '#112233');
  assert.equal(st.shader.secondaryColor, '#445566');
  assert.equal(st.shader.accentColor, '#778899');

  const clampedPan = WOMVfxHelpers.clampPreviewPan(99, -99);
  assert.deepEqual(clampedPan, { x: 8, y: -3 });

  const pose = WOMVfxHelpers.computePreviewCameraPose(12, 2.5, -1.5);
  assert.equal(pose.panX, 2.5);
  assert.equal(pose.panY, -1.5);
  assert.equal(pose.lookAt.x, 2.5);
  assert.equal(pose.lookAt.y, -0.5);
  assert.equal(pose.position.z, 12);

  const cells = WOMVfxHelpers.generateW3HoneycombCells(220, 220);
  assert.equal(cells.length, 127, 'W3Schools honeycomb grid must contain exactly 127 hexagon cells');
  const centerCell = cells.find(c => c.q === 0 && c.r === 0);
  assert.ok(centerCell);
  assert.equal(centerCell.hex, '#ffffff', 'Center honeycomb cell must be pure white');
  const pickedCenter = WOMVfxHelpers.pickHoneycombCellAtPoint(cells, centerCell.x, centerCell.y);
  assert.equal(pickedCenter.q, 0);
  assert.equal(pickedCenter.r, 0);
  assert.equal(WOMVfxHelpers.pickHoneycombCellAtPoint(cells, -50, -50), null);

  const shades = WOMVfxHelpers.generateLighterDarkerShades('#ff0000', 13);
  assert.equal(shades.length, 13);
  assert.ok(shades[0].lightness < shades[12].lightness, 'Shades must step from darker to lighter');

  const store = new Map();
  const mockStorage = {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, String(v)),
  };
  assert.equal(WOMVfxHelpers.resolveAudioMuteState(mockStorage), false);
  WOMVfxHelpers.saveAudioMuteState(mockStorage, true);
  assert.equal(WOMVfxHelpers.resolveAudioMuteState(mockStorage), true);
  WOMVfxHelpers.saveAudioMuteState(mockStorage, false);
  assert.equal(WOMVfxHelpers.resolveAudioMuteState(mockStorage), false);
});

test('Warriors Of Multiverse HTML wires P2 VFX Editor Overhaul cleanly and has valid inline JS syntax', () => {
  const htmlPath = path.join(ROOT, 'Warriors_Of_Multiverse', 'warriors_of_multiverse.html');
  const html = fs.readFileSync(htmlPath, 'utf8');

  // Removed legacy controls & generic Scale X/Y + Hit Range X/Y/Z
  assert.equal(html.includes('id="ve-color1"'), false, 've-color1 should be removed');
  assert.equal(html.includes('id="ve-color2"'), false, 've-color2 should be removed');
  assert.equal(html.includes('id="ve-color3"'), false, 've-color3 should be removed');
  assert.equal(html.includes('id="ve-color-presets"'), false, 've-color-presets should be removed');
  assert.equal(html.includes('id="ve-events-container"'), false, 'Inline right-sidebar ve-events-container should be removed');
  assert.equal(html.includes('pickBlockstormDB('), false, 'pickBlockstormDB should be replaced by selectVfxFromDB');
  assert.equal(html.includes('id="ve-scale-x"'), false, 've-scale-x should be removed in favor of 3D Gizmo scale');
  assert.equal(html.includes('id="ve-scale-y"'), false, 've-scale-y should be removed in favor of 3D Gizmo scale');
  assert.equal(html.includes('id="ve-hit-x"'), false, 've-hit-x should be removed');
  assert.equal(html.includes('id="ve-hit-y"'), false, 've-hit-y should be removed');
  assert.equal(html.includes('id="ve-hit-z"'), false, 've-hit-z should be removed');
  assert.equal(html.includes('id="ve-reach-x"'), false, 'Generic ve-reach-x should be replaced by specialized target params');

  // New VFX Editor Overhaul controls present
  assert.ok(html.includes('src="wom_vfx_helpers.js"'), 'wom_vfx_helpers.js must be loaded');
  assert.ok(html.includes('id="ve-target-specialized-params"'), 'Specialized Target Reach container should exist');
  assert.ok(html.includes('At Travel Distance'), 'At Travel Distance hook label should exist');
  assert.ok(html.includes('DMG Anchor'), 'Collision DMG Anchor toggle should exist');
  assert.ok(html.includes('ve-dyn-piercing'), 'Piercing toggle should be wired');
  assert.ok(html.includes('id="ve-select-vfx-btn"'), 'Single Select VFX button should exist');
  assert.ok(html.includes('id="ve-upload-webm-btn"'), 'Upload .webm button should exist in Preview & Tools');
  assert.ok(html.includes('id="ve-hitbox-toggle-btn"'), 'Hitbox wireframe toggle button should exist');
  assert.ok(html.includes('id="ve-open-visual-btn"'), 'Visual Adjustments button should exist');
  assert.ok(html.includes('id="ve-visual-modal"'), 'Visual Adjustments modal should exist');
  assert.ok(html.includes('id="ve-vis-left-tab"'), 'Visual Adjustments Left Tab should exist');
  assert.ok(html.includes('id="ve-vis-events-list"'), 'Visual Adjustments Events container should exist');
  assert.ok(html.includes('id="ve-hex-wheel"'), 'Hexagon color wheel canvas should exist');
  assert.ok(html.includes('id="ve-gizmo-3d-box"'), '3D Gizmo viewport should exist');
  assert.ok(html.includes('id="ve-mute-btn"'), 'VFX Editor Mute button should exist');
  assert.ok(html.includes('id="pause-mute-btn"'), 'Pause Menu Mute button should exist');
  assert.ok(html.includes('id="ve-reset-view-btn"'), 'Preview Reset button should exist');
  assert.match(html, /resumeAfterDatabaseClose/);
  assert.match(html, /confirmVisualAdjustments/);
  assert.match(html, /curDepth\s*>=\s*3/);
  assert.match(html, /chainDepth:\s*curDepth\s*\+\s*1/);

  // Validate syntax of all inline <script> blocks in warriors_of_multiverse.html
  const scriptRegex = /<script(?:\s+[^>]*)?>([\s\S]*?)<\/script>/gi;
  let match;
  let inlineCount = 0;
  while ((match = scriptRegex.exec(html)) !== null) {
    const tag = match[0].slice(0, match[0].indexOf('>') + 1);
    if (/\bsrc\s*=/.test(tag)) continue;
    const body = match[1].trim();
    if (!body) continue;
    inlineCount++;
    new vm.Script(body, { filename: `warriors_of_multiverse_inline_${inlineCount}.js` });
  }
  assert.ok(inlineCount > 0, 'Should validate at least one inline script block');
});

test('Behavior Update: Exponential travel distance tax, Piercing cost/locks, and specialized Target caps', () => {
  // Exponential travel distance tax: 1-4 -> 0, 5 -> +1, 6 -> +4, 7 -> +9, 8 -> +16, 9 -> +25, 10 -> +36 Aura & +10 Stam
  const expectedCosts = [
    [1, 0, 0],
    [4, 0, 0],
    [5, 1, 0],
    [6, 4, 0],
    [7, 9, 0],
    [8, 16, 0],
    [9, 25, 0],
    [10, 36, 10],
  ];
  for (const [dist, expAura, expStam] of expectedCosts) {
    const prof = WOMBalance.computeVfxCombatProfile({
      powerArchetype: 'standard',
      targetType: 'forwards',
      travelDistance: dist,
      hitboxSizeY: 1.5,
      hitboxSizeZ: 1.5,
    }, 'vfx_ability');
    assert.equal(prof.extraAura, expAura, `Travel ${dist} should add ${expAura} Aura`);
    assert.equal(prof.extraStamina, expStam, `Travel ${dist} should add ${expStam} Stamina`);
  }

  // Piercing adds +15 Aura and +10 Stamina when allowed, and locks/clears on stationary or incompatible archetypes
  const pierced = { powerArchetype: 'standard', targetType: 'forwards', travelDistance: 4.0, piercing: true };
  const pierceCompat = WOMBalance.sanitizeVfxCompatibility(pierced);
  assert.equal(pierceCompat.piercingLocked, false);
  const pierceProf = WOMBalance.computeVfxCombatProfile(pierced, 'vfx_ability');
  assert.equal(pierceProf.extraAura, 15);
  assert.equal(pierceProf.extraStamina, 10);

  const lockedPierce = { powerArchetype: 'standard', targetType: 'reach', piercing: true };
  const lockedCompat = WOMBalance.sanitizeVfxCompatibility(lockedPierce);
  assert.equal(lockedCompat.piercingLocked, true);
  assert.equal(lockedPierce.piercing, false);

  // Specialized caps clamping
  const anchorRec = { targetType: 'anchor', areaReachX: 9, areaReachY: 0.2, areaReachZ: 8 };
  WOMBalance.sanitizeVfxCompatibility(anchorRec);
  assert.equal(anchorRec.areaReachX, 5);
  assert.equal(anchorRec.areaReachY, 1);
  assert.equal(anchorRec.areaReachZ, 5);

  const noneRec = { targetType: 'none', maxReachX: 10, maxReachY: 6, maxReachZ: 0 };
  WOMBalance.sanitizeVfxCompatibility(noneRec);
  assert.equal(noneRec.maxReachX, 5);
  assert.equal(noneRec.maxReachY, 5);
  assert.equal(noneRec.maxReachZ, 1);

  const fwdRec = { targetType: 'forwards', travelDistance: 99, hitboxSizeY: 8, hitboxSizeZ: 0.1 };
  WOMBalance.sanitizeVfxCompatibility(fwdRec);
  assert.equal(fwdRec.travelDistance, 10);
  assert.equal(fwdRec.hitboxSizeY, 3);
  assert.equal(fwdRec.hitboxSizeZ, 1);

  const wanderRec = { targetType: 'wander', wanderDistance: 12, targetDetection: 9 };
  WOMBalance.sanitizeVfxCompatibility(wanderRec);
  assert.equal(wanderRec.wanderDistance, 10);
  assert.equal(wanderRec.targetDetection, 4);

  const randomRec = { targetType: 'random', randomTravelDistX: 12, randomTravelDistY: 0, randomTravelDistZ: 9 };
  WOMBalance.sanitizeVfxCompatibility(randomRec);
  assert.equal(randomRec.randomTravelDistX, 8);
  assert.equal(randomRec.randomTravelDistY, 1);
  assert.equal(randomRec.randomTravelDistZ, 8);
});

test('Behavior Update: Single-Stage DMG Anchor hierarchy and At Travel Distance normalization', () => {
  // 1) Root only (no spawnVfx or only atStart) -> Root deals damage
  const rootOnly = WOMBalance.resolveDamageDealerStage({
    powerArchetype: 'standard',
    events: { atStart: { spawnVfx: { enabled: true } } },
  });
  assert.equal(rootOnly.activeStage, 'root');
  assert.equal(rootOnly.rootCanDamage, true);
  assert.equal(rootOnly.startCanDamage, false);

  // 2) At End only -> At End deals damage
  const endStage = WOMBalance.resolveDamageDealerStage({
    powerArchetype: 'standard',
    events: { atEnd: { spawnVfx: { enabled: true } } },
  });
  assert.equal(endStage.activeStage, 'atEnd');
  assert.equal(endStage.rootCanDamage, false);
  assert.equal(endStage.endCanDamage, true);

  // 3) At Impact (default dmgAnchor: true) + At Travel Dist + At End -> ONLY At Collision deals damage
  const colPriority = WOMBalance.resolveDamageDealerStage({
    powerArchetype: 'standard',
    events: {
      atImpact: { dmgAnchor: true, spawnVfx: { enabled: true } },
      atPeak: { spawnVfx: { enabled: true } },
      atEnd: { spawnVfx: { enabled: true } },
    },
  });
  assert.equal(colPriority.activeStage, 'atImpact');
  assert.equal(colPriority.collisionCanDamage, true);
  assert.equal(colPriority.travelDistCanDamage, false);
  assert.equal(colPriority.endCanDamage, false);
  assert.equal(colPriority.rootCanDamage, false);

  // 4) At Impact dmgAnchor: false + At Travel Dist -> hands damage off to At Travel Distance
  const handoffPeak = WOMBalance.resolveDamageDealerStage({
    powerArchetype: 'standard',
    events: {
      atImpact: { dmgAnchor: false, spawnVfx: { enabled: true } },
      atPeak: { spawnVfx: { enabled: true } },
      atEnd: { spawnVfx: { enabled: true } },
    },
  });
  assert.equal(handoffPeak.activeStage, 'atPeak');
  assert.equal(handoffPeak.collisionCanDamage, false);
  assert.equal(handoffPeak.travelDistCanDamage, true);
  assert.equal(handoffPeak.endCanDamage, false);

  // 5) At Impact dmgAnchor: false + NO At Travel Dist + At End -> hands damage off to At End
  const handoffEnd = WOMBalance.resolveDamageDealerStage({
    powerArchetype: 'standard',
    events: {
      atImpact: { dmgAnchor: false, spawnVfx: { enabled: true } },
      atEnd: { spawnVfx: { enabled: true } },
    },
  });
  assert.equal(handoffEnd.activeStage, 'atEnd');
  assert.equal(handoffEnd.endCanDamage, true);
  assert.equal(handoffEnd.collisionCanDamage, false);

  // 6) Non-damage archetypes never assign damage anywhere
  const nonDmg = WOMBalance.resolveDamageDealerStage({
    powerArchetype: 'caster:berserker',
    events: { atImpact: { dmgAnchor: true, spawnVfx: { enabled: true } } },
  });
  assert.equal(nonDmg.activeStage, 'none');
  assert.equal(nonDmg.collisionCanDamage, false);
  assert.equal(nonDmg.rootCanDamage, false);

  // 7) At Travel Distance normalization clamps customDistance < travelDistance & preserves dmgAnchor=false
  const normEv = WOMVfxHelpers.normalizeVfxEvents({
    targetType: 'forwards',
    travelDistance: 6.0,
    events: {
      atImpact: { dmgAnchor: false, spawnVfx: { enabled: true, presetName: 'Laser Rim' } },
      atPeak: { mode: 'custom', customDistance: 9.0, lifetimePct: 0.75, spawnVfx: { enabled: true, presetName: 'Laser Collision' } },
    },
  });
  assert.equal(normEv.atImpact.dmgAnchor, false);
  assert.equal(normEv.atPeak.mode, 'custom');
  assert.equal(normEv.atPeak.customDistance, 5.5);
  assert.equal(normEv.atPeak.lifetimePct, 0.75);
  assert.equal(normEv.atPeak.peakProgress, 0.75);
});test('VFX Movement Fix: speed multipliers, lifetime calculation, slot/ATK knockback caps, child isolation, fade-out carryover, and multiplayer elimination', () => {
  const htmlPath = path.join(ROOT, 'Warriors_Of_Multiverse', 'warriors_of_multiverse.html');
  const html = fs.readFileSync(htmlPath, 'utf8');

  // 1. Speed percentages: 90% of RUN_SPEED (0.2) for forwards/wander, 80% for homing/random, 0% for stationary
  assert.equal(WOMBalance.getVfxMoveSpeed('forwards', 0.2), 0.18);
  assert.equal(WOMBalance.getVfxMoveSpeed('wander', 0.2), 0.18);
  assert.equal(WOMBalance.getVfxMoveSpeed('homing', 0.2), 0.16);
  assert.equal(WOMBalance.getVfxMoveSpeed('random', 0.2), 0.16);
  assert.equal(WOMBalance.getVfxMoveSpeed('anchor', 0.2), 0);
  assert.equal(WOMBalance.getVfxMoveSpeed('none', 0.2), 0);
  assert.equal(WOMBalance.getVfxMoveSpeed('reach', 0.2), 0);

  // 2. Lifetime: ignores Blockstorm duration for moving types, respects it for anchor/none/reach
  const fwdLife = WOMBalance.computeTargetLifetimeSec({ targetType: 'forwards', travelDistance: 5.4 }, 0.2, 9.5);
  assert.ok(Math.abs(fwdLife - 0.5) < 1e-3, `Expected 0.5s for 5.4 blocks at 10.8 b/s, got ${fwdLife}`);
  const homLife = WOMBalance.computeTargetLifetimeSec({ targetType: 'homing', maxTravelDistance: 4.8 }, 0.2, 9.5);
  assert.ok(Math.abs(homLife - 0.5) < 1e-3, `Expected 0.5s for 4.8 blocks at 9.6 b/s, got ${homLife}`);
  assert.equal(WOMBalance.computeTargetLifetimeSec({ targetType: 'anchor' }, 0.2, 3.25), 3.25);
  assert.equal(WOMBalance.computeTargetLifetimeSec({ targetType: 'none' }, 0.2, 2.4), 2.4);
  assert.equal(WOMBalance.computeTargetLifetimeSec({ targetType: 'reach' }, 0.2, 1.8), 1.8);

  // 3. Slot knockbacks & ATK knockback cap
  assert.equal(WOMBalance.getVfxSlotKnockback('vfx_ability'), 0.25);
  assert.equal(WOMBalance.getVfxSlotKnockback('vfx_special'), 0.45);
  assert.equal(WOMBalance.getVfxSlotKnockback('vfx_finisher'), 0.45);
  assert.equal(WOMBalance.getVfxSlotKnockback('ability'), 0.25);
  assert.equal(WOMBalance.getVfxSlotKnockback('special'), 0.45);
  assert.equal(WOMBalance.getVfxSlotKnockback('finisher'), 0.45);

  assert.equal(WOMBalance.capMeleeKnockback(1.5), 0.1);
  assert.equal(WOMBalance.capMeleeKnockback(-2.5), -0.1);
  assert.equal(WOMBalance.capMeleeKnockback(0.08), 0.08);
  assert.equal(WOMBalance.capMeleeKnockback(-0.05), -0.05);

  // 4. Chained child isolation: stationary, single-use, detached
  const childCfg = WOMVfxHelpers.createChainedChildConfig({
    targetType: 'forwards',
    travelDistance: 8,
    isLoop: true,
    isSummon: true,
    casterEffect: 'berserker',
    projectileCount: '5',
    physicsEffect: 'shadow_teleport',
  }, 'atStart');
  assert.equal(childCfg.targetType, 'none');
  assert.equal(childCfg.isLoop, false);
  assert.equal(childCfg.isSummon, false);
  assert.equal(childCfg.casterEffect, 'none');
  assert.equal(childCfg.projectileCount, 'off');
  assert.equal(childCfg.physicsEffect, 'none');

  // 5. Blockstorm bloom carryover & fade-out state preparation
  const bsState = {
    shape: { duration: 4.0, fadeInTime: 0.4, fadeOutTime: 0.6, fadeStyle: 'root_tail' },
    shader: { bloomEnabled: true, bloomStrength: 1.2, emissiveBoost: 1.0, noGlow: false },
  };
  WOMVfxHelpers.carryOverBloomToShader(bsState);
  assert.ok(bsState.shader.emissiveBoost > 1.0, 'Bloom strength should fold into shader emissiveBoost');
  const controller = { cycleTime: 0.2 };
  const fadeInfo = WOMVfxHelpers.prepareBlockstormFadeOutState(bsState, controller);
  assert.equal(fadeInfo.immediate, false);
  assert.equal(fadeInfo.fadeOutTime, 0.6);
  assert.equal(fadeInfo.fadeStyle, 'root_tail');
  assert.equal(bsState.shape.fadeInTime, 0);
  assert.ok(controller.cycleTime <= bsState.shape.duration);

  // Verify immediate fade when fadeStyle is none or fadeOutTime is 0
  const immediateFade = WOMVfxHelpers.prepareBlockstormFadeOutState({ shape: { fadeOutTime: 0, fadeStyle: 'none' } }, {});
  assert.equal(immediateFade.immediate, true);

  // 6. Multiplayer Team Elimination: Free AI killing P1 does NOT end match when P2 & Free AI remain
  const matchOngoing = WOMVfxHelpers.evaluateMultiplayerMatchState([
    { team: 1, state: 'dead' },
    { team: 2, state: 'idle' },
    { team: 3, state: 'idle' },
  ]);
  assert.equal(matchOngoing.shouldEnd, false);
  assert.deepEqual(matchOngoing.aliveTeams.sort(), [2, 3]);

  const matchOneTeamLeft = WOMVfxHelpers.evaluateMultiplayerMatchState([
    { team: 1, state: 'dead' },
    { team: 2, state: 'idle' },
    { team: 3, state: 'dead' },
  ]);
  assert.equal(matchOneTeamLeft.shouldEnd, true);
  assert.equal(matchOneTeamLeft.isDraw, false);
  assert.equal(matchOneTeamLeft.winnerTeam, 2);

  const matchDraw = WOMVfxHelpers.evaluateMultiplayerMatchState([
    { team: 1, state: 'dead' },
    { team: 2, state: 'dead' },
  ]);
  assert.equal(matchDraw.shouldEnd, true);
  assert.equal(matchDraw.isDraw, true);

  // 7. HTML integration wiring assertions
  assert.equal(html.includes('id="ve-dyn-kb"'), false, 'Legacy ve-dyn-kb 3.0 stepper should be removed');
  assert.match(html, /Slot Knockback: 0\.25 Ability/);
  assert.match(html, /if\s*\(this\.comboWindow\s*>\s*0\)\s*\{[\s\S]*this\.comboWindow\s*=\s*Math\.max\(0,\s*this\.comboWindow\s*-\s*dt\)/);
  assert.match(html, /this\.stamina\s*=\s*Math\.max\(0,\s*this\.stamina\s*-\s*cost\.stamina\);\s*\r?\n\s*this\.aura\s*=\s*Math\.max\(0,\s*this\.aura\s*-\s*cost\.aura\);\s*\r?\n\s*\r?\n\s*if\s*\(isComboContinuation\)/);
  assert.match(html, /if\s*\(Game\.isPlaying\s*&&\s*\(!Game\.isPaused\s*\|\|\s*Game\.isGameOver\)\)/);
  assert.match(html, /if\s*\(Game\.isGameOver\)\s*\{\s*\r?\n\s*v\.canDealDamage\s*=\s*false;/);
  assert.match(html, /evaluateMultiplayerMatchState\(this\.entities\)/);
});

test('Win Timer Feature: 15s countdown before WIN screen automatically appears, with ESC / Pause / Xbox Back skip triggers', () => {
  const state = {
    isWinPending: true,
    winTimer: 15.0,
    pendingWinTitle: 'VICTORY!',
  };

  // 1. Ticking down normally without skip input
  const step1 = WOMVfxHelpers.evaluateWinTimerStep(state, 0.1, {});
  assert.equal(step1.isWinPending, true);
  assert.equal(step1.winTimer, 14.9);
  assert.equal(step1.shouldTriggerWin, false);
  assert.equal(step1.title, 'VICTORY!');

  // 2. Timer elapsing past 0 triggers win screen automatically
  const stepTimeout = WOMVfxHelpers.evaluateWinTimerStep({ ...state, winTimer: 0.05 }, 0.1, {});
  assert.equal(stepTimeout.isWinPending, false);
  assert.equal(stepTimeout.shouldTriggerWin, true);
  assert.equal(stepTimeout.skipReason, 'timeout');

  // 3. Skip via ESC (PC)
  const stepEsc = WOMVfxHelpers.evaluateWinTimerStep(state, 0.1, { escPressed: true });
  assert.equal(stepEsc.isWinPending, false);
  assert.equal(stepEsc.shouldTriggerWin, true);
  assert.equal(stepEsc.skipReason, 'esc');

  // 4. Skip via Pause (Mobile toggle on)
  const stepMobilePause = WOMVfxHelpers.evaluateWinTimerStep(state, 0.1, { mobilePausePressed: true });
  assert.equal(stepMobilePause.isWinPending, false);
  assert.equal(stepMobilePause.shouldTriggerWin, true);
  assert.equal(stepMobilePause.skipReason, 'mobile_pause');

  // 5. Skip via Back (Xbox Controller)
  const stepXboxBack = WOMVfxHelpers.evaluateWinTimerStep(state, 0.1, { xboxBackPressed: true });
  assert.equal(stepXboxBack.isWinPending, false);
  assert.equal(stepXboxBack.shouldTriggerWin, true);
  assert.equal(stepXboxBack.skipReason, 'xbox_back');

  // 6. Non-pending state does not trigger
  const nonPending = WOMVfxHelpers.evaluateWinTimerStep({ isWinPending: false }, 0.1, {});
  assert.equal(nonPending.shouldTriggerWin, false);
});

test('Platform & Mobile Controls Defaults: Android and iOS executables default mobile controls to ON, PC to OFF', () => {
  const androidUa = 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36';
  const iosUa = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15';
  const desktopWinUa = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36';
  const desktopMacUa = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36';

  // Platform detection tests
  assert.equal(WOMVfxHelpers.isMobilePlatform(androidUa, 'Linux aarch64', {}), true);
  assert.equal(WOMVfxHelpers.isMobilePlatform(iosUa, 'iPhone', {}), true);
  assert.equal(WOMVfxHelpers.isMobilePlatform(desktopWinUa, 'Win32', {}), false);
  assert.equal(WOMVfxHelpers.isMobilePlatform(desktopMacUa, 'MacIntel', { navigator: { maxTouchPoints: 0 } }), false);

  // iPad desktop-mode (MacIntel with touch points)
  assert.equal(WOMVfxHelpers.isMobilePlatform(desktopMacUa, 'MacIntel', { navigator: { maxTouchPoints: 5 } }), true);

  // Explicit Capacitor / Cordova standalone mobile app detection
  assert.equal(WOMVfxHelpers.isMobilePlatform(desktopWinUa, 'Win32', { Capacitor: {} }), true);
  assert.equal(WOMVfxHelpers.isMobilePlatform(desktopWinUa, 'Win32', { cordova: {} }), true);

  // Storage preference overrides defaults
  const mockStorageOn = { getItem: () => 'true' };
  const mockStorageOff = { getItem: () => 'false' };
  const mockStorageEmpty = { getItem: () => null };

  // On Android/iOS: default is ON when storage is empty
  assert.equal(WOMVfxHelpers.getDefaultMobileControls(mockStorageEmpty, androidUa, 'Linux', {}), true);
  assert.equal(WOMVfxHelpers.getDefaultMobileControls(mockStorageEmpty, iosUa, 'iPhone', {}), true);

  // On Desktop: default is OFF when storage is empty
  assert.equal(WOMVfxHelpers.getDefaultMobileControls(mockStorageEmpty, desktopWinUa, 'Win32', {}), false);

  // User storage preference is strictly respected
  assert.equal(WOMVfxHelpers.getDefaultMobileControls(mockStorageOff, androidUa, 'Linux', {}), false);
  assert.equal(WOMVfxHelpers.getDefaultMobileControls(mockStorageOn, desktopWinUa, 'Win32', {}), true);
});

test('Mobile Controls Customization & Persona Squares Layout: Default positions, scale limits, and Persona theme classes', () => {
  const defLayout = WOMVfxHelpers.createDefaultMobileLayout();
  assert.equal(defLayout.scale, 1.0);
  assert.ok(defLayout.buttons['btn-up'], 'btn-up should have layout coords');
  assert.ok(defLayout.buttons['btn-atk1'], 'btn-atk1 should have layout coords');
  assert.ok(defLayout.buttons['btn-pause'], 'btn-pause should have layout coords');
  assert.ok(defLayout.buttons['btn-mc-customize'], 'btn-mc-customize should have layout coords');

  // Normalization clamps scales between 0.7 and 1.5
  const normalizedLow = WOMVfxHelpers.normalizeMobileLayout({ scale: 0.2 });
  assert.equal(normalizedLow.scale, 0.7);
  const normalizedHigh = WOMVfxHelpers.normalizeMobileLayout({ scale: 3.5 });
  assert.equal(normalizedHigh.scale, 1.5);
  const normalizedStandard = WOMVfxHelpers.normalizeMobileLayout({ scale: 1.25 });
  assert.equal(normalizedStandard.scale, 1.25);
});

test('Warriors Of Multiverse HTML Integration: Persona square buttons, customize button gating, and win timer banner', () => {
  const htmlPath = path.join(ROOT, 'Warriors_Of_Multiverse', 'warriors_of_multiverse.html');
  const html = fs.readFileSync(htmlPath, 'utf8');

  // 1. Win Timer Countdown banner
  assert.ok(html.includes('id="win-timer-banner"'), '#win-timer-banner must exist');
  assert.ok(html.includes('id="win-timer-countdown"'), '#win-timer-countdown must exist');
  assert.ok(html.includes('ESC (PC) • PAUSE (MOBILE) • BACK (XBOX)'), 'Skip instructions must be displayed');
  assert.match(html, /startWinTimer:\s*function\(customTitle/);
  assert.match(html, /triggerWinScreen:\s*function\(\)/);
  assert.match(html, /this\.winTimer\s*=\s*15\.0/);

  // 2. Persona Theme Squares for mobile controls
  assert.ok(html.includes('border-radius: 0px !important; /* STRICT SQUARES */'), 'Mobile buttons must enforce square shape');
  assert.ok(html.includes('id="btn-pause"'), '#btn-pause button must exist');
  assert.ok(html.includes('id="btn-mc-customize"'), '#btn-mc-customize button must exist');
  assert.ok(html.includes('id="mc-customize-toolbar"'), '#mc-customize-toolbar must exist');
  assert.ok(html.includes('btn-customize-mobile'), 'Customize Mobile Buttons setting button must exist');
  assert.match(html, /MobileControls\.init\(\)/);
  assert.match(html, /MobileControls\.setEnabled/);
  assert.match(html, /btnCustomize\.style\.display\s*=\s*MobileControls\.enabled\s*\?\s*'block'\s*:\s*'none'/);

  // 3. Skip checks in animate loop
  assert.match(html, /if\s*\(Game\.isPlaying\s*&&\s*Game\.isWinPending\)/);
  assert.match(html, /gp\.buttons\[8\]/); // Xbox Back button
});

test('Offline Executables & GitHub Workflow Configurations: Workflow file and Electron/Capacitor manifests exist and are valid', () => {
  const workflowPath = path.join(ROOT, '.github', 'workflows', 'compile-offline-executables.yml');
  assert.ok(fs.existsSync(workflowPath), 'GitHub workflow file must exist');
  const workflowContent = fs.readFileSync(workflowPath, 'utf8');
  assert.ok(workflowContent.includes('build-pc-executables:'), 'Workflow must compile PC executables');
  assert.ok(workflowContent.includes('build-android-executable:'), 'Workflow must compile Android APK');
  assert.ok(workflowContent.includes('build-ios-executable:'), 'Workflow must compile iOS archive');
  assert.ok(workflowContent.includes('build-offline-web:'), 'Workflow must package offline web bundle');

  const electronMainPath = path.join(ROOT, 'electron-main.cjs');
  assert.ok(fs.existsSync(electronMainPath), 'electron-main.cjs must exist');
  const electronContent = fs.readFileSync(electronMainPath, 'utf8');
  assert.ok(electronContent.includes('BrowserWindow'), 'electron-main.cjs must configure BrowserWindow');

  const capacitorPath = path.join(ROOT, 'capacitor.config.json');
  assert.ok(fs.existsSync(capacitorPath), 'capacitor.config.json must exist');
  const capJson = JSON.parse(fs.readFileSync(capacitorPath, 'utf8'));
  assert.equal(capJson.appId, 'com.warriorsofmultiverse.game');

  const pkgJson = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
  assert.equal(pkgJson.main, 'electron-main.cjs');
  assert.ok(pkgJson.build, 'package.json must contain electron-builder configuration');
});


