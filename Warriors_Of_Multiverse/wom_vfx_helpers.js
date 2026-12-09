(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.WOMVfxHelpers = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : window, function () {
  'use strict';

  const EVENT_HOOKS = ['atStart', 'atImpact', 'atPeak', 'atEnd'];

  const DEFAULT_EVENT_SFX = {
    atStart: { enabled: false, presetId: 'whoosh', name: 'Energy Whoosh', sfxName: '', dataUrl: null },
    atImpact: { enabled: false, presetId: 'thud', name: 'Block Thud', sfxName: '', dataUrl: null },
    atPeak: { enabled: false, presetId: 'explosion', name: 'Blast Wave', sfxName: '', dataUrl: null },
    atEnd: { enabled: false, presetId: 'pop', name: 'Soft Pop', sfxName: '', dataUrl: null },
  };

  function deepClone(obj) {
    return obj ? JSON.parse(JSON.stringify(obj)) : null;
  }

  function createDefaultColorMap() {
    return {
      presetId: 'native',
      color1: '#ef4444',
      color2: '#7f1d1d',
      color3: '#fecaca',
    };
  }

  function normalizeColorMap(raw) {
    const def = createDefaultColorMap();
    if (!raw || typeof raw !== 'object') return def;
    return {
      presetId: typeof raw.presetId === 'string' && raw.presetId ? raw.presetId : 'native',
      color1: /^#[0-9a-f]{6}$/i.test(raw.color1 || '') ? raw.color1 : def.color1,
      color2: /^#[0-9a-f]{6}$/i.test(raw.color2 || '') ? raw.color2 : def.color2,
      color3: /^#[0-9a-f]{6}$/i.test(raw.color3 || '') ? raw.color3 : def.color3,
    };
  }

  function clampNum(val, min, max, fallback = 0) {
    const n = Number(val);
    if (!Number.isFinite(n)) return fallback;
    return Math.max(min, Math.min(max, Math.round(n * 1000) / 1000));
  }

  function clampNodeTransform(raw) {
    const src = raw && typeof raw === 'object' ? raw : {};
    const off = src.offset && typeof src.offset === 'object' ? src.offset : {};
    const rot = src.rotation && typeof src.rotation === 'object' ? src.rotation : {};
    return {
      offset: {
        x: clampNum(off.x, -12, 12, 0),
        y: clampNum(off.y, -8, 12, 0),
        z: clampNum(off.z, -12, 12, 0),
      },
      rotation: {
        x: clampNum(rot.x, -180, 180, 0),
        y: clampNum(rot.y, -180, 180, 0),
        z: clampNum(rot.z, -180, 180, 0),
      },
      scale: clampNum(src.scale, 0.1, 5.0, 1.0),
    };
  }

  function createDefaultRootVisual() {
    return {
      offset: { x: 0, y: 0, z: 0 },
      rotation: { x: 0, y: 0, z: 0 },
      scale: 1.0,
      colorMap: createDefaultColorMap(),
    };
  }

  function normalizeRootVisual(raw) {
    const tr = clampNodeTransform(raw);
    return {
      offset: tr.offset,
      rotation: tr.rotation,
      scale: tr.scale,
      colorMap: normalizeColorMap(raw && raw.colorMap),
    };
  }

  function createEmptyEventSlot(hook) {
    const defSfx = DEFAULT_EVENT_SFX[hook] || DEFAULT_EVENT_SFX.atStart;
    const base = {
      playSfx: Object.assign({}, defSfx),
      spawnParticle: { enabled: false, presetName: 'Sparkles', sourceType: 'builtin' },
      spawnVfx: {
        enabled: false,
        presetName: 'Laser Beam',
        sourceType: 'builtin',
        targetName: '',
        offset: { x: 0, y: 0, z: 0 },
        rotation: { x: 0, y: 0, z: 0 },
        scale: 1.0,
        colorMap: createDefaultColorMap(),
      },
    };
    if (hook === 'atImpact') {
      base.dmgAnchor = true;
    }
    if (hook === 'atPeak') {
      base.mode = 'max';
      base.customDistance = 2.0;
      base.lifetimePct = 0.5;
      base.peakProgress = 0.5;
      base.cameraShake = 0;
    }
    return base;
  }

  function createEmptyVfxEvents() {
    return {
      atStart: createEmptyEventSlot('atStart'),
      atImpact: createEmptyEventSlot('atImpact'),
      atPeak: createEmptyEventSlot('atPeak'),
      atEnd: createEmptyEventSlot('atEnd'),
    };
  }

  function normalizeSpawnVfxSlot(rawSlot) {
    const defSlot = createEmptyEventSlot('atStart').spawnVfx;
    const raw = rawSlot && typeof rawSlot === 'object' ? deepClone(rawSlot) : {};
    const tr = clampNodeTransform(raw);
    const slot = Object.assign({}, defSlot, raw, {
      offset: tr.offset,
      rotation: tr.rotation,
      scale: tr.scale,
      colorMap: normalizeColorMap(raw.colorMap),
    });
    slot.enabled = !!slot.enabled;
    if (!slot.targetName) {
      if (slot.sourceType === 'imported' && slot.importedIdentifier) {
        slot.targetName = slot.importedIdentifier;
      } else if (slot.presetName && slot.enabled) {
        slot.targetName = slot.presetName;
      }
    }
    return slot;
  }

  function normalizePlaySfxSlot(rawSlot, hook) {
    const defSfx = DEFAULT_EVENT_SFX[hook] || DEFAULT_EVENT_SFX.atStart;
    const slot = Object.assign({}, defSfx, rawSlot && typeof rawSlot === 'object' ? deepClone(rawSlot) : {});
    slot.enabled = !!slot.enabled;
    if (typeof slot.sfxName !== 'string') {
      slot.sfxName = (rawSlot && typeof rawSlot.name === 'string' && slot.enabled && !rawSlot.dataUrl)
        ? rawSlot.name
        : '';
    }
    return slot;
  }

  function stripBlockstormAimAndEvents(parsedState) {
    if (!parsedState || typeof parsedState !== 'object') return parsedState;
    const cloned = deepClone(parsedState);
    if (cloned.directional && typeof cloned.directional === 'object') {
      cloned.directional.aimMode = 'forward';
      cloned.directional.yaw = 0;
      cloned.directional.pitch = 0;
      cloned.directional.roll = 0;
      cloned.directional.spreadAngle = 0;
      cloned.directional.offsetX = 0;
      cloned.directional.offsetY = 1.5;
      cloned.directional.offsetZ = 0;
      cloned.directional.followGizmo = false;
    }
    cloned.events = createEmptyVfxEvents();
    return cloned;
  }

  function applyColorMapToVfxState(vfxState, colorMap, applyRampFn) {
    if (!vfxState || typeof vfxState !== 'object') return vfxState;
    const cm = normalizeColorMap(colorMap);
    if (cm.presetId === 'native') return vfxState;
    if (typeof applyRampFn === 'function') {
      return applyRampFn(vfxState, cm.color1, cm.color2, cm.color3, false);
    }
    if (vfxState.shader && typeof vfxState.shader === 'object') {
      vfxState.shader.primaryColor = cm.color1;
      vfxState.shader.secondaryColor = cm.color2;
      vfxState.shader.accentColor = cm.color3;
    }
    return vfxState;
  }

  function normalizeVfxEvents(rawVfx, parsedBlockstormState) {
    const base = createEmptyVfxEvents();
    const srcEvents = (rawVfx && rawVfx.events && typeof rawVfx.events === 'object')
      ? rawVfx.events
      : ((parsedBlockstormState && parsedBlockstormState.events) || {});

    EVENT_HOOKS.forEach((hook) => {
      const incoming = (srcEvents && srcEvents[hook]) || {};
      const merged = createEmptyEventSlot(hook);
      merged.playSfx = normalizePlaySfxSlot(incoming.playSfx, hook);
      merged.spawnParticle = Object.assign(
        merged.spawnParticle,
        incoming.spawnParticle && typeof incoming.spawnParticle === 'object' ? deepClone(incoming.spawnParticle) : {}
      );
      merged.spawnVfx = normalizeSpawnVfxSlot(incoming.spawnVfx);
      if (hook === 'atImpact') {
        merged.dmgAnchor = incoming.dmgAnchor === false ? false : true;
      }
      if (hook === 'atPeak') {
        merged.mode = incoming.mode === 'custom' ? 'custom' : 'max';
        const rawLp = incoming.lifetimePct !== undefined ? incoming.lifetimePct : incoming.peakProgress;
        const lp = Number(rawLp);
        const clampedLp = Number.isFinite(lp) ? Math.max(0.1, Math.min(0.9, lp)) : 0.5;
        merged.lifetimePct = clampedLp;
        merged.peakProgress = clampedLp;
        const maxTravel = Math.max(1, getTargetTravelDistanceLimit(rawVfx));
        const maxCustom = Math.max(0.5, maxTravel - 0.5);
        merged.customDistance = clampNum(incoming.customDistance, 0.5, maxCustom, Math.min(maxCustom, Math.round(maxTravel * 5) / 10));
        const cs = Number(incoming.cameraShake);
        merged.cameraShake = Number.isFinite(cs) ? Math.max(0, Math.min(1, cs)) : 0;
      }
      base[hook] = merged;
    });

    // Legacy migration: sfx -> atStart.playSfx, hitSfx -> atImpact.playSfx, doubleVfx -> atImpact.spawnVfx
    if (rawVfx && rawVfx.sfx && !base.atStart.playSfx.enabled && !base.atStart.playSfx.sfxName) {
      base.atStart.playSfx.enabled = true;
      base.atStart.playSfx.sfxName = String(rawVfx.sfx);
      base.atStart.playSfx.name = String(rawVfx.sfx);
    }
    if (rawVfx && rawVfx.hitSfx && !base.atImpact.playSfx.enabled && !base.atImpact.playSfx.sfxName) {
      base.atImpact.playSfx.enabled = true;
      base.atImpact.playSfx.sfxName = String(rawVfx.hitSfx);
      base.atImpact.playSfx.name = String(rawVfx.hitSfx);
    }
    if (rawVfx && rawVfx.doubleVfx && !base.atImpact.spawnVfx.enabled) {
      const legacyTarget = String(rawVfx.doubleVfx).trim();
      if (legacyTarget && legacyTarget !== rawVfx.name) {
        base.atImpact.spawnVfx = normalizeSpawnVfxSlot({
          enabled: true,
          sourceType: 'imported',
          importedIdentifier: legacyTarget,
          presetName: legacyTarget,
          targetName: legacyTarget,
        });
      }
    }

    return base;
  }

  function extractParsedBlockstormState(rawJson, parseVfxJson, createInitialVfxState) {
    if (rawJson && typeof rawJson === 'object' && 'shape' in rawJson && 'shader' in rawJson && !('blockstorm_vfx' in rawJson)) {
      return deepClone(rawJson);
    }
    if (rawJson && typeof parseVfxJson === 'function') {
      try {
        return parseVfxJson(rawJson);
      } catch (_) { /* fall through */ }
    }
    if (typeof createInitialVfxState === 'function') {
      return createInitialVfxState();
    }
    return null;
  }

  function buildMergedRuntimeLibrary(opts) {
    const options = opts || {};
    const parseVfxJson = options.parseVfxJson;
    const createInitialVfxState = options.createInitialVfxState;
    const lib = {};

    if (options.persistenceLibrary && typeof options.persistenceLibrary === 'object') {
      for (const [k, entry] of Object.entries(options.persistenceLibrary)) {
        if (!entry) continue;
        const raw = entry.blockstormJson || entry.json || entry;
        const st = extractParsedBlockstormState(raw, parseVfxJson, null);
        if (st) lib[k] = st;
      }
    }

    if (Array.isArray(options.builtinVfxFiles)) {
      options.builtinVfxFiles.forEach((item) => {
        if (!item || !item.json) return;
        const id = item.name || (item.filename ? item.filename.replace(/(\.vfx)?\.json$/i, '') : '');
        const st = extractParsedBlockstormState(item.json, parseVfxJson, null);
        if (st) {
          if (id && !lib[id]) lib[id] = st;
          if (st.identifier && !lib[st.identifier]) lib[st.identifier] = st;
        }
      });
    }

    if (Array.isArray(options.dbVfx)) {
      options.dbVfx.forEach((item) => {
        if (!item || !item.json) return;
        const st = extractParsedBlockstormState(item.json, parseVfxJson, null);
        if (st) {
          if (item.name && !lib[item.name]) lib[item.name] = st;
          if (st.identifier && !lib[st.identifier]) lib[st.identifier] = st;
        }
      });
    }

    if (Array.isArray(options.vfxList)) {
      options.vfxList.forEach((v) => {
        if (!v) return;
        const st = extractParsedBlockstormState(v.blockstormJson, parseVfxJson, createInitialVfxState);
        if (!st) return;
        if (v.events) {
          st.events = syncEventsObjectForRuntime(v.events, lib);
        }
        if (v.name) lib[v.name] = st;
        if (v.blockstormIdentifier && !lib[v.blockstormIdentifier]) {
          lib[v.blockstormIdentifier] = st;
        }
      });
    }

    return lib;
  }

  function syncEventsObjectForRuntime(events, runtimeLib, builtinPresetNames) {
    const out = {};
    const builtinSet = new Set(Array.isArray(builtinPresetNames) ? builtinPresetNames : []);
    EVENT_HOOKS.forEach((hook) => {
      const src = (events && events[hook]) || createEmptyEventSlot(hook);
      const clone = deepClone(src);
      const sv = normalizeSpawnVfxSlot(clone.spawnVfx);
      const target = sv.targetName || sv.importedIdentifier || sv.presetName || '';
      if (sv.enabled && target) {
        if (runtimeLib && runtimeLib[target]) {
          sv.sourceType = 'imported';
          sv.importedIdentifier = target;
          const baseCfg = deepClone(runtimeLib[target]);
          // Ignore Blockstorm's internal Aim/Events on chained targets; WOM owns them
          const stripped = stripBlockstormAimAndEvents(baseCfg);
          applyColorMapToVfxState(stripped, sv.colorMap);
          sv.importedConfig = stripped;
          sv.presetName = stripped.preset || sv.presetName || 'Laser Beam';
        } else if (builtinSet.has(target) || sv.sourceType === 'builtin') {
          sv.sourceType = 'builtin';
          sv.presetName = target;
          delete sv.importedIdentifier;
          if (sv.importedConfig) {
            applyColorMapToVfxState(sv.importedConfig, sv.colorMap);
          }
        } else {
          sv.sourceType = 'imported';
          sv.importedIdentifier = target;
          if (sv.importedConfig) {
            applyColorMapToVfxState(sv.importedConfig, sv.colorMap);
          }
        }
      }
      clone.spawnVfx = sv;
      out[hook] = clone;
    });
    return out;
  }

  function syncVfxEventsToRecord(vfxRecord, runtimeLib, builtinPresetNames) {
    if (!vfxRecord) return null;
    vfxRecord.rootVisual = normalizeRootVisual(vfxRecord.rootVisual);
    vfxRecord.events = normalizeVfxEvents(vfxRecord, null);

    // Strip self-reference loops directly
    EVENT_HOOKS.forEach((hook) => {
      const sv = vfxRecord.events[hook].spawnVfx;
      const target = sv.targetName || sv.importedIdentifier || '';
      if (sv.enabled && vfxRecord.name && target === vfxRecord.name) {
        sv.enabled = false;
      }
    });

    // Keep legacy top-level sfx/hitSfx synchronized for compatibility
    vfxRecord.sfx = (vfxRecord.events.atStart.playSfx.enabled && vfxRecord.events.atStart.playSfx.sfxName)
      ? vfxRecord.events.atStart.playSfx.sfxName
      : null;
    vfxRecord.hitSfx = (vfxRecord.events.atImpact.playSfx.enabled && vfxRecord.events.atImpact.playSfx.sfxName)
      ? vfxRecord.events.atImpact.playSfx.sfxName
      : null;

    if (vfxRecord.blockstormJson && typeof vfxRecord.blockstormJson === 'object') {
      const synced = syncEventsObjectForRuntime(vfxRecord.events, runtimeLib, builtinPresetNames);
      if ('shape' in vfxRecord.blockstormJson && !('blockstorm_vfx' in vfxRecord.blockstormJson)) {
        vfxRecord.blockstormJson.events = synced;
      } else if (vfxRecord.blockstormJson.blockstorm_vfx && vfxRecord.blockstormJson.blockstorm_vfx['x-blockstorm-vfx-state']) {
        vfxRecord.blockstormJson.blockstorm_vfx['x-blockstorm-vfx-state'].events = synced;
      }
    }
    return vfxRecord.events;
  }

  function detectVfxChainCycle(sourceName, candidateTargetName, vfxList) {
    if (!sourceName || !candidateTargetName) return false;
    if (sourceName === candidateTargetName) return true;
    const byName = new Map();
    if (Array.isArray(vfxList)) {
      vfxList.forEach((item) => {
        if (item && item.name) byName.set(item.name, item);
      });
    }
    const visited = new Set([sourceName]);
    const queue = [candidateTargetName];
    while (queue.length > 0) {
      const cur = queue.shift();
      if (cur === sourceName) return true;
      if (visited.has(cur)) continue;
      visited.add(cur);
      const rec = byName.get(cur);
      if (!rec || !rec.events) continue;
      EVENT_HOOKS.forEach((hook) => {
        const sv = rec.events[hook] && rec.events[hook].spawnVfx;
        if (sv && sv.enabled) {
          const nextName = sv.targetName || sv.importedIdentifier || '';
          if (nextName) queue.push(nextName);
        }
      });
    }
    return false;
  }

  // --- HSV & HEXAGON COLOR WHEEL MATH ---
  function hsvToHex(hDeg, s, v) {
    const h = ((Number(hDeg) % 360) + 360) % 360;
    const sat = Math.max(0, Math.min(1, Number(s) || 0));
    const val = Math.max(0, Math.min(1, Number(v) || 0));
    const c = val * sat;
    const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
    const m = val - c;
    let r = 0, g = 0, b = 0;
    if (h < 60) { r = c; g = x; b = 0; }
    else if (h < 120) { r = x; g = c; b = 0; }
    else if (h < 180) { r = 0; g = c; b = x; }
    else if (h < 240) { r = 0; g = x; b = c; }
    else if (h < 300) { r = x; g = 0; b = c; }
    else { r = c; g = 0; b = x; }
    const toByte = (n) => Math.max(0, Math.min(255, Math.round((n + m) * 255)));
    const hexByte = (n) => toByte(n).toString(16).padStart(2, '0');
    return `#${hexByte(r)}${hexByte(g)}${hexByte(b)}`;
  }

  function hexToHsv(hex) {
    const clean = String(hex || '').replace('#', '');
    if (!/^[0-9a-f]{6}$/i.test(clean)) return { h: 0, s: 1, v: 1 };
    const r = parseInt(clean.slice(0, 2), 16) / 255;
    const g = parseInt(clean.slice(2, 4), 16) / 255;
    const b = parseInt(clean.slice(4, 6), 16) / 255;
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const d = max - min;
    let h = 0;
    if (d !== 0) {
      if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) * 60;
      else if (max === g) h = ((b - r) / d + 2) * 60;
      else h = ((r - g) / d + 4) * 60;
    }
    const s = max === 0 ? 0 : d / max;
    return { h, s, v: max };
  }

  function hslToHex(hDeg, sPct, lPct) {
    const h = ((Number(hDeg) % 360) + 360) % 360;
    const s = Math.max(0, Math.min(100, Number(sPct) || 0)) / 100;
    const l = Math.max(0, Math.min(100, Number(lPct) || 0)) / 100;
    const c = (1 - Math.abs(2 * l - 1)) * s;
    const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
    const m = l - c / 2;
    let r = 0, g = 0, b = 0;
    if (h < 60) { r = c; g = x; b = 0; }
    else if (h < 120) { r = x; g = c; b = 0; }
    else if (h < 180) { r = 0; g = c; b = x; }
    else if (h < 240) { r = 0; g = x; b = c; }
    else if (h < 300) { r = x; g = 0; b = c; }
    else { r = c; g = 0; b = x; }
    const toByte = (n) => Math.max(0, Math.min(255, Math.round((n + m) * 255)));
    const hexByte = (n) => toByte(n).toString(16).padStart(2, '0');
    return `#${hexByte(r)}${hexByte(g)}${hexByte(b)}`;
  }

  function hexToHsl(hex) {
    const clean = String(hex || '').replace('#', '');
    if (!/^[0-9a-f]{6}$/i.test(clean)) return { h: 0, s: 100, l: 50 };
    const r = parseInt(clean.slice(0, 2), 16) / 255;
    const g = parseInt(clean.slice(2, 4), 16) / 255;
    const b = parseInt(clean.slice(4, 6), 16) / 255;
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const d = max - min;
    const l = (max + min) / 2;
    let h = 0;
    let s = 0;
    if (d !== 0) {
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) * 60;
      else if (max === g) h = ((b - r) / d + 2) * 60;
      else h = ((r - g) / d + 4) * 60;
    }
    return {
      h: Math.round(h),
      s: Math.round(s * 100),
      l: Math.round(l * 100),
    };
  }

  // W3Schools-style 127-cell discrete pointy-top honeycomb hexagon palette
  // Rows of 7, 8, 9, 10, 11, 12, 13, 12, 11, 10, 9, 8, 7 = 127 cells (radius R = 6)
  function generateW3HoneycombCells(canvasWidth = 220, canvasHeight = 220) {
    const R = 6;
    const sqrt3 = Math.sqrt(3);
    const pad = 8;
    const usableW = Math.max(40, Number(canvasWidth) - pad * 2);
    const usableH = Math.max(40, Number(canvasHeight) - pad * 2);
    // Width of 13 columns = 13 * sqrt3 * hexSize; Height of 13 rows = (13 * 1.5 + 0.5) * hexSize
    const hexSize = Math.min(usableW / (13 * sqrt3), usableH / (13 * 1.5 + 0.5));
    const cx = Number(canvasWidth) / 2;
    const cy = Number(canvasHeight) / 2;
    const cells = [];

    for (let r = -R; r <= R; r++) {
      const qMin = Math.max(-R, -r - R);
      const qMax = Math.min(R, -r + R);
      for (let q = qMin; q <= qMax; q++) {
        const ring = Math.max(Math.abs(q), Math.abs(r), Math.abs(q + r));
        const px = cx + hexSize * sqrt3 * (q + r / 2);
        const py = cy + hexSize * 1.5 * r;
        let hex = '#ffffff';
        if (ring > 0) {
          // Orient hue to match W3Schools colormap (cyan/blue top-left, green top-right, yellow/red right/bottom, magenta bottom-left)
          const angleDeg = ((Math.atan2(py - cy, px - cx) * 180) / Math.PI + 360) % 360;
          const hue = (390 - angleDeg) % 360;
          const lightness = 100 - (ring / R) * 50;
          hex = hslToHex(hue, 100, lightness);
        }
        cells.push({
          q,
          r,
          ring,
          x: px,
          y: py,
          size: hexSize,
          hex,
        });
      }
    }
    return cells;
  }

  function pickHoneycombCellAtPoint(cells, px, py) {
    if (!Array.isArray(cells) || cells.length === 0) return null;
    let best = null;
    let bestDistSq = Infinity;
    for (let i = 0; i < cells.length; i++) {
      const c = cells[i];
      const dx = px - c.x;
      const dy = py - c.y;
      const d2 = dx * dx + dy * dy;
      const maxR = (c.size || 10) * 0.96;
      if (d2 <= maxR * maxR && d2 < bestDistSq) {
        best = c;
        bestDistSq = d2;
      }
    }
    return best;
  }

  function generateLighterDarkerShades(hex, steps = 13) {
    const clean = /^#[0-9a-f]{6}$/i.test(String(hex || '')) ? String(hex).toLowerCase() : '#ef4444';
    const hsl = hexToHsl(clean);
    const count = Math.max(5, Math.min(21, Number(steps) || 13));
    const shades = [];
    for (let i = 0; i < count; i++) {
      // Top/left = darker (8%), bottom/right = lighter (96%)
      const t = i / (count - 1);
      const l = Math.round(8 + t * 88);
      const sat = clean === '#ffffff' || clean === '#000000' || hsl.s < 5 ? 0 : hsl.s;
      shades.push({
        lightness: l,
        hex: hslToHex(hsl.h, sat, l),
      });
    }
    return shades;
  }

  // Regular pointy-top hexagon check in unit space (radius = 1)
  function isInsideUnitHexagon(nx, ny) {
    const ax = Math.abs(nx);
    const ay = Math.abs(ny);
    const sqrt3half = 0.8660254037844386;
    if (ax > sqrt3half || ay > 1.0) return false;
    return (0.5 * ay + sqrt3half * ax) <= sqrt3half + 1e-6;
  }

  function sampleHexagonWheelColor(normX, normY, valueV) {
    const nx = Number(normX);
    const ny = Number(normY);
    if (!Number.isFinite(nx) || !Number.isFinite(ny) || !isInsideUnitHexagon(nx, ny)) {
      return { valid: false };
    }
    const angle = Math.atan2(ny, nx);
    const h = ((angle * 180) / Math.PI + 360) % 360;
    const dist = Math.min(1, Math.hypot(nx, ny) / 0.8660254);
    const v = Math.max(0.05, Math.min(1, Number(valueV) || 1));
    return {
      valid: true,
      h,
      s: dist,
      v,
      hex: hsvToHex(h, dist, v),
    };
  }

  // --- PREVIEW CAMERA & HITBOX MATH ---
  function clampPreviewPan(x, y) {
    const nx = Number.isFinite(Number(x)) ? Number(x) : 0;
    const ny = Number.isFinite(Number(y)) ? Number(y) : 0;
    return {
      x: Math.max(-8, Math.min(8, Math.round(nx * 1000) / 1000)),
      y: Math.max(-3, Math.min(6, Math.round(ny * 1000) / 1000)),
    };
  }

  function computePreviewCameraPose(zoomDist, panX, panY) {
    const baseDist = 8.5;
    const clampedZoom = Math.max(2.8, Math.min(16.0, Number(zoomDist) || baseDist));
    const pan = clampPreviewPan(panX, panY);
    const ratio = clampedZoom / baseDist;
    return {
      zoomDist: clampedZoom,
      scaleFactor: baseDist / clampedZoom,
      panX: pan.x,
      panY: pan.y,
      position: { x: pan.x, y: 1.0 + pan.y + 1.2 * ratio, z: clampedZoom },
      lookAt: { x: pan.x, y: 1.0 + pan.y, z: 0 },
    };
  }

  function getTargetTravelDistanceLimit(vfxConfig) {
    const v = vfxConfig || {};
    const tt = v.targetType || 'forwards';
    if (tt === 'forwards') return clampNum(v.travelDistance, 1, 10, 4.0);
    if (tt === 'homing') return clampNum(v.maxTravelDistance, 1, 10, 4.0);
    if (tt === 'wander') return clampNum(v.wanderDistance, 1, 10, 4.0);
    if (tt === 'random') {
      const rx = clampNum(v.randomTravelDistX, 1, 8, 4.0);
      const ry = clampNum(v.randomTravelDistY, 1, 8, 4.0);
      const rz = clampNum(v.randomTravelDistZ, 1, 8, 4.0);
      return Math.max(rx, ry, rz);
    }
    return 0;
  }

  function getSpecializedCombatBounds(vfxConfig) {
    const v = vfxConfig || {};
    const tt = v.targetType || 'forwards';
    if (tt === 'anchor') {
      const ax = clampNum(v.areaReachX, 1, 5, 2.0);
      const ay = clampNum(v.areaReachY, 1, 5, 2.0);
      const az = clampNum(v.areaReachZ, 1, 5, 1.8);
      return {
        targetType: 'anchor',
        hitHalfX: ax, hitHalfY: ay, hitHalfZ: az,
        reachHalfX: ax, reachHalfY: ay, reachHalfZ: az,
        travelMax: 0, detectionRadius: 0
      };
    }
    if (tt === 'none') {
      const mx = clampNum(v.maxReachX, 1, 5, 2.0);
      const my = clampNum(v.maxReachY, 1, 5, 2.0);
      const mz = clampNum(v.maxReachZ, 1, 5, 1.8);
      return {
        targetType: 'none',
        hitHalfX: mx, hitHalfY: my, hitHalfZ: mz,
        reachHalfX: mx, reachHalfY: my, reachHalfZ: mz,
        travelMax: 0, detectionRadius: 0
      };
    }
    if (tt === 'homing') {
      const maxT = clampNum(v.maxTravelDistance, 1, 10, 4.0);
      return {
        targetType: 'homing',
        hitHalfX: 1.0, hitHalfY: 1.25, hitHalfZ: 2.8,
        reachHalfX: maxT, reachHalfY: maxT, reachHalfZ: 2.8,
        travelMax: maxT, detectionRadius: maxT
      };
    }
    if (tt === 'wander') {
      const wd = clampNum(v.wanderDistance, 1, 10, 4.0);
      const td = clampNum(v.targetDetection, 1, 4, 2.0);
      return {
        targetType: 'wander',
        hitHalfX: 1.0, hitHalfY: 1.25, hitHalfZ: 1.25,
        reachHalfX: td, reachHalfY: td, reachHalfZ: td,
        travelMax: wd, detectionRadius: td
      };
    }
    if (tt === 'reach') {
      const rx = clampNum(v.areaReachX, 1, 10, 2.0);
      return {
        targetType: 'reach',
        hitHalfX: rx, hitHalfY: 1.0, hitHalfZ: 0.8,
        reachHalfX: rx, reachHalfY: 1.0, reachHalfZ: 0.8,
        travelMax: 0, detectionRadius: 0
      };
    }
    if (tt === 'random') {
      const rx = clampNum(v.randomTravelDistX, 1, 8, 4.0);
      const ry = clampNum(v.randomTravelDistY, 1, 8, 4.0);
      const rz = clampNum(v.randomTravelDistZ, 1, 8, 4.0);
      return {
        targetType: 'random',
        hitHalfX: 1.0, hitHalfY: 1.25, hitHalfZ: 1.25,
        reachHalfX: rx, reachHalfY: ry, reachHalfZ: rz,
        travelMax: Math.max(rx, ry, rz), detectionRadius: 0
      };
    }
    // Default: forwards
    const td = clampNum(v.travelDistance, 1, 10, 4.0);
    const hy = clampNum(v.hitboxSizeY, 1, 3, 1.5);
    const hz = clampNum(v.hitboxSizeZ, 1, 3, 1.5);
    return {
      targetType: 'forwards',
      hitHalfX: 1.0, hitHalfY: hy, hitHalfZ: hz,
      reachHalfX: td, reachHalfY: hy, reachHalfZ: hz,
      travelMax: td, detectionRadius: 0
    };
  }

  function computeHitboxDimensions(vfxConfig) {
    const b = getSpecializedCombatBounds(vfxConfig);
    return {
      targetType: b.targetType,
      hit: { width: b.hitHalfX * 2, height: b.hitHalfY * 2, depth: b.hitHalfZ * 2 },
      reach: { width: b.reachHalfX * 2, height: b.reachHalfY * 2, depth: b.reachHalfZ * 2 },
      travelMax: b.travelMax,
      detectionRadius: b.detectionRadius
    };
  }

  function computeRelativeChildTransform(anchorPos, childNode, facingDir) {
    const dir = facingDir < 0 ? -1 : 1;
    const ax = (anchorPos && Number(anchorPos.x)) || 0;
    const ay = (anchorPos && Number(anchorPos.y)) || 0;
    const az = (anchorPos && Number(anchorPos.z)) || 0;
    const tr = clampNodeTransform(childNode);
    return {
      position: {
        x: ax + tr.offset.x * dir,
        y: ay + tr.offset.y,
        z: az + tr.offset.z,
      },
      rotationDeg: tr.rotation,
      scale: tr.scale,
    };
  }

  function createChainedChildConfig(parentConfig, hookId = 'atStart') {
    const base = parentConfig && typeof parentConfig === 'object' ? deepClone(parentConfig) : {};
    const b = getSpecializedCombatBounds(base);
    base.targetType = 'none';
    base.isLoop = false;
    base.isSummon = false;
    base.casterEffect = 'none';
    base.projectileCount = 'off';
    if (base.physicsEffect === 'shadow_teleport') {
      base.physicsEffect = 'none';
    }
    if (hookId === 'atStart') {
      base.maxReachX = 1.0;
      base.maxReachY = 1.0;
      base.maxReachZ = 1.0;
    } else {
      base.maxReachX = clampNum(Math.max(1.5, b.hitHalfX), 1, 5, 2.0);
      base.maxReachY = clampNum(Math.max(1.2, b.hitHalfY), 1, 5, 2.0);
      base.maxReachZ = clampNum(Math.max(1.2, b.hitHalfZ), 1, 5, 1.8);
    }
    return base;
  }

  function carryOverBloomToShader(bsState) {
    if (!bsState || typeof bsState !== 'object' || !bsState.shader) return bsState;
    const sh = bsState.shader;
    if (!sh._bloomCarried) {
      sh._bloomCarried = true;
      if (sh.bloomEnabled && !sh.noGlow) {
        const strength = Math.max(0, Number(sh.bloomStrength) || 0);
        const baseEmissive = Math.max(0.2, Number(sh.emissiveBoost) || 1.0);
        sh.emissiveBoost = Math.min(4.0, Math.round((baseEmissive + strength * 0.45) * 1000) / 1000);
      }
    }
    return bsState;
  }

  function prepareBlockstormFadeOutState(bsState, controller) {
    if (!bsState || typeof bsState !== 'object' || !bsState.shape) {
      return { immediate: true, fadeOutTime: 0, fadeStyle: 'none' };
    }
    const shape = bsState.shape;
    const fadeStyle = shape.fadeStyle || 'default';
    const rawOut = Math.max(0, Number(shape.fadeOutTime) || 0);
    if (fadeStyle === 'none' || rawOut <= 0.01) {
      return { immediate: true, fadeOutTime: 0, fadeStyle };
    }
    const safeDur = Math.max(0.3, rawOut);
    shape.fadeInTime = 0;
    shape.fadeOutTime = rawOut;
    shape.duration = safeDur;
    if (controller && typeof controller.cycleTime === 'number') {
      controller.cycleTime = Math.max(0, safeDur - rawOut);
    }
    return { immediate: false, fadeOutTime: rawOut, fadeStyle, duration: safeDur };
  }

  function evaluateMultiplayerMatchState(entities) {
    const alive = Array.isArray(entities)
      ? entities.filter((e) => e && e.state !== 'dead')
      : [];
    const aliveTeamsSet = new Set();
    alive.forEach((e) => {
      if (e.team !== undefined && e.team !== null && e.team !== -1) {
        aliveTeamsSet.add(e.team);
      }
    });
    const aliveTeams = Array.from(aliveTeamsSet);
    if (aliveTeams.length === 0) {
      return { shouldEnd: true, isDraw: true, winnerTeam: null, aliveTeams };
    }
    if (aliveTeams.length === 1) {
      return { shouldEnd: true, isDraw: false, winnerTeam: aliveTeams[0], aliveTeams };
    }
    return { shouldEnd: false, isDraw: false, winnerTeam: null, aliveTeams };
  }

  // --- AUDIO MUTE STORAGE ---
  const MUTE_STORAGE_KEY = 'wom_audio_muted';

  function resolveAudioMuteState(storage) {
    try {
      if (!storage || typeof storage.getItem !== 'function') return false;
      return storage.getItem(MUTE_STORAGE_KEY) === 'true';
    } catch (_) {
      return false;
    }
  }

  function saveAudioMuteState(storage, muted) {
    try {
      if (storage && typeof storage.setItem === 'function') {
        storage.setItem(MUTE_STORAGE_KEY, muted ? 'true' : 'false');
      }
    } catch (_) { /* ignore quota/private storage errors */ }
    return !!muted;
  }

  function evaluateWinTimerStep(state, dt, inputEvents) {
    const s = state || {};
    const ev = inputEvents || {};
    if (!s.isWinPending) {
      return {
        isWinPending: false,
        winTimer: 0,
        shouldTriggerWin: false,
        title: s.pendingWinTitle || 'VICTORY!',
      };
    }
    // Skip conditions: ESC (PC), Pause (mobile toggle on), Back (Xbox controller), or skip button
    const isSkipped = !!(ev.escPressed || ev.mobilePausePressed || ev.xboxBackPressed || ev.skipBannerPressed);
    if (isSkipped) {
      return {
        isWinPending: false,
        winTimer: 0,
        shouldTriggerWin: true,
        title: s.pendingWinTitle || 'VICTORY!',
        skipReason: ev.escPressed ? 'esc' : (ev.mobilePausePressed ? 'mobile_pause' : (ev.xboxBackPressed ? 'xbox_back' : 'skip_banner')),
      };
    }
    const delta = Math.max(0, Number(dt) || 0);
    const newTimer = Math.max(0, (Number(s.winTimer) || 0) - delta);
    if (newTimer <= 0) {
      return {
        isWinPending: false,
        winTimer: 0,
        newTimer: 0,
        shouldTriggerWin: true,
        title: s.pendingWinTitle || 'VICTORY!',
        skipReason: 'timeout',
      };
    }
    const rounded = Math.round(newTimer * 100) / 100;
    return {
      isWinPending: true,
      winTimer: rounded,
      newTimer: rounded,
      shouldTriggerWin: false,
      title: s.pendingWinTitle || 'VICTORY!',
    };
  }

  function isMobilePlatform(userAgent, platform, windowObj) {
    if (windowObj && (windowObj.Capacitor || windowObj.cordova || windowObj.isMobileApp || windowObj._WOM_MOBILE_DEFAULT)) {
      return true;
    }
    const ua = typeof userAgent === 'string' ? userAgent : '';
    if (/android/i.test(ua)) return true;
    if (/iPad|iPhone|iPod/.test(ua)) return true;
    const plat = typeof platform === 'string' ? platform : '';
    const maxTouchPoints = (windowObj && windowObj.navigator && typeof windowObj.navigator.maxTouchPoints === 'number')
      ? windowObj.navigator.maxTouchPoints
      : 0;
    if (plat === 'MacIntel' && maxTouchPoints > 1) return true;
    return false;
  }

  function getDefaultMobileControls(storage, userAgent, platform, windowObj) {
    if (storage && typeof storage.getItem === 'function') {
      const saved = storage.getItem('WOM_MOBILE_CONTROLS');
      if (saved !== null) {
        return saved === 'true';
      }
    }
    // Android and IOS executables come with mobile buttons toggled on by default
    return isMobilePlatform(userAgent, platform, windowObj);
  }

  function createDefaultMobileLayout() {
    return {
      scale: 1.0,
      buttons: {
        'btn-up': { left: '80px', bottom: '135px' },
        'btn-down': { left: '80px', bottom: '35px' },
        'btn-left': { left: '30px', bottom: '85px' },
        'btn-right': { left: '130px', bottom: '85px' },
        'btn-run': { left: '30px', bottom: '145px' },
        'btn-crouch': { left: '130px', bottom: '35px' },
        
        'btn-atk1': { right: '145px', bottom: '90px' },
        'btn-atk2': { right: '90px', bottom: '145px' },
        'btn-atk3': { right: '35px', bottom: '90px' },
        'btn-jump': { right: '90px', bottom: '35px' },

        'btn-charge': { right: '205px', bottom: '145px' },
        'btn-block': { right: '205px', bottom: '85px' },
        'btn-grab': { right: '205px', bottom: '25px' },
        'btn-burst': { right: '145px', bottom: '145px' },

        'btn-sp': { right: '35px', bottom: '150px' },
        'btn-ab': { right: '35px', bottom: '195px' },
        'btn-fin': { right: '90px', bottom: '195px' },

        'btn-pause': { right: '20px', top: '20px' },
        'btn-mc-customize': { right: '100px', top: '20px' },
      },
    };
  }

  function normalizeMobileLayout(rawLayout, screenW = 1280, screenH = 720) {
    const def = createDefaultMobileLayout();
    if (!rawLayout || typeof rawLayout !== 'object') return def;
    const scale = Math.max(0.7, Math.min(1.5, Number(rawLayout.scale) || 1.0));
    const btns = Object.assign({}, def.buttons, (rawLayout.buttons && typeof rawLayout.buttons === 'object') ? rawLayout.buttons : {});
    return {
      scale,
      buttons: btns,
    };
  }

  return {
    EVENT_HOOKS,
    MUTE_STORAGE_KEY,
    createDefaultColorMap,
    normalizeColorMap,
    clampNodeTransform,
    createDefaultRootVisual,
    normalizeRootVisual,
    createEmptyVfxEvents,
    normalizeVfxEvents,
    stripBlockstormAimAndEvents,
    applyColorMapToVfxState,
    extractParsedBlockstormState,
    buildMergedRuntimeLibrary,
    syncEventsObjectForRuntime,
    syncVfxEventsToRecord,
    detectVfxChainCycle,
    hsvToHex,
    hexToHsv,
    hslToHex,
    hexToHsl,
    generateW3HoneycombCells,
    pickHoneycombCellAtPoint,
    generateLighterDarkerShades,
    isInsideUnitHexagon,
    sampleHexagonWheelColor,
    clampPreviewPan,
    computePreviewCameraPose,
    getTargetTravelDistanceLimit,
    getSpecializedCombatBounds,
    computeHitboxDimensions,
    computeRelativeChildTransform,
    createChainedChildConfig,
    carryOverBloomToShader,
    prepareBlockstormFadeOutState,
    evaluateMultiplayerMatchState,
    resolveAudioMuteState,
    saveAudioMuteState,
    evaluateWinTimerStep,
    isMobilePlatform,
    getDefaultMobileControls,
    createDefaultMobileLayout,
    normalizeMobileLayout,
  };
});
