/**
 * Warriors Of Multiverse — Balance System & Archetype Rules Engine
 * Shared by warriors_of_multiverse.html (browser global `WOMBalance`) and Node tests (CommonJS/UMD).
 */
(function (root, factory) {
    if (typeof module === 'object' && module.exports) {
        module.exports = factory();
    } else {
        root.WOMBalance = factory();
    }
}(typeof globalThis !== 'undefined' ? globalThis : this, function () {
    'use strict';

    const BALANCE_CONSTANTS = Object.freeze({
        AURA_CHARGE_PER_SEC: 100 / 7,
        MAX_ATK_KNOCKBACK: 0.1,
        VFX_SLOT_KNOCKBACK: Object.freeze({
            vfx_ability: 0.25,
            ability: 0.25,
            vfx_special: 0.45,
            special: 0.45,
            vfx_finisher: 0.45,
            finisher: 0.45,
            default: 0.25
        }),
        VFX_SPEED_MULT: Object.freeze({
            anchor: 0,
            none: 0,
            reach: 0,
            forwards: 0.9,
            wander: 0.9,
            homing: 0.8,
            random: 0.8
        }),
        COSTS: Object.freeze({
            ability: Object.freeze({ aura: 25, stamina: 15 }),
            special: Object.freeze({ aura: 50, stamina: 30 }),
            finisher: Object.freeze({ aura: 70, stamina: 50 }),
            transform: Object.freeze({ aura: 100, stamina: 20 }),
            burst: Object.freeze({ aura: 80, stamina: 50 })
        }),
        MELEE: Object.freeze({
            atk1: Object.freeze({ stamina: 10, damage: 3 }),
            atk2: Object.freeze({ stamina: 15, damage: 8 }),
            atk3: Object.freeze({ stamina: 20, damage: 12 }),
            air_atk: Object.freeze({ stamina: 8, damage: 4 })
        }),
        DEFAULTS: Object.freeze({
            travelDistance: 4.0,
            hitboxSizeY: 1.5,
            hitboxSizeZ: 1.5,
            areaReachX: 2.0,
            areaReachY: 2.0,
            areaReachZ: 1.8,
            maxReachX: 2.0,
            maxReachY: 2.0,
            maxReachZ: 1.8,
            maxTravelDistance: 4.0,
            homingDepthZ: 2.8,
            wanderDistance: 4.0,
            targetDetection: 2.0,
            reachHeightY: 1.0,
            reachDepthZ: 0.8,
            randomTravelDist: 4.0,
            piercingAura: 15,
            piercingStamina: 10,
            knockback: 0.25,
            pullRadius: 10.0,
            pullStrength: 0.10,
            trapRadius: 2.25,
            orbitRadiusMax: 3.15,
            launchMaxHeight: 10,
            freezeDuration: 5.0,
            snareDuration: 5.0,
            berserkerMinHpPct: 10,
            dashMinChargeTime: 1.5,
            loopExtraAura: 20,
            summonLowTimeThreshold: 12,
            summonLowTimeDiscount: 5
        }),
        HYPER_SPEED_DURATIONS: Object.freeze({
            vfx_ability: 5.0,
            vfx_special: 10.0,
            vfx_finisher: 15.0,
            default: 5.0
        }),
        PROJECTILE_BURST_DAMAGE: Object.freeze({
            '1': 18,
            '3': 15,
            '5': 12,
            '8': 10,
            '12': 8
        }),
        DAMAGE_TYPES: Object.freeze({
            instant_single: Object.freeze({ perHit: 20, hits: 1, isMultiple: false, isConstant: false }),
            instant_multiple: Object.freeze({ perHit: 2, hits: 10, isMultiple: true, isConstant: false }),
            constant_single: Object.freeze({ perHit: 20, hits: 1, isMultiple: false, isConstant: true }),
            constant_multiple: Object.freeze({ perHit: 2, hits: 10, isMultiple: true, isConstant: true })
        })
    });

    const TARGET_BLUR_ARCHETYPES = Object.freeze({
        random: Object.freeze([
            'physics:ground_quake',
            'caster:dash_grab',
            'caster:telekinesis_slam',
            'caster:berserker',
            'caster:hyper_speed'
        ]),
        forwards: Object.freeze([
            'caster:berserker',
            'caster:hyper_speed'
        ]),
        homing: Object.freeze([
            'caster:dash_grab',
            'caster:telekinesis_slam',
            'caster:berserker',
            'caster:hyper_speed'
        ]),
        wander: Object.freeze([
            'caster:dash_grab',
            'caster:berserker',
            'caster:hyper_speed'
        ]),
        reach: Object.freeze([
            'caster:berserker',
            'caster:hyper_speed'
        ]),
        anchor: Object.freeze([]),
        none: Object.freeze([])
    });

    const TARGET_TYPE_OPTIONS = Object.freeze([
        { id: 'anchor', label: 'Anchor' },
        { id: 'none', label: 'None' },
        { id: 'forwards', label: 'Forwards' },
        { id: 'homing', label: 'Homing' },
        { id: 'wander', label: 'Wander' },
        { id: 'reach', label: 'Reach' },
        { id: 'random', label: 'Random' }
    ]);

    const HOMING_POS_OPTIONS = Object.freeze([
        { id: 'default', label: 'Default' },
        { id: 'top_left', label: 'Top L' },
        { id: 'top_center', label: 'Top C' },
        { id: 'top_right', label: 'Top R' },
        { id: 'left_center', label: 'Mid L' },
        { id: 'right_center', label: 'Mid R' },
        { id: 'bottom_left', label: 'Bot L' },
        { id: 'bottom_center', label: 'Bot C' },
        { id: 'bottom_right', label: 'Bot R' }
    ]);

    const PROJECTILE_COUNT_OPTIONS = Object.freeze([
        { id: 'off', label: 'Off' },
        { id: '1', label: 'Burst (Single)' },
        { id: '3', label: 'Burst (3-Shot)' },
        { id: '5', label: 'Burst (5-Shot)' },
        { id: '8', label: 'Burst (8-Shot)' },
        { id: '12', label: 'Burst (12-Shot)' }
    ]);

    const BURST_AXIS_OPTIONS = Object.freeze([
        { id: 'z', label: 'Z Axis' },
        { id: 'y', label: 'Y Axis' },
        { id: 'x', label: 'X Axis' },
        { id: 'all', label: 'All' }
    ]);

    const BLAST_DIR_OPTIONS = Object.freeze([
        { id: 'random', label: 'Random' },
        { id: '-x', label: '-X' },
        { id: '+x', label: '+X' },
        { id: '-y', label: '-Y' },
        { id: '+y', label: '+Y' },
        { id: '-z', label: '-Z' },
        { id: '+z', label: '+Z' }
    ]);

    const TELEPORT_DIR_OPTIONS = Object.freeze([
        { id: 'forwards', label: 'Forwards' },
        { id: 'backwards', label: 'Backwards' },
        { id: 'behind_target', label: 'Behind Target' },
        { id: 'above_target', label: 'Above Target' },
        { id: 'random', label: 'Random' }
    ]);

    const DAMAGE_TYPE_OPTIONS = Object.freeze([
        { id: 'instant_single', label: 'Instant Single' },
        { id: 'instant_multiple', label: 'Instant Multi' },
        { id: 'constant_single', label: 'Constant Single' },
        { id: 'constant_multiple', label: 'Constant Multi' }
    ]);

    function clampNum(val, min, max, fallback) {
        const n = Number(val);
        if (!Number.isFinite(n)) return fallback;
        return Math.max(min, Math.min(max, Math.round(n * 1000) / 1000));
    }

    function getDisabledArchetypesForTarget(targetType) {
        const list = TARGET_BLUR_ARCHETYPES[targetType];
        return list ? list.slice() : [];
    }

    function isArchetypeCompatibleWithTarget(archetypeId, targetType) {
        const disabled = TARGET_BLUR_ARCHETYPES[targetType];
        if (!disabled) return true;
        return !disabled.includes(archetypeId);
    }

    function canEquipVfxInSlot(vfx, slotKey) {
        if (!vfx) return { allowed: true, reason: '' };
        const isBoss = !!(vfx.isSummon || vfx.powerArchetype === 'summon') && !!vfx.summonIsBoss;
        if (isBoss && (slotKey === 'vfx_ability' || slotKey === 'vfx_special')) {
            return {
                allowed: false,
                reason: 'Summon Boss VFX can only be equipped in Finisher.'
            };
        }
        return { allowed: true, reason: '' };
    }

    function getHyperSpeedDuration(slotKey) {
        return BALANCE_CONSTANTS.HYPER_SPEED_DURATIONS[slotKey] || BALANCE_CONSTANTS.HYPER_SPEED_DURATIONS.default;
    }

    function getMaxBerserkerDuration(hpCostPct) {
        const pct = Math.max(BALANCE_CONSTANTS.DEFAULTS.berserkerMinHpPct, Math.min(80, Number(hpCostPct) || 10));
        return Math.max(2, Math.round((pct / 10) * 2 * 10) / 10);
    }

    function getDashGrabDamageMultiplier(chargeTime) {
        const ct = Math.max(BALANCE_CONSTANTS.DEFAULTS.dashMinChargeTime, Number(chargeTime) || 1.5);
        return 1.0 + Math.max(0, ct - 1.5) * 0.5;
    }

    function hasActiveBurst(vfx) {
        if (!vfx) return false;
        const pc = String(vfx.projectileCount || 'off');
        return pc !== 'off' && pc !== '0' && pc !== '' && Object.prototype.hasOwnProperty.call(BALANCE_CONSTANTS.PROJECTILE_BURST_DAMAGE, pc);
    }

    function getBaseCostForSlot(slotKey) {
        if (slotKey === 'vfx_ability' || slotKey === 'ability') return Object.assign({}, BALANCE_CONSTANTS.COSTS.ability);
        if (slotKey === 'vfx_special' || slotKey === 'special') return Object.assign({}, BALANCE_CONSTANTS.COSTS.special);
        if (slotKey === 'vfx_finisher' || slotKey === 'finisher') return Object.assign({}, BALANCE_CONSTANTS.COSTS.finisher);
        return { aura: 0, stamina: 0 };
    }

    function isMovingTargetType(targetType) {
        return targetType === 'forwards' || targetType === 'homing' || targetType === 'wander' || targetType === 'random';
    }

    function getPrimaryTravelDistance(v) {
        if (!v) return BALANCE_CONSTANTS.DEFAULTS.travelDistance;
        const tt = v.targetType || 'forwards';
        if (tt === 'forwards') return clampNum(v.travelDistance, 1, 10, BALANCE_CONSTANTS.DEFAULTS.travelDistance);
        if (tt === 'homing') return clampNum(v.maxTravelDistance, 1, 10, BALANCE_CONSTANTS.DEFAULTS.maxTravelDistance);
        if (tt === 'wander') return clampNum(v.wanderDistance, 1, 10, BALANCE_CONSTANTS.DEFAULTS.wanderDistance);
        if (tt === 'random') {
            const rx = clampNum(v.randomTravelDistX, 1, 8, BALANCE_CONSTANTS.DEFAULTS.randomTravelDist);
            const ry = clampNum(v.randomTravelDistY, 1, 8, BALANCE_CONSTANTS.DEFAULTS.randomTravelDist);
            const rz = clampNum(v.randomTravelDistZ, 1, 8, BALANCE_CONSTANTS.DEFAULTS.randomTravelDist);
            return Math.max(rx, ry, rz);
        }
        return 0;
    }

    function getVfxSlotKnockback(slotKey) {
        if (slotKey && Object.prototype.hasOwnProperty.call(BALANCE_CONSTANTS.VFX_SLOT_KNOCKBACK, slotKey)) {
            return BALANCE_CONSTANTS.VFX_SLOT_KNOCKBACK[slotKey];
        }
        return BALANCE_CONSTANTS.VFX_SLOT_KNOCKBACK.default;
    }

    function capMeleeKnockback(kb) {
        const n = Number(kb) || 0;
        if (Math.abs(n) <= BALANCE_CONSTANTS.MAX_ATK_KNOCKBACK) return n;
        return Math.sign(n) * BALANCE_CONSTANTS.MAX_ATK_KNOCKBACK;
    }

    function getVfxMoveSpeed(targetType, runSpeed = 0.2) {
        const mult = Object.prototype.hasOwnProperty.call(BALANCE_CONSTANTS.VFX_SPEED_MULT, targetType)
            ? BALANCE_CONSTANTS.VFX_SPEED_MULT[targetType]
            : 0;
        return Math.round((Number(runSpeed) || 0.2) * mult * 10000) / 10000;
    }

    function computeTargetLifetimeSec(v, runSpeed = 0.2, blockstormDuration = 1.8) {
        const tt = (v && v.targetType) || 'forwards';
        if (isMovingTargetType(tt)) {
            const dist = Math.max(1, getPrimaryTravelDistance(v));
            const speedPerFrame = Math.max(0.01, getVfxMoveSpeed(tt, runSpeed));
            const speedPerSec = speedPerFrame * 60;
            return Math.max(0.05, Math.round((dist / speedPerSec) * 1000) / 1000);
        }
        return Math.max(0.3, Number(blockstormDuration) || 1.8);
    }

    function computeTravelDistanceCost(distanceBlocks) {
        const d = Number(distanceBlocks) || 0;
        let aura = 0;
        let stamina = 0;
        if (d > 4 && d <= 5) {
            aura = 1;
        } else if (d > 5) {
            aura = Math.round(Math.pow(d - 4, 2));
        }
        if (d >= 10) {
            stamina = 10;
        }
        return { aura, stamina };
    }

    function resolveDamageDealerStage(vfx) {
        const evs = (vfx && vfx.events) || {};
        const arch = (vfx && vfx.powerArchetype) || 'standard';
        const isNonDamageArch = arch === 'none' || arch === 'caster:berserker' || arch === 'caster:hyper_speed';
        const hasStart = !!(evs.atStart && evs.atStart.spawnVfx && evs.atStart.spawnVfx.enabled);
        const hasCollision = !!(evs.atImpact && evs.atImpact.spawnVfx && evs.atImpact.spawnVfx.enabled);
        const collisionDmgAnchorRaw = evs.atImpact && evs.atImpact.dmgAnchor;
        const collisionIsDmgAnchor = hasCollision && collisionDmgAnchorRaw !== false;
        const hasTravelDist = !!(evs.atPeak && evs.atPeak.spawnVfx && evs.atPeak.spawnVfx.enabled);
        const hasEnd = !!(evs.atEnd && evs.atEnd.spawnVfx && evs.atEnd.spawnVfx.enabled);

        let activeStage = isNonDamageArch ? 'none' : 'root';
        let rootCanDamage = false;
        const startCanDamage = false;
        let collisionCanDamage = false;
        let travelDistCanDamage = false;
        let endCanDamage = false;

        if (!isNonDamageArch) {
            if (collisionIsDmgAnchor) {
                activeStage = 'atImpact';
                collisionCanDamage = true;
            } else if (hasTravelDist) {
                activeStage = 'atPeak';
                travelDistCanDamage = true;
            } else if (hasEnd) {
                activeStage = 'atEnd';
                endCanDamage = true;
            } else {
                activeStage = 'root';
                rootCanDamage = true;
            }
        }

        return {
            activeStage,
            isNonDamageArch,
            hasStart,
            hasCollision,
            collisionIsDmgAnchor,
            hasTravelDist,
            hasEnd,
            rootCanDamage,
            startCanDamage,
            collisionCanDamage,
            travelDistCanDamage,
            endCanDamage
        };
    }

    function sanitizeVfxCompatibility(v) {
        if (!v) {
            return {
                damageBlurred: false,
                damageLocked: false,
                targetLocked: false,
                reachLocked: false,
                collisionDisabled: false,
                piercingLocked: false,
                homingLocked: true,
                spawnPosLocked: false,
                burstLocked: false,
                notes: []
            };
        }

        // Remove Execute Snap if present on legacy records
        if (v.powerArchetype === 'caster:thanos_snap' || v.powerArchetype === 'caster:rapid_hits') {
            v.powerArchetype = 'standard';
            v.casterEffect = 'none';
        }
        if (v.casterEffect === 'thanos_snap' || v.casterEffect === 'rapid_hits') {
            v.casterEffect = 'none';
        }

        const arch = v.powerArchetype || 'standard';
        const ap = v.archetypeParams || (v.archetypeParams = {});

        // Enforce caps & minimums on archetypeParams
        if (ap.knockback !== undefined) {
            ap.knockback = clampNum(ap.knockback, 0, 0.45, BALANCE_CONSTANTS.DEFAULTS.knockback);
        }
        if (ap.orbitRadius !== undefined) {
            ap.orbitRadius = Math.max(0.5, Math.min(BALANCE_CONSTANTS.DEFAULTS.orbitRadiusMax, Number(ap.orbitRadius) || 1.4));
        }
        if (ap.launchForce !== undefined) {
            ap.launchForce = Math.max(0.5, Math.min(BALANCE_CONSTANTS.DEFAULTS.launchMaxHeight, Number(ap.launchForce) || 3.0));
        }
        if (ap.hpCostPct !== undefined || arch === 'caster:berserker') {
            const pct = Math.max(BALANCE_CONSTANTS.DEFAULTS.berserkerMinHpPct, Math.min(80, Number(ap.hpCostPct) || 10));
            ap.hpCostPct = pct;
            const maxDur = getMaxBerserkerDuration(pct);
            const curDur = Number(ap.buffDuration);
            ap.buffDuration = (!Number.isFinite(curDur) || curDur < 2) ? maxDur : Math.min(maxDur, curDur);
        }
        if (arch === 'caster:dash_grab') {
            ap.chargeTime = Math.max(BALANCE_CONSTANTS.DEFAULTS.dashMinChargeTime, Math.min(5.0, Number(ap.chargeTime) || 1.5));
        }
        if (arch === 'physics:shadow_teleport') {
            if (!v.teleportDirection) v.teleportDirection = 'forwards';
            if (!Number.isFinite(Number(v.teleportRange))) v.teleportRange = 5.0;
        }
        if (!v.projectileCount) v.projectileCount = 'off';
        if (!v.burstType) v.burstType = 'z';
        if (!v.blastDirection) v.blastDirection = 'random';
        if (!v.initialHomingPos) v.initialHomingPos = 'default';

        // Clean removed legacy fields
        delete ap.ccDuration;
        delete ap.executePct;
        delete ap.slamDamage;
        delete ap.throwDamage;

        // If targetType and powerArchetype conflict, move targetType
        if (!isArchetypeCompatibleWithTarget(arch, v.targetType || 'forwards')) {
            if (arch === 'caster:berserker' || arch === 'caster:hyper_speed') {
                v.targetType = 'anchor';
            } else if (arch === 'caster:dash_grab') {
                v.targetType = 'forwards';
            } else if (arch === 'caster:telekinesis_slam' || arch === 'physics:ground_quake') {
                v.targetType = 'reach';
            }
        }

        const tt = v.targetType || 'forwards';

        // Normalize & clamp specialized Target Reach parameters
        v.travelDistance = clampNum(v.travelDistance, 1, 10, BALANCE_CONSTANTS.DEFAULTS.travelDistance);
        v.hitboxSizeY = clampNum(v.hitboxSizeY, 1, 3, BALANCE_CONSTANTS.DEFAULTS.hitboxSizeY);
        v.hitboxSizeZ = clampNum(v.hitboxSizeZ, 1, 3, BALANCE_CONSTANTS.DEFAULTS.hitboxSizeZ);

        const areaMaxX = (tt === 'anchor') ? 5 : 10;
        v.areaReachX = clampNum(v.areaReachX, 1, areaMaxX, BALANCE_CONSTANTS.DEFAULTS.areaReachX);
        v.areaReachY = clampNum(v.areaReachY, 1, 5, BALANCE_CONSTANTS.DEFAULTS.areaReachY);
        v.areaReachZ = clampNum(v.areaReachZ, 1, 5, BALANCE_CONSTANTS.DEFAULTS.areaReachZ);

        v.maxReachX = clampNum(v.maxReachX, 1, 5, BALANCE_CONSTANTS.DEFAULTS.maxReachX);
        v.maxReachY = clampNum(v.maxReachY, 1, 5, BALANCE_CONSTANTS.DEFAULTS.maxReachY);
        v.maxReachZ = clampNum(v.maxReachZ, 1, 5, BALANCE_CONSTANTS.DEFAULTS.maxReachZ);

        v.maxTravelDistance = clampNum(v.maxTravelDistance, 1, 10, BALANCE_CONSTANTS.DEFAULTS.maxTravelDistance);
        v.wanderDistance = clampNum(v.wanderDistance, 1, 10, BALANCE_CONSTANTS.DEFAULTS.wanderDistance);
        v.targetDetection = clampNum(v.targetDetection, 1, 4, BALANCE_CONSTANTS.DEFAULTS.targetDetection);

        v.randomTravelDistX = clampNum(v.randomTravelDistX, 1, 8, BALANCE_CONSTANTS.DEFAULTS.randomTravelDist);
        v.randomTravelDistY = clampNum(v.randomTravelDistY, 1, 8, BALANCE_CONSTANTS.DEFAULTS.randomTravelDist);
        v.randomTravelDistZ = clampNum(v.randomTravelDistZ, 1, 8, BALANCE_CONSTANTS.DEFAULTS.randomTravelDist);

        // Clamp At Travel Distance customDistance if moving
        if (v.events && v.events.atPeak && isMovingTargetType(tt)) {
            const maxDist = Math.max(1, getPrimaryTravelDistance(v));
            const maxCustom = Math.max(0.5, maxDist - 0.5);
            v.events.atPeak.customDistance = clampNum(v.events.atPeak.customDistance, 0.5, maxCustom, Math.min(maxCustom, Math.round(maxDist * 5) / 10));
        }

        const notes = [];
        const isNoneArch = (arch === 'none');
        const isNoDmgBuff = (arch === 'caster:berserker' || arch === 'caster:hyper_speed');
        const burstOn = hasActiveBurst(v);

        const damageBlurred = isNoneArch || isNoDmgBuff || burstOn;
        const damageLocked = damageBlurred || arch === 'summon';
        const targetLocked = false;
        const reachLocked = false;
        const collisionDisabled = (tt === 'anchor' || tt === 'none' || tt === 'reach');
        const piercingLocked = isNoneArch || isNoDmgBuff || arch === 'summon' || collisionDisabled;
        const homingLocked = (tt !== 'homing');
        const spawnPosLocked = (tt === 'homing' && (v.initialHomingPos || 'default') !== 'default');
        const burstLocked = isNoneArch || isNoDmgBuff || arch === 'summon';

        if (piercingLocked) {
            v.piercing = false;
        } else {
            v.piercing = !!v.piercing;
        }

        if (isNoneArch) notes.push('Archetype None: pure visual, no damage (Damage Type blurred)');
        if (isNoDmgBuff) notes.push('Berserker / Hyper Speed: no damage (Damage Type blurred)');
        if (burstOn && !isNoneArch && !isNoDmgBuff) notes.push('Projectile Burst active: fixed per-projectile damage (Damage Type blurred)');
        if (arch === 'summon') {
            if (v.damageType !== 'instant_single') v.damageType = 'instant_single';
            if (collisionDisabled && v.summonTrigger === 'collision') {
                v.summonTrigger = 'instant';
            }
            if (v.summonIsBoss) notes.push('Summon Boss: Finisher slot only');
        }
        if (tt === 'anchor') notes.push('Anchor: follows caster · At Travel Dist uses Lifetime %');
        else if (tt === 'none') notes.push('None: stationary cast point · At Travel Dist uses Lifetime %');
        else if (tt === 'homing') notes.push('Homing: Z Depth Reach fixed at 2.8 blocks');
        else if (tt === 'reach') notes.push('Reach: instant X strike · Height fixed 1.0, Depth fixed 0.8');
        if (spawnPosLocked) notes.push('Homing screen corner overrides Spawn Pos');

        return {
            damageBlurred,
            damageLocked,
            targetLocked,
            reachLocked,
            collisionDisabled,
            piercingLocked,
            homingLocked,
            spawnPosLocked,
            burstLocked,
            notes
        };
    }

    function computeVfxCombatProfile(v, slotKey = null) {
        const baseCost = getBaseCostForSlot(slotKey);
        const arch = (v && v.powerArchetype) || 'standard';
        const ap = (v && v.archetypeParams) || {};
        const tt = (v && v.targetType) || 'forwards';
        const dmgType = (v && v.damageType) || 'instant_single';

        let extraAura = 0;
        let extraStamina = 0;

        const isNoneArch = (arch === 'none');
        const isNoDmgBuff = (arch === 'caster:berserker' || arch === 'caster:hyper_speed');
        const burstActive = hasActiveBurst(v) && !isNoneArch && !isNoDmgBuff && arch !== 'summon';
        const damageBlurred = isNoneArch || isNoDmgBuff || burstActive;
        const dmgStage = resolveDamageDealerStage(v);

        // 1. Damage calculation (single-stage payload)
        let damagePerHit = 0;
        let maxHits = 0;
        let isMultiple = false;
        let isConstant = false;
        let projectileCount = 1;

        if (isNoneArch || isNoDmgBuff) {
            damagePerHit = 0;
            maxHits = 0;
        } else if (burstActive) {
            const pcKey = String(v.projectileCount);
            projectileCount = parseInt(pcKey, 10) || 1;
            damagePerHit = BALANCE_CONSTANTS.PROJECTILE_BURST_DAMAGE[pcKey] || 18;
            maxHits = 1;
        } else {
            const dtCfg = BALANCE_CONSTANTS.DAMAGE_TYPES[dmgType] || BALANCE_CONSTANTS.DAMAGE_TYPES.instant_single;
            damagePerHit = dtCfg.perHit;
            maxHits = dtCfg.hits;
            isMultiple = dtCfg.isMultiple;
            isConstant = dtCfg.isConstant;
        }

        // 2. Specialized Target Reach & Exponential Travel Distance costs (no scaleX/Y or hitRangeX/Y/Z)
        if (v && !isNoneArch) {
            if (isMovingTargetType(tt)) {
                const dist = getPrimaryTravelDistance(v);
                const tCost = computeTravelDistanceCost(dist);
                extraAura += tCost.aura;
                extraStamina += tCost.stamina;
            }

            if (tt === 'forwards') {
                const hy = clampNum(v.hitboxSizeY, 1, 3, BALANCE_CONSTANTS.DEFAULTS.hitboxSizeY);
                const hz = clampNum(v.hitboxSizeZ, 1, 3, BALANCE_CONSTANTS.DEFAULTS.hitboxSizeZ);
                extraAura += Math.max(0, Math.round((hy - 1.5) * 3));
                extraAura += Math.max(0, Math.round((hz - 1.5) * 5));
            } else if (tt === 'anchor') {
                const ax = clampNum(v.areaReachX, 1, 5, BALANCE_CONSTANTS.DEFAULTS.areaReachX);
                const ay = clampNum(v.areaReachY, 1, 5, BALANCE_CONSTANTS.DEFAULTS.areaReachY);
                const az = clampNum(v.areaReachZ, 1, 5, BALANCE_CONSTANTS.DEFAULTS.areaReachZ);
                extraAura += Math.max(0, Math.round((ax - 2.0) * 4));
                extraAura += Math.max(0, Math.round((ay - 2.0) * 3));
                extraAura += Math.max(0, Math.round((az - 1.8) * 6));
            } else if (tt === 'none') {
                const mx = clampNum(v.maxReachX, 1, 5, BALANCE_CONSTANTS.DEFAULTS.maxReachX);
                const my = clampNum(v.maxReachY, 1, 5, BALANCE_CONSTANTS.DEFAULTS.maxReachY);
                const mz = clampNum(v.maxReachZ, 1, 5, BALANCE_CONSTANTS.DEFAULTS.maxReachZ);
                extraAura += Math.max(0, Math.round((mx - 2.0) * 4));
                extraAura += Math.max(0, Math.round((my - 2.0) * 3));
                extraAura += Math.max(0, Math.round((mz - 1.8) * 6));
            } else if (tt === 'wander') {
                const td = clampNum(v.targetDetection, 1, 4, BALANCE_CONSTANTS.DEFAULTS.targetDetection);
                extraAura += Math.max(0, Math.round((td - 2.0) * 3));
            } else if (tt === 'reach') {
                const rx = clampNum(v.areaReachX, 1, 10, BALANCE_CONSTANTS.DEFAULTS.areaReachX);
                extraAura += Math.max(0, Math.round((rx - 2.0) * 4));
            } else if (tt === 'random') {
                const rz = clampNum(v.randomTravelDistZ, 1, 8, BALANCE_CONSTANTS.DEFAULTS.randomTravelDist);
                extraAura += Math.max(0, Math.round((rz - 4.0) * 2));
            }

            // Piercing tax (+15 Aura, +10 Stamina) on compatible moving projectiles
            const piercingDisabled = isNoDmgBuff || arch === 'summon' || (tt === 'anchor' || tt === 'none' || tt === 'reach');
            if (v.piercing && !piercingDisabled) {
                extraAura += BALANCE_CONSTANTS.DEFAULTS.piercingAura;
                extraStamina += BALANCE_CONSTANTS.DEFAULTS.piercingStamina;
            }
        }

        // 3. Slot-based Knockback (0.25 Ability, 0.45 Special & Finisher; 0 extra aura)
        const knockback = getVfxSlotKnockback(slotKey);

        // 4. Is Loop (+20 Extra Cost only if NOT None archetype)
        if (v && v.isLoop && !isNoneArch) {
            extraAura += BALANCE_CONSTANTS.DEFAULTS.loopExtraAura;
        }

        // 5. Archetype-specific extra costs & damage adjustments
        if (v && (arch === 'summon' || v.isSummon)) {
            const count = Math.max(1, Math.min(999, parseInt(v.summonCount, 10) || 1));
            const lifetime = Math.max(1, Number(v.summonTime) || 8.0);
            let summonAura = 0;
            if (v.summonIsBoss) {
                summonAura = 12 * count;
            } else {
                if (v.isStand) summonAura = 5;
                else if (v.isMinion) summonAura = 10;
                else summonAura = 15;

                if (lifetime < BALANCE_CONSTANTS.DEFAULTS.summonLowTimeThreshold) {
                    summonAura = Math.max(0, summonAura - BALANCE_CONSTANTS.DEFAULTS.summonLowTimeDiscount);
                }
            }
            extraAura += summonAura;
        }

        if (arch === 'physics:pull_slow') {
            const pr = Number.isFinite(Number(ap.pullRadius)) ? Number(ap.pullRadius) : BALANCE_CONSTANTS.DEFAULTS.pullRadius;
            const ps = Number.isFinite(Number(ap.pullStrength)) ? Number(ap.pullStrength) : BALANCE_CONSTANTS.DEFAULTS.pullStrength;
            extraAura += Math.max(0, Math.round(pr - BALANCE_CONSTANTS.DEFAULTS.pullRadius));
            extraAura += Math.max(0, Math.round((ps - BALANCE_CONSTANTS.DEFAULTS.pullStrength) / 0.10));
        } else if (arch === 'physics:orbit_trap') {
            const tr = Number.isFinite(Number(ap.trapRadius)) ? Number(ap.trapRadius) : BALANCE_CONSTANTS.DEFAULTS.trapRadius;
            extraAura += Math.max(0, Math.round((tr - BALANCE_CONSTANTS.DEFAULTS.trapRadius) / 0.25));
        } else if (arch === 'physics:warp') {
            extraAura += 10;
            extraStamina += 5;
        } else if (arch === 'physics:freeze_trap') {
            extraAura += 10;
            extraStamina += 5;
        } else if (arch === 'caster:hyper_speed') {
            extraAura += 20;
            extraStamina += 10;
        } else if (arch === 'caster:dash_grab') {
            if (!isNoneArch && !isNoDmgBuff) {
                const mult = getDashGrabDamageMultiplier(ap.chargeTime);
                damagePerHit = Math.round(damagePerHit * mult);
            }
        } else if (arch === 'caster:telekinesis_slam') {
            const height = Math.max(1, Math.round(Number(ap.slamHeight) || 5));
            extraAura += height * 2;
            if (!isNoneArch && !isNoDmgBuff) {
                damagePerHit += height;
            }
        } else if (arch === 'caster:telekinesis_throw') {
            const dist = Math.max(1, Math.round(Number(ap.throwRange) || 8));
            extraAura += dist * 2;
        }

        const auraCost = baseCost.aura + extraAura;
        const staminaCost = baseCost.stamina + extraStamina;

        return {
            baseAura: baseCost.aura,
            baseStamina: baseCost.stamina,
            extraAura,
            extraStamina,
            auraCost,
            staminaCost,
            knockback,
            damagePerHit,
            maxHits,
            totalBaseDamage: damagePerHit * maxHits * projectileCount,
            projectileCount,
            isMultiple,
            isConstant,
            damageBlurred,
            burstActive,
            damageStage: dmgStage
        };
    }

    return {
        BALANCE_CONSTANTS,
        TARGET_BLUR_ARCHETYPES,
        TARGET_TYPE_OPTIONS,
        HOMING_POS_OPTIONS,
        PROJECTILE_COUNT_OPTIONS,
        BURST_AXIS_OPTIONS,
        BLAST_DIR_OPTIONS,
        TELEPORT_DIR_OPTIONS,
        DAMAGE_TYPE_OPTIONS,
        getDisabledArchetypesForTarget,
        isArchetypeCompatibleWithTarget,
        canEquipVfxInSlot,
        getHyperSpeedDuration,
        getMaxBerserkerDuration,
        getDashGrabDamageMultiplier,
        hasActiveBurst,
        getBaseCostForSlot,
        isMovingTargetType,
        getPrimaryTravelDistance,
        getVfxSlotKnockback,
        capMeleeKnockback,
        getVfxMoveSpeed,
        computeTargetLifetimeSec,
        computeTravelDistanceCost,
        resolveDamageDealerStage,
        sanitizeVfxCompatibility,
        computeVfxCombatProfile
    };
}));
