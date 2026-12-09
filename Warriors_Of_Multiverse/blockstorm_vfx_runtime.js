(()=>{var Za=Object.create;var Ht=Object.defineProperty;var Ka=Object.getOwnPropertyDescriptor;var $a=Object.getOwnPropertyNames;var Ja=Object.getPrototypeOf,Qa=Object.prototype.hasOwnProperty;var eo=(u,c,m)=>c in u?Ht(u,c,{enumerable:!0,configurable:!0,writable:!0,value:m}):u[c]=m;var to=(u,c)=>()=>{try{return c||u((c={exports:{}}).exports,c),c.exports}catch(m){throw c=0,m}};var ao=(u,c,m,g)=>{if(c&&typeof c=="object"||typeof c=="function")for(let o of $a(c))!Qa.call(u,o)&&o!==m&&Ht(u,o,{get:()=>c[o],enumerable:!(g=Ka(c,o))||g.enumerable});return u};var Bt=(u,c,m)=>(m=u!=null?Za(Ja(u)):{},ao(c||!u||!u.__esModule?Ht(m,"default",{value:u,enumerable:!0}):m,u));var H=(u,c,m)=>eo(u,typeof c!="symbol"?c+"":c,m);var pt=to((wo,da)=>{da.exports=globalThis.THREE});var n=Bt(pt());var J=Bt(pt()),ua=`
  uniform float uTime;
  uniform float uProgress;
  uniform float uOnceFade;
  uniform float uPixelMode; // 0 = pixelated, 1 = dithered, 2 = smooth
  uniform float uPixelRes;
  uniform float uColorSteps;
  uniform vec3 uPrimaryColor;
  uniform vec3 uSecondaryColor;
  uniform vec3 uAccentColor;
  uniform float uFresnelPower;
  uniform float uScrollSpeed;
  uniform float uAlphaCutout;
  uniform float uDistortion;
  uniform float uEmissiveBoost;
  uniform float uSwirl;
  uniform float uTurbulence;
  uniform float uThickness;
  uniform float uImpactPulse;
  uniform float uArchetype;
  uniform float uSubRole; // 0 = primary, 1 = ring/secondary, 2 = black hole void core, 3 = cosmic yellow ring
  uniform float uHitMode; // 0 = normal, 1 = hollow shadow behind occluder
  uniform float uBillow;
  uniform float uDissolveEdge;
  uniform float uNoGlow;
  uniform float uGlowRange;
  uniform float uDoubleSided;
  uniform float uFadeInLevel;
  uniform float uFadeOutLevel;
  uniform float uFadeStyle; // 0=default, 1=tail_root, 2=root_tail, 3=inside_out, 4=none
  uniform vec3 uBeamOrigin;
  uniform vec3 uBeamDir;
  uniform vec3 uOccluderPos;
  uniform vec3 uOccluderHalf;
  uniform float uHitDist;
  uniform float uBlendMode; // 0 = add, 1 = alpha_cutout, 2 = translucent

  float hash21(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  float hash31(vec3 p) {
    p = fract(p * 0.1031);
    p += dot(p, p.yzx + 33.33);
    return fract((p.x + p.y) * p.z);
  }

  float noise2(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    float a = hash21(i);
    float b = hash21(i + vec2(1.0, 0.0));
    float c = hash21(i + vec2(0.0, 1.0));
    float d = hash21(i + vec2(1.0, 1.0));
    return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
  }

  float noise3(vec3 p) {
    vec3 i = floor(p);
    vec3 f = fract(p);
    vec3 u = f * f * (3.0 - 2.0 * f);
    float n000 = hash31(i + vec3(0.0, 0.0, 0.0));
    float n100 = hash31(i + vec3(1.0, 0.0, 0.0));
    float n010 = hash31(i + vec3(0.0, 1.0, 0.0));
    float n110 = hash31(i + vec3(1.0, 1.0, 0.0));
    float n001 = hash31(i + vec3(0.0, 0.0, 1.0));
    float n101 = hash31(i + vec3(1.0, 0.0, 1.0));
    float n011 = hash31(i + vec3(0.0, 1.0, 1.0));
    float n111 = hash31(i + vec3(1.0, 1.0, 1.0));
    float nx00 = mix(n000, n100, u.x);
    float nx10 = mix(n010, n110, u.x);
    float nx01 = mix(n001, n101, u.x);
    float nx11 = mix(n011, n111, u.x);
    float nxy0 = mix(nx00, nx10, u.y);
    float nxy1 = mix(nx01, nx11, u.y);
    return mix(nxy0, nxy1, u.z);
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 3; i++) {
      v += a * noise2(p);
      p = p * 2.03 + vec2(17.1, 31.7);
      a *= 0.5;
    }
    return v / 0.875;
  }

  float fbm3(vec3 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 3; i++) {
      v += a * noise3(p);
      p = p * 2.07 + vec3(13.7, 29.3, 19.1);
      a *= 0.5;
    }
    return v;
  }

  vec2 snapUv(vec2 uv, vec2 scale) {
    if (uPixelMode > 1.5) return uv;
    vec2 grid = max(vec2(4.0), uPixelRes * scale);
    return (floor(uv * grid) + 0.5) / grid;
  }

  float posterize(float v) {
    if (uPixelMode > 1.5) return clamp(v, 0.0, 1.0);
    float steps = max(2.0, uColorSteps);
    return floor(clamp(v, 0.0, 1.0) * steps + 0.5) / steps;
  }

  float bayer4x4(vec2 fragCoord) {
    vec2 p = mod(floor(fragCoord), 4.0);
    float idx = p.x + p.y * 4.0;
    return fract(sin(idx * 12.9898 + 1.23) * 43758.5453);
  }

  float hexEdgeDistance(vec2 p) {
    p = abs(p);
    float c = dot(p, normalize(vec2(1.0, 1.7320508)));
    return max(c, p.x);
  }

  vec4 hexGrid(vec2 uv) {
    vec2 r = vec2(1.0, 1.7320508);
    vec2 h = r * 0.5;
    vec2 a = mod(uv, r) - h;
    vec2 b = mod(uv - h, r) - h;
    vec2 gv = dot(a, a) < dot(b, b) ? a : b;
    float edge = 0.5 - hexEdgeDistance(gv);
    vec2 id = uv - gv;
    return vec4(edge, id.x, id.y, length(gv));
  }

  // Returns true when worldPos lies inside the shadow cone cast by [uOccluderPos - uOccluderHalf, uOccluderPos + uOccluderHalf] from uBeamOrigin
  bool isOccludedByObstacle(vec3 fragWorld) {
    if (uHitMode < 0.5) return false;
    vec3 ray = fragWorld - uBeamOrigin;
    float fragDist = length(ray);
    if (fragDist <= max(0.05, uHitDist) + 0.02) return false;
    vec3 dir = ray / max(0.0001, fragDist);
    vec3 bMin = uOccluderPos - uOccluderHalf;
    vec3 bMax = uOccluderPos + uOccluderHalf;

    vec3 safeDir = vec3(
      abs(dir.x) < 1e-5 ? 1e-5 : dir.x,
      abs(dir.y) < 1e-5 ? 1e-5 : dir.y,
      abs(dir.z) < 1e-5 ? 1e-5 : dir.z
    );
    vec3 t1 = (bMin - uBeamOrigin) / safeDir;
    vec3 t2 = (bMax - uBeamOrigin) / safeDir;
    vec3 tMinV = min(t1, t2);
    vec3 tMaxV = max(t1, t2);
    float tEnter = max(max(tMinV.x, tMinV.y), tMinV.z);
    float tExit = min(min(tMaxV.x, tMaxV.y), tMaxV.z);
    return (tExit >= max(0.02, tEnter)) && (tEnter < fragDist - 0.03);
  }
`,oo=`
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vWorldPos;
  varying vec3 vLocalPos;

  uniform float uTime;
  uniform float uDistortion;
  uniform float uTurbulence;
  uniform float uScrollSpeed;
  uniform float uArchetype;
  uniform float uProgress;
  uniform float uBillow;
  uniform float uSwirl;
  uniform float uSubRole;

  float vHash31(vec3 p) {
    p = fract(p * 0.1031);
    p += dot(p, p.yzx + 33.33);
    return fract((p.x + p.y) * p.z);
  }

  float vNoise3(vec3 p) {
    vec3 i = floor(p);
    vec3 f = fract(p);
    vec3 u = f * f * (3.0 - 2.0 * f);
    float n000 = vHash31(i + vec3(0.0, 0.0, 0.0));
    float n100 = vHash31(i + vec3(1.0, 0.0, 0.0));
    float n010 = vHash31(i + vec3(0.0, 1.0, 0.0));
    float n110 = vHash31(i + vec3(1.0, 1.0, 0.0));
    float n001 = vHash31(i + vec3(0.0, 0.0, 1.0));
    float n101 = vHash31(i + vec3(1.0, 0.0, 1.0));
    float n011 = vHash31(i + vec3(0.0, 1.0, 1.0));
    float n111 = vHash31(i + vec3(1.0, 1.0, 1.0));
    float nx00 = mix(n000, n100, u.x);
    float nx10 = mix(n010, n110, u.x);
    float nx01 = mix(n001, n101, u.x);
    float nx11 = mix(n011, n111, u.x);
    float nxy0 = mix(nx00, nx10, u.y);
    float nxy1 = mix(nx01, nx11, u.y);
    return mix(nxy0, nxy1, u.z);
  }

  float vFbm3(vec3 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 3; i++) {
      v += a * vNoise3(p);
      p = p * 2.07 + vec3(13.7, 29.3, 19.1);
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vUv = uv;
    vec3 pos = position;

    bool isOrganicBillow =
      uArchetype == 2.0 || uArchetype == 3.0 || uArchetype == 4.0 ||
      uArchetype == 15.0 || uArchetype == 16.0 || uArchetype == 23.0 ||
      uArchetype == 24.0 || uArchetype == 25.0 || uArchetype == 28.0 ||
      uArchetype == 37.0 || uArchetype == 38.0 ||
      uArchetype == 40.0 || uArchetype == 41.0 ||
      uArchetype == 49.0 || uArchetype == 52.0 || uArchetype == 60.0 ||
      uArchetype == 65.0 || uArchetype == 69.0;

    // 3D FBM billow displacement to break rigid primitive silhouettes
    if (isOrganicBillow && uBillow > 0.01) {
      float tRate = uTime * (0.9 + abs(uScrollSpeed) * 0.35);
      float billowNoise = vFbm3(pos * 2.3 + vec3(0.0, -tRate, tRate * 0.4)) - 0.48;
      pos += normal * billowNoise * uBillow * (0.38 + 0.14 * uTurbulence);
    }

    // Archetype-specific organic motion
    if (uArchetype == 2.0 || uArchetype == 3.0 || uArchetype == 4.0 || uArchetype == 24.0 || uArchetype == 25.0) {
      float amp = uArchetype == 24.0 || uArchetype == 25.0 ? 0.14 : 0.08;
      float wave = sin(pos.y * 5.0 - uTime * (2.5 + abs(uScrollSpeed)))
                 * cos(pos.x * 5.0 + uTime * 2.0)
                 * sin(pos.z * 5.0 - uTime * 1.7);
      pos += normal * wave * (amp * uDistortion + 0.05 * uTurbulence);
    } else if (uArchetype == 17.0 || uArchetype == 18.0 || uArchetype == 27.0 || uArchetype == 49.0 || uArchetype == 53.0) {
      // Tornado / Vortex Spiral / Spiral Tornado / Flames Spiral / Acid Tornado sway
      float hNorm = clamp((pos.y + 0.5), 0.0, 1.0);
      pos.x += sin(uTime * 3.8 + pos.y * 3.1) * 0.14 * hNorm * (0.5 + uTurbulence);
      pos.z += cos(uTime * 3.3 + pos.y * 2.8) * 0.14 * hNorm * (0.5 + uTurbulence);
      if (uBillow > 0.01) {
        float funnelNoise = vFbm3(pos * 2.6 + vec3(0.0, -uTime * 1.8, 0.0)) - 0.5;
        pos += normal * funnelNoise * uBillow * 0.16;
      }
    } else if (uArchetype == 16.0 || uArchetype == 23.0) {
      // Blast / Nuke dome pulse
      float expand = uArchetype == 23.0 ? (0.78 + 0.35 * uProgress) : (0.55 + 0.65 * uProgress);
      pos *= expand;
    } else if (uArchetype == 37.0 || uArchetype == 12.0 || uArchetype == 46.0) {
      // Firebreath / Uneven Laser Blast / Kamehameha radial plasma flutter
      float zFade = clamp(pos.z, 0.0, 1.0);
      float flutter = sin(pos.z * 8.0 - uTime * 14.0) * (0.045 + 0.085 * uTurbulence) * zFade;
      pos.x += flutter;
      pos.y += cos(pos.z * 6.5 - uTime * 11.5) * (0.045 + 0.07 * uTurbulence) * zFade;
      if (uArchetype == 12.0) {
        float pulseR = 1.0 + sin(pos.z * 12.0 - uTime * 20.0) * 0.22 * (0.4 + uTurbulence);
        pos.xy *= pulseR;
      }
    } else if (uArchetype == 38.0 || uArchetype == 39.0 || uArchetype == 48.0 || uArchetype == 59.0) {
      // Flame tongue & ki aura mantle wind flicker
      float h = clamp(pos.y, 0.0, 1.5);
      pos.x += sin(pos.y * 6.0 - uTime * 9.0 + pos.z * 4.0) * 0.065 * h * (0.4 + uTurbulence);
      pos.z += cos(pos.y * 5.5 - uTime * 8.0 + pos.x * 4.0) * 0.065 * h * (0.4 + uTurbulence);
    } else if (uArchetype == 52.0) {
      // Lava bubbles elastic wobble
      float wobble = sin(pos.y * 9.0 - uTime * 6.0) * 0.06 * (0.4 + uTurbulence);
      pos.xz *= (1.0 + wobble);
    } else if (uArchetype == 56.0) {
      // Tesla Circuit / Circuit Break live turbulence wave/zigzag modulation
      float env = sin(clamp(pos.z, 0.0, 1.0) * 3.14159);
      float freq = 10.0 + uTurbulence * 18.0;
      float amp = (0.04 + uTurbulence * 0.16) * (0.6 + uDistortion * 0.5) * env;
      float zigX = sin(pos.z * freq - uTime * (8.0 + abs(uScrollSpeed) * 2.0));
      float zigY = cos(pos.z * (freq * 1.15) + uTime * (6.5 + abs(uScrollSpeed) * 1.8));
      pos.x += zigX * amp;
      pos.y += zigY * amp * 0.85;
    } else if (uArchetype == 71.0 || uArchetype == 74.0) {
      // Acid Pool & Acid Spread wavy circle silhouette driven by turbulence (no scale-bobbing)
      float r = length(pos.xz);
      if (r > 0.05) {
        float ang = atan(pos.z, pos.x);
        float wAmp = 0.06 + uTurbulence * 0.14;
        float wave = sin(ang * 6.0 + uTime * 2.4) * 0.65 + cos(ang * 9.0 - uTime * 1.9) * 0.35;
        float radialFactor = smoothstep(0.15, 1.0, clamp(r / 1.45, 0.0, 1.0));
        pos.xz *= (1.0 + wave * wAmp * radialFactor);
      }
    } else if (uArchetype == 30.0) {
      // Signal Flare: wavy & warping flare rings driven by Swirl and Turbulence
      float ang = atan(pos.y, pos.x);
      float swirlW = uSwirl * 0.14;
      float turbW = uTurbulence * 0.28;
      float waveR = sin(ang * (3.0 + floor(clamp(uSwirl, 0.0, 6.0))) - uTime * (3.5 + abs(uScrollSpeed))) * (swirlW + turbW * 0.65);
      float waveZ = cos(ang * 4.0 + uTime * 4.2 + pos.z * 3.0) * (swirlW * 0.8 + turbW * 0.9);
      float warpN = (vFbm3(pos * (2.2 + uTurbulence * 2.5) + vec3(0.0, uTime * 2.2, -uTime * 1.6)) - 0.5) * turbW * 1.35;
      pos.xy *= (1.0 + waveR + warpN);
      pos.z += waveZ + warpN * 0.85;
    } else if (uArchetype == 31.0) {
      // Zig-Zag Wave: amplified Swirl twist and Turbulence jagged jitter
      float zt = clamp(uv.x, 0.0, 1.0);
      float twist = zt * uSwirl * 1.45 - uTime * (2.0 + uSwirl * 0.55);
      float ct = cos(twist);
      float st = sin(twist);
      vec2 rotXY = vec2(pos.x * ct - pos.y * st, pos.x * st + pos.y * ct);
      pos.xy = mix(pos.xy, rotXY, clamp(abs(uSwirl) * 0.35, 0.0, 1.0));
      float jAmp = (0.04 + uTurbulence * 0.36) * (0.65 + uDistortion * 0.5);
      pos.x += sin(zt * (18.0 + uTurbulence * 24.0) - uTime * 11.0) * jAmp;
      pos.y += cos(zt * (15.0 + uTurbulence * 22.0) + uTime * 9.5) * jAmp * 0.85;
    } else if (uArchetype == 79.0) {
      // Crater Nuke: live Swirl twist + Turbulence dome displacement
      float hNorm = clamp(pos.y * 0.8, 0.0, 1.0);
      float swAng = hNorm * uSwirl * 0.45 + uTime * uSwirl * 0.22;
      float cs = cos(swAng);
      float ss = sin(swAng);
      pos.xz = vec2(pos.x * cs - pos.z * ss, pos.x * ss + pos.z * cs);
      float nDisp = (vFbm3(pos * (2.4 + uTurbulence * 2.2) + vec3(0.0, -uTime * 1.4, 0.0)) - 0.48);
      float dispAmp = uSubRole > 3.5 ? (0.05 + uTurbulence * 0.18 + uBillow * 0.08) : (0.02 + uTurbulence * 0.06);
      pos += normal * nDisp * dispAmp;
    } else if (uArchetype == 98.0) {
      // Liquid Aura: unsteady upward fluid slosh wobble
      float h = clamp(pos.y, 0.0, 2.4);
      float sloshX = sin(pos.y * 5.2 - uTime * 5.6 + pos.z * 3.4) * (0.06 + uTurbulence * 0.12) * h;
      float sloshZ = cos(pos.y * 4.8 - uTime * 5.1 + pos.x * 3.1) * (0.06 + uTurbulence * 0.12) * h;
      float pulse = 1.0 + sin(pos.y * 8.0 - uTime * 7.5 + atan(pos.z, pos.x) * (2.0 + uSwirl * 0.5)) * (0.04 + uTurbulence * 0.07);
      pos.x = pos.x * pulse + sloshX;
      pos.z = pos.z * pulse + sloshZ;
    } else if (uArchetype == 101.0) {
      // Geyser & Geyser (Directional): swirl + turbulence surge on column, non-rotating froth on crown
      if (uSubRole < 0.5) {
        float hMask = smoothstep(0.05, 0.95, clamp(pos.y, 0.0, 1.0));
        float swAng = hMask * uSwirl * 0.28 + uTime * uSwirl * 0.14;
        float cs = cos(swAng);
        float ss = sin(swAng);
        pos.xz = vec2(pos.x * cs - pos.z * ss, pos.x * ss + pos.z * cs);
        float nDisp = vFbm3(pos * (2.6 + uTurbulence * 2.4) + vec3(0.0, -uTime * 3.6, 0.0)) - 0.48;
        pos.x += sin(pos.y * 6.5 - uTime * (6.2 + abs(uScrollSpeed))) * (0.015 + uTurbulence * 0.065) * hMask;
        pos.z += cos(pos.y * 5.8 - uTime * 5.4) * (0.015 + uTurbulence * 0.065) * hMask;
        pos += normal * nDisp * (0.015 + uTurbulence * 0.085) * hMask;
      } else if (uSubRole < 1.5) {
        float nDisp = vFbm3(pos * (2.6 + uTurbulence * 2.2) + vec3(0.0, -uTime * 3.2, 0.0)) - 0.48;
        pos += normal * nDisp * (0.01 + uTurbulence * 0.075);
      } else {
        float rimMask = smoothstep(0.08, 0.85, uv.y);
        float nDisp = vFbm3(pos * (3.0 + uTurbulence * 2.5) + vec3(0.0, -uTime * 3.6, 0.0)) - 0.48;
        pos += normal * nDisp * (0.01 + uTurbulence * 0.055) * rimMask;
      }
    }

    vec4 worldPosition = modelMatrix * vec4(pos, 1.0);
    vWorldPos = worldPosition.xyz;
    vLocalPos = pos;
    vNormal = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`,Ee=`
  ${ua}

  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vWorldPos;
  varying vec3 vLocalPos;

  vec3 computeRamp(float t) {
    float q = posterize(t);
    vec3 low = mix(uSecondaryColor, uPrimaryColor, clamp(q * 1.6, 0.0, 1.0));
    return mix(low, uAccentColor, smoothstep(0.55, 1.0, q));
  }

  float computeVfxSpatialFade(vec2 uv, vec3 localPos, vec3 viewDir, vec3 nrm) {
    if (uFadeStyle > 3.5) {
      return clamp(uOnceFade, 0.0, 1.0);
    }
    if (uFadeStyle < 0.5) {
      return clamp(uFadeInLevel * uFadeOutLevel * uOnceFade, 0.0, 1.0);
    }

    float coordRT = clamp(uv.y, 0.0, 1.0);
    bool isBeamAxis =
      uArchetype == 10.0 || uArchetype == 11.0 || uArchetype == 12.0 ||
      uArchetype == 32.0 || uArchetype == 33.0 || uArchetype == 36.0 ||
      uArchetype == 37.0 || uArchetype == 46.0;
    bool isTrailX =
      uArchetype == 13.0 || uArchetype == 14.0 || uArchetype == 30.0 ||
      uArchetype == 31.0 || uArchetype == 42.0 ||
      uArchetype == 89.0 || uArchetype == 107.0 || uArchetype == 111.0 ||
      uArchetype == 112.0 || uArchetype == 113.0 || uArchetype == 114.0;
    bool isDisc =
      uArchetype == 5.0 || uArchetype == 21.0 || uArchetype == 29.0 ||
      uArchetype == 34.0 || uArchetype == 41.0 || uArchetype == 43.0 ||
      uArchetype == 50.0 || uArchetype == 120.0 || uArchetype == 121.0;

    if (isBeamAxis) {
      coordRT = clamp(localPos.z, 0.0, 1.0);
    } else if (uArchetype == 7.0) {
      coordRT = clamp(localPos.z / 3.8, 0.0, 1.0);
    } else if (uArchetype == 13.0) {
      coordRT = 1.0 - clamp(uv.x, 0.0, 1.0);
    } else if (uArchetype == 79.0) {
      coordRT = clamp(localPos.y * 0.72, 0.0, 1.0);
    } else if (isTrailX) {
      coordRT = clamp(uv.x, 0.0, 1.0);
    } else if (isDisc) {
      coordRT = clamp(length((uv - 0.5) * 2.0), 0.0, 1.0);
    }

    float coordCenter = isDisc
      ? clamp(length((uv - 0.5) * 2.0), 0.0, 1.0)
      : clamp(1.0 - abs(dot(viewDir, nrm)), 0.0, 1.0);
    if (uArchetype == 89.0 || uArchetype == 107.0 || uArchetype == 112.0 || uArchetype == 113.0 || uArchetype == 31.0 || uArchetype == 111.0) {
      // Distinct center-outward ribbon fade across the arc/streak width
      coordCenter = clamp(abs(uv.y - 0.5) * 2.0, 0.0, 1.0);
    } else if (isBeamAxis || uArchetype == 14.0 || uArchetype == 7.0) {
      coordCenter = clamp(max(abs(uv.x - 0.5) * 1.4, 1.0 - abs(dot(viewDir, nrm)) * 0.85), 0.0, 1.0);
    }

    float c = (uFadeStyle > 2.5) ? coordCenter : coordRT;
    float w = 0.22;
    float inMask = 1.0;
    float outMask = 1.0;

    if (uFadeInLevel < 0.999) {
      if (uFadeStyle < 1.5) {
        float th = (1.0 - uFadeInLevel) * (1.0 + w);
        inMask = smoothstep(th - w, th, c);
      } else {
        float cutoff = uFadeInLevel * (1.0 + w);
        inMask = 1.0 - smoothstep(cutoff - w, cutoff, c);
      }
    }

    if (uFadeOutLevel < 0.999) {
      if (uFadeStyle < 1.5) {
        float cutoff = uFadeOutLevel * (1.0 + w);
        outMask = 1.0 - smoothstep(cutoff - w, cutoff, c);
      } else {
        float th = (1.0 - uFadeOutLevel) * (1.0 + w);
        outMask = smoothstep(th - w, th, c);
      }
    }

    return clamp(inMask * outMask * uOnceFade, 0.0, 1.0);
  }

  void main() {
    if (uDoubleSided < 0.5 && !gl_FrontFacing) {
      discard;
    }
    if (isOccludedByObstacle(vWorldPos)) {
      discard;
    }

    vec3 viewDir = normalize(cameraPosition - vWorldPos);
    vec3 nrm = normalize(gl_FrontFacing ? vNormal : -vNormal);
    float fresnel = pow(clamp(1.0 - dot(viewDir, nrm), 0.0001, 1.0), max(0.2, uFresnelPower));

    float dirSign = uScrollSpeed >= 0.0 ? 1.0 : -1.0;

    vec3 finalCol = uPrimaryColor;
    float alpha = 0.0;

    // ------------------------------------------------------------------
    // 0: HEXAGON SHIELD (3D TRIPLANAR PERFECT HEXAGON HONEYCOMB ON SPHERE)
    // ------------------------------------------------------------------
    bool archMatched = false;
    if (uArchetype == 0.0) {
      archMatched = true;
      vec3 pDir = normalize(vLocalPos + vec3(0.0001));
      vec3 ap = abs(pDir);
      vec2 triUv;
      if (ap.x >= ap.y && ap.x >= ap.z) {
        triUv = pDir.zy / max(0.35, ap.x * 0.85 + 0.25);
      } else if (ap.y >= ap.x && ap.y >= ap.z) {
        triUv = pDir.xz / max(0.35, ap.y * 0.85 + 0.25);
      } else {
        triUv = pDir.xy / max(0.35, ap.z * 0.85 + 0.25);
      }
      vec2 qUv = snapUv(triUv * 0.5 + 0.5, vec2(1.0, 1.0));
      vec4 hg = hexGrid((qUv - 0.5) * 9.5);
      float hexLine = 1.0 - smoothstep(0.014, 0.058 + 0.045 * uThickness, hg.x);
      float cellPulse = 0.35 + 0.65 * sin(hg.y * 2.2 + hg.z * 3.1 - uTime * 3.4 * dirSign);
      float scan = smoothstep(0.76, 1.0, sin((pDir.y * 2.0 - uTime * 0.7 * dirSign) * 7.0));
      float ripple = smoothstep(0.84, 1.0, sin(length(pDir.xy) * 14.0 - uTime * 7.0)) * uImpactPulse;

      float energy = clamp(hexLine * (0.62 + 0.38 * cellPulse) + fresnel * 0.45 + scan * 0.16 + ripple * 0.6, 0.0, 1.0);
      finalCol = computeRamp(energy);
      alpha = clamp(0.05 + hexLine * 0.88 + fresnel * 0.32 + ripple * 0.42, 0.0, 1.0);
    }

    // ------------------------------------------------------------------
    // 20: PANEL SHIELD (CURVED PLANAR HEXAGON COMB PANEL)
    // ------------------------------------------------------------------
    if (uArchetype == 20.0) {
      archMatched = true;
      vec2 aspect = vec2(1.4, 1.0);
      vec2 qUv = snapUv(vUv, aspect);
      vec4 hg = hexGrid(qUv * vec2(8.0 * aspect.x, 8.0 * aspect.y));
      float hexLine = 1.0 - smoothstep(0.02, 0.09 + 0.06 * uThickness, hg.x);
      float cellPulse = 0.5 + 0.5 * sin(hg.y * 2.1 + hg.z * 3.4 - uTime * 3.5 * dirSign);
      float scan = smoothstep(0.7, 1.0, sin((qUv.y - uTime * 0.45 * dirSign) * 14.0));
      float ripple = smoothstep(0.85, 1.0, sin(length(qUv - vec2(0.5)) * 18.0 - uTime * 7.0)) * uImpactPulse;

      vec2 c = abs(qUv - 0.5) * 2.0;
      float boxDist = max(c.x, c.y);
      float edgeMask = smoothstep(1.0, 0.78, boxDist);
      float borderGlow = smoothstep(0.82, 0.96, boxDist) * step(boxDist, 0.99);
      hexLine = max(hexLine, borderGlow * 1.2);

      float energy = clamp(hexLine * (0.55 + 0.45 * cellPulse) + fresnel * 0.75 + scan * 0.25 + ripple * 0.7, 0.0, 1.0);
      finalCol = computeRamp(energy);
      alpha = clamp((0.12 + hexLine * 0.78 + fresnel * 0.65 + ripple * 0.5) * edgeMask, 0.0, 1.0);
    }

    // ------------------------------------------------------------------
    // 2: WATER SPHERE & 28: WATER SPLASH (FROTHY CREST FOAM + CAUSTICS)
    // ------------------------------------------------------------------
    if (uArchetype == 2.0 || uArchetype == 28.0) {
      archMatched = true;
      vec2 qUv = snapUv(vUv, vec2(2.0, 1.2));
      vec2 flow1 = vec2(qUv.x * 7.0 + uTime * 0.55 * dirSign + uSwirl * 0.05 * qUv.y, qUv.y * 5.0 - uTime * 0.9);
      vec2 flow2 = vec2(qUv.x * 9.0 - uTime * 0.35 * dirSign, qUv.y * 7.0 + uTime * 0.5);
      float n1 = fbm(flow1);
      float n2 = fbm(flow2);
      float caustic = pow(1.0 - abs(n1 - n2) * 2.1, 2.0);
      float crestFoam = uArchetype == 28.0 ? smoothstep(0.55, 0.96, qUv.y) * (0.5 + 0.5 * n1) : 0.0;
      float foam = smoothstep(0.46, 0.9, caustic + fresnel * 0.5 + crestFoam * 0.85);
      float energy = clamp(0.28 + caustic * 0.55 + fresnel * 0.65 + crestFoam * 0.45, 0.0, 1.0);
      finalCol = mix(computeRamp(energy), uAccentColor, posterize(foam) * 0.85);
      alpha = clamp(0.42 + fresnel * 0.55 + foam * 0.4, 0.0, 1.0);
      if (uArchetype == 28.0 && uSubRole < 1.5) {
        // Water Splash crown dissolves upwards into circular bubble cells
        vec2 bGrid = vec2(qUv.x * 16.0, qUv.y * 9.0 - uTime * 2.8);
        vec2 bCell = floor(bGrid);
        vec2 bLocal = fract(bGrid) - 0.5;
        float bRand = hash21(bCell);
        float bDist = length(bLocal);
        float bubbleHole = smoothstep(0.18, 0.46, bDist);
        float dissolveAmt = smoothstep(0.42, 0.98, uProgress);
        float riseWave = qUv.y + (bRand - 0.45) * 0.34;
        float holeCut = smoothstep(dissolveAmt * 1.18 - 0.16, dissolveAmt * 1.18 + 0.08, riseWave);
        float bubbleRim = smoothstep(0.48, 0.28, abs(bDist - 0.32)) * dissolveAmt * (1.0 - holeCut * 0.6);
        float keepBubble = mix(1.0, step(0.24 + dissolveAmt * 0.52, bDist + bRand * 0.25), smoothstep(0.32, 0.88, dissolveAmt));
        finalCol = mix(finalCol, uAccentColor, posterize(clamp(bubbleRim * 1.2 + (1.0 - bubbleHole) * dissolveAmt * 0.5, 0.0, 1.0)));
        alpha *= holeCut * (0.25 + 0.75 * keepBubble) * (1.0 - smoothstep(0.9, 1.0, uProgress));
      } else if (uArchetype == 28.0 && uSubRole >= 1.5) {
        // Rising water splash bubble spheres with crisp white specular rim
        float rimB = pow(fresnel, 1.35);
        finalCol = mix(uPrimaryColor, uAccentColor, posterize(clamp(0.45 + rimB * 0.75, 0.0, 1.0)));
        alpha = clamp((0.32 + rimB * 0.68) * (1.0 - smoothstep(0.84, 1.0, uProgress)), 0.0, 0.95);
      }
    }

    // ------------------------------------------------------------------
    // 3: FIRE SPHERE & 38/39/49: FLAMES GROUND / GEYSER / FLAMES SPIRAL
    // ------------------------------------------------------------------
    if (uArchetype == 3.0 || uArchetype == 38.0 || uArchetype == 39.0 || uArchetype == 49.0) {
      archMatched = true;
      vec2 qUv = snapUv(vUv, vec2(2.0, 1.8));
      float twistOffset = uArchetype == 49.0 ? qUv.y * (1.8 + uSwirl * 0.35) : sin(qUv.y * 7.0 + uTime * 4.2) * 0.36 * uDistortion;
      vec2 flameUv = vec2(qUv.x * 6.5 + twistOffset, qUv.y * 5.5 - uTime * 2.4 * dirSign);
      float n = fbm(flameUv);
      if (uArchetype == 39.0) {
        // Split-wall jagged flame eruption breaking into embers late in cycle
        float centerRibbon = 1.0 - pow(abs(qUv.x - 0.5) * 2.0, 2.0) * 0.25;
        float baseAndTip = smoothstep(0.0, 0.06, qUv.y) * smoothstep(1.0, 0.82, qUv.y);
        float lateErode = smoothstep(0.68, 0.98, uProgress) * 0.65;
        float lick = clamp(0.42 + n * 0.55 + (1.0 - qUv.y) * 0.34 + fresnel * 0.28, 0.0, 1.0) * centerRibbon;
        float breakup = step(lateErode, n + (1.0 - qUv.y) * 0.25);
        float energy = clamp(lick, 0.0, 1.0);
        finalCol = computeRamp(energy);
        alpha = clamp(smoothstep(0.12, 0.56, energy) * baseAndTip + fresnel * 0.2, 0.0, 1.0) * breakup;
      } else {
        float edgeMask = uArchetype == 3.0 ? 1.0 : (1.0 - abs(qUv.x - 0.5) * 1.45) * smoothstep(1.0, 0.72, qUv.y);
        float tongues = smoothstep(0.18, 0.85, n * 0.85 + (1.0 - qUv.y) * 0.36 + fresnel * 0.35) * clamp(edgeMask, 0.0, 1.0);
        float dissolve = step(uDissolveEdge * 0.52, n + (1.0 - qUv.y) * 0.25);
        float energy = clamp(tongues * 0.92 + fresnel * 0.35, 0.0, 1.0);
        finalCol = computeRamp(energy);
        alpha = clamp(smoothstep(0.12, 0.65, tongues) + fresnel * 0.25, 0.0, 1.0) * dissolve;
      }
    }

    // ------------------------------------------------------------------
    // 4: WIND SPHERE
    // ------------------------------------------------------------------
    if (uArchetype == 4.0) {
      archMatched = true;
      vec2 qUv = snapUv(vUv, vec2(2.0, 1.0));
      float streakCoord = qUv.x * 5.0 + qUv.y * (1.2 + uSwirl * 0.35) - uTime * 1.8 * dirSign;
      float band = fbm(vec2(streakCoord, qUv.y * 6.0));
      float ribbon = smoothstep(0.45, 0.85, band + sin(streakCoord * 6.283) * 0.22);
      float energy = clamp(ribbon * 0.8 + fresnel * 0.6, 0.0, 1.0);
      finalCol = computeRamp(energy);
      alpha = clamp(ribbon * 0.72 + fresnel * 0.42, 0.0, 1.0);
    }

    // ------------------------------------------------------------------
    // 5: EARTHCRACK (GROUND FISSURE)
    // ------------------------------------------------------------------
    if (uArchetype == 5.0) {
      archMatched = true;
      vec2 qUv = snapUv(vUv, vec2(1.0, 1.0));
      vec2 c = (qUv - 0.5) * 2.0;
      float r = length(c);
      float ang = atan(c.y, c.x);
      float branchAngle = abs(sin(ang * 3.5 + fbm(c * 4.0) * 2.6));
      float crackLine = smoothstep(0.22, 0.02, branchAngle * (0.35 + r * 0.7));
      float magmaGlow = smoothstep(0.42, 0.04, branchAngle) * (1.0 - smoothstep(0.55, 1.0, r));
      float rockRing = smoothstep(0.96, 0.72, r) * (0.4 + 0.6 * fbm(c * 7.0));
      float pulse = 0.75 + 0.25 * sin(uTime * 4.0 - r * 8.0);
      float energy = clamp(crackLine * pulse + magmaGlow * 0.6, 0.0, 1.0);
      vec3 rockCol = mix(uSecondaryColor * 0.45, uPrimaryColor, posterize(energy));
      finalCol = mix(rockCol, uAccentColor, posterize(crackLine * pulse));
      alpha = clamp(max(crackLine, rockRing * 0.75) * (1.0 - smoothstep(0.84, 1.0, r)), 0.0, 1.0);
    }

    // ------------------------------------------------------------------
    // 6: EARTH BENDING & 40: VULCAN ERUPTION & 51: EARTHQUAKE
    // ------------------------------------------------------------------
    if (uArchetype == 6.0 || uArchetype == 40.0 || uArchetype == 51.0) {
      archMatched = true;
      vec2 qUv = snapUv(vUv, vec2(1.2, 1.5));
      float rock = fbm(qUv * 8.0 + vec2(0.0, uArchetype == 40.0 ? -uTime * 0.8 : 0.0));
      float glowVein = smoothstep(0.50, 0.68, 1.0 - abs(rock - 0.5) * 4.5) * (1.0 - qUv.y * 0.45);
      if (uArchetype == 51.0 && uSubRole > 0.5 && uSubRole < 1.5) {
        // Directional Earthquake jagged glowing golden-amber ground fissure (matches eathquake.gif)
        float zig = (fbm(vec2(qUv.x * 14.0, 1.7)) - 0.5) * 0.42 + sin(qUv.x * 26.0) * 0.07;
        float distC = abs((qUv.y - 0.5) * 2.0 + zig);
        float lenMask = smoothstep(0.0, 0.06, qUv.x) * smoothstep(1.0, 0.9, qUv.x);
        float coreCrack = 1.0 - smoothstep(0.04, 0.24, distC);
        float rimGlow = (1.0 - smoothstep(0.14, 0.78, distC)) * (0.65 + 0.35 * fbm(vec2(qUv.x * 18.0 - uTime * 3.0, qUv.y * 8.0)));
        float sideBranch = smoothstep(0.76, 0.92, fbm(vec2(qUv.x * 22.0, qUv.y * 12.0))) * (1.0 - smoothstep(0.2, 0.95, distC));
        float e = clamp(coreCrack * 1.15 + rimGlow * 0.72 + sideBranch * 0.55, 0.0, 1.0);
        vec3 amberCol = mix(uSecondaryColor, uPrimaryColor, posterize(clamp(rimGlow + sideBranch, 0.0, 1.0)));
        finalCol = mix(amberCol, uAccentColor, posterize(clamp(coreCrack * 1.1, 0.0, 1.0)));
        alpha = clamp(e * lenMask, 0.0, 1.0);
      } else {
        finalCol = mix(mix(uSecondaryColor, uPrimaryColor, posterize(rock)), uAccentColor, posterize(glowVein));
        alpha = 1.0;
      }
    }

    // ------------------------------------------------------------------
    // 7, 13, 14, 18, 19: GHOST TRAILS / WATER BENDING RIBBON / SPIRALS
    // ------------------------------------------------------------------
    if (uArchetype == 7.0 || uArchetype == 13.0 || uArchetype == 14.0 || uArchetype == 18.0 || uArchetype == 19.0) {
      archMatched = true;
      vec2 qUv = snapUv(vUv, vec2(3.0, 1.2));
      float flow = qUv.x * 5.0 - uTime * 2.6 * dirSign;
      float n = fbm(vec2(flow, qUv.y * 5.0));
      float edgeCore = 1.0 - abs(qUv.y - 0.5) * 2.0;
      if (uArchetype == 13.0) {
        // Circling Ghost Trail: crisp leading blade tip -> wispy fading ribbon tail
        float tailFade = smoothstep(0.0, 0.88, qUv.x);
        float wisps = smoothstep(0.18, 0.88, edgeCore * 0.9 + n * 0.55);
        float leadEdge = smoothstep(0.78, 1.0, qUv.x) * edgeCore;
        float energy = clamp(wisps * 0.72 + leadEdge * 0.65, 0.0, 1.0);
        finalCol = computeRamp(energy);
        alpha = clamp(wisps * tailFade, 0.0, 1.0);
      } else if (uArchetype == 14.0) {
        // Directional Ghost / Energy Lance Trail
        float stream = qUv.y * 6.0 - uTime * 5.0 * dirSign;
        float ghostStreak = fbm(vec2(qUv.x * 8.0, stream));
        float tip = smoothstep(0.0, 0.15, qUv.y) * smoothstep(1.0, 0.85, qUv.y);
        float chevrons = 0.55 + 0.45 * sin((qUv.y * 10.0 - abs(qUv.x - 0.5) * 6.0) - uTime * 12.0 * dirSign);
        float energy = clamp(ghostStreak * 0.6 + chevrons * 0.45 + fresnel * 0.4, 0.0, 1.0);
        finalCol = computeRamp(energy);
        alpha = clamp((0.35 + energy * 0.65) * tip, 0.0, 1.0);
      } else if (uArchetype == 7.0) {
        // Sculpted Water Bending cresting wave with white-foam edges
        float caustic = fbm(vec2(flow * 1.4, qUv.y * 6.0));
        float foamEdge = smoothstep(0.62, 0.96, abs(qUv.y - 0.5) * 2.0) + smoothstep(0.68, 0.95, caustic);
        float energy = clamp(0.35 + caustic * 0.5 + foamEdge * 0.5, 0.0, 1.0);
        finalCol = mix(computeRamp(energy), uAccentColor, posterize(clamp(foamEdge, 0.0, 1.0)) * 0.8);
        alpha = clamp(0.65 + foamEdge * 0.35, 0.0, 1.0);
      } else {
        float streak = smoothstep(0.16, 0.85, edgeCore * 0.85 + n * 0.5);
        float energy = clamp(streak * (0.65 + 0.35 * sin(flow * 5.0)) + edgeCore * 0.4, 0.0, 1.0);
        finalCol = computeRamp(energy);
        alpha = clamp(streak, 0.0, 1.0);
      }
    }

    // ------------------------------------------------------------------
    // 8, 9, 17, 27: GEYSER, MULTI GEYSE, TORNADO, SPIRAL TORNADO
    // ------------------------------------------------------------------
    if (uArchetype == 8.0 || uArchetype == 9.0 || uArchetype == 17.0 || uArchetype == 27.0) {
      archMatched = true;
      vec2 qUv = snapUv(vUv, vec2(2.2, 2.4));
      float twist = qUv.x * 5.0 + qUv.y * (1.8 + uSwirl * 0.4);
      float scrollY = qUv.y * 5.0 - uTime * 3.0 * dirSign;
      float n = fbm(vec2(twist, scrollY));
      float windStreaks = smoothstep(0.32, 0.9, sin(twist * 4.5 + n * 4.2 - uTime * 6.0) * 0.5 + 0.5);
      float hydroCrest = (uArchetype == 8.0 || uArchetype == 9.0) ? smoothstep(0.7, 0.98, qUv.y) * 0.55 : 0.0;
      float endFade = smoothstep(0.0, 0.1, qUv.y) * smoothstep(1.0, 0.8, qUv.y);
      float energy = clamp(n * 0.58 + windStreaks * 0.48 + fresnel * 0.38 + hydroCrest, 0.0, 1.0);
      finalCol = computeRamp(energy);
      alpha = clamp(smoothstep(0.16, 0.74, energy) * endFade, 0.0, 1.0);
    }

    // ------------------------------------------------------------------
    // 10, 11, 32, 33: LASERS & GATLING LASER / PROJECTILE
    // ------------------------------------------------------------------
    if (uArchetype == 10.0 || uArchetype == 11.0 || uArchetype == 32.0 || uArchetype == 33.0) {
      archMatched = true;
      vec2 qUv = snapUv(vUv, vec2(1.5, 4.0));
      float pulse = 0.82 + 0.18 * sin(qUv.y * 20.0 - uTime * 18.0 * dirSign);
      float coreBand = smoothstep(0.28, 0.95, 1.0 - abs(qUv.x - 0.5) * 0.85);
      float streak = fbm(vec2(qUv.x * 7.0, qUv.y * 10.0 - uTime * 6.0 * dirSign));
      float tipFade = uArchetype >= 32.0 ? smoothstep(0.0, 0.12, qUv.y) * smoothstep(1.0, 0.84, qUv.y) : 1.0;
      float energy = clamp(coreBand * 0.68 + streak * 0.45 + fresnel * 0.42, 0.0, 1.0) * pulse;
      finalCol = computeRamp(energy);
      alpha = clamp((0.45 + energy * 0.62) * tipFade, 0.0, 1.0);
    }

    // ------------------------------------------------------------------
    // 12: LASER BLAST (UNEVEN FLUTED TURBULENT BLOW BLAST)
    // ------------------------------------------------------------------
    if (uArchetype == 12.0) {
      archMatched = true;
      vec2 qUv = snapUv(vUv, vec2(1.8, 3.6));
      float blastNoise = fbm(vec2(qUv.x * 6.0, qUv.y * 8.0 - uTime * 8.5 * dirSign));
      float shockChevron = 0.72 + 0.28 * sin(qUv.y * 18.0 - abs(qUv.x - 0.5) * 10.0 - uTime * 24.0 * dirSign);
      float coreStreaks = smoothstep(0.22, 0.88, blastNoise * 0.75 + fresnel * 0.5) * shockChevron;
      float tipFade = smoothstep(0.0, 0.06, qUv.y) * smoothstep(1.0, 0.88, qUv.y);
      finalCol = computeRamp(coreStreaks);
      alpha = clamp((0.36 + coreStreaks * 0.68) * tipFade, 0.0, 1.0);
    }

    // ------------------------------------------------------------------
    // 15, 16: CHARGE BLAST & BLAST DOME (with cel dissolve erosion)
    // ------------------------------------------------------------------
    if (uArchetype == 15.0 || uArchetype == 16.0) {
      archMatched = true;
      vec2 qUv = snapUv(vUv, vec2(2.0, 1.0));
      float n = fbm(qUv * 6.0 + vec2(uTime * 1.4, -uTime * 1.4));
      float wave = smoothstep(0.18, 0.9, n + fresnel * 0.75);
      float fade = uArchetype == 16.0 ? (1.0 - smoothstep(0.45, 0.95, uProgress)) : 1.0;
      float erode = uArchetype == 16.0
        ? step(uProgress * (0.4 + uDissolveEdge * 0.7), n)
        : 1.0;
      finalCol = computeRamp(wave);
      alpha = clamp(wave * (0.45 + fresnel * 0.65) * fade * erode, 0.0, 1.0);
    }

    // ------------------------------------------------------------------
    // 22: BLACK HOLE (COSMIC) & BLACK HOLE (SPHERE)
    // ------------------------------------------------------------------
    if (uArchetype == 22.0) {
      archMatched = true;
      if (uSubRole > 1.5 && uSubRole < 2.5) {
        finalCol = vec3(0.01, 0.01, 0.02);
        alpha = 1.0;
        gl_FragColor = vec4(finalCol, alpha * uOnceFade);
        return;
      } else if (uSubRole > 2.5) {
        vec2 qUv = snapUv(vUv, vec2(1.0, 1.0));
        vec2 c = (qUv - 0.5) * 2.0;
        float r = length(c);
        float ang = atan(c.y, c.x);
        float ringMask = smoothstep(0.46, 0.58, r) * (1.0 - smoothstep(0.74, 0.94, r));
        float streaks = 0.52 + 0.48 * sin(ang * 5.0 - uTime * 6.0 * dirSign + fbm(c * 5.0) * 4.0);
        float hotBand = smoothstep(0.50, 0.66, r) * (1.0 - smoothstep(0.68, 0.88, r));
        vec3 goldCol = mix(vec3(0.88, 0.42, 0.04), vec3(1.0, 0.92, 0.36), posterize(hotBand * streaks));
        finalCol = goldCol;
        alpha = clamp(ringMask * (0.55 + 0.45 * streaks), 0.0, 1.0);
      } else {
        vec2 qUv = snapUv(vUv, vec2(2.0, 1.0));
        float warp = fbm(vec2(qUv.x * 6.0 + uTime * 0.8 * dirSign, qUv.y * 5.0));
        float energy = clamp(fresnel * 0.92 + warp * 0.25, 0.0, 1.0);
        finalCol = computeRamp(energy);
        alpha = clamp(fresnel * 0.85, 0.0, 1.0);
      }
    }

    // ------------------------------------------------------------------
    // 23: NUKE (MUSHROOM CAP + STEM + SHOCKWAVE)
    // ------------------------------------------------------------------
    if (uArchetype == 23.0) {
      archMatched = true;
      vec2 qUv = snapUv(vUv, vec2(1.8, 1.4));
      float billow = fbm(vec2(qUv.x * 6.0 + uTime * 0.5, qUv.y * 5.0 - uTime * 1.1 * dirSign));
      float heat = clamp((1.0 - qUv.y * 0.45) * 0.55 + billow * 0.55 + fresnel * 0.35, 0.0, 1.0);
      float erode = step(uDissolveEdge * 0.55 * max(0.0, uProgress - 0.15), billow);
      finalCol = computeRamp(heat);
      alpha = clamp(smoothstep(0.18, 0.78, heat) * 0.95 * erode, 0.0, 1.0);
    }

    // ------------------------------------------------------------------
    // 24 & 25: GAS & CLOUD & 41: TOXIC AREA
    // ------------------------------------------------------------------
    if (uArchetype == 24.0 || uArchetype == 25.0 || uArchetype == 41.0) {
      archMatched = true;
      vec2 qUv = snapUv(vUv, vec2(1.6, 1.2));
      float drift = fbm(vec2(qUv.x * 5.0 + uTime * 0.45 * dirSign, qUv.y * 4.0 - uTime * 0.3));
      float bubble = smoothstep(0.58, 0.82, sin(qUv.x * 16.0 + drift * 5.0) * cos(qUv.y * 16.0 - uTime * 2.0));
      float density = clamp(drift * 0.75 + fresnel * 0.45 + bubble * 0.22, 0.0, 1.0);
      float erode = step(uDissolveEdge * 0.48, drift);
      finalCol = computeRamp(density);
      alpha = clamp(smoothstep(0.16, 0.75, density) * (uArchetype == 25.0 ? 0.88 : 0.72) * erode, 0.0, 1.0);
    }

    // ------------------------------------------------------------------
    // 26, 35, 36: LIGHTING STRIKE / ELECTRICITY ISOLATED / ELECTRIC CIRCUIT
    // ------------------------------------------------------------------
    if (uArchetype == 26.0 || uArchetype == 35.0 || uArchetype == 36.0) {
      archMatched = true;
      vec2 qUv = snapUv(vUv, vec2(2.0, 3.5));
      float strobe = 0.68 + 0.32 * step(0.32, hash21(vec2(floor(uTime * 26.0), floor(qUv.y * 12.0))));
      float spine = 1.0 - abs(qUv.x - 0.5) * 1.15;
      float crackle = fbm(vec2(qUv.x * 9.0, qUv.y * 11.0 - uTime * 9.0 * dirSign));
      float plasma = smoothstep(0.2, 0.94, spine * 0.68 + crackle * 0.48 + fresnel * 0.45);
      float energy = clamp(plasma * strobe, 0.0, 1.0);
      finalCol = computeRamp(energy);
      alpha = clamp(energy * 0.96, 0.0, 1.0);
    }

    // ------------------------------------------------------------------
    // 29, 30, 31: WATER RIPPLE / SIGNAL WAVE / ZIG-ZAG WAVE
    // ------------------------------------------------------------------
    if (uArchetype == 29.0 || uArchetype == 30.0 || uArchetype == 31.0) {
      archMatched = true;
      vec2 qUv = snapUv(vUv, vec2(1.5, 1.5));
      if (uArchetype == 29.0) {
        vec2 c = (qUv - 0.5) * 2.0;
        float r = length(c);
        float rings = smoothstep(0.35, 0.95, sin(r * 18.0 - uTime * 6.0 * dirSign));
        float edgeFade = (1.0 - smoothstep(0.7, 1.0, r)) * smoothstep(0.05, 0.22, r);
        finalCol = computeRamp(rings);
        alpha = clamp(rings * edgeFade, 0.0, 1.0);
      } else if (uArchetype == 31.0) {
        // Zig-Zag Wave: amplified Swirl, Turbulence, Bloom, and Surface Blending responsiveness
        float swirlShift = qUv.x * (2.5 + uSwirl * 3.2) - uTime * (4.0 + uSwirl * 1.8) * dirSign;
        float turbNoise = fbm(vec2(qUv.x * (6.0 + uTurbulence * 12.0) - uTime * 5.5 * dirSign, qUv.y * 5.0 + swirlShift * 0.25));
        float warpY = abs((qUv.y - 0.5) + (turbNoise - 0.5) * (0.18 + uTurbulence * 0.55) + sin(swirlShift * 2.2) * (0.04 + uSwirl * 0.055));
        float pulse = smoothstep(0.48, 0.06, warpY);
        float travel = 0.42 + 0.58 * sin(qUv.x * (12.0 + uSwirl * 4.5) - uTime * (9.0 + abs(uScrollSpeed) * 2.0) * dirSign + turbNoise * 4.2);
        float energy = clamp(pulse * travel + fresnel * (0.38 + uTurbulence * 0.28) + turbNoise * uTurbulence * 0.35, 0.0, 1.0);
        finalCol = computeRamp(energy);
        if (uBlendMode > 0.5 && uBlendMode < 1.5) {
          // alpha_cutout: crisp opaque graphic band with dark outline edge
          float cutMask = step(max(0.22, uAlphaCutout + 0.14), energy);
          finalCol = mix(uSecondaryColor * 0.45, finalCol, smoothstep(0.28, 0.62, energy));
          alpha = cutMask;
        } else if (uBlendMode >= 1.5) {
          // translucent: soft layered smoky plasma ribbon
          alpha = clamp(energy * 0.62, 0.0, 0.72);
        } else {
          // additive: punchy high-bloom core
          finalCol *= (1.18 + max(0.0, uEmissiveBoost - 1.0) * 0.45);
          alpha = clamp(energy * 1.05, 0.0, 1.0);
        }
      } else {
        // Signal Flare / Signal Wave with swirl & turbulence ripple modulation
        float flareTurb = (fbm(vec2(qUv.x * 8.0 + uTime * 2.5, qUv.y * 6.0 - uTime * 2.0)) - 0.5) * uTurbulence * 0.45;
        float flareSwirl = sin(qUv.x * (10.0 + uSwirl * 4.0) - uTime * 8.0 * dirSign) * (0.08 + uSwirl * 0.04);
        float pulse = smoothstep(0.2, 0.95, 1.0 - abs(qUv.y - 0.5 + flareTurb + flareSwirl) * 1.8);
        float travel = 0.6 + 0.4 * sin(qUv.x * (14.0 + uSwirl * 3.0) - uTime * 10.0 * dirSign);
        float energy = clamp(pulse * travel + fresnel * 0.42, 0.0, 1.0);
        finalCol = computeRamp(energy);
        alpha = clamp(energy, 0.0, 1.0);
      }
    }

    // ------------------------------------------------------------------
    // 34: RADIATION (TREFOIL / IONIZING HAZARD)
    // ------------------------------------------------------------------
    if (uArchetype == 34.0) {
      archMatched = true;
      vec2 qUv = snapUv(vUv, vec2(1.4, 1.4));
      vec2 c = (qUv - 0.5) * 2.0;
      float r = length(c);
      float ang = atan(c.y, c.x) + uTime * 1.2 * dirSign;
      float sector = step(0.15, cos(ang * 3.0));
      float blade = smoothstep(0.24, 0.3, r) * (1.0 - smoothstep(0.75, 0.85, r)) * sector;
      float coreDot = 1.0 - smoothstep(0.12, 0.18, r);
      float ionWave = smoothstep(0.72, 1.0, sin(r * 16.0 - uTime * 5.0));
      float sig = clamp(blade + coreDot + ionWave * 0.45 + fresnel * 0.45, 0.0, 1.0);
      finalCol = computeRamp(sig);
      alpha = clamp(sig * (1.0 - smoothstep(0.9, 1.0, r) * (1.0 - fresnel)), 0.0, 1.0);
    }

    // ------------------------------------------------------------------
    // 37: FIREBREATH (ROARING DRAGON FLAME CONE)
    // ------------------------------------------------------------------
    if (uArchetype == 37.0) {
      archMatched = true;
      vec2 qUv = snapUv(vUv, vec2(2.2, 3.2));
      float n = fbm(vec2(qUv.x * 7.0 + sin(qUv.y * 8.0) * 0.4, qUv.y * 6.5 - uTime * 6.8 * dirSign));
      float lick = 0.5 + 0.5 * sin(qUv.x * 18.0 + n * 4.0 - uTime * 9.0 * dirSign);
      float coreHeat = smoothstep(0.18, 0.92, n * 0.72 + lick * 0.25 + (1.0 - qUv.y) * 0.35 + fresnel * 0.32);
      float edgeFade = smoothstep(0.0, 0.07, qUv.y) * smoothstep(1.0, 0.74, qUv.y);
      float erode = step(uDissolveEdge * 0.48, n + (1.0 - qUv.y) * 0.2);
      finalCol = computeRamp(coreHeat);
      alpha = clamp(coreHeat * edgeFade * 0.95 * erode, 0.0, 1.0);
    }

    // ------------------------------------------------------------------
    // 42: FLEEN (DIZZY FLY DOTTED MOTION TRAIL)
    // ------------------------------------------------------------------
    if (uArchetype == 42.0) {
      archMatched = true;
      vec2 qUv = snapUv(vUv, vec2(4.0, 1.0));
      float dash = step(0.45, fract(qUv.x * 16.0 - uTime * 4.5 * dirSign));
      float tailMask = smoothstep(0.0, 0.15, qUv.x);
      finalCol = computeRamp(0.75 + 0.25 * dash);
      alpha = clamp(dash * tailMask, 0.0, 1.0);
    }

    // ------------------------------------------------------------------
    // 43: STATIC MAGIC CIRCLE (COMPLETELY STATIC HORIZONTAL RUNE DISC)
    // ------------------------------------------------------------------
    if (uArchetype == 43.0) {
      archMatched = true;
      vec2 qUv = snapUv(vUv, vec2(1.0, 1.0));
      vec2 c = (qUv - 0.5) * 2.0;
      float r = length(c);
      float ang = atan(c.y, c.x);

      float outerRing = smoothstep(0.045, 0.01, abs(r - 0.86));
      float midRing = smoothstep(0.04, 0.01, abs(r - 0.62));
      float innerRing = smoothstep(0.035, 0.01, abs(r - 0.30));

      float rot1 = ang;
      float rot2 = ang;

      float runeBand = step(0.66, r) * step(r, 0.82);
      float runePattern = step(0.45, hash21(vec2(floor(rot1 * 7.64), floor(r * 16.0))));

      float starA = smoothstep(0.055, 0.015, abs(cos(rot2 * 3.0) * 0.48 - (r - 0.14)));
      float starB = smoothstep(0.055, 0.015, abs(sin(rot1 * 4.0) * 0.35 - (r - 0.25)));
      float centerCore = smoothstep(0.24, 0.02, r);

      float sigil = clamp(outerRing + midRing + innerRing + runeBand * runePattern * 0.85 + starA * 0.75 + starB * 0.55 + centerCore * 0.7, 0.0, 1.0);
      sigil *= (1.0 - smoothstep(0.92, 1.0, r));
      finalCol = computeRamp(sigil);
      alpha = sigil;
    }

    // ------------------------------------------------------------------
    // 44: METEOR & METEORITES (BLAZING FIERY ROCK CRUST)
    // ------------------------------------------------------------------
    if (uArchetype == 44.0) {
      archMatched = true;
      vec2 qUv = snapUv(vUv, vec2(2.0, 1.8));
      float rockCrust = fbm(vec2(qUv.x * 6.5, qUv.y * 6.5 - uTime * 2.6));
      float magmaCracks = smoothstep(0.38, 0.64, 1.0 - abs(rockCrust - 0.48) * 3.8);
      float flameSheath = clamp(fresnel * 1.45 + fbm(qUv * 8.0 - vec2(0.0, uTime * 4.8)) * 0.65, 0.0, 1.0);
      vec3 rockDark = mix(vec3(0.07, 0.03, 0.02), uSecondaryColor, 0.45);
      vec3 rockLit = mix(rockDark, uPrimaryColor, posterize(magmaCracks));
      finalCol = mix(rockLit, uAccentColor, posterize(flameSheath * 0.85));
      alpha = uSubRole > 0.5 ? clamp(flameSheath * 0.88, 0.0, 1.0) : 1.0;
    }

    // ------------------------------------------------------------------
    // 45: GROUND SMASH (KINETIC TECTONIC BEDROCK BOULDER)
    // ------------------------------------------------------------------
    if (uArchetype == 45.0) {
      archMatched = true;
      vec2 qUv = snapUv(vUv, vec2(1.5, 1.5));
      float strata = fbm(qUv * 7.0 + vec2(0.0, uTime * 0.3));
      float fissure = smoothstep(0.48, 0.65, 1.0 - abs(strata - 0.5) * 4.2);
      vec3 stoneBase = mix(vec3(0.12, 0.09, 0.07), uSecondaryColor, 0.65);
      vec3 fissureLit = mix(stoneBase, uPrimaryColor, posterize(fissure));
      finalCol = mix(fissureLit, uAccentColor, posterize(fresnel * 0.75 + fissure * 0.6));
      alpha = 1.0;
    }

    // ------------------------------------------------------------------
    // 46: KAMEHAMEHA CHARGE AND BLAST (HYPER-SURGE ENERGY BEAM)
    // ------------------------------------------------------------------
    if (uArchetype == 46.0) {
      archMatched = true;
      vec2 qUv = snapUv(vUv, vec2(2.0, 4.0));
      float flow = qUv.y * 8.0 - uTime * 16.0 * dirSign;
      float plasmaStreaks = fbm(vec2(qUv.x * 7.0, flow));
      float ribbon = smoothstep(0.25, 0.92, sin(qUv.x * 12.0 + plasmaStreaks * 3.0) * 0.5 + 0.5);
      float energy = clamp(ribbon * 0.55 + plasmaStreaks * 0.4 + fresnel * 0.45, 0.0, 1.0);
      finalCol = computeRamp(energy);
      alpha = clamp(0.35 + energy * 0.55, 0.0, 0.92);
    }

    // ------------------------------------------------------------------
    // 47 & 48: AURA BLAST & AURA CHARGE
    // ------------------------------------------------------------------
    if (uArchetype == 47.0 || uArchetype == 48.0) {
      archMatched = true;
      vec2 qUv = snapUv(vUv, vec2(2.2, 2.2));
      if (uArchetype == 48.0) {
        // Aura Charge: nested jagged serrated flame mantle anchored at ground, rising & dissolving from bottom up at end
        float rise = qUv.y * 5.2 - uTime * 3.6 * dirSign;
        float ki = fbm(vec2(qUv.x * 9.0, rise));
        float streaks = 0.5 + 0.5 * sin(qUv.x * 44.0 + ki * 2.4 - uTime * 5.0);
        float bottomAnchor = smoothstep(0.0, 0.07, qUv.y);
        float erodeCut = max(0.0, (uProgress - 0.58) / 0.42) * 1.08;
        float bottomErode = step(erodeCut, qUv.y + (ki - 0.35) * 0.24);
        float topFade = smoothstep(1.0, 0.82, qUv.y);
        float roleBias = uSubRole > 0.5 ? 0.32 : 0.08;
        float energy = clamp(ki * 0.55 + streaks * 0.4 + fresnel * 0.36 + roleBias, 0.0, 1.0);
        finalCol = computeRamp(energy);
        alpha = clamp(smoothstep(0.14, 0.68, energy) * bottomAnchor * bottomErode * topFade, 0.0, 1.0);
      } else if (uSubRole > 3.5) {
        // Aura Blast outer billowing smoky cloud lobes (opaque-feel cel smoke cluster)
        float n = fbm(qUv * 5.2 + vec2(uTime * 0.6, -uTime * 0.8));
        float sunDot = dot(nrm, normalize(vec3(0.45, 0.86, 0.35))) * 0.5 + 0.5;
        float erodeThresh = smoothstep(0.45, 0.98, uProgress) * (0.58 + uDissolveEdge * 0.55);
        float rimGlow = pow(max(0.0, 1.0 - sunDot), 1.4) * (1.0 - smoothstep(0.0, 0.65, uProgress));
        vec3 darkMaroon = mix(vec3(0.14, 0.03, 0.08), uSecondaryColor * 0.55, 0.5);
        vec3 litSmoke = mix(darkMaroon, uPrimaryColor, posterize(clamp(sunDot * 0.55 + rimGlow * 0.65 + n * 0.25, 0.0, 1.0)));
        finalCol = mix(litSmoke, uAccentColor, posterize(rimGlow * 0.45));
        alpha = step(erodeThresh, n + (1.0 - uProgress) * 0.32) * (1.0 - smoothstep(0.84, 1.0, uProgress));
      } else {
        // Aura Blast hot inner core clusters & expanding orbital torus rings
        float rise = qUv.y * 5.0 - uTime * 4.8 * dirSign;
        float ki = fbm(vec2(qUv.x * 6.0, rise));
        float ringFlash = uSubRole > 0.5 ? 0.35 : 0.0;
        float erode = step(smoothstep(0.55, 0.98, uProgress) * 0.68, ki + (1.0 - uProgress) * 0.35);
        float energy = clamp(ki * 0.65 + fresnel * 0.55 + ringFlash + (1.0 - uProgress) * 0.3, 0.0, 1.0);
        finalCol = computeRamp(energy);
        alpha = clamp(energy * erode * (1.0 - smoothstep(0.82, 1.0, uProgress)), 0.0, 1.0);
      }
    }

    // ------------------------------------------------------------------
    // 50: ENERGY DISC (SERRATED CHAKRAM PLASMA RINGS)
    // ------------------------------------------------------------------
    if (uArchetype == 50.0) {
      archMatched = true;
      vec2 qUv = snapUv(vUv, vec2(1.4, 1.4));
      vec2 c = (qUv - 0.5) * 2.0;
      float r = length(c);
      float ang = atan(c.y, c.x) - uTime * 8.0 * dirSign;
      float sawStreaks = 0.5 + 0.5 * sin(ang * 12.0 + r * 6.0);
      float hotRim = smoothstep(0.45, 0.9, r) * (1.0 - smoothstep(0.95, 1.1, r));
      float innerRing = smoothstep(0.08, 0.01, abs(r - 0.42));
      float energy = clamp(hotRim * 0.75 + sawStreaks * 0.45 + innerRing + fresnel * 0.35, 0.0, 1.0);
      finalCol = computeRamp(energy);
      alpha = clamp(energy * smoothstep(0.15, 0.32, r), 0.0, 1.0);
    }

    // ------------------------------------------------------------------
    // 52: LAVA BUBBLES (MOLTEN CRUST VEINS + POPPING GLOW BLISTERS)
    // ------------------------------------------------------------------
    if (uArchetype == 52.0) {
      archMatched = true;
      vec2 qUv = snapUv(vUv, vec2(1.6, 1.6));
      float n = fbm(qUv * 6.0 + vec2(0.0, -uTime * 1.2 * dirSign));
      float magma = smoothstep(0.25, 0.88, n + fresnel * 0.5);
      vec3 crust = mix(uSecondaryColor * 0.5, uPrimaryColor, posterize(magma));
      finalCol = mix(crust, uAccentColor, posterize(smoothstep(0.68, 0.95, magma + fresnel * 0.3)));
      alpha = 1.0;
    }

    // ------------------------------------------------------------------
    // 53: ACID TORNADO (CORROSIVE WIDE WIND SLASH RIBBON BANDS)
    // ------------------------------------------------------------------
    if (uArchetype == 53.0) {
      archMatched = true;
      // Dedicated Fluid Acid Tornado PSM: glossy white-green corrosive liquid crescent coils
      vec2 qUv = snapUv(vUv, vec2(3.2, 2.2));
      float flow = qUv.x * 7.5 - uTime * (4.6 + abs(uScrollSpeed) * 0.5) * dirSign;
      float fluid = fbm(vec2(flow, qUv.y * 4.2 + sin(flow * 0.7) * 0.35));
      float streak = 0.5 + 0.5 * sin(qUv.y * 14.0 + fluid * 5.0 - uTime * 3.0);
      float edgeBand = 1.0 - abs(qUv.y - 0.5) * 1.72;
      float liquidMask = smoothstep(0.18, 0.78, edgeBand + (fluid - 0.42) * 0.58);
      float tipTaper = smoothstep(0.0, 0.12, qUv.x) * smoothstep(1.0, 0.86, qUv.x);
      float dripCut = step(0.24, fluid * 0.75 + edgeBand * 0.55);
      float specRim = smoothstep(0.68, 0.96, streak * 0.65 + edgeBand * 0.5 + (uSubRole > 0.5 ? 0.2 : 0.0));
      vec3 acidCol = mix(computeRamp(clamp(0.32 + fluid * 0.65, 0.0, 1.0)), uAccentColor, posterize(specRim * 0.85));
      finalCol = acidCol;
      alpha = clamp(liquidMask * tipTaper * dripCut * (0.85 + fresnel * 0.15), 0.0, 1.0);
    }

    // ------------------------------------------------------------------
    // 54: AURA SPHERE (LUMINOUS HORIZONTAL BANDED ORB -> CIRCLING WINDS)
    // ------------------------------------------------------------------
    if (uArchetype == 54.0) {
      archMatched = true;
      vec2 qUv = snapUv(vUv, vec2(2.2, 2.0));
      float windBand = fbm(vec2(qUv.x * 5.0 - uTime * 3.8 * dirSign, qUv.y * 8.0));
      float hStripes = 0.5 + 0.5 * sin(qUv.y * 22.0 + windBand * 4.0 - uTime * 3.2);
      if (uSubRole < 0.5) {
        // Core sphere smoothly dissolves into horizontal circling wind bands after midpoint
        float dissolveOut = smoothstep(0.48, 0.94, uProgress);
        float survive = smoothstep(dissolveOut - 0.12, dissolveOut + 0.18, hStripes * 0.65 + windBand * 0.55);
        float energy = clamp(fresnel * 0.68 + hStripes * 0.38 + windBand * 0.32, 0.0, 1.0);
        finalCol = computeRamp(energy);
        alpha = clamp((0.35 + energy * 0.65) * survive * (1.0 - smoothstep(0.86, 1.0, uProgress)), 0.0, 1.0);
      } else {
        // Circling wind slash arcs & ground ripple
        float edge = 1.0 - abs(qUv.y - 0.5) * 1.75;
        float arcMask = smoothstep(0.08, 0.82, edge + windBand * 0.4);
        float energy = clamp(arcMask * 0.82 + fresnel * 0.3, 0.0, 1.0);
        finalCol = computeRamp(energy);
        alpha = clamp(arcMask * 0.92, 0.0, 1.0);
      }
    }

    // ------------------------------------------------------------------
    // 55: BULLET ROW / BULLET SPARKLE / BURST (CRACK BASE + THIN NEEDLE EXPLOSION)
    // ------------------------------------------------------------------
    if (uArchetype == 55.0) {
      archMatched = true;
      vec2 qUv = snapUv(vUv, vec2(1.8, 3.6));
      if (uSubRole > 3.5) {
        // Charred dark radial fracture slivers at bullet impact site
        float emberRim = smoothstep(0.45, 0.04, qUv.y);
        vec3 charred = mix(vec3(0.08, 0.04, 0.03), uSecondaryColor * 0.42, 0.45);
        finalCol = mix(charred, uPrimaryColor, posterize(emberRim * 0.75));
        alpha = clamp(smoothstep(1.0, 0.72, qUv.y) * (1.0 - smoothstep(0.76, 1.0, uProgress)), 0.0, 0.95);
      } else {
        // Thin fiery needle explosion plume / delayed burst plasma dart
        float n = fbm(vec2(qUv.x * 7.0, qUv.y * 6.0 - uTime * 9.0 * dirSign));
        float rootHot = smoothstep(0.55, 0.02, qUv.y);
        float tipFade = smoothstep(1.0, 0.78, qUv.y) * smoothstep(0.0, 0.08, qUv.y);
        float roleBoost = uSubRole > 0.5 ? 0.28 : 0.0;
        float energy = clamp(rootHot * 0.65 + n * 0.52 + fresnel * 0.32 + roleBoost, 0.0, 1.0);
        finalCol = computeRamp(energy);
        alpha = clamp((0.42 + energy * 0.58) * tipFade, 0.0, 1.0);
      }
    }

    // ------------------------------------------------------------------
    // 56: CIRCUIT BREAK & TESLA CIRCUIT (FRACTAL ELECTRIC ARCH & SPARKS)
    // ------------------------------------------------------------------
    if (uArchetype == 56.0) {
      archMatched = true;
      vec2 qUv = snapUv(vUv, vec2(3.0, 4.0));
      float strobe = 0.75 + 0.25 * step(0.28, hash21(vec2(floor(uTime * 28.0), floor(qUv.y * 14.0))));
      float crackle = fbm(vec2(qUv.x * 8.0, qUv.y * 10.0 - uTime * 11.0 * dirSign));
      float apexSplit = smoothstep(0.55, 0.98, uProgress) * 0.62;
      float archSurvive = step(apexSplit, crackle + abs(qUv.y - 0.5) * 0.45);
      float energy = clamp((0.62 + crackle * 0.42 + fresnel * 0.35 + (uSubRole > 0.5 ? 0.24 : 0.0)) * strobe, 0.0, 1.0);
      finalCol = uSubRole > 0.5 && uSubRole < 1.5
        ? mix(uAccentColor, vec3(0.22, 0.85, 0.98), 0.55)
        : computeRamp(energy);
      alpha = clamp(energy * archSurvive * (1.0 - smoothstep(0.84, 1.0, uProgress)), 0.0, 1.0);
    }

    // ------------------------------------------------------------------
    // 57: CONSECUTIVE PUNCHES & IMPACT PUNCH (CONTOURED SONIC SHOCK FISTS)
    // ------------------------------------------------------------------
    if (uArchetype == 57.0) {
      archMatched = true;
      vec2 qUv = snapUv(vUv, vec2(2.2, 2.4));
      float noseShock = smoothstep(0.52, 0.96, qUv.y);
      float streak = fbm(vec2(qUv.x * 12.0, qUv.y * 5.0 - uTime * 14.0 * dirSign));
      float tailMask = smoothstep(0.04, 0.48, qUv.y);
      float speedLines = 0.55 + 0.45 * sin(qUv.x * 32.0 + streak * 2.5);
      float energy = clamp(noseShock * 0.75 + streak * 0.45 * speedLines + fresnel * 0.4, 0.0, 1.0);
      finalCol = computeRamp(energy);
      alpha = clamp(energy * tailMask * 0.95, 0.0, 1.0);
    }

    // ------------------------------------------------------------------
    // 58: ELECTRIC STAR / WHITE STAR / STAR GLOW (CRISP 6-AXIS + FLARE)
    // ------------------------------------------------------------------
    if (uArchetype == 58.0) {
      archMatched = true;
      vec2 qUv = mix(vUv, snapUv(vUv, vec2(3.0, 3.0)), 0.35);
      vec2 c = (qUv - 0.5) * 2.0;
      float r = length(c);
      float taperH = max(0.042, 0.24 * pow(max(0.0, 1.0 - abs(c.x)), 0.85));
      float taperV = max(0.042, 0.24 * pow(max(0.0, 1.0 - abs(c.y)), 0.85));
      float armH = (1.0 - smoothstep(0.012, taperH, abs(c.y))) * (1.0 - smoothstep(0.75, 1.0, abs(c.x)));
      float armV = (1.0 - smoothstep(0.012, taperV, abs(c.x))) * (1.0 - smoothstep(0.75, 1.0, abs(c.y)));
      float core = smoothstep(0.46, 0.04, r);
      float halo = smoothstep(0.76, 0.12, r) * 0.26;
      float rotRays = uSubRole > 0.5 ? 0.0 : (0.5 + 0.5 * sin(atan(c.y, c.x) * 8.0 + uTime * 1.5 * dirSign)) * 0.25 * (1.0 - smoothstep(0.35, 0.85, r));
      float energy = clamp(core + max(armH, armV) * 0.95 + halo + rotRays, 0.0, 1.0);
      finalCol = mix(computeRamp(energy), uAccentColor, smoothstep(0.52, 0.94, energy));
      alpha = clamp(energy * (1.0 - smoothstep(0.86, 1.0, max(abs(c.x), abs(c.y)))), 0.0, 1.0);
    }

    // ------------------------------------------------------------------
    // 59: FIRE COLUMN SINGLE & DIRECTIONAL (CYLINDRICAL ROARING FLAME PILLAR)
    // ------------------------------------------------------------------
    if (uArchetype == 59.0) {
      archMatched = true;
      vec2 qUv = snapUv(vUv, vec2(2.2, 3.2));
      float rise = qUv.y * 5.2 - uTime * 5.2 * dirSign;
      float fire = fbm(vec2(qUv.x * 7.0, rise));
      float crownCut = smoothstep(1.0, 0.80, qUv.y);
      float lateRiseErode = smoothstep(0.70, 0.99, uProgress) * 0.72;
      float survive = step(lateRiseErode, fire + (1.0 - qUv.y) * 0.38);
      float roleHot = uSubRole > 0.5 ? 0.34 : 0.1;
      float energy = clamp(0.36 + fire * 0.58 + (1.0 - qUv.y) * 0.34 + fresnel * 0.25 + roleHot, 0.0, 1.0);
      finalCol = computeRamp(energy);
      alpha = clamp(smoothstep(0.08, 0.56, energy) * smoothstep(0.0, 0.05, qUv.y) * crownCut * survive, 0.0, 1.0);
    }

    // ------------------------------------------------------------------
    // 60: FIREPLACE SMOKE UPWARDS (BILLOWING CEL-SHADED SMOKE COLUMN)
    // ------------------------------------------------------------------
    if (uArchetype == 60.0) {
      archMatched = true;
      vec2 qUv = snapUv(vUv, vec2(1.4, 1.4));
      float smokeNoise = fbm(qUv * 5.2 + vec2(0.0, -uTime * 1.1 * dirSign));
      float sunDot = dot(nrm, normalize(vec3(0.45, 0.86, 0.35))) * 0.5 + 0.5;
      float band = posterize(clamp(sunDot * 0.78 + smokeNoise * 0.28, 0.0, 1.0));
      vec3 darkSmoke = mix(vec3(0.11, 0.12, 0.15), uSecondaryColor * 0.55, 0.55);
      vec3 lightSmoke = mix(uPrimaryColor * 0.75, uAccentColor, 0.38);
      finalCol = mix(darkSmoke, lightSmoke, band);
      float ageErode = smoothstep(0.55, 0.98, uProgress) * 0.72;
      alpha = clamp(step(ageErode, smokeNoise + 0.25) * (0.85 - uProgress * 0.25), 0.0, 0.92);
    }

    // ------------------------------------------------------------------
    // 61: GLASS FLOOR (SHATTERING 3D CRYSTALLINE SHARDS + GROUND CAUSTICS)
    // ------------------------------------------------------------------
    if (uArchetype == 61.0) {
      archMatched = true;
      vec2 qUv = snapUv(vUv, vec2(1.4, 1.4));
      float facet = abs(dot(nrm, viewDir));
      float glint = smoothstep(0.52, 0.92, fresnel * 0.85 + (1.0 - facet) * 0.55);
      if (uSubRole > 0.5) {
        // Ground shatter crack ring
        vec2 c = (qUv - 0.5) * 2.0;
        float r = length(c);
        float crack = fbm(c * 7.0);
        float line = smoothstep(0.08, 0.01, abs(fract(crack * 3.0) - 0.5));
        float energy = clamp(line * 0.75 + fresnel * 0.45, 0.0, 1.0);
        finalCol = computeRamp(energy);
        alpha = clamp(energy * (1.0 - smoothstep(0.8, 1.0, r)) * (1.0 - smoothstep(0.65, 1.0, uProgress)), 0.0, 0.9);
      } else {
        float energy = clamp(0.42 + glint * 0.65, 0.0, 1.0);
        finalCol = mix(computeRamp(energy), uAccentColor, posterize(glint));
        alpha = clamp((0.68 + glint * 0.32) * (1.0 - smoothstep(0.75, 1.0, uProgress)), 0.0, 0.95);
      }
    }

    // ------------------------------------------------------------------
    // 62: ICE SPIKES (FACETED CRYSTALLINE GLACIAL SPIRES)
    // ------------------------------------------------------------------
    if (uArchetype == 62.0) {
      archMatched = true;
      vec2 qUv = snapUv(vUv, vec2(1.5, 2.5));
      float frost = fbm(qUv * 6.0);
      float ridge = 1.0 - abs(qUv.x - 0.5) * 2.0;
      float prism = smoothstep(0.4, 0.9, ridge * 0.8 + frost * 0.4 + fresnel * 0.7);
      finalCol = mix(mix(uSecondaryColor, uPrimaryColor, posterize(frost)), uAccentColor, posterize(prism));
      alpha = clamp(0.75 + prism * 0.25, 0.0, 1.0);
    }

    // ------------------------------------------------------------------
    // 63: IMPACT (CRISP SPIKY STARBURST RING + RADIAL SPEED LINES)
    // ------------------------------------------------------------------
    if (uArchetype == 63.0) {
      archMatched = true;
      vec2 qUv = snapUv(vUv, vec2(1.5, 1.5));
      vec2 c = (qUv - 0.5) * 2.0;
      float r = length(c);
      float rays = 0.55 + 0.45 * sin(atan(c.y, c.x) * 18.0);
      float breakup = step(smoothstep(0.55, 0.98, uProgress) * 0.75, rays * 0.65 + (1.0 - r * 0.5));
      float energy = clamp(0.58 + fresnel * 0.45 + (uSubRole > 0.5 ? 0.3 : 0.15), 0.0, 1.0);
      finalCol = computeRamp(energy);
      alpha = clamp(energy * breakup * (1.0 - smoothstep(0.72, 1.0, uProgress)), 0.0, 1.0);
    }

    // ------------------------------------------------------------------
    // 64: LAVA DROPLET (FLUID MOLTEN SPLASH + GLOWING CRESCENT RIMS)
    // ------------------------------------------------------------------
    if (uArchetype == 64.0) {
      archMatched = true;
      // Separated fluid molten bubble & crescent liquid splash arcs
      vec2 qUv = snapUv(vUv, vec2(2.4, 2.2));
      float fluid = fbm(vec2(qUv.x * 6.0 - uTime * 2.4 * dirSign, qUv.y * 4.5 + uTime * 1.8));
      if (uSubRole > 0.5) {
        // Separated curving molten splash wave crescents
        float arcEnv = smoothstep(0.0, 0.14, qUv.x) * smoothstep(1.0, 0.84, qUv.x);
        float crestRim = smoothstep(0.45, 0.95, qUv.y + (fluid - 0.5) * 0.35);
        float cutout = smoothstep(0.18, 0.62, fluid * 0.6 + (1.0 - abs(qUv.y - 0.55) * 1.8) * 0.65);
        vec3 baseMolten = computeRamp(clamp(0.42 + fluid * 0.45 + crestRim * 0.35, 0.0, 1.0));
        finalCol = mix(baseMolten, uAccentColor, posterize(crestRim * 0.8));
        alpha = clamp(arcEnv * cutout * (1.0 - smoothstep(0.84, 1.0, uProgress)), 0.0, 1.0);
      } else {
        // Popping molten core bubble / droplets
        float heat = clamp(0.42 + fluid * 0.42 + fresnel * 0.55, 0.0, 1.0);
        finalCol = mix(computeRamp(heat), uAccentColor, posterize(pow(fresnel, 1.6) * 0.7));
        alpha = clamp((0.82 + heat * 0.18) * (1.0 - smoothstep(0.86, 1.0, uProgress)), 0.0, 1.0);
      }
    }

    // ------------------------------------------------------------------
    // 65: MEGA DASH & SIDE DUST
    // ------------------------------------------------------------------
    if (uArchetype == 65.0) {
      archMatched = true;
      vec2 qUv = snapUv(vUv, vec2(2.0, 2.5));
      if (uSubRole > 3.5) {
        // Side Dust: matte cel-shaded opaque directional dust puffs
        float n = fbm(qUv * 4.8 + vec2(-uTime * 1.2, uTime * 0.6));
        float sunDot = dot(nrm, normalize(vec3(0.45, 0.86, 0.35))) * 0.5 + 0.5;
        float erode = step(smoothstep(0.48, 0.98, uProgress) * 0.75, n + 0.25);
        float band = posterize(clamp(sunDot * 0.8 + n * 0.25, 0.0, 1.0));
        finalCol = mix(mix(vec3(0.18, 0.19, 0.22), uSecondaryColor, 0.55), mix(uPrimaryColor, uAccentColor, 0.35), band);
        alpha = clamp(erode * (0.92 - uProgress * 0.25), 0.0, 0.95);
      } else {
        // Mega Dash: aerodynamic forward wind wake breaking into rear wind wisps
        float speedline = 0.5 + 0.5 * sin(qUv.x * 28.0 + fbm(qUv * 7.0) * 3.0);
        float noseBand = smoothstep(0.12, 0.92, qUv.y);
        float rearBreak = step(smoothstep(0.55, 0.98, uProgress) * 0.65, qUv.y * 0.85 + speedline * 0.45);
        float energy = clamp(speedline * 0.42 + noseBand * 0.58 + fresnel * 0.4 + (uSubRole > 0.5 ? 0.28 : 0.0), 0.0, 1.0);
        finalCol = computeRamp(energy);
        alpha = clamp(energy * smoothstep(0.02, 0.22, qUv.y) * rearBreak, 0.0, 1.0);
      }
    }

    // ------------------------------------------------------------------
    // 66: RAIN (WATER STREAKS, ICE DARTS, LAVA TEARDROPS, WIND FIREBALLS)
    // ------------------------------------------------------------------
    if (uArchetype == 66.0) {
      archMatched = true;
      vec2 qUv = snapUv(vUv, vec2(1.8, 4.0));
      if (uSubRole > 3.5) {
        // Crisp visible falling aqua rain streaks
        float streak = smoothstep(0.02, 0.24, qUv.y) * (1.0 - smoothstep(0.84, 1.0, qUv.y));
        float energy = clamp(0.68 + fresnel * 0.35 + streak * 0.25, 0.0, 1.0);
        finalCol = mix(computeRamp(energy), uAccentColor, 0.42 + fresnel * 0.4);
        alpha = clamp(streak * (0.72 + fresnel * 0.28), 0.0, 0.94);
      } else {
        float flow = fbm(vec2(qUv.x * 5.0, qUv.y * 6.0 - uTime * 8.0 * dirSign));
        float energy = clamp(0.42 + flow * 0.45 + fresnel * 0.5 + (uSubRole > 0.5 ? 0.25 : 0.0), 0.0, 1.0);
        finalCol = computeRamp(energy);
        alpha = clamp(0.65 + energy * 0.35, 0.0, 1.0);
      }
    }

    // ------------------------------------------------------------------
    // 67: SPARKLES & SPARKLES (DIRECTIONAL)
    // ------------------------------------------------------------------
    if (uArchetype == 67.0) {
      archMatched = true;
      vec2 qUv = snapUv(vUv, vec2(1.6, 1.8));
      if (uSubRole > 2.5 || abs(vLocalPos.z) > 0.25) {
        // Sparkles (Directional) conical jagged golden splinter fan
        float crackle = fbm(vec2(qUv.x * 8.0, qUv.y * 6.0 - uTime * 7.0));
        float tipFade = smoothstep(1.0, 0.72, qUv.y) * smoothstep(0.0, 0.08, qUv.y);
        float energy = clamp(0.65 + crackle * 0.35 + fresnel * 0.25, 0.0, 1.0);
        finalCol = computeRamp(energy);
        alpha = clamp(energy * tipFade, 0.0, 1.0);
      } else {
        vec2 c = (qUv - 0.5) * 2.0;
        float r = length(c);
        float twinkle = 0.5 + 0.5 * sin(uTime * 8.0 + qUv.x * 12.0);
        float starCross = smoothstep(0.08, 0.01, abs(c.x)) * (1.0 - abs(c.y)) + smoothstep(0.08, 0.01, abs(c.y)) * (1.0 - abs(c.x));
        float energy = clamp(starCross * 0.85 + (1.0 - r) * 0.4 + twinkle * 0.3, 0.0, 1.0);
        finalCol = computeRamp(energy);
        alpha = clamp(energy * (1.0 - smoothstep(0.75, 1.0, r)), 0.0, 1.0);
      }
    }

    // ------------------------------------------------------------------
    // 68: WATER RUN (DIRECTIONAL SURGING HYDRO WAVE TRENCH)
    // ------------------------------------------------------------------
    if (uArchetype == 68.0) {
      archMatched = true;
      vec2 qUv = snapUv(vUv, vec2(2.5, 4.0));
      float flow = qUv.y * 8.0 - uTime * 4.5 * dirSign;
      float wave = fbm(vec2(qUv.x * 6.0, flow));
      float foam = smoothstep(0.65, 0.95, wave + fresnel * 0.5);
      finalCol = mix(computeRamp(wave), uAccentColor, posterize(foam));
      alpha = clamp(0.7 + foam * 0.3, 0.0, 1.0);
    }

    // ------------------------------------------------------------------
    // 69: THORUS NUKE (MULTI-TIERED UNDERLIT MUSHROOM + HOLLOW RIM EROSION)
    // ------------------------------------------------------------------
    if (uArchetype == 69.0) {
      archMatched = true;
      vec2 qUv = snapUv(vUv, vec2(1.8, 1.6));
      float n = fbm(vec2(qUv.x * 5.0 + uTime * 0.4, qUv.y * 5.0 - uTime * 0.9));
      if (uSubRole > 3.5) {
        // Tiered mushroom cloud discs: dark smoky cap lit orange from underneath, hollowing to rings at end
        float sunDot = dot(nrm, normalize(vec3(0.45, 0.85, 0.35))) * 0.5 + 0.5;
        float underHeat = pow(max(0.0, -nrm.y), 1.35) * (1.0 - smoothstep(0.2, 0.85, uProgress));
        float hollowFade = smoothstep(0.58, 0.98, uProgress);
        float rimBand = mix(1.0, smoothstep(0.32, 0.78, fresnel + 0.15 * n), hollowFade);
        vec3 capDark = mix(vec3(0.14, 0.08, 0.06), uSecondaryColor * 0.5, 0.55);
        vec3 capLit = mix(capDark, uPrimaryColor, posterize(clamp(underHeat * 1.15 + sunDot * 0.25 + n * 0.15, 0.0, 1.0)));
        finalCol = mix(capLit, uAccentColor, posterize(underHeat * 0.55));
        alpha = clamp(rimBand * (1.0 - smoothstep(0.88, 1.0, uProgress)), 0.0, 1.0);
      } else {
        // Hot explosion core orb, fiery stem & thin expanding ground torus ring
        float heat = clamp(n * 0.55 + fresnel * 0.5 + (1.0 - uProgress * 0.45) * 0.4, 0.0, 1.0);
        finalCol = computeRamp(heat);
        alpha = clamp(smoothstep(0.12, 0.72, heat) * (1.0 - smoothstep(0.82, 1.0, uProgress)), 0.0, 1.0);
      }
    }

    // ------------------------------------------------------------------
    // 70: ACID HAZARD (NEON SLIME RING WITH CONTOUR OUTLINES)
    // ------------------------------------------------------------------
    if (uArchetype == 70.0) {
      archMatched = true;
      // Static Acid Hazard puddle with bubbles & reactive entity/particle ripples
      vec2 qUv = snapUv(vUv, vec2(2.2, 2.2));
      vec2 c = (qUv - 0.5) * 2.0;
      float r = length(c);
      float flow = fbm(vec2(qUv.x * 6.0 + uTime * 0.45, qUv.y * 6.0 - uTime * 0.4));
      float contour = abs(flow - 0.5) * 2.0;
      float darkInk = smoothstep(0.18, 0.04, contour);
      // Ambient gentle bubble ripple + strong reactive ripple on entity/particle overlap (uImpactPulse)
      float reactiveWave = sin(r * 22.0 - uTime * 11.0) * 0.5 + 0.5;
      float reactiveRing = smoothstep(0.72, 0.98, reactiveWave) * clamp(uImpactPulse, 0.0, 1.0) * (1.0 - smoothstep(0.78, 1.0, r));
      if (uSubRole > 0.5) {
        float glint = clamp(0.62 + fresnel * 0.45 + flow * 0.25 + uImpactPulse * 0.25, 0.0, 1.0);
        finalCol = computeRamp(glint);
        alpha = 0.94;
      } else {
        vec3 slime = computeRamp(clamp(0.4 + flow * 0.52, 0.0, 1.0));
        slime = mix(slime, uSecondaryColor * 0.35, darkInk * 0.8);
        finalCol = mix(slime, uAccentColor, posterize(reactiveRing * 0.9));
        float edgeMask = 1.0 - smoothstep(0.86, 1.0, r);
        alpha = clamp((0.86 + flow * 0.14) * edgeMask, 0.0, 1.0);
      }
    }

    // ------------------------------------------------------------------
    // 71: ACID POOL (STATIC WAVY CIRCLE BOILING TOXIC POOL)
    // ------------------------------------------------------------------
    if (uArchetype == 71.0) {
      archMatched = true;
      vec2 qUv = snapUv(vUv, vec2(2.0, 2.0));
      vec2 c = (qUv - 0.5) * 2.0;
      float r = length(c);
      float ang = atan(c.y, c.x);
      float boil = fbm(vec2(qUv.x * 7.0 - uTime * 0.45, qUv.y * 7.0 + uTime * 0.6));
      if (uSubRole > 0.5) {
        float glint = clamp(0.65 + fresnel * 0.45 + boil * 0.3, 0.0, 1.0);
        finalCol = computeRamp(glint);
        alpha = 0.94;
      } else {
        float waveEdge = (sin(ang * 6.0 + uTime * 2.2) * 0.6 + cos(ang * 9.0 - uTime * 1.7) * 0.4) * (0.04 + uTurbulence * 0.08);
        float poolEdge = 1.0 - smoothstep(0.82, 0.99, r + waveEdge);
        float rimFoam = smoothstep(0.62, 0.88, r + waveEdge);
        finalCol = mix(computeRamp(clamp(0.35 + boil * 0.65, 0.0, 1.0)), uAccentColor, posterize(rimFoam * 0.55));
        alpha = clamp(poolEdge * 0.96, 0.0, 1.0);
      }
    }

    // ------------------------------------------------------------------
    // 72: ACID PUDDLE (SMOOTH ORGANIC SLIME DISC WITH SOFT EDGES)
    // ------------------------------------------------------------------
    if (uArchetype == 72.0) {
      archMatched = true;
      vec2 qUv = snapUv(vUv, vec2(2.0, 2.0));
      vec2 c = (qUv - 0.5) * 2.0;
      float r = length(c);
      float n = fbm(vec2(qUv.x * 5.2 + uTime * 0.22, qUv.y * 5.2 - uTime * 0.18));
      if (uSubRole > 0.5) {
        float dome = clamp(0.62 + fresnel * 0.42 + n * 0.2, 0.0, 1.0);
        finalCol = computeRamp(dome);
        alpha = 0.95;
      } else {
        float hole = smoothstep(0.68, 0.82, n) * (1.0 - smoothstep(0.55, 0.85, r));
        float smoothRim = 1.0 - smoothstep(0.84, 0.99, r);
        vec3 baseSlime = computeRamp(clamp(0.38 + n * 0.56, 0.0, 1.0));
        finalCol = mix(baseSlime, uSecondaryColor * 0.3, hole * 0.78);
        alpha = clamp((1.0 - hole * 0.45) * smoothRim, 0.0, 1.0);
      }
    }

    // ------------------------------------------------------------------
    // 73: ACID SPLASH (SURGING NEON FLUID CROWN)
    // ------------------------------------------------------------------
    if (uArchetype == 73.0) {
      archMatched = true;
      vec2 qUv = snapUv(vUv, vec2(2.2, 2.6));
      float flow = fbm(vec2(qUv.x * 8.0, qUv.y * 5.0 - uTime * 3.6 * dirSign));
      float breakup = fbm(vec2(qUv.x * 14.0 + 2.1, qUv.y * 10.0 - uTime * 4.5));
      float crest = smoothstep(0.55, 0.96, qUv.y + flow * 0.25);
      float energy = clamp(0.45 + flow * 0.45 + fresnel * 0.4 + crest * 0.3, 0.0, 1.0);
      float dissolveProg = smoothstep(0.42, 0.98, uProgress);
      float upwardCut = smoothstep(dissolveProg * 1.22 - 0.14, dissolveProg * 1.22 + 0.08, qUv.y + (breakup - 0.42) * 0.42);
      float acidRim = smoothstep(0.0, 0.14, upwardCut) * (1.0 - smoothstep(0.14, 0.42, upwardCut)) * dissolveProg;
      finalCol = mix(computeRamp(energy), uAccentColor, posterize(clamp(crest * 0.7 + acidRim * 0.9, 0.0, 1.0)));
      alpha = clamp((0.72 + energy * 0.28) * upwardCut * smoothstep(1.0, 0.86, qUv.y * 0.88) * (1.0 - smoothstep(0.92, 1.0, uProgress)), 0.0, 1.0);
    }

    // ------------------------------------------------------------------
    // 74: ACID SPREAD (EXPANDING CHARTREUSE SHOCKWAVE RING + CRACKLE)
    // ------------------------------------------------------------------
    if (uArchetype == 74.0) {
      archMatched = true;
      vec2 qUv = snapUv(vUv, vec2(2.2, 2.2));
      vec2 c = (qUv - 0.5) * 2.0;
      float r = length(c);
      float crack = fbm(vec2(atan(c.y, c.x) * 4.0, r * 6.0 - uTime * 2.5));
      float energy = clamp(0.45 + crack * 0.45 + (uSubRole > 0.5 ? 0.35 : 0.0) + fresnel * 0.25, 0.0, 1.0);
      finalCol = computeRamp(energy);
      alpha = clamp(smoothstep(0.15, 0.65, energy) * (1.0 - smoothstep(0.84, 1.0, r)), 0.0, 1.0);
    }

    // ------------------------------------------------------------------
    // 75: AURA FLASH (SURGING GOLDEN SPIKY ENERGY PILLAR)
    // ------------------------------------------------------------------
    if (uArchetype == 75.0) {
      archMatched = true;
      vec2 qUv = snapUv(vUv, vec2(2.0, 3.0));
      float rays = 0.5 + 0.5 * sin(qUv.x * 26.0 + fbm(qUv * 5.0) * 3.0);
      float climb = fbm(vec2(qUv.x * 6.0, qUv.y * 5.0 - uTime * 4.5));
      float energy = clamp(0.45 + rays * 0.3 + climb * 0.35 + (uSubRole > 0.5 ? 0.3 : fresnel * 0.35), 0.0, 1.0);
      finalCol = computeRamp(energy);
      alpha = clamp(energy * smoothstep(0.0, 0.14, qUv.y) * smoothstep(1.0, 0.78, qUv.y), 0.0, 1.0);
    }

    // ------------------------------------------------------------------
    // 76: AURA NUKE (DARK MAGENTA ULTIMATE BEAM + CRACKED SIGIL FLOOR)
    // ------------------------------------------------------------------
    if (uArchetype == 76.0) {
      archMatched = true;
      vec2 qUv = snapUv(vUv, vec2(2.2, 2.4));
      float n = fbm(vec2(qUv.x * 6.0 + uTime * 0.5, qUv.y * 6.0 - uTime * 2.8));
      if (uSubRole > 3.5) {
        // Dark magenta-charcoal shockwave collar
        float darkBand = clamp(0.25 + n * 0.35 + fresnel * 0.45, 0.0, 1.0);
        finalCol = mix(vec3(0.08, 0.02, 0.07), uSecondaryColor, posterize(darkBand));
        alpha = clamp(0.75 + fresnel * 0.25, 0.0, 0.96);
      } else if (uSubRole > 0.5) {
        // Circular shattered glowing crack floor / outer halo ring (no square corners)
        vec2 c = (qUv - 0.5) * 2.0;
        float r = length(c);
        float circleMask = 1.0 - smoothstep(0.80, 0.99, r);
        float crackLine = pow(1.0 - min(1.0, abs(fbm(c * 4.2) - 0.5) * 4.5), 2.5);
        float energy = clamp(0.35 + crackLine * 0.65 + n * 0.25 + fresnel * 0.3, 0.0, 1.0);
        finalCol = computeRamp(energy);
        alpha = clamp(energy * circleMask, 0.0, 1.0);
      } else {
        // Colossal vertical sky-down magenta-gold beam pillar
        float streaks = 0.5 + 0.5 * sin(qUv.x * 22.0 + n * 2.5);
        float energy = clamp(0.55 + streaks * 0.25 + fresnel * 0.35, 0.0, 1.0);
        finalCol = mix(computeRamp(energy), uAccentColor, posterize(clamp(1.0 - fresnel, 0.0, 1.0) * 0.55));
        alpha = clamp(energy * smoothstep(0.0, 0.06, qUv.y) * smoothstep(1.0, 0.88, qUv.y), 0.0, 1.0);
      }
    }

    // ------------------------------------------------------------------
    // 77: BLADE VORTEX (ORBITING LIME CRESCENT SLASH ARCS)
    // ------------------------------------------------------------------
    if (uArchetype == 77.0) {
      archMatched = true;
      vec2 qUv = snapUv(vUv, vec2(2.4, 2.0));
      float taper = smoothstep(0.0, 0.25, qUv.x) * pow(1.0 - abs(qUv.y - 0.5) * 2.0, 0.6);
      float slashEdge = smoothstep(0.45, 0.98, qUv.x) + fresnel * 0.35 + (uSubRole > 0.5 ? 0.25 : 0.0);
      finalCol = computeRamp(clamp(slashEdge, 0.0, 1.0));
      alpha = clamp(taper * (0.75 + slashEdge * 0.25), 0.0, 1.0);
    }

    // ------------------------------------------------------------------
    // 78: BURNING TORNADO (TWISTED S-CURVE FIRE CYCLONE)
    // ------------------------------------------------------------------
    if (uArchetype == 78.0) {
      archMatched = true;
      vec2 qUv = snapUv(vUv, vec2(2.6, 2.8));
      if (uSubRole > 0.5) {
        // Separated peeling wind-flame ribbon particles around tornado
        float flow = qUv.x * 7.5 - uTime * 6.8 * dirSign;
        float wisp = fbm(vec2(flow, qUv.y * 4.0));
        float band = 1.0 - abs(qUv.y - 0.5) * 1.9;
        float taper = smoothstep(0.0, 0.14, qUv.x) * smoothstep(1.0, 0.72, qUv.x);
        float mask = smoothstep(0.14, 0.68, band + (wisp - 0.38) * 0.55);
        float heat = clamp(0.55 + wisp * 0.45 + band * 0.25, 0.0, 1.0);
        finalCol = mix(computeRamp(heat), uAccentColor, posterize(smoothstep(0.68, 0.96, heat) * 0.75));
        alpha = clamp(mask * taper * 0.96, 0.0, 1.0);
      } else {
        float twist = qUv.x * 10.0 + qUv.y * 8.0 - uTime * 5.2 * dirSign;
        float flame = fbm(vec2(twist, qUv.y * 4.5 - uTime * 3.8));
        float heat = clamp(0.45 + flame * 0.55 + fresnel * 0.3, 0.0, 1.0);
        finalCol = computeRamp(heat);
        alpha = clamp(smoothstep(0.18, 0.72, heat) * smoothstep(0.0, 0.08, qUv.y) * smoothstep(1.0, 0.82, qUv.y), 0.0, 1.0);
      }
    }

    // ------------------------------------------------------------------
    // 79: CRATER NUKE (CRACKED OBSIDIAN DOME WITH RICH MOLTEN MAGMA)
    // ------------------------------------------------------------------
    if (uArchetype == 79.0) {
      archMatched = true;
      vec2 qUv = snapUv(vUv, vec2(2.5, 2.5));

      // Dynamic coordinate warping driven by Swirl & scroll
      float swirlRot = qUv.y * (0.28 * uSwirl) + uTime * (0.15 * uSwirl) * dirSign;
      vec2 flowUv = vec2(qUv.x + swirlRot, qUv.y);
      float flowSpeed = (0.25 + abs(uScrollSpeed) * 0.18) * dirSign;

      // Multi-scale noise: primary river network, secondary fissures, micro-texture
      float freq = 3.6 + uTurbulence * 3.8;
      vec2 p1 = vec2(flowUv.x * freq + 0.8, flowUv.y * freq - uTime * flowSpeed);
      vec2 p2 = vec2(flowUv.x * (freq * 1.85) - uTime * (flowSpeed * 1.3), flowUv.y * (freq * 1.85) + 1.7);
      vec2 p3 = vec2(flowUv.x * (freq * 3.8) + uTime * 0.2, flowUv.y * (freq * 3.8));

      float n1 = fbm(p1);
      float n2 = fbm(p2);
      float n3 = fbm(p3);

      if (uSubRole > 3.5) {
        // Outer PSM: Massive molten magma river system breaking through obsidian crust
        // Thickness directly broadens magma rivers; Turbulence multiplies fissures
        float riverWidth = 0.22 + clamp(uThickness * 0.18, 0.0, 0.40) + uTurbulence * 0.12;

        // Primary magma rivers (broad flowing channels)
        float d1 = abs(n1 - 0.48);
        float river1 = 1.0 - smoothstep(0.0, riverWidth, d1);

        // Secondary tributary fissures branching off
        float fissureWidth = 0.10 + clamp(uThickness * 0.08, 0.0, 0.20) + uTurbulence * 0.08;
        float d2 = abs(mix(n1, n2, 0.55 + uTurbulence * 0.25) - 0.46);
        float river2 = 1.0 - smoothstep(0.0, fissureWidth, d2);

        // Micro-cracks and hot porosity
        float d3 = abs(n3 - 0.5);
        float microVeins = (1.0 - smoothstep(0.0, 0.06 + uTurbulence * 0.06, d3)) * smoothstep(0.35, 0.65, n1);

        // Combined magma mask: broad rivers + tributary veins + micro-fractures
        float rawMagma = clamp(river1 * 1.1 + river2 * 0.85 + microVeins * 0.45, 0.0, 1.0);

        // Thermal radiation bleed: heat halo penetrating the dark basalt rock
        float heatHalo = clamp((1.0 - smoothstep(0.0, riverWidth * 2.2, d1)) * 0.75 + (1.0 - smoothstep(0.0, fissureWidth * 2.0, d2)) * 0.5, 0.0, 1.0);

        // White-hot core fissure lines running down the center of each river
        float coreHot = clamp(pow(1.0 - smoothstep(0.0, riverWidth * 0.32, d1), 2.5) + pow(1.0 - smoothstep(0.0, fissureWidth * 0.28, d2), 2.5), 0.0, 1.0);

        // Dark volcanic basalt crust with craggy surface texture
        vec3 darkCrust = mix(vec3(0.05, 0.03, 0.02), uSecondaryColor * 0.65, n3 * 0.4 + 0.1);

        // Thermal glow bleeding into surrounding rock
        vec3 emberBleed = mix(darkCrust, uSecondaryColor * 1.4 + vec3(0.12, 0.02, 0.0), heatHalo * 0.85);

        // Flowing active magma body
        vec3 activeMagma = mix(uPrimaryColor, mix(uPrimaryColor, uAccentColor, 0.45), posterize(rawMagma));

        // Intensely incandescent core veins (blazing white-hot yellow)
        vec3 whiteHot = mix(activeMagma, uAccentColor * 1.25 + vec3(0.1, 0.1, 0.05), coreHot);

        // Composite crust, thermal bleed, and molten magma
        vec3 compositeMagma = mix(emberBleed, whiteHot, smoothstep(0.12, 0.55, rawMagma));

        // Add subtle molten Fresnel rim glow
        compositeMagma += uPrimaryColor * (fresnel * 0.28 * (0.6 + rawMagma * 0.6));

        finalCol = compositeMagma;
        alpha = 1.0; // Completely opaque solid volcanic dome \u2014 no transparency
      } else {
        // Inner blast core sphere: blazing internal magma furnace
        float blastHeat = clamp(0.55 + n1 * 0.35 + n2 * 0.25 + fresnel * 0.35, 0.0, 1.0);
        finalCol = computeRamp(blastHeat);
        alpha = 1.0; // Fully solid radiant inner blast
      }
    }

    // ------------------------------------------------------------------
    // 80: DEBRIS (CRAGGY CEL-SHADED STONE CHUNKS)
    // ------------------------------------------------------------------
    if (uArchetype == 80.0) {
      archMatched = true;
      vec2 qUv = snapUv(vUv, vec2(2.0, 2.0));
      float sunDot = dot(nrm, normalize(vec3(0.45, 0.85, 0.35))) * 0.5 + 0.5;
      float grit = fbm(qUv * 8.0);
      float lum = clamp(sunDot * 0.72 + grit * 0.28, 0.0, 1.0);
      finalCol = computeRamp(lum);
      alpha = 1.0;
    }

    // ------------------------------------------------------------------
    // 81: EARTH MINE (BURIED BOULDER CLUSTER + 3 DIAGONAL BLAST FINS)
    // ------------------------------------------------------------------
    if (uArchetype == 81.0) {
      archMatched = true;
      vec2 qUv = snapUv(vUv, vec2(2.0, 2.0));
      float sunDot = dot(nrm, normalize(vec3(0.4, 0.85, 0.4))) * 0.5 + 0.5;
      if (uSubRole > 0.5) {
        // Sharp diagonal sand/cream shock blast fins
        float streak = fbm(vec2(qUv.x * 6.0, qUv.y * 4.0 - uTime * 3.0));
        finalCol = mix(uPrimaryColor, uAccentColor, posterize(clamp(0.55 + streak * 0.35 + fresnel * 0.35, 0.0, 1.0)));
        alpha = clamp(smoothstep(0.0, 0.14, qUv.y) * smoothstep(1.0, 0.72, qUv.y), 0.0, 1.0);
      } else {
        // Buried stone & terracotta mine cluster
        float grit = fbm(qUv * 7.0);
        finalCol = mix(uSecondaryColor, uPrimaryColor, posterize(clamp(sunDot * 0.75 + grit * 0.25, 0.0, 1.0)));
        alpha = 1.0;
      }
    }

    // ------------------------------------------------------------------
    // 82: EARTH SPIKES (CIRCLE) (DARK ROCK SPIRES + SANDY SHOCK RING)
    // ------------------------------------------------------------------
    if (uArchetype == 82.0) {
      archMatched = true;
      vec2 qUv = snapUv(vUv, vec2(2.0, 2.0));
      if (uSubRole > 0.5 && uSubRole < 3.5) {
        // Expanding sandy-gold dust shockwave ring
        vec2 c = (qUv - 0.5) * 2.0;
        float r = length(c);
        float dust = fbm(vec2(atan(c.y, c.x) * 4.0, r * 6.0));
        finalCol = mix(uPrimaryColor, uAccentColor, posterize(clamp(0.45 + dust * 0.55, 0.0, 1.0)));
        alpha = clamp((0.55 + dust * 0.45) * (1.0 - smoothstep(0.84, 1.0, r)), 0.0, 0.92);
      } else {
        // Craggy dark basalt rock spikes
        float sunDot = dot(nrm, normalize(vec3(0.45, 0.85, 0.35))) * 0.5 + 0.5;
        float strata = fbm(vec2(qUv.x * 5.0, qUv.y * 9.0));
        finalCol = mix(uSecondaryColor * 0.85, uPrimaryColor * 0.75, posterize(clamp(sunDot * 0.6 + strata * 0.35, 0.0, 1.0)));
        alpha = 1.0;
      }
    }

    // ------------------------------------------------------------------
    // 83: EXPLOSION CLUSTER (MULTI-POP ORANGE-WHITE STARBURSTS)
    // ------------------------------------------------------------------
    if (uArchetype == 83.0) {
      archMatched = true;
      vec2 qUv = snapUv(vUv, vec2(2.0, 2.0));
      float n = fbm(vec2(qUv.x * 6.0 + uTime * 2.2, qUv.y * 6.0 - uTime * 1.8));
      float energy = clamp(0.5 + n * 0.45 + fresnel * 0.35 + (uSubRole > 0.5 ? 0.25 : 0.0), 0.0, 1.0);
      finalCol = computeRamp(energy);
      alpha = clamp(smoothstep(0.18, 0.78, energy), 0.0, 1.0);
    }

    // ------------------------------------------------------------------
    // 84: FIREBALL (INCANDESCENT CORE + CURVED FLAME WHIP WAKE)
    // ------------------------------------------------------------------
    if (uArchetype == 84.0) {
      archMatched = true;
      // Incandescent cel-shaded Fireball core sphere
      vec2 qUv = snapUv(vUv, vec2(2.2, 2.2));
      float churn = fbm(vec2(qUv.x * 6.5 - uTime * 3.8, qUv.y * 6.5 + uTime * 2.9));
      float hotCenter = smoothstep(0.85, 0.1, fresnel);
      float energy = clamp(0.45 + churn * 0.38 + hotCenter * 0.42 + (uSubRole > 0.5 ? 0.2 : 0.0), 0.0, 1.0);
      finalCol = mix(computeRamp(energy), uAccentColor, posterize(hotCenter * 0.78));
      alpha = clamp(0.9 + fresnel * 0.1, 0.0, 1.0);
    }

    // ------------------------------------------------------------------
    // 85: ICE SHARD (FACETED COBALT DIAMOND + STAR GLINTS)
    // ------------------------------------------------------------------
    if (uArchetype == 85.0) {
      archMatched = true;
      vec2 qUv = snapUv(vUv, vec2(1.8, 1.8));
      float sunDot = dot(nrm, normalize(vec3(0.55, 0.85, 0.3))) * 0.5 + 0.5;
      if (uSubRole > 0.5) {
        // Crisp 4-point orbiting ice glints
        float gl = clamp(0.7 + fresnel * 0.4, 0.0, 1.0);
        finalCol = computeRamp(gl);
        alpha = 0.96;
      } else {
        float spec = pow(sunDot, 2.5);
        float facet = clamp(0.35 + sunDot * 0.45 + spec * 0.45 + fresnel * 0.3, 0.0, 1.0);
        finalCol = computeRamp(facet);
        alpha = 0.94;
      }
    }

    // ------------------------------------------------------------------
    // 86: PORTAL (STANDING SWIRLING ELECTRIC-BLUE VORTEX RING)
    // ------------------------------------------------------------------
    if (uArchetype == 86.0) {
      archMatched = true;
      vec2 qUv = snapUv(vUv, vec2(1.6, 1.6));
      vec2 c = (qUv - 0.5) * 2.0;
      float r = length(c);
      float ang = atan(c.y, c.x);
      float swirlArm = sin(ang * 5.0 - r * 7.5 + uTime * 4.8 * dirSign) * 0.5 + 0.5;
      float voidCenter = smoothstep(0.24, 0.48, r);
      float outerFade = 1.0 - smoothstep(0.84, 1.0, r);
      float energy = clamp((0.35 + swirlArm * 0.65 + (uSubRole > 0.5 ? 0.3 : 0.0)) * voidCenter, 0.0, 1.0);
      finalCol = mix(vec3(0.02, 0.03, 0.09), computeRamp(energy), voidCenter);
      alpha = clamp(outerFade * max(voidCenter * (0.45 + swirlArm * 0.55), 1.0 - smoothstep(0.28, 0.4, r) * 0.2), 0.0, 1.0);
    }

    // ------------------------------------------------------------------
    // 87: RING (CONCENTRIC NEON-GREEN RINGS + LIGHT AURORA CURTAINS)
    // ------------------------------------------------------------------
    if (uArchetype == 87.0) {
      archMatched = true;
      vec2 qUv = snapUv(vUv, vec2(2.0, 2.4));
      if (uSubRole > 0.5) {
        finalCol = computeRamp(clamp(0.68 + fresnel * 0.35, 0.0, 1.0));
        alpha = 0.96;
      } else {
        float rays = 0.5 + 0.5 * sin(qUv.x * 24.0 + uTime * 2.5);
        float curtain = pow(1.0 - qUv.y, 1.35) * smoothstep(0.0, 0.12, qUv.y);
        float energy = clamp(0.45 + rays * 0.45, 0.0, 1.0);
        finalCol = computeRamp(energy);
        alpha = clamp(curtain * (0.45 + rays * 0.55), 0.0, 0.92);
      }
    }

    // ------------------------------------------------------------------
    // 88: SHIFT SPHERE (PURPLE AURA DISC + JAGGED BLACK VOID SHARDS)
    // ------------------------------------------------------------------
    if (uArchetype == 88.0) {
      archMatched = true;
      // Static Shift Sphere with refraction-style UV distortion & instant fade-in/out
      vec2 warp = vec2(
        sin(vUv.y * 18.0 + uTime * 6.5) * 0.035,
        cos(vUv.x * 18.0 - uTime * 5.8) * 0.035
      ) * (0.4 + uDistortion * 1.4);
      vec2 qUv = snapUv(vUv + warp, vec2(2.4, 2.4));
      if (uSubRole > 3.5) {
        float rim = pow(fresnel, 1.7);
        float refractBand = fbm(qUv * 7.0 + vec2(uTime * 1.2, -uTime * 0.9));
        finalCol = mix(vec3(0.03, 0.01, 0.06), uPrimaryColor, posterize(clamp(rim * 0.75 + refractBand * 0.25, 0.0, 1.0)));
        alpha = clamp(0.55 + rim * 0.45, 0.0, 0.95);
      } else if (uSubRole > 0.5) {
        float rimDistort = 0.5 + 0.5 * sin(qUv.x * 24.0 - uTime * 8.0);
        finalCol = mix(uAccentColor, uPrimaryColor, posterize(clamp(fresnel * 0.55 + rimDistort * 0.2, 0.0, 1.0)));
        alpha = clamp(0.75 + rimDistort * 0.25, 0.0, 0.96);
      } else {
        float ripples = sin((fresnel * 14.0 - uTime * 5.2) + fbm(qUv * 6.0) * (2.5 + uDistortion * 3.0)) * 0.5 + 0.5;
        float rimGlow = pow(fresnel, max(1.1, uFresnelPower));
        float energy = clamp(rimGlow * 0.78 + ripples * 0.32 * clamp(uDistortion + 0.25, 0.0, 1.5), 0.0, 1.0);
        finalCol = mix(computeRamp(energy), uAccentColor, posterize(pow(fresnel, 2.4) * 0.85));
        alpha = clamp(0.24 + rimGlow * 0.72 + ripples * 0.14, 0.0, 0.94);
      }
    }

    // ------------------------------------------------------------------
    // 89: SLASH (MULTI-LAYERED FIERY-GOLD CRESCENT ARC + SPARK FAN)
    // ------------------------------------------------------------------
    if (uArchetype == 89.0) {
      archMatched = true;
      // Slash: crisp sweeping fiery amber-gold crescent arc + circular tip flare ring (matches slash.gif)
      vec2 qUv = snapUv(vUv, vec2(3.0, 2.4));
      float taper = smoothstep(0.0, 0.24, qUv.x) * smoothstep(1.0, 0.88, qUv.x);
      float streakN = fbm(vec2(qUv.x * 11.0 - uTime * 7.5, qUv.y * 6.0));
      if (uSubRole > 3.5) {
        // Inner warm smoky ember wake ribbon
        float wake = pow(clamp(qUv.y, 0.0, 1.0), 1.35) * smoothstep(1.0, 0.35, qUv.y);
        finalCol = mix(vec3(0.24, 0.08, 0.01), uSecondaryColor, 0.82);
        alpha = clamp(taper * wake * (0.45 + streakN * 0.45), 0.0, 0.72);
      } else if (uSubRole > 1.5) {
        // Soft circular cutting-tip flare ring
        vec2 c = (qUv - 0.5) * 2.0;
        float r = length(c);
        float ring = smoothstep(0.28, 0.04, abs(r - 0.58));
        float dotCore = 1.0 - smoothstep(0.05, 0.38, r);
        finalCol = mix(uPrimaryColor, uAccentColor, posterize(clamp(dotCore + ring * 0.7, 0.0, 1.0)));
        alpha = clamp((ring * 0.72 + dotCore * 0.95) * (1.0 - smoothstep(0.85, 1.0, r)), 0.0, 1.0);
      } else if (uSubRole > 0.5) {
        // Thin razor white leading edge highlight filament
        float razor = smoothstep(0.62, 0.98, qUv.y) * smoothstep(1.0, 0.92, qUv.y);
        float leadBias = smoothstep(0.18, 0.92, qUv.x);
        finalCol = mix(uPrimaryColor, uAccentColor, 0.92);
        alpha = clamp(taper * razor * (0.55 + leadBias * 0.45) * 1.35, 0.0, 1.0);
      } else {
        // Primary fiery amber-gold crescent blade with trailing feathered streaks
        float cuttingRim = smoothstep(0.64, 0.97, qUv.y + streakN * 0.08);
        float tailFeathers = smoothstep(0.1, 0.62, qUv.y + (streakN - 0.35) * (0.45 * (1.0 - qUv.x * 0.5)));
        float leadBoost = smoothstep(0.08, 0.88, qUv.x);
        vec3 bladeCol = computeRamp(clamp(0.35 + qUv.y * 0.52 + streakN * 0.18 + leadBoost * 0.12, 0.0, 1.0));
        finalCol = mix(bladeCol, uAccentColor, posterize(cuttingRim * (0.75 + leadBoost * 0.25)));
        alpha = clamp(taper * tailFeathers * (0.68 + cuttingRim * 0.32), 0.0, 1.0);
      }
    }

    // ------------------------------------------------------------------
    // 90: SMOKE TRAIL (HIGH PARABOLIC CHARCOAL SMOKE ARC)
    // ------------------------------------------------------------------
    if (uArchetype == 90.0) {
      archMatched = true;
      vec2 qUv = snapUv(vUv, vec2(2.0, 3.0));
      float billow = fbm(vec2(qUv.x * 5.0, qUv.y * 10.0 - uTime * 2.2));
      float sunDot = dot(nrm, normalize(vec3(0.4, 0.85, 0.4))) * 0.5 + 0.5;
      float tipGlow = smoothstep(0.86, 1.0, qUv.y);
      vec3 smoke = mix(uSecondaryColor, uPrimaryColor, posterize(clamp(sunDot * 0.55 + billow * 0.45, 0.0, 1.0)));
      finalCol = mix(smoke, uAccentColor, tipGlow * 0.9);
      alpha = clamp(smoothstep(0.0, 0.08, qUv.y) * (0.82 + billow * 0.18), 0.0, 0.96);
    }

    // ------------------------------------------------------------------
    // 91: SPARKLES (TWINKLING WARM AMBER-GOLD DIAMONDS & + STARS)
    // ------------------------------------------------------------------
    if (uArchetype == 91.0) {
      archMatched = true;
      vec2 qUv = snapUv(vUv, vec2(1.8, 1.8));
      float twinkle = 0.55 + 0.45 * sin(uTime * 9.0 + qUv.x * 14.0 + qUv.y * 9.0);
      float energy = clamp(0.6 + twinkle * 0.35 + fresnel * 0.3, 0.0, 1.0);
      finalCol = computeRamp(energy);
      alpha = clamp(energy, 0.0, 1.0);
    }

    // ------------------------------------------------------------------
    // 92: STRAIGHT NUKE (TOWERING VERTICAL GOLDEN MUSHROOM ANVIL PILLAR)
    // ------------------------------------------------------------------
    if (uArchetype == 92.0) {
      archMatched = true;
      vec2 qUv = snapUv(vUv, vec2(2.0, 2.2));
      float n = fbm(vec2(qUv.x * 6.0 + uTime * 0.4, qUv.y * 6.0 - uTime * 2.4));
      if (uSubRole > 3.5) {
        // Underlit smoky anvil collars
        float underHeat = pow(max(0.0, -nrm.y), 1.35) * (1.0 - smoothstep(0.3, 0.9, uProgress));
        vec3 darkCloud = mix(vec3(0.14, 0.07, 0.03), uSecondaryColor * 0.6, 0.5);
        finalCol = mix(darkCloud, mix(uPrimaryColor, uAccentColor, 0.55), posterize(clamp(underHeat * 1.15 + n * 0.25, 0.0, 1.0)));
        alpha = clamp(0.9 * (1.0 - smoothstep(0.84, 1.0, uProgress)), 0.0, 1.0);
      } else {
        float verticalStreaks = 0.5 + 0.5 * sin(qUv.x * 20.0 + n * 2.5);
        float energy = clamp(0.5 + verticalStreaks * 0.3 + n * 0.35 + fresnel * 0.3, 0.0, 1.0);
        finalCol = computeRamp(energy);
        alpha = clamp(smoothstep(0.0, 0.08, qUv.y) * (1.0 - smoothstep(0.86, 1.0, uProgress)), 0.0, 1.0);
      }
    }

    // ------------------------------------------------------------------
    // 93: TELEPORT (WHITE BEAM + MAGENTA RIM + GOLD GROUND SIGIL)
    // ------------------------------------------------------------------
    if (uArchetype == 93.0) {
      archMatched = true;
      vec2 qUv = snapUv(vUv, vec2(1.8, 2.4));
      if (uSubRole > 2.5 && uSubRole < 3.5) {
        // Golden-yellow ground sigil ring
        vec2 c = (qUv - 0.5) * 2.0;
        float r = length(c);
        float ang = atan(c.y, c.x) + uTime * 1.4;
        float outerRing = smoothstep(0.055, 0.015, abs(r - 0.84));
        float innerRing = smoothstep(0.045, 0.015, abs(r - 0.54));
        float runes = step(0.58, r) * step(r, 0.8) * step(0.48, hash21(vec2(floor(ang * 6.0), floor(r * 10.0))));
        float sigil = clamp(outerRing + innerRing + runes * 0.85, 0.0, 1.0);
        finalCol = mix(vec3(0.95, 0.68, 0.12), vec3(1.0, 0.96, 0.65), posterize(sigil));
        alpha = clamp(sigil * (1.0 - smoothstep(0.92, 1.0, r)), 0.0, 1.0);
      } else if (uSubRole > 0.5) {
        finalCol = uAccentColor;
        alpha = 0.95;
      } else {
        // Crisp white vertical beam core with vivid magenta-pink Fresnel edge
        float coreWhite = smoothstep(0.75, 0.15, fresnel);
        finalCol = mix(uPrimaryColor, uAccentColor, posterize(coreWhite));
        alpha = clamp(smoothstep(0.0, 0.1, qUv.y) * smoothstep(1.0, 0.85, qUv.y) * (0.72 + fresnel * 0.28), 0.0, 1.0);
      }
    }

    // ------------------------------------------------------------------
    // 94: WARP (SWEEPING CYAN DOUBLE HALO RINGS + CURTAIN BAND)
    // ------------------------------------------------------------------
    if (uArchetype == 94.0) {
      archMatched = true;
      vec2 qUv = snapUv(vUv, vec2(2.0, 2.2));
      if (uSubRole > 0.5) {
        finalCol = computeRamp(clamp(0.7 + fresnel * 0.35, 0.0, 1.0));
        alpha = 0.96;
      } else {
        float rays = 0.55 + 0.45 * sin(qUv.x * 24.0 + uTime * 3.5);
        float band = sin(qUv.y * 3.14159);
        finalCol = computeRamp(clamp(0.45 + rays * 0.45 + fresnel * 0.3, 0.0, 1.0));
        alpha = clamp(band * (0.45 + rays * 0.5), 0.0, 0.88);
      }
    }

    // ------------------------------------------------------------------
    // 95: EARTH MINE (CLUSTER) (EXPLODING VOXEL SHARDS + SHOCK FINS)
    // ------------------------------------------------------------------
    if (uArchetype == 95.0) {
      archMatched = true;
      vec2 qUv = snapUv(vUv, vec2(2.0, 2.0));
      float sunDot = dot(nrm, normalize(vec3(0.4, 0.85, 0.4))) * 0.5 + 0.5;
      if (uSubRole > 0.5) {
        float streak = fbm(vec2(qUv.x * 6.5, qUv.y * 4.5 - uTime * 3.5));
        finalCol = mix(uPrimaryColor, uAccentColor, posterize(clamp(0.55 + streak * 0.35 + fresnel * 0.35, 0.0, 1.0)));
        alpha = clamp(smoothstep(0.0, 0.14, qUv.y) * smoothstep(1.0, 0.68, qUv.y) * (1.0 - smoothstep(0.76, 1.0, uProgress)), 0.0, 1.0);
      } else {
        float grit = fbm(qUv * 8.0);
        float fissure = smoothstep(0.72, 0.92, grit) * (1.0 - smoothstep(0.2, 0.7, uProgress));
        vec3 rock = mix(uSecondaryColor, uPrimaryColor, posterize(clamp(sunDot * 0.72 + grit * 0.28, 0.0, 1.0)));
        finalCol = mix(rock, uAccentColor, fissure * 0.55);
        alpha = 1.0;
      }
    }

    // ------------------------------------------------------------------
    // 96: SLASH RIFT (DIRECTIONAL GLOWING CYAN DIMENSIONAL CUT BLADE)
    // ------------------------------------------------------------------
    if (uArchetype == 96.0) {
      archMatched = true;
      vec2 qUv = snapUv(vUv, vec2(2.8, 2.4));
      float spanTaper = smoothstep(0.0, 0.14, qUv.x) * smoothstep(1.0, 0.86, qUv.x);
      float wisp = fbm(vec2(qUv.x * 8.0 - uTime * 4.2, qUv.y * 5.0 + uTime * 2.8));
      if (uSubRole > 3.5) {
        // Dark indigo-cyan dimensional rift aura smoke wake
        float wakeMask = smoothstep(0.08, 0.72, qUv.y + (wisp - 0.45) * 0.45);
        finalCol = mix(vec3(0.04, 0.1, 0.24), uSecondaryColor, posterize(clamp(0.35 + wisp * 0.6, 0.0, 1.0)));
        alpha = clamp(spanTaper * wakeMask * 0.78, 0.0, 0.88);
      } else if (uSubRole > 0.5) {
        // Diamond rift glints & trailing spark shards
        finalCol = mix(uPrimaryColor, uAccentColor, posterize(clamp(0.65 + fresnel * 0.35, 0.0, 1.0)));
        alpha = 0.96;
      } else {
        // Blazing leading white-cyan cutting edge fading into electric blue energy
        float leadCore = smoothstep(0.64, 0.97, qUv.y);
        float trailBody = smoothstep(0.05, 0.58, qUv.y + (wisp - 0.35) * 0.42);
        vec3 riftCol = computeRamp(clamp(0.38 + qUv.y * 0.5 + wisp * 0.24, 0.0, 1.0));
        finalCol = mix(riftCol, uAccentColor, posterize(leadCore * 0.96));
        alpha = clamp(spanTaper * trailBody * (0.85 + leadCore * 0.15), 0.0, 1.0);
      }
    }

    // ------------------------------------------------------------------
    // 97: AURA CHARGE (CHAKRA) (SPIKY ANIME 3-BAND FLAME MANTLE)
    // ------------------------------------------------------------------
    if (uArchetype == 97.0) {
      archMatched = true;
      vec2 qUv = snapUv(vUv, vec2(2.6, 2.2));
      float spikes = fbm(vec2(qUv.x * 16.0, qUv.y * 5.0 - uTime * 5.8));
      float riseEdge = smoothstep(0.0, 0.14, qUv.y) * smoothstep(1.0, 0.25, qUv.y + spikes * 0.26);
      float baseSplit = smoothstep(0.55, 0.96, uProgress) * (0.85 - qUv.y + spikes * 0.28);
      float mask = clamp(riseEdge - max(0.0, baseSplit), 0.0, 1.0);
      float bandVal = clamp((1.0 - qUv.y * 0.82) * (1.0 - fresnel * 0.55) + spikes * 0.28, 0.0, 1.0);
      if (bandVal > 0.62) {
        finalCol = uAccentColor;
      } else if (bandVal > 0.34) {
        finalCol = uPrimaryColor;
      } else {
        finalCol = uSecondaryColor;
      }
      alpha = clamp(step(0.18, mask) * (0.82 + 0.18 * bandVal), 0.0, 1.0);
    }

    // ------------------------------------------------------------------
    // 98: AURA SHADOW (LIQUID UPWARD SHADOW INK FLOW)
    // ------------------------------------------------------------------
    if (uArchetype == 98.0) {
      archMatched = true;
      // Liquid Aura: undulating base mantle + glossy unsteady liquid splash ribbons & rising droplets
      vec2 qUv = snapUv(vUv, vec2(2.2, 2.6));
      float flow1 = fbm(vec2(qUv.x * 7.5 + sin(qUv.y * 7.0 - uTime * 3.8) * (0.4 + uTurbulence * 0.35), qUv.y * 6.5 - uTime * 4.2));
      float flow2 = fbm(vec2(qUv.x * 12.0 - uTime * 1.1, qUv.y * 10.5 - uTime * 5.6));
      float liquid = clamp(flow1 * 0.6 + flow2 * 0.4, 0.0, 1.0);
      vec3 inkBase = mix(uSecondaryColor, uPrimaryColor, posterize(liquid * 0.9));
      float rimGleam = smoothstep(0.36, 0.88, fresnel + liquid * 0.28);
      if (uSubRole > 0.5) {
        // Liquid droplet globs & unsteady splash arcs (Lava Droplet-inspired glossy sheen)
        float spec = smoothstep(0.62, 0.95, pow(fresnel, 1.2) + liquid * 0.38);
        finalCol = mix(inkBase, uAccentColor, posterize(clamp(spec * 0.92 + rimGleam * 0.35, 0.0, 1.0)));
        alpha = clamp(0.78 + spec * 0.22, 0.0, 0.96);
      } else {
        float vEnv = smoothstep(0.0, 0.1, qUv.y) * smoothstep(1.0, 0.2, qUv.y + (1.0 - liquid) * 0.38);
        finalCol = mix(inkBase, uAccentColor, posterize(rimGleam * 0.75));
        alpha = clamp(vEnv * smoothstep(0.22, 0.65, liquid + 0.2), 0.0, 0.92);
      }
    }

    // ------------------------------------------------------------------
    // 99: AURA (ELDRITCH) (DARK GROUND CIRCLE PLANE + SHADOW TENTACLES)
    // ------------------------------------------------------------------
    if (uArchetype == 99.0) {
      archMatched = true;
      vec2 qUv = snapUv(vUv, vec2(2.0, 2.0));
      if (uSubRole > 0.5) {
        vec2 c = (qUv - 0.5) * 2.0;
        float r = length(c);
        float ang = atan(c.y, c.x);
        float swirlN = fbm(vec2(ang * 2.5 + uTime * 0.9, r * 4.5 - uTime * 1.4));
        float poolMask = 1.0 - smoothstep(0.68, 0.98, r + (swirlN - 0.5) * 0.18);
        vec3 darkPool = mix(uSecondaryColor, uPrimaryColor, posterize(clamp(swirlN * 0.85 + (1.0 - r) * 0.25, 0.0, 1.0)));
        finalCol = mix(darkPool, uAccentColor, posterize(smoothstep(0.68, 0.92, swirlN) * 0.45));
        alpha = clamp(poolMask * 0.88, 0.0, 0.92);
      } else {
        float pulse = fbm(vec2(qUv.x * 6.0, qUv.y * 8.0 - uTime * 2.6));
        vec3 body = mix(uSecondaryColor, uPrimaryColor, posterize(clamp(pulse * 0.65 + qUv.y * 0.25, 0.0, 1.0)));
        finalCol = mix(body, uAccentColor, posterize(pow(fresnel, 1.35) * 0.75));
        alpha = clamp(smoothstep(0.0, 0.06, qUv.y) * smoothstep(1.0, 0.88, qUv.y) * 0.94, 0.0, 0.96);
      }
    }

    // ------------------------------------------------------------------
    // 100: GEYSER FLAMES (SEPARATED UPWARD FIRE SPLASH SHADER)
    // ------------------------------------------------------------------
    if (uArchetype == 100.0) {
      archMatched = true;
      vec2 qUv = snapUv(vUv, vec2(2.6, 2.8));
      float flameA = fbm(vec2(qUv.x * 11.0, qUv.y * 6.5 - uTime * 6.2));
      float flameB = fbm(vec2(qUv.x * 18.0 + 1.3, qUv.y * 12.0 - uTime * 8.4));
      float lick = clamp(flameA * 0.65 + flameB * 0.35, 0.0, 1.0);
      float breakup = smoothstep(0.58, 0.98, uProgress) * 0.55;
      float vMask = smoothstep(0.0, 0.08, qUv.y) * smoothstep(1.0, 0.12, qUv.y + (1.0 - lick) * 0.48 + breakup);
      float heat = clamp((1.0 - qUv.y * 0.78) * 0.65 + lick * 0.55 - breakup * 0.45, 0.0, 1.0);
      if (heat > 0.68) {
        finalCol = uAccentColor;
      } else if (heat > 0.38) {
        finalCol = uPrimaryColor;
      } else {
        finalCol = uSecondaryColor;
      }
      alpha = clamp(smoothstep(0.18, 0.48, vMask * (0.45 + lick * 0.8)), 0.0, 1.0);
    }

    // ------------------------------------------------------------------
    // 101: GEYSER (DEDICATED SEPARATED WATER GEYSER PSM)
    // ------------------------------------------------------------------
    if (uArchetype == 101.0) {
      archMatched = true;
      vec2 qUv = snapUv(vUv, vec2(2.4, 3.0));
      float turbAmt = clamp(uTurbulence, 0.0, 4.0);
      float swirlTwist = uSwirl * 0.38;
      float streamU = (uSubRole > 1.5)
        ? (qUv.x + qUv.y * swirlTwist * 0.08)
        : (qUv.x + qUv.y * swirlTwist * 0.24 + uTime * (uSwirl * 0.07));
      float turbWarp = (fbm(vec2(streamU * 5.5, qUv.y * 4.2 - uTime * 3.8)) - 0.5) * (0.06 + turbAmt * 0.26);
      float stream = fbm(vec2(
        streamU * (11.0 + turbAmt * 5.0) + turbWarp * 4.0,
        qUv.y * (7.0 + turbAmt * 2.5) - uTime * (6.4 + abs(uScrollSpeed) * 0.7) + turbWarp * 2.2
      ));
      float foam = smoothstep(0.56 - turbAmt * 0.07, 0.86, stream + qUv.y * 0.28 + fresnel * 0.32 + turbAmt * 0.08);
      if (uSubRole > 1.5) {
        // Geyser top crown remains intact until fade-out event, then dissolves upwards cleanly with frothy breakup
        float crownNoise = fbm(vec2(
          streamU * (12.5 + turbAmt * 5.5) + 1.7 + turbWarp * 2.5,
          qUv.y * (8.5 + turbAmt * 3.0) - uTime * (6.8 + abs(uScrollSpeed) * 0.5)
        ));
        float dissolveUp = clamp(1.0 - uFadeOutLevel, 0.0, 1.0);
        float cutRaw = smoothstep(dissolveUp * 1.24 - 0.16, dissolveUp * 1.24 + 0.08, qUv.y + (crownNoise - 0.42) * 0.44);
        float cutUp = mix(1.0, cutRaw, smoothstep(0.0, 0.08, dissolveUp));
        float crestWhite = smoothstep(0.42 - turbAmt * 0.06, 0.88, crownNoise + qUv.y * 0.35 + dissolveUp * 0.35 + turbAmt * 0.08);
        finalCol = mix(uPrimaryColor, uAccentColor, posterize(clamp(0.45 + crestWhite * 0.55, 0.0, 1.0)));
        alpha = clamp(smoothstep(0.0, 0.12, qUv.y) * smoothstep(1.0, 0.35, qUv.y) * cutUp * (0.58 + foam * 0.38), 0.0, 0.94);
      } else if (uSubRole > 0.5) {
        finalCol = mix(uPrimaryColor, uAccentColor, posterize(clamp(0.48 + foam * 0.52, 0.0, 1.0)));
        alpha = clamp(smoothstep(0.0, 0.14, qUv.y) * smoothstep(1.0, 0.18, qUv.y) * (0.55 + foam * 0.4), 0.0, 0.9);
      } else {
        vec3 hydro = mix(uSecondaryColor, uPrimaryColor, posterize(clamp(0.35 + stream * 0.65, 0.0, 1.0)));
        finalCol = mix(hydro, uAccentColor, posterize(foam * 0.88));
        alpha = clamp(smoothstep(0.0, 0.06, qUv.y) * smoothstep(1.0, 0.72, qUv.y) * (0.62 + foam * 0.32), 0.0, 0.92);
      }
    }

    // ------------------------------------------------------------------
    // 102: SLASH RIFT (GROUND BREACH DIMENSIONAL FISSURE)
    // ------------------------------------------------------------------
    if (uArchetype == 102.0) {
      archMatched = true;
      vec2 qUv = snapUv(vUv, vec2(3.0, 2.0));
      float crack = fbm(vec2(qUv.x * 12.0 - uTime * 2.5, qUv.y * 7.0));
      float edgeDist = abs(qUv.y - 0.5) * 2.0;
      float lenTaper = smoothstep(0.0, 0.12, qUv.x) * smoothstep(1.0, 0.88, qUv.x);
      if (uSubRole > 3.5) {
        float seam = 1.0 - smoothstep(0.08, 0.52, edgeDist + (crack - 0.5) * 0.25);
        finalCol = mix(vec3(0.02, 0.02, 0.08), uSecondaryColor, posterize(crack * 0.6));
        alpha = clamp(lenTaper * seam * 0.96, 0.0, 0.98);
      } else if (uSubRole > 0.5) {
        float tear = smoothstep(0.0, 0.14, qUv.y) * smoothstep(1.0, 0.2, qUv.y + (1.0 - crack) * 0.35);
        finalCol = mix(uPrimaryColor, uAccentColor, posterize(clamp(0.45 + crack * 0.55, 0.0, 1.0)));
        alpha = clamp(lenTaper * tear * 0.92, 0.0, 1.0);
      } else {
        float rim = smoothstep(0.96, 0.42, edgeDist + (crack - 0.5) * 0.24) * smoothstep(0.12, 0.38, edgeDist);
        finalCol = mix(uPrimaryColor, uAccentColor, posterize(clamp(rim * 0.85 + crack * 0.35, 0.0, 1.0)));
        alpha = clamp(lenTaper * rim * 1.15, 0.0, 1.0);
      }
    }

    // ------------------------------------------------------------------
    // 103: WHIRLWIND (TEARING TORUS CYCLONE WIND BANDS)
    // ------------------------------------------------------------------
    if (uArchetype == 103.0) {
      archMatched = true;
      vec2 qUv = snapUv(vUv, vec2(3.2, 1.8));
      float streak = fbm(vec2(qUv.x * 14.0 - uTime * 7.2, qUv.y * 3.5));
      float slip = smoothstep(0.28, 0.78, sin(qUv.x * 18.85 - uTime * 9.0 + streak * 3.0) * 0.5 + 0.5);
      float edgeEnv = sin(qUv.y * 3.14159);
      vec3 windCol = computeRamp(clamp(0.35 + slip * 0.48 + fresnel * 0.25, 0.0, 1.0));
      finalCol = mix(windCol, uAccentColor, posterize(smoothstep(0.68, 0.96, slip) * 0.85));
      alpha = clamp(edgeEnv * (0.28 + slip * 0.72), 0.0, 0.96);
    }

    // ------------------------------------------------------------------
    // 104: WIND BLOW (CURVED RUSHING WIND WAVE PANEL)
    // ------------------------------------------------------------------
    if (uArchetype == 104.0) {
      archMatched = true;
      vec2 qUv = snapUv(vUv, vec2(2.6, 2.2));
      float g = fbm(vec2(qUv.x * 9.0 - uTime * 5.0, qUv.y * 10.0));
      float bands = smoothstep(0.25, 0.82, 0.5 + 0.5 * sin(qUv.y * 22.0 + g * 3.2 - uTime * 6.0));
      float xEnv = smoothstep(0.0, 0.22, qUv.x) * smoothstep(1.0, 0.78, qUv.x);
      float yEnv = smoothstep(0.0, 0.2, qUv.y) * smoothstep(1.0, 0.8, qUv.y);
      finalCol = mix(computeRamp(clamp(0.4 + bands * 0.45, 0.0, 1.0)), uAccentColor, posterize(bands * xEnv * 0.85));
      alpha = clamp(xEnv * yEnv * (0.25 + bands * 0.72), 0.0, 0.94);
    }

    // ------------------------------------------------------------------
    // 105: EXPLOSION (DOME) (LAYERED HEMISPHERICAL BLAST DOME)
    // ------------------------------------------------------------------
    if (uArchetype == 105.0) {
      archMatched = true;
      vec2 qUv = snapUv(vUv, vec2(2.2, 2.2));
      float plasma = fbm(vec2(qUv.x * 9.0 + uTime * 1.4, qUv.y * 8.0 - uTime * 3.8));
      float veins = smoothstep(0.58, 0.86, plasma + fresnel * 0.35);
      float groundFade = smoothstep(0.0, 0.14, qUv.y);
      if (uSubRole > 0.5) {
        finalCol = mix(uPrimaryColor, uAccentColor, posterize(clamp(0.55 + veins * 0.45, 0.0, 1.0)));
        alpha = clamp(groundFade * (0.45 + fresnel * 0.55) * (1.0 - smoothstep(0.75, 1.0, uProgress)), 0.0, 0.98);
      } else {
        vec3 domeCol = computeRamp(clamp(0.28 + plasma * 0.5 + fresnel * 0.42, 0.0, 1.0));
        finalCol = mix(domeCol, uAccentColor, posterize(veins * 0.85));
        alpha = clamp(groundFade * (0.58 + veins * 0.38) * (1.0 - smoothstep(0.78, 1.0, uProgress)), 0.0, 0.95);
      }
    }

    // ------------------------------------------------------------------
    // 106: AURA DEBRIS (CRAGGY LEVITATION PEBBLES + GROUND RING + GRAVITY STREAKS)
    // ------------------------------------------------------------------
    if (uArchetype == 106.0) {
      archMatched = true;
      vec2 qUv = snapUv(vUv, vec2(2.0, 2.2));
      if (uSubRole > 1.5) {
        // Subtle vertical upward gravity dust-streak ribbons
        float sx = 1.0 - abs(qUv.x - 0.5) * 2.0;
        float sy = smoothstep(0.0, 0.18, qUv.y) * smoothstep(1.0, 0.25, qUv.y);
        float drift = 0.55 + 0.45 * sin(qUv.y * 12.0 - uTime * 8.0);
        finalCol = mix(uPrimaryColor, uAccentColor, posterize(clamp(sx * 0.7 + drift * 0.3, 0.0, 1.0)));
        alpha = clamp(sx * sy * drift * 0.52, 0.0, 0.65);
      } else if (uSubRole > 0.5) {
        // Ground fracture aura ring
        vec2 c = (qUv - 0.5) * 2.0;
        float r = length(c);
        float ang = atan(c.y, c.x);
        float cracks = fbm(vec2(ang * 4.5, r * 6.0));
        float ring = smoothstep(0.24, 0.04, abs(r - 0.74 + (cracks - 0.5) * 0.14));
        float spokes = smoothstep(0.62, 0.86, sin(ang * 8.0 + cracks * 4.0) * 0.5 + 0.5) * smoothstep(0.32, 0.78, r) * (1.0 - smoothstep(0.82, 0.98, r));
        float m = clamp(ring * 0.8 + spokes * 0.55, 0.0, 1.0);
        finalCol = mix(uSecondaryColor, uAccentColor, posterize(m * 0.75));
        alpha = clamp(m * 0.72, 0.0, 0.85);
      } else {
        // Faceted dark stone pebbles & splinter shards with subtle aura rim highlight
        float sunDot = dot(nrm, normalize(vec3(0.42, 0.86, 0.35))) * 0.5 + 0.5;
        float grit = fbm(qUv * 9.0);
        vec3 rock = mix(uSecondaryColor, uPrimaryColor, posterize(clamp(sunDot * 0.7 + grit * 0.3, 0.0, 1.0)));
        finalCol = mix(rock, uAccentColor, posterize(pow(fresnel, 2.2) * 0.48));
        alpha = 1.0;
      }
    }

    // ------------------------------------------------------------------
    // 107: CLAW SLASH (TRIPLE PARALLEL DIAGONAL FIERY CLAW RAKE MARKS)
    // ------------------------------------------------------------------
    if (uArchetype == 107.0) {
      archMatched = true;
      vec2 qUv = snapUv(vUv, vec2(3.2, 2.4));
      float taper = smoothstep(0.0, 0.16, qUv.x) * smoothstep(1.0, 0.82, qUv.x);
      float rakeN = fbm(vec2(qUv.x * 14.0 - uTime * 9.0, qUv.y * 8.0));
      float dCenter = abs(qUv.y - 0.5) * 2.0;
      if (uSubRole > 0.5) {
        // Incandescent white inner claw core
        float core = 1.0 - smoothstep(0.08, 0.58, dCenter + (rakeN - 0.5) * 0.16);
        finalCol = mix(uPrimaryColor, uAccentColor, posterize(clamp(core * 1.15, 0.0, 1.0)));
        alpha = clamp(taper * core * 1.15, 0.0, 1.0);
      } else {
        // Fiery red-orange outer claw streak wake with serrated edges
        float outerMask = 1.0 - smoothstep(0.28, 0.96, dCenter + (rakeN - 0.45) * 0.32);
        float hotSpine = 1.0 - smoothstep(0.0, 0.38, dCenter);
        vec3 fireCol = mix(uSecondaryColor, uPrimaryColor, posterize(clamp(outerMask + rakeN * 0.25, 0.0, 1.0)));
        finalCol = mix(fireCol, uAccentColor, posterize(hotSpine * 0.95));
        alpha = clamp(taper * outerMask * (0.78 + hotSpine * 0.22), 0.0, 1.0);
      }
    }

    // ------------------------------------------------------------------
    // 108: LIGHTING SWORD (GROUND SMASH LUMINOUS FISSURED LIGHT BLADE)
    // ------------------------------------------------------------------
    if (uArchetype == 108.0) {
      archMatched = true;
      vec2 qUv = snapUv(vUv, vec2(2.2, 2.8));
      float strata = fbm(vec2(qUv.x * 7.5 + sin(qUv.y * 9.0) * 0.3, qUv.y * 9.0 - uTime * 3.8));
      float fissure = smoothstep(0.42, 0.68, 1.0 - abs(strata - 0.5) * 4.4);
      if (uSubRole > 0.5) {
        // Outer luminous electric-light aura sheath & crackle arcs
        float edgeGlow = pow(fresnel, 1.35);
        float arc = smoothstep(0.58, 0.92, sin(qUv.y * 28.0 - uTime * 16.0 + strata * 6.0) * 0.5 + 0.5);
        finalCol = mix(uPrimaryColor, uAccentColor, posterize(clamp(edgeGlow * 0.7 + arc * 0.5, 0.0, 1.0)));
        alpha = clamp((edgeGlow * 0.62 + arc * 0.45) * smoothstep(0.0, 0.1, qUv.y), 0.0, 0.92);
      } else {
        // Core blade: dark-tinted electric crystal fractured with blazing white-gold Ground Smash light seams
        vec3 baseCol = mix(uSecondaryColor * 0.55, uPrimaryColor, posterize(clamp(0.35 + strata * 0.45 + qUv.y * 0.25, 0.0, 1.0)));
        vec3 seamCol = mix(baseCol, uAccentColor, posterize(clamp(fissure * 0.95 + pow(fresnel, 1.4) * 0.85, 0.0, 1.0)));
        finalCol = seamCol;
        alpha = 0.98;
      }
    }

    // ------------------------------------------------------------------
    // 109: THUNDER DOME (LIGHTNING STRIKE DOME CAGE + GLOWING BASE RING)
    // ------------------------------------------------------------------
    if (uArchetype == 109.0) {
      archMatched = true;
      vec2 qUv = snapUv(vUv, vec2(3.0, 1.6));
      float strobe = 0.62 + 0.38 * sin(uTime * 34.0 + qUv.x * 24.0);
      if (uSubRole > 0.5) {
        // Glowing electric ground base ring
        float rCore = 1.0 - abs(qUv.y - 0.5) * 2.0;
        float arcWave = 0.55 + 0.45 * sin(qUv.x * 36.0 - uTime * 14.0 + fbm(vec2(qUv.x * 12.0, uTime * 4.0)) * 5.0);
        finalCol = mix(uPrimaryColor, uAccentColor, posterize(clamp(rCore * 0.8 + arcWave * 0.4, 0.0, 1.0)));
        alpha = clamp(rCore * (0.65 + arcWave * 0.35), 0.0, 1.0);
      } else {
        // Branching hemispherical lightning arc ribbons (no solid sphere)
        float boltCore = 1.0 - abs(qUv.y - 0.5) * 2.0;
        float crackle = fbm(vec2(qUv.x * 18.0 - uTime * 16.0, qUv.y * 4.0));
        float pulse = smoothstep(0.08, 0.72, boltCore + (crackle - 0.45) * 0.35);
        finalCol = mix(uPrimaryColor, uAccentColor, posterize(clamp(boltCore * 1.15 * strobe, 0.0, 1.0)));
        alpha = clamp(pulse * strobe * 1.15, 0.0, 1.0);
      }
    }

    // ------------------------------------------------------------------
    // 110: THUNDER BLAST (MULTI-DIRECTIONAL OUTWARD LIGHTNING BOLTS)
    // ------------------------------------------------------------------
    if (uArchetype == 110.0) {
      archMatched = true;
      vec2 qUv = snapUv(vUv, vec2(3.2, 1.6));
      float boltCore = 1.0 - abs(qUv.y - 0.5) * 2.0;
      float flicker = 0.58 + 0.42 * sin(uTime * 42.0 + qUv.x * 28.0);
      float tipGrow = 1.0 - smoothstep(clamp(uProgress * 2.8, 0.05, 1.15), clamp(uProgress * 2.8 + 0.14, 0.18, 1.3), qUv.x);
      float energy = clamp(boltCore * 1.2 * flicker, 0.0, 1.0);
      finalCol = mix(mix(uSecondaryColor, uPrimaryColor, posterize(energy)), uAccentColor, posterize(smoothstep(0.35, 0.85, boltCore)));
      alpha = clamp(smoothstep(0.06, 0.65, boltCore) * tipGrow * (1.0 - smoothstep(0.76, 1.0, uProgress)), 0.0, 1.0);
    }

    // ------------------------------------------------------------------
    // 111: WHOOSH (CRISP HORIZONTAL SPEED-LINE STREAKS + THIN GROUND RING)
    // ------------------------------------------------------------------
    if (uArchetype == 111.0) {
      archMatched = true;
      vec2 qUv = snapUv(vUv, vec2(3.5, 1.5));
      if (uSubRole > 0.5) {
        // Subtle thin expanding ground ring at start (no dust)
        vec2 c = (qUv - 0.5) * 2.0;
        float r = length(c);
        float ring = smoothstep(0.08, 0.015, abs(r - 0.82));
        finalCol = mix(uPrimaryColor, uAccentColor, 0.85);
        alpha = clamp(ring * 0.65 * (1.0 - smoothstep(0.35, 0.82, uProgress)), 0.0, 0.8);
      } else {
        // Crisp razor speed-line streak
        float lenEnv = smoothstep(0.0, 0.25, qUv.x) * smoothstep(1.0, 0.78, qUv.x);
        float wCore = 1.0 - abs(qUv.y - 0.5) * 2.0;
        finalCol = mix(uPrimaryColor, uAccentColor, posterize(clamp(0.5 + wCore * 0.5, 0.0, 1.0)));
        alpha = clamp(lenEnv * smoothstep(0.05, 0.72, wCore), 0.0, 1.0);
      }
    }

    // ------------------------------------------------------------------
    // 112: SABER SLASH (STRAIGHT LEADING BLADE + ANGULAR PLASMA WEDGE FAN)
    // ------------------------------------------------------------------
    if (uArchetype == 112.0) {
      archMatched = true;
      vec2 qUv = snapUv(vUv, vec2(3.2, 2.4));
      if (uSubRole > 1.5) {
        // Bright outer tip flare star
        vec2 c = (qUv - 0.5) * 2.0;
        float r = length(c);
        float star = 1.0 - smoothstep(0.04, 0.45, r);
        float crossF = max(smoothstep(0.16, 0.0, abs(c.x)) * (1.0 - abs(c.y)), smoothstep(0.16, 0.0, abs(c.y)) * (1.0 - abs(c.x)));
        finalCol = mix(uPrimaryColor, uAccentColor, posterize(clamp(star + crossF * 0.6, 0.0, 1.0)));
        alpha = clamp((star + crossF * 0.75) * (1.0 - smoothstep(0.85, 1.0, r)), 0.0, 1.0);
      } else if (uSubRole > 0.5) {
        // Straight luminous white-pink leading energy blade bar
        float core = 1.0 - abs(qUv.x - 0.5) * 2.0;
        finalCol = mix(uPrimaryColor, uAccentColor, posterize(clamp(0.45 + core * 0.75, 0.0, 1.0)));
        alpha = clamp(0.78 + core * 0.22, 0.0, 1.0);
      } else {
        // Sweeping angular plasma wedge/fan with speckled dissipation trailing behind u=1
        float speckle = hash21(floor(qUv * vec2(28.0, 18.0) + vec2(-uTime * 4.0, 0.0)));
        float fanTrail = pow(clamp(qUv.x, 0.0, 1.0), 1.45);
        float outerRim = smoothstep(0.68, 0.98, qUv.y);
        float radialFade = smoothstep(0.02, 0.24, qUv.y) * smoothstep(1.0, 0.94, qUv.y);
        float leadEdge = smoothstep(0.82, 0.99, qUv.x);
        float sparkBreak = mix(step(0.68, speckle) * 0.85, 1.0, smoothstep(0.18, 0.72, qUv.x));
        vec3 plasma = mix(uSecondaryColor, uPrimaryColor, posterize(clamp(fanTrail * 0.8 + outerRim * 0.45, 0.0, 1.0)));
        finalCol = mix(plasma, uAccentColor, posterize(clamp(leadEdge * 0.95 + outerRim * leadEdge * 0.5, 0.0, 1.0)));
        alpha = clamp(radialFade * (fanTrail * 0.78 + outerRim * fanTrail * 0.45 + leadEdge * 0.4) * sparkBreak, 0.0, 1.0);
      }
    }

    // ------------------------------------------------------------------
    // 113: PULSAR WAVE (TWIN OPPOSITE FEATHERED SPIRAL PLASMA TRAILS)
    // ------------------------------------------------------------------
    if (uArchetype == 113.0) {
      archMatched = true;
      vec2 qUv = snapUv(vUv, vec2(3.2, 2.0));
      float taper = smoothstep(0.0, 0.14, qUv.x) * smoothstep(1.0, 0.76, qUv.x);
      float wisp = fbm(vec2(qUv.x * 12.0 - uTime * 6.5, qUv.y * 6.0));
      float dEdge = abs(qUv.y - 0.5) * 2.0;
      float feather = 1.0 - smoothstep(0.18, 0.98, dEdge + (wisp - 0.45) * 0.42);
      float whiteSpine = 1.0 - smoothstep(0.0, 0.36, dEdge);
      vec3 cobalt = mix(uSecondaryColor, uPrimaryColor, posterize(clamp(feather + wisp * 0.3, 0.0, 1.0)));
      finalCol = mix(cobalt, uAccentColor, posterize(clamp(whiteSpine * 0.95 + smoothstep(0.68, 0.95, qUv.x) * 0.35, 0.0, 1.0)));
      alpha = clamp(taper * feather * (0.72 + whiteSpine * 0.28), 0.0, 1.0);
    }

    // ------------------------------------------------------------------
    // 114: LASER SWEEP (STATIC MOLTEN GROUND-BURN BURROW TRAIL)
    // ------------------------------------------------------------------
    if (uArchetype == 114.0) {
      archMatched = true;
      vec2 qUv = snapUv(vUv, vec2(3.2, 2.2));
      float scorchN = fbm(vec2(qUv.x * 14.0, qUv.y * 8.0 + uTime * 0.45));
      float dC = abs((qUv.y - 0.5) * 2.0 + (scorchN - 0.5) * 0.24);
      float lenMask = smoothstep(0.0, 0.06, qUv.x) * smoothstep(1.0, 0.94, qUv.x);
      float whiteCore = 1.0 - smoothstep(0.0, 0.28, dC);
      float magmaEdge = 1.0 - smoothstep(0.22, 0.88, dC);
      float emberPulse = 0.82 + 0.18 * sin(uTime * 8.0 + qUv.x * 16.0);
      vec3 crimson = mix(uSecondaryColor, uPrimaryColor, posterize(clamp(magmaEdge * emberPulse + scorchN * 0.25, 0.0, 1.0)));
      finalCol = mix(crimson, uAccentColor, posterize(clamp(whiteCore * 1.2 * emberPulse, 0.0, 1.0)));
      alpha = clamp(lenMask * (magmaEdge * 0.92 + whiteCore * 0.35), 0.0, 1.0);
    }

    // ------------------------------------------------------------------
    // 115: BURROW DUST (FACETED TUMBLING DIRT & EARTH MOUNDS)
    // ------------------------------------------------------------------
    if (uArchetype == 115.0) {
      archMatched = true;
      vec2 qUv = snapUv(vUv, vec2(1.8, 1.8));
      float sunDot = dot(nrm, normalize(vec3(0.45, 0.88, 0.35))) * 0.5 + 0.5;
      float soil = fbm(qUv * 9.0);
      float shade = clamp(sunDot * 0.68 + soil * 0.32, 0.0, 1.0);
      vec3 dirt = mix(uSecondaryColor, uPrimaryColor, posterize(shade));
      finalCol = mix(dirt, uAccentColor, posterize(smoothstep(0.72, 0.98, shade) * 0.55));
      alpha = 1.0;
    }

    // ------------------------------------------------------------------
    // 116: DEBRIS ROCK (CRAGGY SLATE BOULDER CLUSTER + FRACTURE CREVICES)
    // ------------------------------------------------------------------
    if (uArchetype == 116.0) {
      archMatched = true;
      vec2 qUv = snapUv(vUv, vec2(2.0, 2.0));
      float sunDot = dot(nrm, normalize(vec3(0.45, 0.92, 0.32))) * 0.5 + 0.5;
      float bevelDot = dot(nrm, normalize(vec3(-0.35, 0.45, 0.8))) * 0.5 + 0.5;
      float strata = fbm(qUv * 7.5 + vLocalPos.xz * 2.2);
      float crack = smoothstep(0.68, 0.86, fbm(qUv * 12.0 - vLocalPos.xy * 1.9));
      float cel = posterize(clamp(sunDot * 0.65 + bevelDot * 0.22 + strata * 0.24 - crack * 0.35, 0.0, 1.0));
      vec3 stone = mix(uSecondaryColor, uPrimaryColor, cel);
      vec3 highlight = mix(stone, uAccentColor, posterize(smoothstep(0.76, 0.98, cel) * 0.72));
      finalCol = mix(highlight, uSecondaryColor * 0.45, crack * 0.65);
      alpha = 1.0;
    }

    // ------------------------------------------------------------------
    // 117: LIGHTING BOLT (ELECTRIC PLUME FLARE -> BROKEN VERTICAL SHAFTS)
    // ------------------------------------------------------------------
    if (uArchetype == 117.0) {
      archMatched = true;
      vec2 qUv = snapUv(vUv, vec2(3.0, 3.6));
      if (uSubRole > 1.5) {
        // Diagonal shattered base splinters flaring outward near origin
        float span = smoothstep(0.0, 0.14, qUv.y) * smoothstep(1.0, 0.68, qUv.y);
        float wCore = 1.0 - abs(qUv.x - 0.5) * 2.0;
        float core = smoothstep(0.15, 0.78, wCore);
        float lifeFade = smoothstep(0.32, 0.44, uProgress) * (1.0 - smoothstep(0.76, 0.98, uProgress));
        finalCol = mix(uPrimaryColor, uAccentColor, posterize(clamp(0.42 + core * 0.65, 0.0, 1.0)));
        alpha = clamp(span * core * lifeFade * 1.15, 0.0, 1.0);
      } else if (uSubRole > 0.5) {
        // Phase 2: Fragmented jagged vertical lightning shaft dissolving into mid-air segments
        float lifeEnv = smoothstep(0.36, 0.46, uProgress) * (1.0 - smoothstep(0.84, 1.0, uProgress));
        float breakN = noise2(vec2(qUv.y * 8.5 + floor(uTime * 10.0) * 0.37, 2.7));
        float segCut = smoothstep(0.16, 0.34, qUv.y) * step(mix(0.12, 0.68, smoothstep(0.45, 0.96, uProgress)), breakN);
        float wEdge = 1.0 - abs(qUv.x - 0.5) * 2.0;
        float rimMask = smoothstep(0.08, 0.42, wEdge);
        float whiteSpine = smoothstep(0.54, 0.88, wEdge);
        vec3 boltCol = mix(uPrimaryColor, uAccentColor, posterize(clamp(whiteSpine * 0.95 + (1.0 - wEdge) * 0.25, 0.0, 1.0)));
        finalCol = mix(uSecondaryColor, boltCol, posterize(clamp(rimMask, 0.0, 1.0)));
        alpha = clamp(rimMask * segCut * lifeEnv * smoothstep(1.0, 0.86, qUv.y), 0.0, 1.0);
      } else {
        // Phase 1: Chunky spiked violet-white electric flame plume flaring at base
        float phaseEnv = (1.0 - smoothstep(0.34, 0.46, uProgress));
        float radialX = abs(qUv.x - 0.5) * 2.0;
        float jag = fbm(vec2(qUv.x * 5.0, qUv.y * 4.5 - uTime * 7.0));
        float baseFlare = mix(0.95, 0.24, pow(qUv.y, 0.72));
        float plumeShape = smoothstep(baseFlare + (jag - 0.5) * 0.34, baseFlare - 0.24, radialX);
        float innerCore = smoothstep(baseFlare * 0.58, 0.04, radialX) * smoothstep(0.92, 0.12, qUv.y);
        float spikeEdge = plumeShape * (1.0 - innerCore * 0.5);
        vec3 col = mix(uSecondaryColor, uPrimaryColor, posterize(clamp(spikeEdge + jag * 0.25, 0.0, 1.0)));
        finalCol = mix(col, uAccentColor, posterize(clamp(innerCore * 1.15, 0.0, 1.0)));
        alpha = clamp(plumeShape * smoothstep(0.0, 0.08, qUv.y) * smoothstep(1.0, 0.75, qUv.y) * phaseEnv, 0.0, 1.0);
      }
    }

    // ------------------------------------------------------------------
    // 118: TORNADO POLE / FROZEN TORNADO (TWISTED CORE + WIDE HALOS + RIBBONS)
    // ------------------------------------------------------------------
    if (uArchetype == 118.0) {
      archMatched = true;
      float activeT = step(0.01, abs(uScrollSpeed)) * uTime;
      vec2 qUv = snapUv(vUv, vec2(2.6, 2.8));
      if (uSubRole > 1.5) {
        // Outer dark peeling wind/frost ribbons
        float ribBand = sin(qUv.x * 6.28318 * 3.0 + qUv.y * 9.0 - activeT * 5.5) * 0.5 + 0.5;
        float ribNoise = fbm(vec2(qUv.x * 7.0 - activeT * 1.2, qUv.y * 5.0 - activeT * 3.2));
        float ribMask = smoothstep(0.48, 0.76, ribBand * 0.62 + ribNoise * 0.52);
        float vEnv = smoothstep(0.0, 0.12, qUv.y) * smoothstep(1.0, 0.86, qUv.y);
        finalCol = mix(uSecondaryColor * 0.42, uPrimaryColor * 0.65, posterize(ribMask * 0.55));
        alpha = clamp(ribMask * vEnv * 0.88, 0.0, 0.92);
      } else if (uSubRole > 0.5) {
        // Layered top & ground swirling halo discs + outer dark ink ring streaks
        vec2 c = (qUv - 0.5) * 2.0;
        float r = length(c);
        float ang = atan(c.y, c.x);
        float spin = ang + activeT * 4.4 * dirSign - r * 3.8;
        float streak = fbm(vec2(spin * 2.4, r * 9.0));
        float outerDark = smoothstep(0.76, 0.84, r) * (1.0 - smoothstep(0.91, 0.99, r)) * smoothstep(0.32, 0.78, sin(spin * 5.0 + streak * 3.0) * 0.5 + 0.5);
        float glowRing = smoothstep(0.34, 0.54, r) * (1.0 - smoothstep(0.76, 0.90, r));
        float rimBright = smoothstep(0.09, 0.015, abs(r - 0.68)) + smoothstep(0.08, 0.015, abs(r - 0.54)) * 0.75;
        float intensity = clamp(glowRing * (0.45 + streak * 0.65) + rimBright * 0.95, 0.0, 1.0);
        vec3 haloCol = mix(uSecondaryColor, uPrimaryColor, posterize(intensity));
        haloCol = mix(haloCol, uAccentColor, posterize(smoothstep(0.55, 0.98, intensity)));
        finalCol = mix(haloCol, uSecondaryColor * 0.35, outerDark * 0.85);
        alpha = clamp(max(glowRing * (0.42 + streak * 0.55) + rimBright * 0.75, outerDark * 0.82), 0.0, 0.96);
      } else {
        // Twisted S-curved tornado column with diagonal incandescent cyclone bands
        float spiralU = qUv.x * 6.28318 * 3.0 + qUv.y * 14.0 - activeT * 7.2 * dirSign;
        float band = sin(spiralU) * 0.5 + 0.5;
        float turbN = fbm(vec2(qUv.x * 10.0 - activeT * 2.8 * dirSign, qUv.y * 8.0 - activeT * 4.5));
        float vein = smoothstep(0.32, 0.84, band * 0.62 + turbN * 0.52);
        float hotCore = smoothstep(0.68, 0.96, vein + fresnel * 0.18);
        vec3 deep = mix(uSecondaryColor * 0.55, uPrimaryColor, posterize(vein));
        finalCol = mix(deep, uAccentColor, posterize(hotCore));
        float capFade = smoothstep(0.0, 0.06, qUv.y) * smoothstep(1.0, 0.94, qUv.y);
        alpha = clamp(capFade * (0.55 + vein * 0.45), 0.0, 0.96);
      }
    }

    // ------------------------------------------------------------------
    // 119: MAGMA SPHERE (CRACKED OBSIDIAN VORONOI CRUST + LAVA FISSURES)
    // ------------------------------------------------------------------
    if (uArchetype == 119.0) {
      archMatched = true;
      vec3 sp = normalize(vLocalPos + vec3(0.0001)) * 3.35;
      if (uPixelMode < 1.5) {
        sp = floor(sp * 10.0) / 10.0;
      }
      vec3 cellBase = floor(sp);
      vec3 cellFrac = fract(sp);
      float d1 = 8.0;
      float d2 = 8.0;
      for (int oz = -1; oz <= 1; oz++) {
        for (int oy = -1; oy <= 1; oy++) {
          for (int ox = -1; ox <= 1; ox++) {
            vec3 off = vec3(float(ox), float(oy), float(oz));
            vec3 cid = cellBase + off;
            vec3 rnd = vec3(
              hash31(cid),
              hash31(cid + vec3(17.3, 41.9, 9.7)),
              hash31(cid + vec3(53.1, 11.3, 29.3))
            );
            vec3 pt = off + 0.14 + rnd * 0.72 - cellFrac;
            float dist = length(pt);
            if (dist < d1) {
              d2 = d1;
              d1 = dist;
            } else if (dist < d2) {
              d2 = dist;
            }
          }
        }
      }
      float seamDist = d2 - d1;
      float seamWidth = mix(0.11, 0.24, clamp(uTurbulence * 0.35 + 0.25, 0.0, 1.0));
      float fissure = 1.0 - smoothstep(seamWidth * 0.45, seamWidth, seamDist);
      float hotCenter = 1.0 - smoothstep(0.015, seamWidth * 0.55, seamDist);
      float pulse = 0.88 + 0.12 * sin(uTime * 3.2 * max(0.2, abs(uScrollSpeed)) + d1 * 6.0);
      vec3 obsidian = uSecondaryColor * (0.28 + 0.16 * fresnel);
      vec3 lava = mix(uPrimaryColor, uAccentColor, posterize(clamp(hotCenter * 1.1 * pulse, 0.0, 1.0)));
      float lavaMask = clamp(fissure * (0.9 + 0.25 * fresnel), 0.0, 1.0);
      finalCol = mix(obsidian, lava, posterize(lavaMask));
      finalCol += uPrimaryColor * fresnel * 0.32;
      alpha = 1.0;
    }

    // ------------------------------------------------------------------
    // 120: MAGMA RING (INSTANT FLAT POLYGONAL MOLTEN CRACK RING + SCORCH RAYS)
    // ------------------------------------------------------------------
    if (uArchetype == 120.0) {
      archMatched = true;
      vec2 qUv = snapUv(vUv, vec2(2.6, 2.6));
      vec2 c = (qUv - 0.5) * 2.0;
      float r = length(c);
      float ang = atan(c.y, c.x);

      // Broken polygonal outer magma ring (no circular rotation or slow grow-in)
      float facetPoly = cos(mod(ang + 3.14159 / 7.0, 6.28318 / 7.0) - 3.14159 / 7.0);
      float polyR = r * facetPoly;
      float jitter = (fbm(vec2(cos(ang) * 4.5, sin(ang) * 4.5)) - 0.5) * 0.09;
      float mainRing = smoothstep(0.068, 0.014, abs(polyR - (0.58 + jitter)));

      // Sharp jagged interior magma cross-cracks & glowing center fracture
      float crackA = smoothstep(0.055, 0.008, abs(c.y * 0.92 + sin(c.x * 9.5) * 0.075)) * (1.0 - smoothstep(0.45, 0.72, r));
      float crackB = smoothstep(0.052, 0.008, abs(c.x * 0.85 - c.y * 0.52 + cos(c.y * 11.0) * 0.065)) * (1.0 - smoothstep(0.44, 0.70, r));
      float crossSpokes = smoothstep(0.04, 0.008, abs(sin(ang * 5.0 + fbm(c * 4.2) * 1.4))) * step(0.18, r) * (1.0 - smoothstep(0.62, 0.94, r));
      float centerGlow = smoothstep(0.32, 0.03, r);

      // Soft dark radial blast scorch rays extending outward
      float scorchAngle = abs(sin(ang * 14.0 + hash21(vec2(floor(ang * 14.0), 1.0)) * 1.8));
      float scorchRays = smoothstep(0.28, 0.88, scorchAngle) * smoothstep(0.24, 0.45, r) * (1.0 - smoothstep(0.65, 0.99, r));

      float magmaMask = clamp(mainRing + (crackA + crackB) * 0.95 + crossSpokes * 0.65 + centerGlow * 0.95, 0.0, 1.0);
      vec3 emberCol = mix(uSecondaryColor, uPrimaryColor, posterize(clamp(magmaMask * 0.9, 0.0, 1.0)));
      emberCol = mix(emberCol, uAccentColor, posterize(clamp(centerGlow + (crackA + crackB) * 0.55 + mainRing * 0.45, 0.0, 1.0)));

      vec3 scorchCol = uSecondaryColor * 0.18;
      finalCol = mix(scorchCol, emberCol, smoothstep(0.08, 0.35, magmaMask));
      alpha = clamp(max(magmaMask, scorchRays * 0.55) * (1.0 - smoothstep(0.92, 1.0, r)), 0.0, 0.98);
    }

    // ------------------------------------------------------------------
    // 121: SHIFT RING (VIOLET RADIANT DISC + WHITE SPIKED SHOCK RING)
    // ------------------------------------------------------------------
    if (uArchetype == 121.0) {
      archMatched = true;
      vec2 qUv = snapUv(vUv, vec2(2.8, 2.8));
      vec2 c = (qUv - 0.5) * 2.0;
      float r = length(c);
      float ang = atan(c.y, c.x);

      // Radial violet energy disc
      float innerAura = (1.0 - smoothstep(0.12, 0.78, r)) * smoothstep(0.10, 0.24, r);
      float coreHalo = smoothstep(0.38, 0.14, r) * smoothstep(0.08, 0.20, r);

      // Thin crooked radial white lightning veins spanning inner disc
      float veinWave = sin(ang * 11.0 + fbm(vec2(r * 9.0, ang * 2.5)) * 4.5 + sin(r * 16.0) * 0.55);
      float veins = smoothstep(0.92, 0.995, abs(veinWave)) * smoothstep(0.22, 0.36, r) * (1.0 - smoothstep(0.72, 0.84, r));

      // Crisp bright white outer ring at r = 0.77 with outward-pointing sharp spike teeth
      float ringLine = smoothstep(0.036, 0.008, abs(r - 0.77));
      float toothWave = 1.0 - abs(fract(ang * (26.0 / 6.28318)) * 2.0 - 1.0);
      float spikeHeight = 0.06 + 0.10 * hash21(vec2(floor(ang * (26.0 / 6.28318)), 3.1));
      float spikeBand = step(0.765, r) * (1.0 - smoothstep(0.765, 0.765 + spikeHeight * toothWave, r));

      float outerFade = 1.0 - smoothstep(0.93, 1.0, r);
      float whiteMask = clamp(ringLine + spikeBand * 0.95 + veins * 0.9 + coreHalo * 0.42, 0.0, 1.0);
      vec3 violetBase = mix(uSecondaryColor, uPrimaryColor, posterize(clamp(innerAura * 1.15 + coreHalo * 0.4, 0.0, 1.0)));
      finalCol = mix(violetBase, uAccentColor, posterize(whiteMask));
      alpha = clamp(max(innerAura * 0.76 + coreHalo * 0.45, whiteMask) * outerFade, 0.0, 1.0);
    }

    // ------------------------------------------------------------------
    // 122: SHIFT SPIKES (DARK OBSIDIAN OUTER FANGS + CYAN INNER CROWN)
    // ------------------------------------------------------------------
    if (uArchetype == 122.0) {
      archMatched = true;
      vec2 qUv = snapUv(vUv, vec2(2.4, 2.6));
      float h = clamp(qUv.y, 0.0, 1.0);
      if (uSubRole > 0.5) {
        // Dark obsidian-violet faceted outer spikes with crisp edge rim highlight
        float rim = smoothstep(0.35, 0.98, fresnel + h * 0.28);
        vec3 obsidian = uSecondaryColor * (0.28 + 0.18 * (dot(nrm, normalize(vec3(0.4, 0.85, 0.4))) * 0.5 + 0.5));
        finalCol = mix(obsidian, uPrimaryColor, posterize(rim * 0.65));
        alpha = clamp(smoothstep(0.0, 0.06, h) * 0.96, 0.0, 1.0);
      } else {
        // Radiant cyan-white serrated inner spikes
        float core = clamp(0.42 + h * 0.45 + fresnel * 0.35, 0.0, 1.0);
        finalCol = mix(uPrimaryColor, uAccentColor, posterize(core));
        alpha = clamp(smoothstep(0.0, 0.08, h) * 0.95, 0.0, 1.0);
      }
    }

    // ------------------------------------------------------------------
    // 21: MAGIC CIRCLE (ROTATING ARCANE RUNE DISC)
    // ------------------------------------------------------------------
    if (!archMatched) {
      vec2 qUv = snapUv(vUv, vec2(1.0, 1.0));
      vec2 c = (qUv - 0.5) * 2.0;
      float r = length(c);
      float ang = atan(c.y, c.x);

      float outerRing = smoothstep(0.045, 0.01, abs(r - 0.86));
      float midRing = smoothstep(0.04, 0.01, abs(r - 0.62));
      float innerRing = smoothstep(0.035, 0.01, abs(r - 0.30));

      float rot1 = ang + uTime * 0.8 * dirSign;
      float rot2 = ang - uTime * 1.1 * dirSign;

      float runeBand = step(0.66, r) * step(r, 0.82);
      float runePattern = step(0.45, hash21(vec2(floor(rot1 * 7.64), floor(r * 16.0))));

      float starA = smoothstep(0.055, 0.015, abs(cos(rot2 * 3.0) * 0.48 - (r - 0.14)));
      float starB = smoothstep(0.055, 0.015, abs(sin(rot1 * 4.0) * 0.35 - (r - 0.25)));
      float centerCore = smoothstep(0.24, 0.02, r);

      float sigil = clamp(outerRing + midRing + innerRing + runeBand * runePattern * 0.85 + starA * 0.75 + starB * 0.55 + centerCore * 0.7, 0.0, 1.0);
      sigil *= (1.0 - smoothstep(0.92, 1.0, r));
      finalCol = computeRamp(sigil);
      alpha = sigil;
    }

    // Apply Fade-In/Out time & spatial fade style smoothly (including additive/bloom brightness)
    float spatialFade = computeVfxSpatialFade(vUv, vLocalPos, viewDir, nrm);
    float baseAlpha = alpha;
    alpha *= spatialFade;

    // Optional Bayer dither mode
    if (uPixelMode > 0.5 && uPixelMode < 1.5) {
      float threshold = bayer4x4(gl_FragCoord.xy);
      if (alpha < threshold * 0.65) discard;
    }

    // Evaluate cutout against pre-fade alpha so fade-in/out smoothly dissolves opacity instead of snapping off
    if (baseAlpha < uAlphaCutout || alpha < 0.004) discard;

    vec3 outCol = finalCol * uEmissiveBoost * mix(1.0, spatialFade, 0.65);
    if (uNoGlow > 0.5) {
      outCol = clamp(outCol, 0.0, 1.0);
    }
    gl_FragColor = vec4(outCol, alpha);
  }
`,so=`
  attribute vec4 aPuffMeta; // x=ageNorm, y=seed, z=heat, w=rim

  varying vec2 vUv;
  varying vec3 vWorldPos;
  varying vec3 vWorldNormal;
  varying vec3 vLocalPos;
  varying vec4 vMeta;

  uniform float uTime;
  uniform float uBillow;
  uniform float uKind; // 0=fire, 1=smoke, 2=decal, 3=spark
  uniform float uPuffStyle; // 0=cel_billow, 1=voxel_blocks, 2=wispy_rings, 3=soft_clouds

  float pHash31(vec3 p) {
    p = fract(p * 0.1031);
    p += dot(p, p.yzx + 33.33);
    return fract((p.x + p.y) * p.z);
  }

  float pNoise3(vec3 p) {
    vec3 i = floor(p);
    vec3 f = fract(p);
    vec3 u = f * f * (3.0 - 2.0 * f);
    float n000 = pHash31(i + vec3(0.0, 0.0, 0.0));
    float n100 = pHash31(i + vec3(1.0, 0.0, 0.0));
    float n010 = pHash31(i + vec3(0.0, 1.0, 0.0));
    float n110 = pHash31(i + vec3(1.0, 1.0, 0.0));
    float n001 = pHash31(i + vec3(0.0, 0.0, 1.0));
    float n101 = pHash31(i + vec3(1.0, 0.0, 1.0));
    float n011 = pHash31(i + vec3(0.0, 1.0, 1.0));
    float n111 = pHash31(i + vec3(1.0, 1.0, 1.0));
    float nx00 = mix(n000, n100, u.x);
    float nx10 = mix(n010, n110, u.x);
    float nx01 = mix(n001, n101, u.x);
    float nx11 = mix(n011, n111, u.x);
    float nxy0 = mix(nx00, nx10, u.y);
    float nxy1 = mix(nx01, nx11, u.y);
    return mix(nxy0, nxy1, u.z);
  }

  float pFbm3(vec3 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 3; i++) {
      v += a * pNoise3(p);
      p = p * 2.09 + vec3(11.3, 27.1, 17.9);
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vUv = uv;
    vMeta = aPuffMeta;
    vec3 pos = position;

    if (uKind < 1.5 && uBillow > 0.01 && uPuffStyle < 0.5) {
      float age = aPuffMeta.x;
      float seed = aPuffMeta.y;
      vec3 nSample = pos * 2.1 + vec3(seed * 7.13, -uTime * 1.15 - age * 1.8, seed * 4.37);
      float disp = (pFbm3(nSample) - 0.45) * uBillow * (0.42 + age * 0.25);
      pos += normal * disp;
    } else if (uKind < 1.5 && uPuffStyle > 1.5 && uPuffStyle < 2.5) {
      // Wispy rings ripple
      float seed = aPuffMeta.y;
      pos.y += sin(pos.x * 6.0 + uTime * 4.0 + seed * 6.0) * 0.08;
    }

    #ifdef USE_INSTANCING
      vec4 worldPosition = modelMatrix * instanceMatrix * vec4(pos, 1.0);
      vWorldNormal = normalize(mat3(modelMatrix) * mat3(instanceMatrix) * normal);
    #else
      vec4 worldPosition = modelMatrix * vec4(pos, 1.0);
      vWorldNormal = normalize(mat3(modelMatrix) * normal);
    #endif

    vWorldPos = worldPosition.xyz;
    vLocalPos = pos;
    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`,io=`
  ${ua}

  varying vec2 vUv;
  varying vec3 vWorldPos;
  varying vec3 vWorldNormal;
  varying vec3 vLocalPos;
  varying vec4 vMeta;

  uniform float uKind; // 0=fire, 1=smoke, 2=decal, 3=spark
  uniform float uDecalAge;
  uniform float uPuffStyle; // 0=cel_billow, 1=voxel_blocks, 2=wispy_rings, 3=soft_clouds

  vec3 puffRamp(float t) {
    float q = posterize(t);
    vec3 low = mix(uSecondaryColor, uPrimaryColor, clamp(q * 1.65, 0.0, 1.0));
    return mix(low, uAccentColor, smoothstep(0.58, 1.0, q));
  }

  void main() {
    if (isOccludedByObstacle(vWorldPos)) {
      discard;
    }

    vec3 nrm = normalize(gl_FrontFacing ? vWorldNormal : -vWorldNormal);
    vec3 viewDir = normalize(cameraPosition - vWorldPos);
    float fresnel = pow(clamp(1.0 - dot(viewDir, nrm), 0.0001, 1.0), 1.6);

    float age = clamp(vMeta.x, 0.0, 1.0);
    float seed = vMeta.y;
    float heat = clamp(vMeta.z, 0.0, 1.0);

    // ------------------------------------------------------------------
    // 0: OPAQUE CEL-SHADED FIREBALL PUFF CLUSTER (depthWrite: true)
    // ------------------------------------------------------------------
    if (uKind < 0.5) {
      vec2 snapFactor = (uPuffStyle > 0.5 && uPuffStyle < 1.5) ? vec2(0.55, 0.55) : vec2(1.4, 1.4);
      vec2 qUv = snapUv(vUv, snapFactor);
      float n = fbm(qUv * 5.2 + vec2(seed * 5.1, -uTime * 1.4 + seed * 2.7));
      float dissolveWeight = uPuffStyle > 2.5 ? 0.52 : 0.85;
      float clipThreshold = mix(0.08, 0.92, smoothstep(0.18, 1.0, age)) * (0.42 + uDissolveEdge * dissolveWeight);
      float puffEnv = uFadeStyle > 3.5 ? uOnceFade : clamp(uFadeInLevel * uFadeOutLevel * uOnceFade, 0.0, 1.0);
      if (n * 0.88 + (1.0 - age) * 0.38 < clipThreshold || puffEnv < 0.08) discard;

      float sunDot = dot(nrm, normalize(vec3(0.45, 0.86, 0.35))) * 0.5 + 0.5;
      if (uArchetype > 61.5 && uArchetype < 62.5) {
        vec3 frostCol = mix(uPrimaryColor, uAccentColor, posterize(clamp(0.45 + sunDot * 0.45 + n * 0.25, 0.0, 1.0)));
        frostCol *= (0.95 + 0.25 * fresnel);
        if (uNoGlow > 0.5) frostCol = clamp(frostCol, 0.0, 1.0);
        gl_FragColor = vec4(frostCol, 1.0);
        return;
      }

      float fireLevel = clamp(
        (1.0 - age * 0.78) * 0.58 * heat + sunDot * 0.34 + n * 0.32 + fresnel * 0.16,
        0.0,
        1.0
      );
      float qBand = posterize(fireLevel);
      vec3 lowCol = mix(uSecondaryColor, uPrimaryColor, clamp(qBand * 1.65, 0.0, 1.0));
      vec3 celCol = mix(lowCol, uAccentColor, smoothstep(0.62, 0.95, qBand));

      float hotCore = smoothstep(0.72, 0.98, fireLevel) * (1.0 - age * 0.65);
      float subtleBloom = 1.0 + hotCore * max(0.0, uEmissiveBoost - 1.0) * 0.45;
      vec3 finalFire = celCol * subtleBloom;

      float crevice = uPuffStyle > 2.5 ? (0.88 + 0.12 * sunDot) : (0.78 + 0.22 * sunDot);
      vec3 outFire = finalFire * crevice;
      if (uNoGlow > 0.5) outFire = clamp(outFire, 0.0, 1.0);
      gl_FragColor = vec4(outFire, 1.0);
      return;
    }

    // ------------------------------------------------------------------
    // 1: OPAQUE CEL-SHADED ERODING SMOKE PUFF (depthWrite: true)
    // ------------------------------------------------------------------
    if (uKind < 1.5) {
      vec2 snapFactor = (uPuffStyle > 0.5 && uPuffStyle < 1.5) ? vec2(0.55, 0.55) : vec2(1.4, 1.4);
      vec2 qUv = snapUv(vUv, snapFactor);
      float n = fbm(qUv * 5.5 + vec2(seed * 6.3, -uTime * 0.55 + seed * 3.1));
      float dissolveWeight = uPuffStyle > 2.5 ? 0.48 : 0.82;
      float erodeThresh = smoothstep(0.32, 1.0, age) * (0.42 + uDissolveEdge * dissolveWeight);
      float puffEnv = uFadeStyle > 3.5 ? uOnceFade : clamp(uFadeInLevel * uFadeOutLevel * uOnceFade, 0.0, 1.0);
      if (n < erodeThresh || puffEnv < 0.08) discard;

      float sunDot = dot(nrm, normalize(vec3(0.45, 0.86, 0.35))) * 0.5 + 0.5;
      float celBand = posterize(clamp(sunDot * 0.85 + n * 0.22, 0.0, 1.0));
      vec3 smokeDark = mix(vec3(0.09, 0.10, 0.13), uSecondaryColor * 0.35, 0.38);
      vec3 smokeLight = mix(vec3(0.32, 0.35, 0.41), uPrimaryColor * 0.45, 0.26);
      if (uArchetype > 114.5 && uArchetype < 115.5) {
        // Warm tan-brown burrow dust billows matching burrow_dust.gif
        smokeDark = mix(uSecondaryColor * 0.85, uPrimaryColor * 0.72, 0.45);
        smokeLight = mix(uPrimaryColor, uAccentColor, 0.52);
      }
      vec3 smokeCol = mix(smokeDark, smokeLight, celBand);

      float underRim = pow(max(0.0, -nrm.y), 1.35) * (1.0 - smoothstep(0.0, 0.65, age)) * heat;
      smokeCol += uPrimaryColor * underRim * 0.85;

      float edgeBand = smoothstep(erodeThresh, erodeThresh + 0.08, n);
      smokeCol = mix(uAccentColor * 0.65 * (1.0 - age), smokeCol, edgeBand);

      if (uNoGlow > 0.5) smokeCol = clamp(smokeCol, 0.0, 1.0);
      gl_FragColor = vec4(smokeCol, 1.0);
      return;
    }

    // ------------------------------------------------------------------
    // 2: GROUND SCORCH & SHOCKWAVE DECAL
    // ------------------------------------------------------------------
    if (uKind < 2.5) {
      vec2 qUv = snapUv(vUv, vec2(1.2, 1.2));
      vec2 c = (qUv - 0.5) * 2.0;
      float r = length(c);
      float ang = atan(c.y, c.x);
      float jagged = fbm(vec2(ang * 3.2, r * 4.5));
      float scorchMask = 1.0 - smoothstep(0.55, 0.96, r + (jagged - 0.5) * 0.28);
      float shockRing = smoothstep(0.08, 0.01, abs(r - clamp(uDecalAge * 1.45, 0.05, 0.92)));
      float cracks = smoothstep(0.62, 0.82, sin(ang * 7.0 + jagged * 5.0) * 0.5 + 0.5) * (1.0 - smoothstep(0.2, 0.8, r));
      float fade = 1.0 - smoothstep(0.65, 1.0, uDecalAge);
      float puffEnv = uFadeStyle > 3.5 ? uOnceFade : clamp(uFadeInLevel * uFadeOutLevel * uOnceFade, 0.0, 1.0);

      vec3 charCol = vec3(0.06, 0.05, 0.06);
      float emberHeat = clamp(cracks * (1.0 - uDecalAge * 0.85) + shockRing * (1.0 - uDecalAge), 0.0, 1.0);
      vec3 col = mix(charCol, puffRamp(0.7 + 0.3 * emberHeat) * uEmissiveBoost, posterize(emberHeat));
      if (uNoGlow > 0.5) col = clamp(col, 0.0, 1.0);
      float alpha = clamp((scorchMask * 0.72 + shockRing * 0.85 + cracks * 0.45) * fade * puffEnv, 0.0, 1.0);
      if (alpha < 0.05) discard;
      gl_FragColor = vec4(col, alpha);
      return;
    }

    // ------------------------------------------------------------------
    // 3: VELOCITY-STRETCHED SPARK STREAK RIBBONS
    // ------------------------------------------------------------------
    vec2 qUv = snapUv(vUv, vec2(1.0, 2.5));
    float core = (1.0 - abs(qUv.x - 0.5) * 2.0) * (1.0 - abs(qUv.y - 0.5) * 1.3);
    float puffEnv = uFadeStyle > 3.5 ? uOnceFade : clamp(uFadeInLevel * uFadeOutLevel * uOnceFade, 0.0, 1.0);
    float sparkAlpha = smoothstep(0.15, 0.85, core) * (1.0 - age) * puffEnv;
    if (sparkAlpha < 0.06) discard;
    vec3 sparkCol = mix(uPrimaryColor, uAccentColor, posterize(core)) * (uEmissiveBoost * 1.45);
    if (uNoGlow > 0.5) sparkCol = clamp(sparkCol, 0.0, 1.0);
    gl_FragColor = vec4(sparkCol, sparkAlpha);
  }
`,Ut=new Map,Fe=null;function ro(){if(Fe)return Fe;let u=`    bool archMatched = false;
`,c=`
    // Apply Fade-In/Out time & spatial fade style smoothly`,m=Ee.indexOf(u),g=Ee.indexOf(c);if(m===-1||g===-1||g<=m)return Fe={head:"",tail:"",fallback:Ee,bodies:new Map},Fe;let o=Ee.slice(0,m)+`    bool archMatched = false;
`,t=Ee.slice(m+u.length,g),e=Ee.slice(g),s=new Map,r="",l=t.split(`
`),a=0;for(;a<l.length;){let p=l[a],d=/^    if \(uArchetype == /.test(p)&&p.endsWith("{"),b=p==="    if (!archMatched) {";if(d||b){let f=0,v=[];for(;a<l.length;a++){let M=l[a];v.push(M);for(let E=0;E<M.length;E++)M[E]==="{"?f++:M[E]==="}"&&f--;if(f===0){a++;break}}let y=v.join(`
`)+`
`;if(b)r=y;else{let M=p.matchAll(/uArchetype == (\d+)\.0/g);for(let E of M)s.set(Number(E[1]),y)}}else a++}return Fe={head:o,tail:e,fallback:r,bodies:s},Fe}function Dt(u){let c=Math.round(u),m=Ut.get(c);if(m)return m;let g=ro();if(!g.head&&!g.tail)return Ut.set(c,Ee),Ee;let o=g.bodies.get(c)??g.fallback,t=g.head+o+g.tail;return Ut.set(c,t),t}function Pe(u){let c=Math.round(u?.archetypeIndex??0),m=new J.ShaderMaterial({uniforms:{uTime:{value:0},uProgress:{value:0},uOnceFade:{value:1},uPixelMode:{value:0},uPixelRes:{value:24},uColorSteps:{value:6},uPrimaryColor:{value:new J.Color(u?.primaryColor||"#38bdf8")},uSecondaryColor:{value:new J.Color(u?.secondaryColor||"#0284c7")},uAccentColor:{value:new J.Color(u?.accentColor||"#ffffff")},uFresnelPower:{value:1.8},uScrollSpeed:{value:1.5},uAlphaCutout:{value:.12},uDistortion:{value:.25},uEmissiveBoost:{value:2},uSwirl:{value:1},uTurbulence:{value:.3},uThickness:{value:.3},uImpactPulse:{value:.4},uArchetype:{value:c},uSubRole:{value:u?.subRole??0},uHitMode:{value:0},uBillow:{value:0},uDissolveEdge:{value:0},uNoGlow:{value:0},uGlowRange:{value:2},uDoubleSided:{value:u?.doubleSided===!1?0:1},uFadeInLevel:{value:1},uFadeOutLevel:{value:1},uFadeStyle:{value:0},uBeamOrigin:{value:new J.Vector3(0,1.5,0)},uBeamDir:{value:new J.Vector3(0,0,1)},uOccluderPos:{value:new J.Vector3(0,-99,0)},uOccluderHalf:{value:new J.Vector3(.5,.5,.5)},uHitDist:{value:100},uBlendMode:{value:u?.blendMode==="alpha_cutout"?1:u?.blendMode==="translucent"?2:0}},vertexShader:oo,fragmentShader:Dt(c),transparent:!0,depthWrite:!1,toneMapped:!1,side:J.DoubleSide,blending:u?.blendMode==="add"?J.AdditiveBlending:J.NormalBlending});return m.customProgramCacheKey=()=>`blockstorm-vfx-arch-${c}`,m}function Xe(u){let c=u==="fire"?0:u==="smoke"?1:u==="decal"?2:3,m=u==="fire"||u==="smoke",g=u==="spark";return new J.ShaderMaterial({uniforms:{uTime:{value:0},uProgress:{value:0},uOnceFade:{value:1},uPixelMode:{value:0},uPixelRes:{value:24},uColorSteps:{value:5},uPrimaryColor:{value:new J.Color("#f97316")},uSecondaryColor:{value:new J.Color("#dc2626")},uAccentColor:{value:new J.Color("#fef08a")},uFresnelPower:{value:1.6},uScrollSpeed:{value:1.5},uAlphaCutout:{value:.1},uDistortion:{value:.25},uEmissiveBoost:{value:2},uSwirl:{value:1},uTurbulence:{value:.3},uThickness:{value:.3},uImpactPulse:{value:0},uArchetype:{value:0},uSubRole:{value:0},uHitMode:{value:0},uBillow:{value:.7},uDissolveEdge:{value:.35},uNoGlow:{value:0},uGlowRange:{value:2},uDoubleSided:{value:1},uFadeInLevel:{value:1},uFadeOutLevel:{value:1},uFadeStyle:{value:0},uKind:{value:c},uDecalAge:{value:0},uPuffStyle:{value:0},uBeamOrigin:{value:new J.Vector3(0,1.5,0)},uBeamDir:{value:new J.Vector3(0,0,1)},uOccluderPos:{value:new J.Vector3(0,-99,0)},uOccluderHalf:{value:new J.Vector3(.5,.5,.5)},uHitDist:{value:100},uBlendMode:{value:g?0:1}},vertexShader:so,fragmentShader:io,transparent:!m,depthWrite:m,toneMapped:!1,side:u==="decal"||u==="spark"?J.DoubleSide:J.FrontSide,blending:g?J.AdditiveBlending:J.NormalBlending})}var zt={Sphere:{name:"Sphere",category:"Classic",description:"Uniform 3D spherical shell emission radiating outward.",emitterShape:"sphere",emitterRadius:1.1,motionPattern:"radial_out",initialSpeed:2.2,gravity:0,swirlSpeed:0,drag:.4,particleLifetime:1.8,particleAmount:140,particleSize:.28,spawnSpeed:2.5,spawnDelay:0,fadeIn:.15,fadeOut:.6,tintColor:"#38bdf8",blendMode:"add",recommendedTextureId:"magic_orb"},Thorus:{name:"Thorus",category:"Classic",description:"Ring-shaped torus halo emitting evenly around the perimeter.",emitterShape:"torus",emitterRadius:1.6,motionPattern:"radial_out",initialSpeed:1.1,gravity:.2,swirlSpeed:1.2,drag:.5,particleLifetime:2,particleAmount:160,particleSize:.26,spawnSpeed:2,spawnDelay:0,fadeIn:.2,fadeOut:.6,tintColor:"#a78bfa",blendMode:"add",recommendedTextureId:"soft_glow"},Static:{name:"Static",category:"Classic",description:"Stationary ambient particles hovering around the locator.",emitterShape:"sphere",emitterRadius:.8,motionPattern:"static",initialSpeed:.05,gravity:0,swirlSpeed:0,drag:2,particleLifetime:2.4,particleAmount:60,particleSize:.32,spawnSpeed:3,spawnDelay:.05,fadeIn:.4,fadeOut:.8,tintColor:"#e2e8f0",blendMode:"alpha",recommendedTextureId:"soft_glow"},Random:{name:"Random",category:"Classic",description:"Unpredictable randomized velocity vectors in 3D space.",emitterShape:"point",emitterRadius:.4,motionPattern:"random",initialSpeed:3,gravity:-.5,swirlSpeed:0,drag:.8,particleLifetime:1.5,particleAmount:120,particleSize:.25,spawnSpeed:2,spawnDelay:0,fadeIn:.1,fadeOut:.5,tintColor:"#f472b6",blendMode:"add",recommendedTextureId:"pixel_spark"},Scatter:{name:"Scatter",category:"Classic",description:"Wide volume scatter with gentle drifting trajectories.",emitterShape:"box",emitterRadius:2.2,motionPattern:"scatter",initialSpeed:1.4,gravity:-.3,swirlSpeed:0,drag:.6,particleLifetime:2.2,particleAmount:150,particleSize:.24,spawnSpeed:2.5,spawnDelay:0,fadeIn:.2,fadeOut:.7,tintColor:"#34d399",blendMode:"alpha",recommendedTextureId:"pixel_spark"},Granulate:{name:"Granulate",category:"Debris",description:"Fine granular dust settling downward with air drag.",emitterShape:"box",emitterRadius:1.5,motionPattern:"granulate",initialSpeed:1.2,gravity:-4.2,swirlSpeed:0,drag:1.4,particleLifetime:2,particleAmount:180,particleSize:.18,spawnSpeed:2.2,spawnDelay:0,fadeIn:.1,fadeOut:.5,tintColor:"#fbbf24",blendMode:"alpha",recommendedTextureId:"block_shard"},"Zig-Zag":{name:"Zig-Zag",category:"Classic",description:"Oscillating alternating lateral wave motion upward.",emitterShape:"point",emitterRadius:.2,motionPattern:"zigzag",initialSpeed:2.8,gravity:.5,swirlSpeed:6.5,drag:.2,particleLifetime:2.2,particleAmount:100,particleSize:.28,spawnSpeed:1.8,spawnDelay:.02,fadeIn:.1,fadeOut:.4,tintColor:"#22d3ee",blendMode:"add",recommendedTextureId:"pixel_spark"},Beam:{name:"Beam",category:"Combat",description:"Focused directional stream shooting straight along the axis.",emitterShape:"beam",emitterRadius:.2,motionPattern:"beam",initialSpeed:6.5,gravity:0,swirlSpeed:0,drag:.1,particleLifetime:1.1,particleAmount:160,particleSize:.24,spawnSpeed:1.5,spawnDelay:0,fadeIn:.1,fadeOut:.3,tintColor:"#60a5fa",blendMode:"add",recommendedTextureId:"magic_orb"},Vortex:{name:"Vortex",category:"Cosmic",description:"Swirling funnel lifting particles in a tightening spiral.",emitterShape:"ring",emitterRadius:1.8,motionPattern:"vortex",initialSpeed:2.4,gravity:1.2,swirlSpeed:5.2,drag:.3,particleLifetime:2.5,particleAmount:200,particleSize:.26,spawnSpeed:2.5,spawnDelay:0,fadeIn:.2,fadeOut:.7,tintColor:"#38bdf8",blendMode:"add",recommendedTextureId:"magic_orb"},"Thorus Spiral":{name:"Thorus Spiral",category:"Cosmic",description:"Helical corkscrew winding around a torus ring.",emitterShape:"torus",emitterRadius:1.7,motionPattern:"torus_spiral",initialSpeed:1.8,gravity:0,swirlSpeed:4.5,drag:.25,particleLifetime:2.4,particleAmount:180,particleSize:.25,spawnSpeed:2.4,spawnDelay:0,fadeIn:.15,fadeOut:.6,tintColor:"#c084fc",blendMode:"add",recommendedTextureId:"star"},"Bounce Beam":{name:"Bounce Beam",category:"Combat",description:"Energetic downward-angled stream built for block bounces.",emitterShape:"beam",emitterRadius:.25,motionPattern:"bounce_beam",initialSpeed:5.5,gravity:-7.5,swirlSpeed:0,drag:.15,particleLifetime:2.2,particleAmount:120,particleSize:.26,spawnSpeed:2,spawnDelay:.01,fadeIn:.1,fadeOut:.4,tintColor:"#fb923c",blendMode:"add",recommendedTextureId:"pixel_spark"},"Horizontal Spiral":{name:"Horizontal Spiral",category:"Cosmic",description:"Flat XZ spiral expanding outward from center.",emitterShape:"ring",emitterRadius:.4,motionPattern:"horizontal_spiral",initialSpeed:2.4,gravity:0,swirlSpeed:5,drag:.2,particleLifetime:2.2,particleAmount:150,particleSize:.24,spawnSpeed:2,spawnDelay:0,fadeIn:.1,fadeOut:.6,tintColor:"#2dd4bf",blendMode:"add",recommendedTextureId:"star"},Sparkles:{name:"Sparkles",category:"Debris",description:"Gentle twinkling particles flickering in a soft cloud.",emitterShape:"sphere",emitterRadius:1.5,motionPattern:"sparkles",initialSpeed:.6,gravity:.3,swirlSpeed:.5,drag:1.2,particleLifetime:1.6,particleAmount:120,particleSize:.3,spawnSpeed:2,spawnDelay:.02,fadeIn:.25,fadeOut:.65,tintColor:"#fde047",blendMode:"add",recommendedTextureId:"star"},"Sparkle Burst":{name:"Sparkle Burst",category:"Debris",description:"High-energy explosive burst with rapid drag falloff.",emitterShape:"point",emitterRadius:.15,motionPattern:"sparkle_burst",initialSpeed:7.2,gravity:-3.5,swirlSpeed:0,drag:2.2,particleLifetime:1.4,particleAmount:220,particleSize:.28,spawnSpeed:1.4,spawnDelay:0,fadeIn:.1,fadeOut:.7,tintColor:"#facc15",blendMode:"add",recommendedTextureId:"star"},Smoke:{name:"Smoke",category:"Elemental",description:"Soft rising plume expanding as it drifts upward.",emitterShape:"sphere",emitterRadius:.35,motionPattern:"smoke",initialSpeed:1.5,gravity:1.1,swirlSpeed:.4,drag:.7,particleLifetime:2.8,particleAmount:90,particleSize:.65,spawnSpeed:3,spawnDelay:.03,fadeIn:.35,fadeOut:1.2,tintColor:"#94a3b8",blendMode:"alpha",recommendedTextureId:"smoke_puff"},"Fireplace Smoke":{name:"Fireplace Smoke",category:"Elemental",description:"Warm ember-driven smoke column with gentle turbulence.",emitterShape:"box",emitterRadius:.45,motionPattern:"fireplace_smoke",initialSpeed:1.8,gravity:1.4,swirlSpeed:.9,drag:.55,particleLifetime:3.2,particleAmount:110,particleSize:.72,spawnSpeed:3.2,spawnDelay:.02,fadeIn:.4,fadeOut:1.4,tintColor:"#cbd5e1",blendMode:"alpha",recommendedTextureId:"smoke_puff"},"Grind Sparkle":{name:"Grind Sparkle",category:"Combat",description:"Hot metallic sparks spraying in a directional arc with gravity.",emitterShape:"point",emitterRadius:.1,motionPattern:"grind_sparkle",initialSpeed:6.4,gravity:-9.8,swirlSpeed:0,drag:.4,particleLifetime:1.3,particleAmount:180,particleSize:.2,spawnSpeed:1.5,spawnDelay:0,fadeIn:.1,fadeOut:.45,tintColor:"#fb923c",blendMode:"add",recommendedTextureId:"flame"},"Vertical Spiral":{name:"Vertical Spiral",category:"Cosmic",description:"Rising double-helix column spiraling along the Y axis.",emitterShape:"ring",emitterRadius:.85,motionPattern:"vertical_spiral",initialSpeed:2.2,gravity:.4,swirlSpeed:6,drag:.2,particleLifetime:2.4,particleAmount:160,particleSize:.24,spawnSpeed:2.4,spawnDelay:0,fadeIn:.15,fadeOut:.6,tintColor:"#34d399",blendMode:"add",recommendedTextureId:"magic_orb"},"Whirwind Spiral":{name:"Whirwind Spiral",category:"Cosmic",description:"Wide sweeping tornado whirlwind lifting outward.",emitterShape:"ring",emitterRadius:1.2,motionPattern:"whirlwind_spiral",initialSpeed:3.4,gravity:1.8,swirlSpeed:8.5,drag:.15,particleLifetime:2.6,particleAmount:240,particleSize:.28,spawnSpeed:2.6,spawnDelay:0,fadeIn:.15,fadeOut:.7,tintColor:"#7dd3fc",blendMode:"add",recommendedTextureId:"snowflake"},Expand:{name:"Expand",category:"Debris",description:"Synchronized shockwave ring expanding smoothly outward.",emitterShape:"ring",emitterRadius:.2,motionPattern:"expand",initialSpeed:4.5,gravity:0,swirlSpeed:0,drag:.9,particleLifetime:1.5,particleAmount:150,particleSize:.32,spawnSpeed:1.5,spawnDelay:0,fadeIn:.1,fadeOut:.8,tintColor:"#f87171",blendMode:"add",recommendedTextureId:"soft_glow"},"Gravitational Pull":{name:"Gravitational Pull",category:"Cosmic",description:"Orbiting particles drawn inward toward the core singularity.",emitterShape:"sphere",emitterRadius:2.8,motionPattern:"gravity_pull",initialSpeed:1.6,gravity:0,swirlSpeed:2.8,drag:.3,particleLifetime:2.2,particleAmount:170,particleSize:.24,spawnSpeed:2.2,spawnDelay:0,fadeIn:.25,fadeOut:.35,tintColor:"#818cf8",blendMode:"add",recommendedTextureId:"magic_orb"},"Outside Inside":{name:"Outside Inside",category:"Cosmic",description:"Imploding shell converging straight from outer perimeter to origin.",emitterShape:"sphere",emitterRadius:2.6,motionPattern:"outside_inside",initialSpeed:2.8,gravity:0,swirlSpeed:0,drag:.1,particleLifetime:1.4,particleAmount:150,particleSize:.26,spawnSpeed:1.8,spawnDelay:0,fadeIn:.2,fadeOut:.25,tintColor:"#c084fc",blendMode:"add",recommendedTextureId:"soft_glow"},"Inside Out":{name:"Inside Out",category:"Cosmic",description:"Core eruption accelerating outward from center point.",emitterShape:"point",emitterRadius:.1,motionPattern:"inside_out",initialSpeed:4.2,gravity:0,swirlSpeed:0,drag:.2,particleLifetime:1.6,particleAmount:160,particleSize:.28,spawnSpeed:1.6,spawnDelay:0,fadeIn:.1,fadeOut:.6,tintColor:"#f43f5e",blendMode:"add",recommendedTextureId:"flame"},"Dynamic (Default)":{name:"Dynamic (Default)",category:"Classic",description:"Balanced cardinal & diagonal directions (may repeat consecutively).",emitterShape:"point",emitterRadius:.3,motionPattern:"dynamic_default",initialSpeed:2.4,gravity:0,swirlSpeed:0,drag:.5,particleLifetime:1.8,particleAmount:100,particleSize:.26,spawnSpeed:2,spawnDelay:0,fadeIn:.15,fadeOut:.5,tintColor:"#38bdf8",blendMode:"add",recommendedTextureId:"pixel_spark"},"Dynamic Absolute":{name:"Dynamic Absolute",category:"Classic",description:"Random direction across all 26 voxel directions, never repeating.",emitterShape:"point",emitterRadius:.3,motionPattern:"dynamic_absolute",initialSpeed:2.8,gravity:0,swirlSpeed:0,drag:.4,particleLifetime:1.8,particleAmount:100,particleSize:.28,spawnSpeed:2,spawnDelay:0,fadeIn:.15,fadeOut:.5,tintColor:"#fbbf24",blendMode:"add",recommendedTextureId:"star"},Trail:{name:"Trail",category:"Debris",description:"Streaming ribbon trail with low velocity and smooth decay behind moving sources.",emitterShape:"line",emitterRadius:.4,motionPattern:"trail",initialSpeed:.5,gravity:-.1,swirlSpeed:.2,drag:1.8,particleLifetime:1.4,particleAmount:130,particleSize:.22,spawnSpeed:3.5,spawnDelay:0,fadeIn:.1,fadeOut:.6,tintColor:"#67e8f9",blendMode:"add",recommendedTextureId:"pixel_spark"},Railgun:{name:"Railgun",category:"Combat",description:"Supersonic piercing linear projectile with extreme velocity and electric glow.",emitterShape:"beam",emitterRadius:.1,motionPattern:"railgun",initialSpeed:14,gravity:0,swirlSpeed:0,drag:.05,particleLifetime:.65,particleAmount:180,particleSize:.2,spawnSpeed:1.2,spawnDelay:0,fadeIn:.05,fadeOut:.25,tintColor:"#38bdf8",blendMode:"add",recommendedTextureId:"magic_orb"},"Kamehameha Charge":{name:"Kamehameha Charge",category:"Combat",description:"Dense glowing core drawing intense spiraling energy spheres inward.",emitterShape:"sphere",emitterRadius:2.2,motionPattern:"kamehameha_charge",initialSpeed:3.2,gravity:0,swirlSpeed:7.5,drag:.2,particleLifetime:1.9,particleAmount:260,particleSize:.28,spawnSpeed:3.2,spawnDelay:0,fadeIn:.2,fadeOut:.3,tintColor:"#60a5fa",blendMode:"add",recommendedTextureId:"magic_orb"},Explosion:{name:"Explosion",category:"Combat",description:"Sudden high-pressure omnidirectional detonation with fiery smoke expansion.",emitterShape:"point",emitterRadius:.1,motionPattern:"explosion",initialSpeed:9,gravity:-2.5,swirlSpeed:1,drag:2.4,particleLifetime:1.2,particleAmount:280,particleSize:.42,spawnSpeed:1.2,spawnDelay:0,fadeIn:.05,fadeOut:.7,tintColor:"#f97316",blendMode:"add",recommendedTextureId:"flame"},"Directional Burst":{name:"Directional Burst",category:"Combat",description:"High-speed directional cone blast along the forward axis.",emitterShape:"point",emitterRadius:.2,motionPattern:"directional_burst",initialSpeed:9.5,gravity:-.8,swirlSpeed:0,drag:.6,particleLifetime:1.1,particleAmount:180,particleSize:.3,spawnSpeed:1.5,spawnDelay:0,fadeIn:.05,fadeOut:.4,tintColor:"#f43f5e",blendMode:"add",recommendedTextureId:"pixel_spark"},Gas:{name:"Gas",category:"Elemental",description:"Slow expansive hazy vapor cloud drifting lazily with micro-currents.",emitterShape:"box",emitterRadius:1.8,motionPattern:"gas",initialSpeed:.35,gravity:.25,swirlSpeed:.3,drag:1.5,particleLifetime:3.8,particleAmount:110,particleSize:.85,spawnSpeed:3.5,spawnDelay:.04,fadeIn:.6,fadeOut:1.4,tintColor:"#86efac",blendMode:"alpha",recommendedTextureId:"smoke_puff"},Geyser:{name:"Geyser",category:"Elemental",description:"Powerful pressurized ground plume shooting skyward and misting down.",emitterShape:"point",emitterRadius:.2,motionPattern:"geyser",initialSpeed:7.2,gravity:-7,swirlSpeed:.8,drag:.35,particleLifetime:2.2,particleAmount:210,particleSize:.32,spawnSpeed:2.2,spawnDelay:0,fadeIn:.1,fadeOut:.6,tintColor:"#7dd3fc",blendMode:"add",recommendedTextureId:"soft_glow"},"Multi Geyser (6 spots)":{name:"Multi Geyser (6 spots)",category:"Elemental",description:"Hexagonal ring of 6 pressurized water vents firing in sequence.",emitterShape:"ring",emitterRadius:2.4,motionPattern:"multi_geyser",initialSpeed:6.8,gravity:-6.5,swirlSpeed:1.2,drag:.3,particleLifetime:2,particleAmount:280,particleSize:.3,spawnSpeed:2.5,spawnDelay:0,fadeIn:.1,fadeOut:.5,tintColor:"#38bdf8",blendMode:"add",recommendedTextureId:"magic_orb"},Rain:{name:"Rain",category:"Elemental",description:"Continuous vertical downpour falling steadily from an overhead ceiling.",emitterShape:"box",emitterRadius:3.5,motionPattern:"rain",initialSpeed:6.2,gravity:-12,swirlSpeed:0,drag:.1,particleLifetime:1.4,particleAmount:260,particleSize:.22,spawnSpeed:2,spawnDelay:0,fadeIn:.05,fadeOut:.2,tintColor:"#93c5fd",blendMode:"add",recommendedTextureId:"pixel_spark"},"Wind Rain":{name:"Wind Rain",category:"Elemental",description:"Violent diagonal storm sheets driven by howling horizontal winds.",emitterShape:"box",emitterRadius:3.5,motionPattern:"wind_rain",initialSpeed:8.5,gravity:-11,swirlSpeed:0,drag:.12,particleLifetime:1.3,particleAmount:280,particleSize:.24,spawnSpeed:2,spawnDelay:0,fadeIn:.05,fadeOut:.25,tintColor:"#60a5fa",blendMode:"add",recommendedTextureId:"snowflake"},Wind:{name:"Wind",category:"Elemental",description:"Gentle horizontal air currents carrying lightweight organic motes.",emitterShape:"box",emitterRadius:2.8,motionPattern:"wind",initialSpeed:3.2,gravity:.1,swirlSpeed:.4,drag:.45,particleLifetime:2.5,particleAmount:110,particleSize:.25,spawnSpeed:2.5,spawnDelay:.02,fadeIn:.3,fadeOut:.8,tintColor:"#e2e8f0",blendMode:"alpha",recommendedTextureId:"soft_glow"},Splat:{name:"Splat",category:"Elemental",description:"High-impact viscous droplets splashing outwards along floor surfaces.",emitterShape:"point",emitterRadius:.1,motionPattern:"splat",initialSpeed:4.8,gravity:-6,swirlSpeed:0,drag:1.5,particleLifetime:1.4,particleAmount:140,particleSize:.3,spawnSpeed:1.8,spawnDelay:0,fadeIn:.05,fadeOut:.7,tintColor:"#4ade80",blendMode:"alpha",recommendedTextureId:"block_shard"},"Magazine Shells":{name:"Magazine Shells",category:"Combat",description:"Metallic bullet casings ejecting rightward with realistic bounce arcs.",emitterShape:"point",emitterRadius:.1,motionPattern:"magazine_shells",initialSpeed:3.8,gravity:-10.5,swirlSpeed:4,drag:.25,particleLifetime:1.8,particleAmount:90,particleSize:.24,spawnSpeed:1.6,spawnDelay:.03,fadeIn:.05,fadeOut:.4,tintColor:"#fbbf24",blendMode:"alpha",recommendedTextureId:"block_shard"},Bullet:{name:"Bullet",category:"Combat",description:"High-velocity tracer round cutting straight through 3D space.",emitterShape:"beam",emitterRadius:.05,motionPattern:"bullet",initialSpeed:18,gravity:-.2,swirlSpeed:0,drag:.02,particleLifetime:.6,particleAmount:120,particleSize:.18,spawnSpeed:1.2,spawnDelay:0,fadeIn:.04,fadeOut:.2,tintColor:"#fde047",blendMode:"add",recommendedTextureId:"pixel_spark"},"4D":{name:"4D",category:"Cosmic",description:"Tesseract hypersphere distortion oscillating through higher mathematical planes.",emitterShape:"sphere",emitterRadius:1.6,motionPattern:"four_d",initialSpeed:2.6,gravity:0,swirlSpeed:6.8,drag:.35,particleLifetime:2.6,particleAmount:220,particleSize:.3,spawnSpeed:2.4,spawnDelay:0,fadeIn:.2,fadeOut:.7,tintColor:"#e879f9",blendMode:"add",recommendedTextureId:"star"},"Fire Columns":{name:"Fire Columns",category:"Elemental",description:"Row of five roaring flame pillars erupting sequentially along the facing direction.",emitterShape:"line",emitterRadius:2.8,motionPattern:"fire_columns",initialSpeed:6.2,gravity:1.4,swirlSpeed:2.2,drag:.4,particleLifetime:1.4,particleAmount:260,particleSize:.34,spawnSpeed:2.2,spawnDelay:0,fadeIn:.08,fadeOut:.45,tintColor:"#fb923c",blendMode:"add",recommendedTextureId:"flame"},Suckle:{name:"Suckle",category:"Combat",description:"Crimson energy sparks drawn inward from a wide perimeter and concentrating tightly into the core.",emitterShape:"sphere",emitterRadius:3.2,motionPattern:"suckle",initialSpeed:4.8,gravity:0,swirlSpeed:.6,drag:.12,particleLifetime:.95,particleAmount:220,particleSize:.22,spawnSpeed:2,spawnDelay:0,fadeIn:.08,fadeOut:.22,tintColor:"#ef4444",blendMode:"add",recommendedTextureId:"pixel_spark"},Custom:{name:"Custom",category:"Classic",description:"Manual flow driven by Advanced Particle Flow or Custom Directions.",emitterShape:"point",emitterRadius:.5,motionPattern:"random",initialSpeed:2.5,gravity:0,swirlSpeed:0,drag:.5,particleLifetime:1.8,particleAmount:120,particleSize:.28,spawnSpeed:2,spawnDelay:0,fadeIn:.15,fadeOut:.5,tintColor:"#38bdf8",blendMode:"add",recommendedTextureId:"soft_glow"}};function Ot(){let u=zt.Vortex;return{identifier:"blockstorm:vortex_orb",isIdentifierCustom:!1,activeLeftTab:"flow",flowPreset:"Vortex",emitterShape:u.emitterShape,emitterRadius:u.emitterRadius,motionPattern:u.motionPattern,advancedFlowMode:"All Directions (XYZ)",useCustomDirections:!1,customDirections:["Up","Right Up","Left Up"],customNoRepeat:!1,emission:{spawnSpeed:u.spawnSpeed,spawnDelay:u.spawnDelay,particleLifetime:u.particleLifetime,particleAmount:u.particleAmount,particleSize:u.particleSize,fadeIn:u.fadeIn,fadeOut:u.fadeOut},speed:{initialSpeed:u.initialSpeed,speedVariance:.35,drag:u.drag,gravity:u.gravity,swirlSpeed:u.swirlSpeed,facingPitch:0,facingYaw:0},physics:{particlesCollide:!1,boundingBox:!1,ghostParticles:!1,entityBased:!1,bounciness:.65,friction:.15},events:{atDeath:{playSfx:{enabled:!1,name:"Soft Pop",sourceType:"builtin"},spawnParticle:{enabled:!1,name:"Sparkle Burst",sourceType:"builtin",presetRef:"Sparkle Burst"},evolve:{enabled:!1,name:"Smoke",sourceType:"builtin",presetRef:"Smoke"}},atSpawn:{playSfx:{enabled:!1,name:"Spark Chime",sourceType:"builtin"},spawnParticle:{enabled:!1,name:"Sparkles",sourceType:"builtin",presetRef:"Sparkles"}},atLifetime:{playSfx:{enabled:!1,name:"Whoosh",sourceType:"builtin"},spawnParticle:{enabled:!1,name:"Sparkles",sourceType:"builtin",presetRef:"Sparkles"},evolve:{enabled:!1,name:"Smoke",sourceType:"builtin",presetRef:"Smoke"},triggerProgress:.5},atCollision:{playSfx:{enabled:!1,name:"Block Thud",sourceType:"builtin"},spawnParticle:{enabled:!1,name:"Grind Sparkle",sourceType:"builtin",presetRef:"Grind Sparkle"},evolve:{enabled:!1,name:"Granulate",sourceType:"builtin",presetRef:"Granulate"}},advanced:{triggerOnBounceCount:0,triggerAtDistance:0,killOnCollision:!1,chainChildOnEvolve:!0}},location:{x:0,y:1.5,z:0,step4Axis:.1,stepCornerAxis:.5,rotX:0,rotY:0,rotZ:0,orbitAroundOrigin:!1,orbitRadius:2,orbitSpeed:2,orbitStyle:"circular_horizontal",orbitWave:!1},playbackMode:"loop",viewMode:"default",blockEnvironment:"obstacles",mobEntity:"steve",isPlaying:!0,gizmoEnabled:!1,showBlockColliders:!0,showEntityCollider:!1,texture:{mode:"single",presetId:u.recommendedTextureId,textureName:"Magic Orb (Built-in)",customDataUrl:null,tintColor:u.tintColor,noTint:!1,blendMode:u.blendMode,flipbook:{presetId:"energy_pulse",name:"Energy Pulse 4x4 (Built-in)",dataUrl:null,columns:4,rows:4,fps:12,stretchToLifetime:!0,loop:!0},spritesheet:{name:"Minecraft Atlas 4x4 (Built-in)",dataUrl:null,columns:4,rows:4,frameIndex:0,animateFrames:!1}},sound:{muted:!0,spawnSound:{enabled:!1,name:"Crystal Spark",presetId:"crystal",dataUrl:null},collisionSound:{enabled:!1,name:"Stone Bounce",presetId:"thud",dataUrl:null,triggerOnBlock:!0,triggerOnEntity:!0}},minecraftTarget:"bedrock"}}var ma=["circular_horizontal","circular_vertical","x_orbit","cross_orbit","square_orbit","triangular_prism"];function dt(u,c){let m=u.length;if(m===0)return[0,0,0];if(m===1)return[...u[0]];let g=Math.PI*2,t=(c%g+g)%g/g*m,e=Math.floor(t)%m,s=(e+1)%m,r=t-Math.floor(t),l=u[e],a=u[s];return[l[0]+(a[0]-l[0])*r,l[1]+(a[1]-l[1])*r,l[2]+(a[2]-l[2])*r]}function Ft(u,c,m="circular_horizontal",g=!1){let o=Math.max(.05,c),t=0,e=0,s=0;switch(m){case"circular_vertical":{t=Math.cos(u)*o,e=Math.sin(u)*o,s=0;break}case"x_orbit":{let r=o*.70710678,l=[[0,0,0],[r,0,r],[0,0,0],[-r,0,-r],[0,0,0],[-r,0,r],[0,0,0],[r,0,-r]];[t,e,s]=dt(l,u);break}case"cross_orbit":{let r=[[0,0,0],[o,0,0],[0,0,0],[-o,0,0],[0,0,0],[0,0,o],[0,0,0],[0,0,-o]];[t,e,s]=dt(r,u);break}case"square_orbit":{let r=[[o,0,-o],[o,0,o],[-o,0,o],[-o,0,-o]];[t,e,s]=dt(r,u);break}case"triangular_prism":{let r=-o*.35,l=o*1,a=[o,r,0],p=[o*Math.cos(2*Math.PI/3),r,o*Math.sin(2*Math.PI/3)],d=[o*Math.cos(4*Math.PI/3),r,o*Math.sin(4*Math.PI/3)],b=[0,l,0];[t,e,s]=dt([a,p,d,a,b,p,b,d,b],u);break}default:{t=Math.cos(u)*o,e=0,s=Math.sin(u)*o;break}}if(g){let r=Math.max(.14,o*.16),l=Math.max(.08,o*.11);e+=Math.sin(u*3.7)*r+Math.cos(u*7.3)*(r*.45),t+=Math.sin(u*5.3+.9)*l,s+=Math.cos(u*4.7-.5)*l}return[t,e,s]}var no=[{minX:-8,minY:-1,minZ:-8,maxX:8,maxY:0,maxZ:8,kind:"block"},{minX:-2.5,minY:0,minZ:-1.5,maxX:-1.5,maxY:1,maxZ:-.5,kind:"block"},{minX:1.5,minY:0,minZ:-1.5,maxX:2.5,maxY:2,maxZ:-.5,kind:"block"}];function fa(u){let c=u/2,m=.5,g=u;return[{minX:-c-m,minY:-m,minZ:-c-m,maxX:c+m,maxY:0,maxZ:c+m,kind:"block"},{minX:-c-m,minY:g,minZ:-c-m,maxX:c+m,maxY:g+m,maxZ:c+m,kind:"block"},{minX:-c-m,minY:0,minZ:-c-m,maxX:-c,maxY:g,maxZ:c+m,kind:"block"},{minX:c,minY:0,minZ:-c-m,maxX:c+m,maxY:g,maxZ:c+m,kind:"block"},{minX:-c,minY:0,minZ:-c-m,maxX:c,maxY:g,maxZ:-c,kind:"block"},{minX:-c,minY:0,minZ:c,maxX:c,maxY:g,maxZ:c+m,kind:"block"}]}function Se(u){let c=[];switch(u.blockEnvironment){case"ground":c=[{minX:-8,minY:-1,minZ:-8,maxX:8,maxY:0,maxZ:8,kind:"block"}];break;case"hollow_4x4":c=fa(4);break;case"hollow_8x8":c=fa(8);break;default:c=no;break}let m=[];switch(u.mobEntity){case"warden":m=[{minX:-.75,minY:0,minZ:1.75,maxX:.75,maxY:3.5,maxZ:2.65,kind:"entity"}];break;case"enderman":m=[{minX:-.3,minY:0,minZ:1.9,maxX:.3,maxY:2.9,maxZ:2.5,kind:"entity"}];break;case"steve":m=[{minX:-.45,minY:0,minZ:1.75,maxX:.45,maxY:1.95,maxZ:2.65,kind:"entity"}];break;case"none":m=[];break}return{blocks:c,entities:m}}function ya(u,c){let m=u*Math.PI/180,g=c*Math.PI/180,o=Math.cos(g),t=Math.sin(m)*o,e=Math.sin(g),s=Math.cos(m)*o,r=Math.hypot(t,e,s)||1;return[t/r,e/r,s/r]}function ba(u,c,m,g){let o=.001,t=g,e=[0,1,0],s=[m.minX,m.minY,m.minZ],r=[m.maxX,m.maxY,m.maxZ];for(let l=0;l<3;l++){let a=u[l],p=c[l];if(Math.abs(p)<1e-7){if(a<s[l]||a>r[l])return null}else{let d=1/p,b=(s[l]-a)*d,f=(r[l]-a)*d,v=-1;if(b>f){let y=b;b=f,f=y,v=1}if(b>o&&(o=b,e=[0,0,0],e[l]=v),f<t&&(t=f),o>t)return null}}return{tEnter:o,tExit:t,normal:e}}function lo(u,c){if(u.collision.collideWith==="none")return[];let{blocks:m,entities:g}=Se(c),o=[];return(u.collision.collideWith==="both"||u.collision.collideWith==="blocks")&&o.push(...m),(u.collision.collideWith==="both"||u.collision.collideWith==="entities")&&o.push(...g),o}function Ze(u,c,m,g,o){let t=g.collision.stopOnCollision?g.collision.hitBehavior:"pass";if(t==="pass"||g.collision.collideWith==="none"){let f=[u[0]+c[0]*m,u[1]+c[1]*m,u[2]+c[2]*m];return{primaryHit:{hit:!1,distance:m,point:f,normal:[-c[0],-c[1],-c[2]],kind:"none"},segments:[{start:u,end:f,dir:c,length:m,bounceDepth:0}],impacts:[],occluder:null}}let e=lo(g,o),s=(f,v,y)=>{let M=y,E=y,R=[-v[0],-v[1],-v[2]],P="none",q;for(let I of e){let z=ba(f,v,I,y);z&&z.tEnter<M&&(M=z.tEnter,E=z.tExit,R=z.normal,P=I.kind,q=I)}return{hit:P!=="none",distance:M,exitDistance:E,point:[f[0]+v[0]*M,f[1]+v[1]*M,f[2]+v[2]*M],normal:R,kind:P,box:q}};if(t==="stop"){let f=s(u,c,m),v=Math.max(.15,f.distance),y=[u[0]+c[0]*v,u[1]+c[1]*v,u[2]+c[2]*v];return{primaryHit:f,segments:[{start:u,end:y,dir:c,length:v,bounceDepth:0}],impacts:f.hit?[f]:[],occluder:null}}if(t==="hollow"){let f=s(u,c,m),v=[u[0]+c[0]*m,u[1]+c[1]*m,u[2]+c[2]*m],y=null;return f.hit&&f.box&&(y={center:[(f.box.minX+f.box.maxX)*.5,(f.box.minY+f.box.maxY)*.5,(f.box.minZ+f.box.maxZ)*.5],halfSize:[Math.max(.2,(f.box.maxX-f.box.minX)*.5),Math.max(.2,(f.box.maxY-f.box.minY)*.5),Math.max(.2,(f.box.maxZ-f.box.minZ)*.5)],hitDist:f.distance}),{primaryHit:f,segments:[{start:u,end:v,dir:c,length:m,bounceDepth:0}],impacts:f.hit?[f]:[],occluder:y}}if(t==="skip"){let f=s(u,c,m);if(!f.hit||!f.box){let P=[u[0]+c[0]*m,u[1]+c[1]*m,u[2]+c[2]*m];return{primaryHit:f,segments:[{start:u,end:P,dir:c,length:m,bounceDepth:0}],impacts:[],occluder:null}}let v=[],y=Math.max(.1,f.distance);v.push({start:u,end:[u[0]+c[0]*y,u[1]+c[1]*y,u[2]+c[2]*y],dir:c,length:y,bounceDepth:0});let M=ba(u,c,f.box,m+10),E=M?Math.min(m,M.tExit+.04):y+.8,R=m-E;if(R>.15){let P=[u[0]+c[0]*E,u[1]+c[1]*E,u[2]+c[2]*E];v.push({start:P,end:[P[0]+c[0]*R,P[1]+c[1]*R,P[2]+c[2]*R],dir:c,length:R,bounceDepth:0})}return{primaryHit:f,segments:v,impacts:[f],occluder:{center:[(f.box.minX+f.box.maxX)*.5,(f.box.minY+f.box.maxY)*.5,(f.box.minZ+f.box.maxZ)*.5],halfSize:[Math.max(.2,(f.box.maxX-f.box.minX)*.5),Math.max(.2,(f.box.maxY-f.box.minY)*.5),Math.max(.2,(f.box.maxZ-f.box.minZ)*.5)],hitDist:f.distance}}}let r=[],l=[],a=m,p=[...u],d=[...c],b=null;for(let f=0;f<3&&a>.15;f++){let v=s(p,d,a);f===0&&(b=v);let y=Math.max(.12,v.distance),M=[p[0]+d[0]*y,p[1]+d[1]*y,p[2]+d[2]*y];if(r.push({start:p,end:M,dir:d,length:y,bounceDepth:f}),!v.hit||(l.push(v),a-=y,a<=.15))break;let E=d[0]*v.normal[0]+d[1]*v.normal[1]+d[2]*v.normal[2],R=d[0]-2*E*v.normal[0],P=d[1]-2*E*v.normal[1],q=d[2]-2*E*v.normal[2],I=Math.hypot(R,P,q)||1;d=[R/I,P/I,q/I],p=[v.point[0]+v.normal[0]*.03,v.point[1]+v.normal[1]*.03,v.point[2]+v.normal[2]*.03]}return{primaryHit:b||{hit:!1,distance:m,point:[u[0]+c[0]*m,u[1]+c[1]*m,u[2]+c[2]*m],normal:[-c[0],-c[1],-c[2]],kind:"none"},segments:r,impacts:l,occluder:null}}function Ke(u,c,m,g){let{blocks:o}=Se(g),t=0;for(let e of o)u>=e.minX&&u<=e.maxX&&m>=e.minZ&&m<=e.maxZ&&e.maxY<=c+.3&&e.maxY>t&&(t=e.maxY);return t}var co={default:0,tail_root:1,root_tail:2,inside_out:3,none:4};function ut(u){return Math.max(0,Math.min(1,u))}function ga(u,c,m,g,o,t){let e=Math.max(.3,Number.isFinite(c)?c:.3),s=Math.max(0,Number.isFinite(u)?u:0),r=ut(s/e),l=t==="once"&&s>=e,a=co[o]??0;if(l)return{progress:1,inLevel:1,outLevel:0,envelope:0,styleIndex:a,completed:!0};if(o==="none")return{progress:r,inLevel:1,outLevel:1,envelope:1,styleIndex:a,completed:!1};let p=Math.max(0,Number.isFinite(m)?m:0),d=Math.max(0,Number.isFinite(g)?g:0),b=p+d,f=b>e&&b>0?e/b:1,v=p*f/e,y=d*f/e,M=v>1e-4?ut(r/v):1,E=y>1e-4?ut((1-r)/y):1,R=ut(M*E);return{progress:r,inLevel:M,outLevel:E,envelope:R,styleIndex:a,completed:!1}}var S=Bt(pt());function Ie(u){let c=(Math.abs(Math.floor(u))*9301+49297)%233280;return()=>(c=(c*9301+49297)%233280,c/233280)}function me(u=1.15,c=Math.PI*1.45,m=.02,g=.34,o=.08,t=3,e=44){let s=[],r=[],l=[];for(let p=0;p<=e;p++){let d=p/e,b=-c+d*c,f=m+(g-m)*Math.pow(d,.85),v=Math.sin(d*Math.PI*t)*o*d,y=Math.max(.05,u-f*.45),M=u+f*.55,E=Math.cos(b),R=Math.sin(b);if(s.push(E*y,v-f*.08,R*y),s.push(E*M,v+f*.08,R*M),r.push(d,0),r.push(d,1),p<e){let P=p*2,q=P+1,I=P+2,z=P+3;l.push(P,I,q,q,I,z)}}let a=new S.BufferGeometry;return a.setAttribute("position",new S.Float32BufferAttribute(s,3)),a.setAttribute("uv",new S.Float32BufferAttribute(r,2)),a.setIndex(l),a.computeVertexNormals(),a}function va(u=.48,c=1.18,m=7,g=56){let o=[],t=[],e=[];for(let r=0;r<=g;r++){let a=r/g*Math.PI*2,p=.86+.24*Math.sin(a*m+.7)+.12*Math.cos(a*(m+3)-1.1),d=.92+.22*Math.cos(a*(m-1)+.3)+.14*Math.sin(a*(m+2)+1.5),b=Math.max(.12,u*p),f=Math.max(b+.14,c*d),v=Math.cos(a),y=Math.sin(a);if(o.push(v*b,.01,y*b),o.push(v*f,.015,y*f),t.push(.5+v*b/(c*2.6),.5+y*b/(c*2.6)),t.push(.5+v*f/(c*2.6),.5+y*f/(c*2.6)),r<g){let M=r*2,E=M+1,R=M+2,P=M+3;e.push(M,R,E,E,R,P)}}let s=new S.BufferGeometry;return s.setAttribute("position",new S.Float32BufferAttribute(o,3)),s.setAttribute("uv",new S.Float32BufferAttribute(t,2)),s.setIndex(e),s.computeVertexNormals(),s}function Ma(u=3.6,c=.34,m=1.28,g=.38,o=28,t=20){let e=[],s=[],r=[];for(let p=0;p<=t;p++){let d=p/t,b=d*u,f=c+(m-c)*Math.pow(d,.78),v=Math.sin(d*Math.PI*1.45)*g,y=Math.cos(d*Math.PI*1.15)*g*.45-g*.45;for(let M=0;M<=o;M++){let E=M/o,R=E*Math.PI*2,P=1+.24*Math.cos(R*5+d*Math.PI*4.5),q=f*P;e.push(v+Math.cos(R)*q,b,y+Math.sin(R)*q),s.push(E,d)}}let l=o+1;for(let p=0;p<t;p++)for(let d=0;d<o;d++){let b=p*l+d,f=b+1,v=b+l,y=v+1;r.push(b,v,f,f,v,y)}let a=new S.BufferGeometry;return a.setAttribute("position",new S.Float32BufferAttribute(e,3)),a.setAttribute("uv",new S.Float32BufferAttribute(s,2)),a.setIndex(r),a.computeVertexNormals(),a}function ye(u=1.35,c=.42,m=.22,g=.65,o=18){let t=[],e=[],s=[];for(let l=0;l<=o;l++){let a=l/o,p=Math.sin(Math.pow(a,.55)*Math.PI)*(1-a*.45),d=Math.max(.01,c*.5*(a<.05?.6:p+.08*(1-a))),b=a*u,f=Math.sin(a*Math.PI*1.6)*m*a,v=Math.cos(a*Math.PI*1.1)*m*.5*a,y=a*g,M=Math.cos(y)*d,E=Math.sin(y)*d;if(t.push(f-M,b,v-E),t.push(f+M,b,v+E),e.push(0,a),e.push(1,a),l<o){let R=l*2,P=R+1,q=R+2,I=R+3;s.push(R,P,q,P,I,q)}}let r=new S.BufferGeometry;return r.setAttribute("position",new S.Float32BufferAttribute(t,3)),r.setAttribute("uv",new S.Float32BufferAttribute(e,2)),r.setIndex(s),r.computeVertexNormals(),r}function se(u=1,c=.14,m=.42,g=.28,o=6,t=1.2,e=28,s=18){let r=[],l=[],a=[];for(let b=0;b<=s;b++){let f=b/s,v=f*u,y=c+(m-c)*Math.pow(f,.85),M=1+Math.sin(f*Math.PI*3)*g*.35;for(let E=0;E<=e;E++){let R=E/e,P=R*Math.PI*2,q=1+g*Math.cos(P*o+f*t*Math.PI*2),I=Math.max(.015,y*M*q);r.push(Math.cos(P)*I,Math.sin(P)*I,v),l.push(R,f)}}let p=e+1;for(let b=0;b<s;b++)for(let f=0;f<e;f++){let v=b*p+f,y=v+1,M=v+p,E=M+1;a.push(v,M,y,y,M,E)}let d=new S.BufferGeometry;return d.setAttribute("position",new S.Float32BufferAttribute(r,3)),d.setAttribute("uv",new S.Float32BufferAttribute(l,2)),d.setIndex(a),d.computeVertexNormals(),d}function wa(u=3.8,c=.58,m=42){let o=[],t=[],e=[];for(let l=0;l<=m;l++){let a=l/m,p=a*u,d=Math.sin(a*Math.PI*2.4)*.55*Math.sin(a*Math.PI*.9),b=Math.sin(a*Math.PI)*.92+Math.sin(a*Math.PI*4)*.12,f=c*(.35+.9*Math.sin(Math.pow(a,.7)*Math.PI));for(let v=0;v<=6;v++){let y=v/6,M=(y-.5)*2,E=M*.95,R=d+Math.sin(E)*f*.55,P=b-(1-Math.cos(E))*f*.48+Math.sin(a*10+M*2)*.04;o.push(R,P,p),t.push(a*2,y)}}let s=7;for(let l=0;l<m;l++)for(let a=0;a<6;a++){let p=l*s+a,d=p+1,b=p+s,f=b+1;e.push(p,b,d,d,b,f)}let r=new S.BufferGeometry;return r.setAttribute("position",new S.Float32BufferAttribute(o,3)),r.setAttribute("uv",new S.Float32BufferAttribute(t,2)),r.setIndex(e),r.computeVertexNormals(),r}function qe(u=.28,c=1.05,m=1.15,g=9,o=45,t=12){let e=[],s=[],r=[];for(let p=0;p<=t;p++){let d=p/t;for(let b=0;b<=o;b++){let f=b/o,v=f*Math.PI*2,y=.5+.5*Math.cos(v*g),M=(u+(c-u)*Math.pow(d,.72))*(1+Math.pow(d,1.4)*y*.34),E=d*m*(.72+y*.42*Math.pow(d,.9));e.push(Math.cos(v)*M,E,Math.sin(v)*M),s.push(f,d)}}let l=o+1;for(let p=0;p<t;p++)for(let d=0;d<o;d++){let b=p*l+d,f=b+1,v=b+l,y=v+1;r.push(b,v,f,f,v,y)}let a=new S.BufferGeometry;return a.setAttribute("position",new S.Float32BufferAttribute(e,3)),a.setAttribute("uv",new S.Float32BufferAttribute(s,2)),a.setIndex(r),a.computeVertexNormals(),a}function qt(u=.25,c=1.15,m=12,g=.26,o=60){let t=[],e=[],s=[];for(let l=0;l<=o;l++){let a=l/o,p=a*Math.PI*2,d=a*m%1,b=d<.75?d/.75:(1-d)/.25,f=c+b*g,v=Math.cos(p),y=Math.sin(p);if(t.push(v*u,0,y*u),t.push(v*f,.02*b,y*f),e.push(.5+v*u/(c*2.6),.5+y*u/(c*2.6)),e.push(.5+v*f/(c*2.6),.5+y*f/(c*2.6)),l<o){let M=l*2,E=M+1,R=M+2,P=M+3;s.push(M,R,E,E,R,P)}}let r=new S.BufferGeometry;return r.setAttribute("position",new S.Float32BufferAttribute(t,3)),r.setAttribute("uv",new S.Float32BufferAttribute(e,2)),r.setIndex(s),r.computeVertexNormals(),r}function re(u=.6,c=1,m=.34,g=13){let o=new S.IcosahedronGeometry(u,c),t=o.attributes.position;for(let e=0;e<t.count;e++){let s=t.getX(e),r=t.getY(e),l=t.getZ(e),a=Math.hypot(s,r,l)||1,p=s/a,d=r/a,b=l/a,v=1+(Math.sin(p*5.3+g)*Math.cos(d*4.7-g*.5)*Math.sin(b*6.1+1.3)+.5*Math.cos((p+d)*8.4+g))*m;t.setXYZ(e,s*v,r*v,l*v)}return t.needsUpdate=!0,o.computeVertexNormals(),o}function he(u,c,m,g,o,t,e,s,r,l=5){let a=new S.Vector3().subVectors(o,g),p=a.length();if(p<1e-4)return;a.divideScalar(p);let d=Math.abs(a.y)<.9?new S.Vector3(0,1,0):new S.Vector3(1,0,0),b=new S.Vector3().crossVectors(a,d).normalize(),f=new S.Vector3().crossVectors(b,a).normalize(),v=u.length/3;for(let y=0;y<=l;y++){let M=y/l*Math.PI*2,E=Math.cos(M),R=Math.sin(M),P=b.x*E+f.x*R,q=b.y*E+f.y*R,I=b.z*E+f.z*R;u.push(g.x+P*t,g.y+q*t,g.z+I*t),c.push(y/l,s),u.push(o.x+P*e,o.y+q*e,o.z+I*e),c.push(y/l,r)}for(let y=0;y<l;y++){let M=v+y*2,E=M+1,R=M+2,P=M+3;m.push(M,E,R,E,P,R)}}function $e(u=4.6,c=.55,m=.085,g=4,o=101){let t=Ie(o),e=[],s=[],r=[],l=9,a=[];for(let d=0;d<=l;d++){let b=d/l,f=(1-b)*u,v=b===0||b===1?0:c*(.5+.5*Math.sin(b*Math.PI)),y=(d%2===0?1:-1)*v*(.45+t()*.65),M=(d%3===0?-1:1)*v*.6*(.4+t()*.6);a.push(new S.Vector3(y,f,M))}for(let d=0;d<l;d++){let b=d/l,f=(d+1)/l,v=m*(1.25-b*.55),y=m*(1.25-f*.55);he(e,s,r,a[d],a[d+1],v,y,b,f)}for(let d=0;d<g;d++){let b=Math.min(l-2,1+Math.floor(d/Math.max(1,g)*(l-2))),f=a[b].clone(),v=(d*2.15+t()*.8)%(Math.PI*2),y=4,M=f;for(let E=1;E<=y;E++){let R=E/y,P=u*.11,q=(.35+t()*.35)*c*1.4,I=new S.Vector3(M.x+Math.cos(v+(E%2===0?.5:-.5))*q,Math.max(.05,M.y-P),M.z+Math.sin(v+(E%2===0?-.4:.4))*q),z=m*.58*(1-(R-.25)*.75),B=m*.58*Math.max(.12,1-R*.85);he(e,s,r,M,I,z,B,R-.25,R,4),M=I}}let p=new S.BufferGeometry;return p.setAttribute("position",new S.Float32BufferAttribute(e,3)),p.setAttribute("uv",new S.Float32BufferAttribute(s,2)),p.setIndex(r),p.computeVertexNormals(),p}function ft(u=.92,c=6,m=.036,g=77){let o=Ie(g),t=[],e=[],s=[];for(let l=0;l<c;l++){let a=l/c*Math.PI*2,p=(l%2===0?1:-1)*(.45+o()*.7),d=10,b=null;for(let f=0;f<=d;f++){let v=f/d,y=a+v*Math.PI*1.35,M=u*(.88+o()*.28),E=new S.Vector3(Math.cos(y)*M,Math.sin(y*1.5+p)*M*.72+(o()-.5)*.16,Math.sin(y)*Math.cos(p)*M);if(b){let R=m*(.45+Math.sin(v*Math.PI)*.75);he(t,e,s,b,E,R,R,(f-1)/d,v,4)}b=E}}let r=new S.BufferGeometry;return r.setAttribute("position",new S.Float32BufferAttribute(t,3)),r.setAttribute("uv",new S.Float32BufferAttribute(e,2)),r.setIndex(s),r.computeVertexNormals(),r}function Ae(u=55,c=.24,m=12){let g=Ie(u),o=[],t=[],e=[],s=Math.max(6,Math.min(28,Math.round(m))),r=Math.max(.02,Math.min(.85,c)),l=[];for(let p=0;p<=s;p++){let d=p/s,b=d===0||d===1?0:r*Math.sin(d*Math.PI);l.push(new S.Vector3((p%2===0?1:-1)*b*(.65+g()*.55),(p%3===0?-1:1)*b*.72,d))}for(let p=0;p<s;p++)if(he(o,t,e,l[p],l[p+1],.14,.12,p/s,(p+1)/s,5),p>1&&p<s-1&&p%2===0){let d=l[p],b=p*1.9%(Math.PI*2),f=.22+r*.5,v=new S.Vector3(d.x+Math.cos(b)*f,d.y+Math.sin(b)*f*.85,Math.min(.98,d.z+.08)),y=new S.Vector3(v.x+Math.cos(b+.6)*f*.7,v.y-f*.5,Math.min(1,v.z+.1));he(o,t,e,d,v,.08,.055,.2,.6,4),he(o,t,e,v,y,.055,.02,.6,1,4)}let a=new S.BufferGeometry;return a.setAttribute("position",new S.Float32BufferAttribute(o,3)),a.setAttribute("uv",new S.Float32BufferAttribute(t,2)),a.setIndex(e),a.computeVertexNormals(),a}function Je(u){switch(u){case"voxel_blocks":return new S.BoxGeometry(.76,.76,.76,2,2,2);case"wispy_rings":{let c=new S.TorusGeometry(.38,.15,8,20);return c.rotateX(Math.PI*.35),c}case"soft_clouds":return new S.SphereGeometry(.48,16,12);default:return new S.IcosahedronGeometry(.46,2)}}function Lt(u){switch(u){case"shard_crystals":{let c=new S.OctahedronGeometry(.11,0);return c.scale(.62,1.9,.62),c}case"ember_motes":return new S.TetrahedronGeometry(.11,0);case"stone_chunks":return re(.11,0,.38,29);default:return new S.BoxGeometry(.12,.12,.12)}}function ge(u=4,c=.28,m=1,g=.14){let o=[],t=[],e=[],s=u*2;o.push(0,0,g*.5),t.push(.5,.5),o.push(0,0,-g*.5),t.push(.5,.5);for(let l=0;l<s;l++){let a=l/s*Math.PI*2,p=l%2===0?m:c,d=Math.cos(a)*p,b=Math.sin(a)*p;o.push(d,b,0),t.push(.5+d/(m*2),.5+b/(m*2))}for(let l=0;l<s;l++){let a=2+l,p=2+(l+1)%s;e.push(0,a,p),e.push(1,p,a)}let r=new S.BufferGeometry;return r.setAttribute("position",new S.Float32BufferAttribute(o,3)),r.setAttribute("uv",new S.Float32BufferAttribute(t,2)),r.setIndex(e),r.computeVertexNormals(),r}function ve(u=3,c=.35,m=5){let g=[],o=[],t=[];g.push(0,u,0),o.push(.5,1),g.push(0,0,0),o.push(.5,0);for(let s=0;s<m;s++){let r=s/m*Math.PI*2,l=c*(.85+s%2*.3),a=Math.cos(r)*l,p=Math.sin(r)*l;g.push(a,0,p),o.push(s/m,0)}for(let s=0;s<m;s++){let r=2+s,l=2+(s+1)%m;t.push(0,r,l),t.push(1,l,r)}let e=new S.BufferGeometry;return e.setAttribute("position",new S.Float32BufferAttribute(g,3)),e.setAttribute("uv",new S.Float32BufferAttribute(o,2)),e.setIndex(t),e.computeVertexNormals(),e}function xe(u=1.65,c=.68,m=.42,g=14,o=56,t=14){let e=[],s=[],r=[];for(let p=0;p<=t;p++){let d=p/t;for(let b=0;b<=o;b++){let f=b/o,v=f*Math.PI*2,y=Math.pow(.5+.5*Math.cos(v*g+Math.sin(v*3)*.6),1.6),M=.5+.5*Math.sin(v*(g*.5)-.8),E=Math.sin(Math.pow(d,.55)*Math.PI*.85),R=(c*(.78+E*.34)*(1-d*.35)+m*d*.45)*(.84+y*.28*Math.pow(d,.4)),P=u*(.64+.36*(y*.72+M*.28)),q=d*P;e.push(Math.cos(v)*R,q,Math.sin(v)*R),s.push(f,d)}}let l=o+1;for(let p=0;p<t;p++)for(let d=0;d<o;d++){let b=p*l+d,f=b+1,v=b+l,y=v+1;r.push(b,v,f,f,v,y)}let a=new S.BufferGeometry;return a.setAttribute("position",new S.Float32BufferAttribute(e,3)),a.setAttribute("uv",new S.Float32BufferAttribute(s,2)),a.setIndex(r),a.computeVertexNormals(),a}function Le(u=2.6,c=1.45,m=14,g=56,o=16){let t=[],e=[],s=[];for(let a=0;a<=o;a++){let p=a/o;for(let d=0;d<=g;d++){let b=d/g,f=b*Math.PI*2,v=Math.abs(b*m%1*2-1),y=.5+.5*Math.cos(f*5+.7),M=(1-p)*(v*.52+y*.24)*u*.45,E=p*u-M,R=Math.pow(Math.max(.05,1-Math.pow(p,1.85)),.48),P=c*R*(.86+(1-p)*v*.24);t.push(Math.cos(f)*P,Math.sin(f)*P,E),e.push(b,p)}}let r=g+1;for(let a=0;a<o;a++)for(let p=0;p<g;p++){let d=a*r+p,b=d+1,f=d+r,v=f+1;s.push(d,f,b,b,f,v)}let l=new S.BufferGeometry;return l.setAttribute("position",new S.Float32BufferAttribute(t,3)),l.setAttribute("uv",new S.Float32BufferAttribute(e,2)),l.setIndex(s),l.computeVertexNormals(),l}function bt(u=.52,c=1.45,m=18,g=19){let o=Ie(g),t=[],e=[],s=[],r=m*2;for(let a=0;a<=r;a++){let d=a/r*Math.PI*2,b=a%2===1,f=b?.65+o()*.75:.85+o()*.2,v=b?c*f:(u+c*.35)*f,y=u*(.88+a%3*.08),M=Math.cos(d),E=Math.sin(d);if(t.push(M*y,E*y,0),t.push(M*v,E*v,(b?1:-1)*.03),e.push(.5+M*y/(c*2.4),.5+E*y/(c*2.4)),e.push(.5+M*v/(c*2.4),.5+E*v/(c*2.4)),a<r){let R=a*2,P=R+1,q=R+2,I=R+3;s.push(R,q,P,P,q,I)}}let l=new S.BufferGeometry;return l.setAttribute("position",new S.Float32BufferAttribute(t,3)),l.setAttribute("uv",new S.Float32BufferAttribute(e,2)),l.setIndex(s),l.computeVertexNormals(),l}function Nt(u=2.4,c=1.45,m=2,g=.075,o=33){let t=Ie(o),e=[],s=[],r=[],l=14;for(let p=0;p<m;p++){let d=[];for(let b=0;b<=l;b++){let f=b/l,v=(f-.5)*u,y=Math.sin(f*Math.PI),M=b===0||b===l?0:(b%2===0?1:-1)*.16*(.5+t())*y,E=b===0||b===l?0:(p===0?1:-1)*.22*Math.sin(f*Math.PI*2+p)+(t()-.5)*.12*y,R=.04+y*c*(p===0?1:.84)+M;d.push(new S.Vector3(v,Math.max(.03,R),E))}for(let b=0;b<l;b++){let f=g*(p===0?1:.65),v=g*(p===0?.95:.6);if(he(e,s,r,d[b],d[b+1],f,v,b/l,(b+1)/l,5),b>2&&b<l-2&&b%4===0&&p===0){let y=d[b],M=new S.Vector3(y.x+(t()-.5)*.35,y.y+.22+t()*.18,y.z+(t()-.5)*.35);he(e,s,r,y,M,g*.55,g*.18,.2,.9,4)}}}let a=new S.BufferGeometry;return a.setAttribute("position",new S.Float32BufferAttribute(e,3)),a.setAttribute("uv",new S.Float32BufferAttribute(s,2)),a.setIndex(r),a.computeVertexNormals(),a}function Qe(u=1.45,c=.62,m=8,g=32,o=14){let t=[],e=[],s=[];for(let a=0;a<=o;a++){let p=a/o;for(let d=0;d<=g;d++){let b=d/g,f=b*Math.PI*2,v=Math.pow(.5+.5*Math.cos(f*m),1.4),y=(1-p)*v*u*.35,M=p*u-y,E=Math.sqrt(Math.max(.04,1-Math.pow(p,2.2))),R=c*E*(.78+.32*v*(1-p*.6));t.push(Math.cos(f)*R,Math.sin(f)*R,M),e.push(b,p)}}let r=g+1;for(let a=0;a<o;a++)for(let p=0;p<g;p++){let d=a*r+p,b=d+1,f=d+r,v=f+1;s.push(d,f,b,b,f,v)}let l=new S.BufferGeometry;return l.setAttribute("position",new S.Float32BufferAttribute(t,3)),l.setAttribute("uv",new S.Float32BufferAttribute(e,2)),l.setIndex(s),l.computeVertexNormals(),l}function yt(u=.72,c=.2,m=14,g=12){let o=[];for(let t=0;t<=g;t++){let e=t/g,s=Math.sin(Math.pow(e,.42)*Math.PI)*(1-e*.55),r=t===0||t===g?.004:Math.max(.01,c*s),l=(e-.35)*u;o.push(new S.Vector2(r,l))}return new S.LatheGeometry(o,m)}function ie(u=.72,c=.38,m=.08){let g=c*.5,o=u*.5,t=m*.5,e=[0,t,0,0,-t,0,0,0,o,g,0,0,0,0,-o,-g,0,0],s=[.5,.5,.5,.5,.5,1,1,.5,.5,0,0,.5],r=[0,2,3,0,3,4,0,4,5,0,5,2,1,3,2,1,4,3,1,5,4,1,2,5],l=new S.BufferGeometry;return l.setAttribute("position",new S.Float32BufferAttribute(e,3)),l.setAttribute("uv",new S.Float32BufferAttribute(s,2)),l.setIndex(r),l.computeVertexNormals(),l}function Vt(u=.65,c=9,m=41){let g=Ie(m),o=[],t=[],e=[];for(let r=0;r<c;r++){let l=r/c*Math.PI*2+(g()-.5)*.35,a=u*(.65+g()*.55),p=l+(g()-.5)*.32,d=new S.Vector3(Math.cos(l)*.04,Math.sin(l)*.04,.02),b=new S.Vector3(Math.cos(p)*a*.52,Math.sin(p)*a*.52,.05),f=new S.Vector3(Math.cos(l)*a,Math.sin(l)*a,.02);he(o,t,e,d,b,.045,.032,.1,.55,3),he(o,t,e,b,f,.032,.008,.55,1,3)}let s=new S.BufferGeometry;return s.setAttribute("position",new S.Float32BufferAttribute(o,3)),s.setAttribute("uv",new S.Float32BufferAttribute(t,2)),s.setIndex(e),s.computeVertexNormals(),s}function Ce(u=1.9,c=.24,m=5,g=20,o=12){let t=[],e=[],s=[];for(let a=0;a<=o;a++){let p=a/o,d=p*u,b=Math.sin(Math.pow(p,.45)*Math.PI)*Math.pow(1-p*.65,.8);for(let f=0;f<=g;f++){let v=f/g,y=v*Math.PI*2,M=.72+.42*(.5+.5*Math.cos(y*m+p*1.4)),E=Math.max(.006,c*b*M);t.push(Math.cos(y)*E,Math.sin(y)*E,d),e.push(v,p)}}let r=g+1;for(let a=0;a<o;a++)for(let p=0;p<g;p++){let d=a*r+p,b=d+1,f=d+r,v=f+1;s.push(d,f,b,b,f,v)}let l=new S.BufferGeometry;return l.setAttribute("position",new S.Float32BufferAttribute(t,3)),l.setAttribute("uv",new S.Float32BufferAttribute(e,2)),l.setIndex(s),l.computeVertexNormals(),l}function Wt(u=2,c=.95,m=9,g=73){let o=Ie(g),t=[],e=[],s=[];for(let l=0;l<m;l++){let a=l/m*Math.PI*2+o()*.4,p=c*(.28+o()*.72),d=u*(.55+o()*.55),b=new S.Vector3(0,0,0),f=new S.Vector3(Math.cos(a+.22)*p*.48,Math.sin(a+.22)*p*.48,d*.48),v=new S.Vector3(Math.cos(a-.14)*p,Math.sin(a-.14)*p,d),y=.08+o()*.04;he(t,e,s,b,f,y,y*.65,.05,.55,4),he(t,e,s,f,v,y*.65,.008,.55,1,4)}let r=new S.BufferGeometry;return r.setAttribute("position",new S.Float32BufferAttribute(t,3)),r.setAttribute("uv",new S.Float32BufferAttribute(e,2)),r.setIndex(s),r.computeVertexNormals(),r}function Ea(u=1.65,c=.26){let m=[],g=[],o=[],t=r=>{let l=m.length/3,a=[[-u,-u,0,0,0],[u,-u,0,1,0],[u,u,0,1,1],[-u,u,0,0,1]];for(let[p,d,b,f,v]of a)r==="xy"?m.push(p,d,b):r==="xz"?m.push(p,b,d):m.push(b,p,d),g.push(f,v);o.push(l,l+1,l+2,l,l+2,l+3)},e=c;t("xy"),t("xz"),t("yz");let s=new S.BufferGeometry;return s.setAttribute("position",new S.Float32BufferAttribute(m,3)),s.setAttribute("uv",new S.Float32BufferAttribute(g,2)),s.setIndex(o),s.computeVertexNormals(),s}function Ne(u=1,c=.46,m=.14,g=28,o=14){let t=[],e=[],s=[];for(let a=0;a<=o;a++){let p=a/o;for(let d=0;d<=g;d++){let b=d/g,f=b*Math.PI*2,v=Math.pow(.5+.5*Math.cos(f*9+p*2.2),1.3),y=1-Math.max(0,p-.8)*.35,M=c*y*(1+m*Math.cos(f*7+p*3)),E=p>.8?(p-.8)*(v-.4)*.25:0,R=(p+E)*u;t.push(Math.cos(f)*M,R,Math.sin(f)*M),e.push(b,p)}}let r=g+1;for(let a=0;a<o;a++)for(let p=0;p<g;p++){let d=a*r+p,b=d+1,f=d+r,v=f+1;s.push(d,f,b,b,f,v)}let l=new S.BufferGeometry;return l.setAttribute("position",new S.Float32BufferAttribute(t,3)),l.setAttribute("uv",new S.Float32BufferAttribute(e,2)),l.setIndex(s),l.computeVertexNormals(),l}function gt(u=1.35,c=64){let m=[],g=[],o=[];m.push(0,.015,0),g.push(.5,.5);for(let e=0;e<=c;e++){let r=e/c*Math.PI*2,l=.94+.065*Math.sin(r*4+.5)+.035*Math.cos(r*6-.8),a=u*l,p=Math.cos(r)*a,d=Math.sin(r)*a;m.push(p,.015,d),g.push(.5+p/(u*2.2),.5+d/(u*2.2))}for(let e=1;e<=c;e++)o.push(0,e+1,e);let t=new S.BufferGeometry;return t.setAttribute("position",new S.Float32BufferAttribute(m,3)),t.setAttribute("uv",new S.Float32BufferAttribute(g,2)),t.setIndex(o),t.computeVertexNormals(),t}function Yt(u=1.45,c=64,m=8){let g=[],o=[],t=[];for(let r=0;r<=m;r++){let a=r/m*u;for(let p=0;p<=c;p++){let b=p/c*Math.PI*2,f=Math.cos(b)*a,v=Math.sin(b)*a;g.push(f,.018,v),o.push(.5+f/(u*2),.5+v/(u*2))}}let e=c+1;for(let r=0;r<m;r++)for(let l=0;l<c;l++){let a=r*e+l,p=a+1,d=a+e,b=d+1;t.push(a,p,d,p,b,d)}let s=new S.BufferGeometry;return s.setAttribute("position",new S.Float32BufferAttribute(g,3)),s.setAttribute("uv",new S.Float32BufferAttribute(o,2)),s.setIndex(t),s.computeVertexNormals(),s}function Sa(u=.34,c=1.18,m=3.2,g=1.65,o=.44,t=56){let e=[],s=[],r=[];for(let a=0;a<=t;a++){let p=a/t,d=p*Math.PI*2*g,b=S.MathUtils.lerp(u,c,Math.pow(p,.78))+Math.sin(p*Math.PI*3)*.09,f=p*m,v=Math.sin(p*Math.PI),y=o*(.28+.72*Math.pow(v,.65)),M=Math.cos(d),E=Math.sin(d),R=Math.max(.08,b-y*.24),P=b+y*.34,q=f-y*.78,I=f+y*.78;if(e.push(M*R,q,E*R),e.push(M*P,I,E*P),s.push(p,0),s.push(p,1),a<t){let z=a*2,B=z+1,T=z+2,Y=z+3;r.push(z,T,B,B,T,Y)}}let l=new S.BufferGeometry;return l.setAttribute("position",new S.Float32BufferAttribute(e,3)),l.setAttribute("uv",new S.Float32BufferAttribute(s,2)),l.setIndex(r),l.computeVertexNormals(),l}function jt(u=.72,c=1.45,m=.28,g=.48,o=28){let t=[],e=[],s=[];for(let l=0;l<=o;l++){let a=l/o,p=a*Math.PI*1.15,d=u+Math.pow(a,1.35)*g,b=a*c+Math.sin(a*Math.PI*2)*.06,f=m*Math.sin(Math.pow(a,.55)*Math.PI),v=Math.cos(p),y=Math.sin(p);if(t.push(v*(d-f*.2),b-f*.65,y*(d-f*.2)),t.push(v*(d+f*.3),b+f*.65,y*(d+f*.3)),e.push(a,0),e.push(a,1),l<o){let M=l*2,E=M+1,R=M+2,P=M+3;s.push(M,R,E,E,R,P)}}let r=new S.BufferGeometry;return r.setAttribute("position",new S.Float32BufferAttribute(t,3)),r.setAttribute("uv",new S.Float32BufferAttribute(e,2)),r.setIndex(s),r.computeVertexNormals(),r}function vt(u=.85,c=Math.PI*.72,m=.26,g=.42,o=24){let t=[],e=[],s=[];for(let l=0;l<=o;l++){let a=l/o,p=(a-.5)*c,d=Math.sin(a*Math.PI),b=Math.max(.08,u*(.85+.15*d)-m*.55*d),f=u*(.88+.26*d)+m*.45*d,v=Math.pow(d,.8)*g*.32,y=Math.pow(d,.7)*g,M=Math.cos(p),E=Math.sin(p);if(t.push(M*b,v,E*b),t.push(M*f,y,E*f),e.push(a,0),e.push(a,1),l<o){let R=l*2,P=R+1,q=R+2,I=R+3;s.push(R,q,P,P,q,I)}}let r=new S.BufferGeometry;return r.setAttribute("position",new S.Float32BufferAttribute(t,3)),r.setAttribute("uv",new S.Float32BufferAttribute(e,2)),r.setIndex(s),r.computeVertexNormals(),r}function Xt(u=2.6,c=.58,m=.34,g=32){let o=[],t=[],e=[];for(let r=0;r<=g;r++){let l=r/g,a=Math.sin(l*Math.PI),p=Math.pow(a,.72),d=(l-.5)*u,b=p*m,f=b-c*Math.pow(a,1.15),v=(a-.5)*.16;if(o.push(d,v,f),o.push(d,v,b),t.push(l,0),t.push(l,1),r<g){let y=r*2,M=y+1,E=y+2,R=y+3;e.push(y,E,M,M,E,R)}}let s=new S.BufferGeometry;return s.setAttribute("position",new S.Float32BufferAttribute(o,3)),s.setAttribute("uv",new S.Float32BufferAttribute(t,2)),s.setIndex(e),s.computeVertexNormals(),s}function xa(u=2.6,c=.16,m=.42,g=1,o=22,t=8){let e=[],s=[],r=[];for(let p=0;p<=o;p++){let d=p/o,b=d*u,f=Math.max(.012,c*Math.pow(1-d,1.35)),v=Math.sin(d*Math.PI*2.2+g*3.1)*m*Math.pow(d,.85),y=Math.cos(d*Math.PI*1.8+g*5.7)*m*Math.pow(d,.95),M=Math.pow(Math.max(0,d-.55)/.45,1.6)*m*.65;for(let E=0;E<=t;E++){let R=E/t,P=R*Math.PI*2,q=v+M+Math.cos(P)*f,I=y+Math.sin(P)*f;e.push(q,b,I),s.push(R,d)}}let l=t+1;for(let p=0;p<o;p++)for(let d=0;d<t;d++){let b=p*l+d,f=b+1,v=b+l,y=v+1;r.push(b,v,f,f,v,y)}let a=new S.BufferGeometry;return a.setAttribute("position",new S.Float32BufferAttribute(e,3)),a.setAttribute("uv",new S.Float32BufferAttribute(s,2)),a.setIndex(r),a.computeVertexNormals(),a}function Mt(u=.95,c=2.6,m=12,g=48,o=14){let t=[],e=[],s=[];for(let a=0;a<=o;a++){let p=a/o,d=Math.sin(Math.pow(p,.65)*Math.PI),b=u*(.58+.52*d)*(1-p*.56);for(let f=0;f<=g;f++){let v=f/g,y=v*Math.PI*2,M=Math.abs(Math.sin(y*m*.5)),E=Math.pow(M,2.2),R=Math.pow(Math.abs(Math.sin(y*m+.9)),3)*.35,P=.56+(E*.44+R*.22),q=p*c*P,I=1+p*E*.22,z=Math.max(.06,b*I);t.push(Math.cos(y)*z,q,Math.sin(y)*z),e.push(v,p)}}let r=g+1;for(let a=0;a<o;a++)for(let p=0;p<g;p++){let d=a*r+p,b=d+1,f=d+r,v=f+1;s.push(d,f,b,b,f,v)}let l=new S.BufferGeometry;return l.setAttribute("position",new S.Float32BufferAttribute(t,3)),l.setAttribute("uv",new S.Float32BufferAttribute(e,2)),l.setIndex(s),l.computeVertexNormals(),l}function et(u=.68,c=2.6,m=.35,g=10,o=40,t=12){let e=[],s=[],r=[];for(let p=0;p<=t;p++){let d=p/t,b=u*(.78+d*m+Math.sin(d*Math.PI)*.14);for(let f=0;f<=o;f++){let v=f/o,y=v*Math.PI*2,M=Math.pow(Math.abs(Math.sin(y*g*.5)),1.8),E=.72+.42*Math.abs(Math.cos(y)),R=d*c*(.64+M*.36)*E,P=b*(.9+M*.16*d);e.push(Math.cos(y)*P,R,Math.sin(y)*P),s.push(v,d)}}let l=o+1;for(let p=0;p<t;p++)for(let d=0;d<o;d++){let b=p*l+d,f=b+1,v=b+l,y=v+1;r.push(b,v,f,f,v,y)}let a=new S.BufferGeometry;return a.setAttribute("position",new S.Float32BufferAttribute(e,3)),a.setAttribute("uv",new S.Float32BufferAttribute(s,2)),a.setIndex(r),a.computeVertexNormals(),a}function Ca(u=2.2,c=1.4,m=.62,g=24,o=10){let t=[],e=[],s=[];for(let a=0;a<=o;a++){let p=a/o,d=(p-.5)*2,b=d*(c*.5),f=Math.max(0,1-d*d*.55);for(let v=0;v<=g;v++){let y=v/g,M=(y-.5)*2,E=M*(u*.5),P=(Math.max(0,1-M*M)*.78+f*.22)*m;t.push(E,b,P),e.push(y,p)}}let r=g+1;for(let a=0;a<o;a++)for(let p=0;p<g;p++){let d=a*r+p,b=d+1,f=d+r,v=f+1;s.push(d,b,f,b,v,f)}let l=new S.BufferGeometry;return l.setAttribute("position",new S.Float32BufferAttribute(t,3)),l.setAttribute("uv",new S.Float32BufferAttribute(e,2)),l.setIndex(s),l.computeVertexNormals(),l}function Zt(u=4.2,c=.78,m=11,g=30){let o=[],t=[],e=[];for(let r=0;r<=g;r++){let l=r/g,a=(l-.5)*u,p=Math.sin(l*Math.PI),b=(Math.sin(l*21+m)*.14+Math.cos(l*37+m*1.7)*.08)*p,f=Math.max(.02,c*.5*Math.pow(p,.75)*(.82+.32*Math.abs(Math.sin(l*17+m))));if(o.push(b-f,.03,a),o.push(b,.035,a),o.push(b+f,.03,a),t.push(l,0),t.push(l,.5),t.push(l,1),r<g){let v=r*3,y=v+3;e.push(v,y,v+1,v+1,y,y+1),e.push(v+1,y+1,v+2,v+2,y+1,y+2)}}let s=new S.BufferGeometry;return s.setAttribute("position",new S.Float32BufferAttribute(o,3)),s.setAttribute("uv",new S.Float32BufferAttribute(t,2)),s.setIndex(e),s.computeVertexNormals(),s}function Ra(u=1.05,c=.34,m=2,g=44){let o=[],t=[],e=[];for(let r=0;r<=g;r++){let l=r/g,a=l*Math.PI*2,p=Math.sin(a*m)*.16,d=c*(.55+.45*Math.sin(a*3+.7)),b=Math.max(.12,u-d*.45),f=u+d*.55,v=Math.cos(a),y=Math.sin(a);if(o.push(v*b,p-d*.38,y*b),o.push(v*f,p+d*.38,y*f),t.push(l,0),t.push(l,1),r<g){let M=r*2,E=M+1,R=M+2,P=M+3;e.push(M,R,E,E,R,P)}}let s=new S.BufferGeometry;return s.setAttribute("position",new S.Float32BufferAttribute(o,3)),s.setAttribute("uv",new S.Float32BufferAttribute(t,2)),s.setIndex(e),s.computeVertexNormals(),s}function Kt(u=2.4,c=.28,m=.14){let g=[],o=(v,y,M,E,R,P,q=0,I=1,z=0,B=1)=>{let T=[v,M,P,y,M,P,y,E,P,v,E,P,y,M,R,v,M,R,v,E,R,y,E,R,v,E,P,y,E,P,y,E,R,v,E,R,v,M,R,y,M,R,y,M,P,v,M,P,y,M,P,y,M,R,y,E,R,y,E,P,v,M,R,v,M,P,v,E,P,v,E,R],Y=[],Ue=[];for(let pe=0;pe<6;pe++){Y.push(q,z,I,z,I,B,q,B);let de=pe*4;Ue.push(de,de+1,de+2,de,de+2,de+3)}g.push({pos:T,uv:Y,idx:Ue})},e=[],s=[],r=[];for(let v=0;v<=10;v++){let y=v/10,M=y*u,E=y<.72?1-y*.14:Math.max(.015,.9*(1-(y-.72)/.28)),R=c*E,P=m*E,q=[[R,0],[0,P],[-R,0],[0,-P],[R,0]];for(let I=0;I<5;I++)e.push(q[I][0],q[I][1],M),s.push(I/4,y);if(v<10){let I=v*5,z=(v+1)*5;for(let B=0;B<4;B++)r.push(I+B,z+B,I+B+1,I+B+1,z+B,z+B+1)}}g.push({pos:e,uv:s,idx:r});let l=c*2.55;o(-l,l,-m*.68,m*.68,-.14,.08,.1,.9,.05,.22),o(-c*.28,c*.28,-m*.52,m*.52,-.68,-.14,.2,.8,0,.12),o(-c*.48,c*.48,-m*.78,m*.78,-.84,-.64,.25,.75,0,.08);let a=[],p=[],d=[],b=0;for(let v of g){a.push(...v.pos),p.push(...v.uv);for(let y of v.idx)d.push(y+b);b+=v.pos.length/3}let f=new S.BufferGeometry;return f.setAttribute("position",new S.Float32BufferAttribute(a,3)),f.setAttribute("uv",new S.Float32BufferAttribute(p,2)),f.setIndex(d),f.computeVertexNormals(),f}function ka(u=.28,c=1.85,m=Math.PI*.72,g=32){let o=[],t=[],e=[],s=-m*.5;for(let l=0;l<=g;l++){let a=l/g,p=s+a*m,d=u*(.65+.35*a),b=c*(.72+.28*Math.pow(a,.55)),f=Math.cos(p),v=Math.sin(p),y=Math.sin(a*Math.PI)*.06;if(o.push(f*d,y*.2,v*d),o.push(f*b,y,v*b),t.push(a,0),t.push(a,1),l<g){let M=l*2;e.push(M,M+2,M+1,M+1,M+2,M+3)}}let r=new S.BufferGeometry;return r.setAttribute("position",new S.Float32BufferAttribute(o,3)),r.setAttribute("uv",new S.Float32BufferAttribute(t,2)),r.setIndex(e),r.computeVertexNormals(),r}function tt(u=.14,c=1.65,m=.85,g=.36,o=0,t=44){let e=[],s=[],r=[];for(let a=0;a<=t;a++){let p=a/t,d=o+p*Math.PI*2*m,b=u+(c-u)*Math.pow(p,.82),f=Math.sin(Math.pow(p,.72)*Math.PI)*g,v=Math.max(.02,b-f*.55),y=b+f*.45,M=Math.cos(d),E=Math.sin(d),R=Math.sin(p*Math.PI*2+o)*.06*p;if(e.push(M*v,R-f*.08,E*v),e.push(M*y,R+f*.08,E*y),s.push(p,0),s.push(p,1),a<t){let P=a*2;r.push(P,P+2,P+1,P+1,P+2,P+3)}}let l=new S.BufferGeometry;return l.setAttribute("position",new S.Float32BufferAttribute(e,3)),l.setAttribute("uv",new S.Float32BufferAttribute(s,2)),l.setIndex(r),l.computeVertexNormals(),l}function mt(u,c,m,g,o){let t=u.length;if(t<2)return;let e=new S.Vector3(0,1,0),s=new S.Vector3(1,0,0),r=new S.Vector3,l=new S.Vector3,a=new S.Vector3;for(let p=0;p<2;p++){let d=m.length/3;for(let b=0;b<t;b++){let f=b/(t-1);b<t-1?r.subVectors(u[b+1],u[b]).normalize():r.subVectors(u[b],u[b-1]).normalize();let v=Math.abs(r.dot(e))>.92?s:e;l.crossVectors(r,v).normalize(),a.crossVectors(r,l).normalize();let y=p===0?l:a,M=c*(.28+.72*Math.sin(f*Math.PI*.92+.1)),E=u[b];if(m.push(E.x-y.x*M,E.y-y.y*M,E.z-y.z*M),m.push(E.x+y.x*M,E.y+y.y*M,E.z+y.z*M),g.push(f,0,f,1),b<t-1){let R=d+b*2;o.push(R,R+2,R+1,R+1,R+2,R+3)}}}}function $t(u=1.45,c=12,m=17){let g=[],o=[],t=[],e=r=>{let l=Math.sin(r*127.1+m*311.7)*43758.5453;return l-Math.floor(l)};for(let r=0;r<c;r++){let l=r/c*Math.PI*2+(e(r*3.1)-.5)*.26,a=11,p=[];for(let d=0;d<=a;d++){let f=d/a*(Math.PI*.5),v=d===0||d===a?0:(e(r*19.7+d*7.3)-.5)*.34,y=d===0||d===a?0:(e(r*31.3+d*11.1)-.5)*.14,M=u+y,E=l+v;p.push(new S.Vector3(Math.sin(f)*Math.cos(E)*M,Math.max(.02,Math.cos(f)*M),Math.sin(f)*Math.sin(E)*M))}if(mt(p,.042,g,o,t),r%2===0){let d=Math.floor(a*.42),b=[p[d].clone()],f=e(r*9.3)>.5?1:-1;for(let v=1;v<=4;v++){let y=v/4,M=(.42+y*.42)*Math.PI*.5,E=l+f*y*.52+(e(r*41+v*13.7)-.5)*.16,R=u+(e(r*53+v*5.9)-.5)*.1;b.push(new S.Vector3(Math.sin(M)*Math.cos(E)*R,Math.max(.03,Math.cos(M)*R),Math.sin(M)*Math.sin(E)*R))}mt(b,.026,g,o,t)}}let s=new S.BufferGeometry;return s.setAttribute("position",new S.Float32BufferAttribute(g,3)),s.setAttribute("uv",new S.Float32BufferAttribute(o,2)),s.setIndex(t),s.computeVertexNormals(),s}function Jt(u=2,c=14,m=43){let g=[],o=[],t=[],e=a=>{let p=Math.sin(a*127.1+m*269.5)*43758.5453;return p-Math.floor(p)},s=new S.Vector3(0,1,0),r=new S.Vector3(1,0,0);for(let a=0;a<c;a++){let p=1-(a+.5)/c*2,d=Math.sqrt(Math.max(0,1-p*p)),b=a*2.3999632+(e(a*5.1)-.5)*.55,f=new S.Vector3(Math.cos(b)*d,p+(e(a*7.7)-.5)*.25,Math.sin(b)*d).normalize(),v=Math.abs(f.dot(s))>.9?r:s,y=new S.Vector3().crossVectors(f,v).normalize(),M=new S.Vector3().crossVectors(f,y).normalize(),E=u*(.68+e(a*13.3)*.36),R=9,P=[];for(let q=0;q<=R;q++){let I=q/R,z=q===0?0:Math.sin(I*Math.PI*.85+.15),B=(e(a*29.1+q*7.1)-.5)*.38*z,T=(e(a*37.7+q*11.3)-.5)*.38*z;P.push(f.clone().multiplyScalar(I*E).addScaledVector(y,B).addScaledVector(M,T))}if(mt(P,.045,g,o,t),a%2===0){let I=P[4].clone(),z=f.clone().addScaledVector(y,(e(a*61.1)-.5)*1.15).addScaledVector(M,(e(a*71.3)-.5)*1.15).normalize(),B=[I];for(let T=1;T<=4;T++){let Y=T/4;B.push(I.clone().addScaledVector(z,Y*E*.45).addScaledVector(y,(e(a*83+T*9.1)-.5)*.14))}mt(B,.025,g,o,t)}}let l=new S.BufferGeometry;return l.setAttribute("position",new S.Float32BufferAttribute(g,3)),l.setAttribute("uv",new S.Float32BufferAttribute(o,2)),l.setIndex(t),l.computeVertexNormals(),l}function _e(u=2,c=1.65,m=.5,g=24,o=12){let t=[],e=[],s=[],l=Math.max(0,Math.min(1,m))*Math.PI*.56;for(let d=0;d<=o;d++){let b=d/o,f=(b-.5)*c;for(let v=0;v<=g;v++){let y=v/g,M=y-.5,E=M*u,R=0;if(l>.005){let P=u/l,q=M*l;E=Math.sin(q)*P,R=(Math.cos(q)-1)*P}t.push(E,f,R),e.push(y,b)}}let a=g+1;for(let d=0;d<o;d++)for(let b=0;b<g;b++){let f=d*a+b,v=f+1,y=f+a,M=y+1;s.push(f,v,y,v,M,y)}let p=new S.BufferGeometry;return p.setAttribute("position",new S.Float32BufferAttribute(t,3)),p.setAttribute("uv",new S.Float32BufferAttribute(e,2)),p.setIndex(s),p.computeVertexNormals(),p}function Qt(u=2.4,c=.045,m=10){let g=[],o=[],t=[];for(let s=0;s<2;s++){let r=g.length/3;for(let l=0;l<=m;l++){let a=l/m,p=a*u,d=c*Math.sin(Math.pow(a,.7)*Math.PI);if(s===0?g.push(-d,0,p,d,0,p):g.push(0,-d,p,0,d,p),o.push(a,0,a,1),l<m){let b=r+l*2;t.push(b,b+2,b+1,b+1,b+2,b+3)}}}let e=new S.BufferGeometry;return e.setAttribute("position",new S.Float32BufferAttribute(g,3)),e.setAttribute("uv",new S.Float32BufferAttribute(o,2)),e.setIndex(t),e.computeVertexNormals(),e}function wt(u=1.05,c=.19,m=.14){let g=-u*.34,o=u*.04,t=u*.66,e=[[c,0,o],[c*.45,m,o],[-c*.45,m,o],[-c,0,o],[-c*.45,-m,o],[c*.45,-m,o]],s=[],r=[],l=[],a=0,p=(v,y,M,E,R,P)=>{s.push(...v,...y,...M),r.push(...E,...R,...P),l.push(a,a+1,a+2),a+=3},d=[0,0,t],b=[0,0,g];for(let v=0;v<6;v++){let y=e[v],M=e[(v+1)%6],E=v/6,R=(v+1)/6;p(y,M,d,[E,.38],[R,.38],[(E+R)*.5,1]),p(M,y,b,[R,.38],[E,.38],[(E+R)*.5,0])}let f=new S.BufferGeometry;return f.setAttribute("position",new S.Float32BufferAttribute(s,3)),f.setAttribute("uv",new S.Float32BufferAttribute(r,2)),f.setIndex(l),f.computeVertexNormals(),f}function ea(u=2.4,c=.56,m=13,g=28,o=14){let t=[],e=[],s=[];for(let a=0;a<=o;a++){let p=a/o,d=Math.pow(1-p,1.18),b=Math.sin(p*Math.PI*3.5+m)*.14*Math.sin(p*Math.PI),f=Math.cos(p*Math.PI*2.8+m*1.4)*.11*Math.sin(p*Math.PI);for(let v=0;v<=g;v++){let y=v/g,M=y*Math.PI*2,E=Math.pow(Math.abs(Math.sin(M*3+m*.4+p*1.8)),1.45),R=Math.max(.015,c*d*(.58+.65*E)),P=p*u*(.85+E*.22);t.push(b+Math.cos(M)*R,P,f+Math.sin(M)*R),e.push(y,p)}}let r=g+1;for(let a=0;a<o;a++)for(let p=0;p<g;p++){let d=a*r+p,b=d+1,f=d+r,v=f+1;s.push(d,f,b,b,f,v)}let l=new S.BufferGeometry;return l.setAttribute("position",new S.Float32BufferAttribute(t,3)),l.setAttribute("uv",new S.Float32BufferAttribute(e,2)),l.setIndex(s),l.computeVertexNormals(),l}function ta(u=2.5,c=.28,m=29,g=16){let o=[],t=[],e=[];for(let r=0;r<2;r++){let l=o.length/3,a=r===0?0:Math.PI*.5,p=Math.cos(a),d=Math.sin(a);for(let b=0;b<=g;b++){let f=b/g,v=f*u,y=Math.sin(f*14+m)*.08*Math.sin(f*Math.PI),M=c*(1-f*.45);if(o.push(y-p*M,v,-d*M),o.push(y+p*M,v,d*M),t.push(0,f,1,f),b<g){let E=l+b*2;e.push(E,E+2,E+1,E+1,E+2,E+3)}}}let s=new S.BufferGeometry;return s.setAttribute("position",new S.Float32BufferAttribute(o,3)),s.setAttribute("uv",new S.Float32BufferAttribute(t,2)),s.setIndex(e),s.computeVertexNormals(),s}function Ta(u=1,c=.34,m=.44,g=28,o=22){let t=[],e=[],s=[];for(let a=0;a<=o;a++){let p=a/o,d=p*u,b=1-Math.sin(p*Math.PI)*.24,f=Math.pow(Math.max(0,p-.78)/.22,1.5)*.28+Math.pow(Math.max(0,.14-p)/.14,1.5)*.22,v=(c+(m-c)*p)*b+f,y=Math.sin(p*Math.PI*2)*.13,M=Math.cos(p*Math.PI*1.65)*.09;for(let E=0;E<=g;E++){let R=E/g,P=R*Math.PI*2+p*2.2,q=1+Math.sin(P*4)*.08,I=v*q;t.push(y+Math.cos(P)*I,d,M+Math.sin(P)*I),e.push(R,p)}}let r=g+1;for(let a=0;a<o;a++)for(let p=0;p<g;p++){let d=a*r+p,b=d+1,f=d+r,v=f+1;s.push(d,f,b,b,f,v)}let l=new S.BufferGeometry;return l.setAttribute("position",new S.Float32BufferAttribute(t,3)),l.setAttribute("uv",new S.Float32BufferAttribute(e,2)),l.setIndex(s),l.computeVertexNormals(),l}function aa(u=.22,c=.96,m=.09,g=40){let o=[],t=[],e=[];for(let r=0;r<=g;r++){let l=r/g,a=l*Math.PI*2,p=Math.cos(a),d=Math.sin(a);if(o.push(p*u,0,d*u),o.push(p*c,m,d*c),t.push(l,0),t.push(l,1),r<g){let b=r*2;e.push(b,b+2,b+1,b+1,b+2,b+3)}}let s=new S.BufferGeometry;return s.setAttribute("position",new S.Float32BufferAttribute(o,3)),s.setAttribute("uv",new S.Float32BufferAttribute(t,2)),s.setIndex(e),s.computeVertexNormals(),s}function oa(u=.52,c=1.05,m=1.15,g=12,o=7){let t=[],e=[],s=[],r=0,l=d=>{let b=Math.sin(d*127.1+o*311.7)*43758.5453;return b-Math.floor(b)},a=(d,b,f,v,y,M)=>{t.push(...d,...b,...f),e.push(...v,...y,...M),s.push(r,r+1,r+2),r+=3};for(let d=0;d<g;d++){let b=d/g*Math.PI*2+(l(d*3.1)-.5)*.14,f=Math.cos(b),v=Math.sin(b),y=-v,M=f,E=.62+l(d*7.3)*.68,R=u+l(d*11.7)*.18,P=.11+l(d*13.9)*.08,q=c*(.82+l(d*17.1)*.34),I=[f*R-y*P,0,v*R-M*P],z=[f*R+y*P,0,v*R+M*P],B=[f*(R+.24),0,v*(R+.24)],T=[f*(R-.12),.04,v*(R-.12)],Y=[f*q,m*E,v*q];a(I,z,Y,[0,0],[1,0],[.5,1]),a(z,B,Y,[0,0],[1,0],[.5,1]),a(B,I,Y,[0,0],[1,0],[.5,1]),a(T,I,Y,[.2,0],[.8,0],[.5,1])}let p=new S.BufferGeometry;return p.setAttribute("position",new S.Float32BufferAttribute(t,3)),p.setAttribute("uv",new S.Float32BufferAttribute(e,2)),p.setIndex(s),p.computeVertexNormals(),p}function Et(u,c,m,g,o,t,e=.35){let s=Math.max(1,g),r=Math.min(1,t/.65),l=Math.max(0,Math.min(s-1,Math.floor(r*s))),a=Math.abs(o)%(l+1),p=s===1?.5:a/(s-1),d=e+p*Math.max(.2,m-e);return{x:u[0]+c[0]*d,y:u[1]+c[1]*d,z:u[2]+c[2]*d,activeFrac:p}}function St(u,c,m,g,o=0){let t=Math.max(1,m),e=Math.abs(g)%t,s=e/t*Math.PI*2+o;return{x:u[0]+Math.cos(s)*c,y:u[1],z:u[2]+Math.sin(s)*c,activeFrac:e/t}}function Re(u,c,m,g=.42,o=.52){let t=Math.max(1,m),e=t===1?0:c/(t-1)*g,s=(u-e)/Math.max(.08,o);if(s<=0||s>=1.15)return{active:!1,travel:0,fade:0};let r=Math.min(1,Math.max(0,s)),l=s>.82?Math.max(0,1-(s-.82)/.33):Math.min(1,s*6);return{active:!0,travel:r,fade:l}}function Pa(u,c,m,g,o,t){let e=Math.max(1.5,c),s=Math.min(1,Math.max(0,u)*1.2)*e,r=o&&t==="stop"&&g;return r&&s>=Math.max(.15,m)?{collided:!0,headDist:Math.max(.15,m),moundsVisible:!1,emitAllowed:!1}:r?{collided:!1,headDist:Math.min(m,s),moundsVisible:!0,emitAllowed:!0}:{collided:!1,headDist:s,moundsVisible:!0,emitAllowed:!0}}function xt(u,c,m,g,o,t,e=.04){let s=e;if(t==="none")return s;let r=l=>{for(let a of l)u>=a.minX-.08&&u<=a.maxX+.08&&c>=a.minZ-.08&&c<=a.maxZ+.08&&a.maxY<=m+.25&&a.maxY>s&&(s=a.maxY)};return(t==="both"||t==="blocks")&&r(g),(t==="both"||t==="entities")&&r(o),s}function Ct(u,c,m,g,o,t,e){let s=Math.min(1,Math.max(0,u));if(!(g&&t!=="none"&&o!=="pass")){let f=Math.max(.5,c-m+.8);return{y:c-s*f,impactedNow:!1,bouncing:!1,bouncePhase:0,scaleX:.92,scaleY:1.12}}let l=.6;if(s<l){let f=s/l;return{y:c+(m-c)*f,impactedNow:!1,bouncing:!1,bouncePhase:0,scaleX:1-f*.14,scaleY:.92+f*.28}}let a=(s-l)/(1-l);if(o==="bounce"&&e>.02){let f=Math.sin(a*Math.PI)*.85*e;return{y:m+f,impactedNow:!0,bouncing:!0,bouncePhase:a,scaleX:a<.2?1.24:.92,scaleY:Math.max(.32,1-a*.55)}}let d=a<.25?1.25:Math.max(.08,1.25*(1-(a-.25)/.75)),b=Math.max(.06,(1-a)*.55);return{y:m,impactedNow:!0,bouncing:!1,bouncePhase:a,scaleX:d,scaleY:b}}function Ia(u,c,m,g,o,t,e){let s=Math.min(1,Math.max(0,u)),r=Math.max(.5,c);if(!(o&&t!=="pass"&&ho(t))||!g||m>=r-.02){let b=s>.85?Math.max(.05,1-(s-.85)/.15):Math.min(1,s*8);return{dist:s*r,impacted:!1,bounced:!1,bounceT:0,fadeScale:b}}let a=Math.max(.15,m),p=Math.min(.92,Math.max(.08,a/r));if(s<p)return{dist:s/p*a,impacted:!1,bounced:!1,bounceT:0,fadeScale:Math.min(1,s*8)};let d=(s-p)/Math.max(.08,1-p);return t==="bounce"&&e>.02?{dist:a,impacted:!0,bounced:!0,bounceT:d,fadeScale:d>.78?Math.max(.05,1-(d-.78)/.22):1}:{dist:a,impacted:!0,bounced:!1,bounceT:d,fadeScale:Math.max(.04,1-d)}}function ho(u){return u==="stop"||u==="bounce"}var Ve=120,We=48,at=96,Aa=3,_a={hex_shield_sphere:0,water_sphere:2,fire_sphere:3,wind_sphere:4,earthcrack:5,earth_columns:6,geyser:101,geyser_flames:100,geyser_flames_directional:100,multi_geyser:101,laser_beam:10,concentrated_laser_beam:11,laser_blast:12,laser_sweep:114,circling_trail:13,directional_trail:14,disc_vortex:89,disc_vortex_directional:89,charge_blast:15,blast:16,tornado:17,vortex_spiral:18,spiral:19,hex_shield_panel:20,magic_circle:21,static_magic_circle:43,black_hole_cosmic:22,black_hole_sphere:22,nuke:23,gas:24,cloud:25,cloud_blast:25,lighting_strike:26,lighting_strike_multi:26,spiral_tornado:27,water_splash:28,water_ripple:29,signal_flare:30,signal_wave:30,zigzag_wave:31,gatling_laser:32,gatling_projectile:33,radiation:34,electricity_isolated:35,electric_circuit:36,firebreath:37,flames_ground:38,flames_geyser:39,vulcan_eruption:40,toxic_area:41,fleen:42,meteor:84,meteorites:44,ground_smash:45,aura_blast:47,aura_charge:48,aura_charge_chakra:97,aura_debris:106,aura_eldritch:99,liquid_aura:98,flames_spiral:49,energy_disc:50,earthquake:51,lava_bubbles:52,acid_tornado:53,aura_sphere:54,bullet_row_directional:55,bullet_sparkle:55,burst:55,burrow_dust:115,circuit_break:56,tesla_circuit_directional:56,claw_slash:107,consecutive_punches:57,impact_punch_directional:57,electric_star:58,star_glow:58,white_star:58,explosion_dome:105,fire_column_single:59,fire_columns_directional:59,glass_floor:61,spatial_shift:61,ice_spike_single:62,ice_spikes_circle:62,ice_spikes_directional:62,impact:65,thorus_nuke:69,lava_droplet:64,mega_dash:65,side_dust:65,rain_fireballs:84,rain_ice_shard:66,rain_lava_droplets:66,rain_water:2,sparkle_fuzz:67,sparkles_directional:67,water_run_directional:68,acid_hazard:70,acid_pool:71,acid_puddle:72,acid_splash:73,acid_spread:71,aura_flash:75,aura_nuke:76,blade_vortex:77,burning_tornado:78,crater_nuke:79,debris:80,earth_mine:81,earth_mine_cluster:95,earth_spikes_circle:82,explosion_cluster:83,fireball:84,ice_shard:85,portal:86,ring:87,shift_sphere:88,slash:89,slash_blow:96,slash_rift:102,smoke_trail:90,sparkles:91,straight_nuke:69,teleport:93,warp:94,lighting_sword:108,pulsar_wave:113,saber_slash:112,thunder_blast:110,thunder_dome:109,whirlwind:103,whoosh:111,whoosh_multi:111,wind_blow:104,ice_shard_shot:85,debris_rock:116,lighting_bolt:117,magma_sphere:119,tornado_pole:118,frozen_tornado:118,magma_ring:120,warp_wave:94,cylinder_glow:94,shift_ring:121,shift_spikes:122},ne=new n.Vector3,Ga=new n.Vector3,Ha=new n.Vector3,Rt=new n.Vector3,sa=new n.Vector3(0,0,1),le=new n.Quaternion,Ba=new n.Quaternion,kt=new n.Vector3,ke=new n.Vector3,Me=new n.Euler,Te=new n.Matrix4,ot=new n.Color;function be(u,c,m,g,o){let t=[];for(let r=0;r<=48;r++){let l=r/48,a=l*Math.PI*2*u,p=c+(m-c)*l;t.push(new n.Vector3(Math.cos(a)*p,l*g,Math.sin(a)*p))}let s=new n.CatmullRomCurve3(t);return new n.TubeGeometry(s,52,o,6,!1)}function po(u,c,m,g){let o=(u*9301+49297)%233280,t=()=>(o=(o*9301+49297)%233280,o/233280),e=t()*Math.PI*2,s=Math.cos(e),r=Math.sin(e),l=[];for(let a=0;a<=c;a++){let p=a/c,d=(a%2===0?1:-1)*g*(.5+t()*.7),b=(t()-.5)*g*.7;l.push(new n.Vector3(s*p*m+-r*d,b,r*p*m+s*d))}return l}var st=class{constructor(c){H(this,"rootGroup",new n.Group);H(this,"currentOrigin",new n.Vector3(0,1.5,0));H(this,"effectGroup",new n.Group);H(this,"bounceGroup",new n.Group);H(this,"impactGroup",new n.Group);H(this,"primaryMat");H(this,"ringMat");H(this,"darkRoleMat");H(this,"crownRoleMat");H(this,"earthColMats",[]);H(this,"voidMat");H(this,"goldRingMat");H(this,"coreMat");H(this,"impactMat");H(this,"currentPuffStyle","cel_billow");H(this,"puffGeoCache",{});H(this,"firePuffGeo");H(this,"smokePuffGeo");H(this,"firePuffMat");H(this,"smokePuffMat");H(this,"fireMetaAttr");H(this,"smokeMetaAttr");H(this,"firePuffMesh");H(this,"smokePuffMesh");H(this,"firePuffs",[]);H(this,"smokePuffs",[]);H(this,"sparkGeo");H(this,"sparkMat");H(this,"sparkMetaAttr");H(this,"sparkMesh");H(this,"sparks",[]);H(this,"flashGeo");H(this,"flashMat");H(this,"flashMesh");H(this,"decalGeo");H(this,"decalMat");H(this,"decalMesh");H(this,"currentDebrisStyle","pixel_cubes");H(this,"debrisGeoCache",{});H(this,"debrisGeo");H(this,"debrisMat");H(this,"debrisMesh");H(this,"debris",[]);H(this,"currentArchetype",null);H(this,"elapsed",0);H(this,"cycleTime",0);H(this,"impactCooldown",0);H(this,"vulcanCooldown",0);H(this,"burstSpawned",!1);H(this,"peakFired",!1);H(this,"startFired",!1);H(this,"endFired",!1);H(this,"lastCycleResetRequested",!1);H(this,"cycleId",0);H(this,"puffBurstPlays",0);H(this,"rngState",48271);H(this,"lastTeslaTurb",-1);H(this,"lastTeslaDistort",-1);H(this,"prevOrigin",new n.Vector3(0,1.5,0));H(this,"originSpeed",0);H(this,"hasPrevOrigin",!1);H(this,"acidHazardReactivePulse",0);H(this,"iceShardImpacted",Array.from({length:12},()=>!1));H(this,"rainDropletImpacted",Array.from({length:24},()=>!1));H(this,"meteoriteImpacted",Array.from({length:8},()=>!1));H(this,"lastPanelShieldKey","");H(this,"panelShieldMeshes",null);H(this,"chunkPhysics",[]);H(this,"animatedParts",[]);H(this,"beamMeshes",[]);H(this,"beamSegmentPool",[]);H(this,"fleenCurve",null);H(this,"cachedPrimaryHex","");H(this,"cachedSecondaryHex","");H(this,"cachedAccentHex","");H(this,"cachedPrimaryColor",new n.Color("#38bdf8"));H(this,"cachedSecondaryColor",new n.Color("#1d4ed8"));H(this,"cachedAccentColor",new n.Color("#e0f2fe"));H(this,"warmupProxyGroup");this.primaryMat=Pe({subRole:0}),this.ringMat=Pe({blendMode:"add",subRole:1}),this.darkRoleMat=Pe({blendMode:"translucent",subRole:4}),this.crownRoleMat=Pe({blendMode:"add",subRole:2}),this.earthColMats=Array.from({length:5},()=>Pe({blendMode:"alpha_cutout",subRole:0})),this.voidMat=new n.MeshBasicMaterial({color:197382,transparent:!0,opacity:1,depthWrite:!0,toneMapped:!1}),this.goldRingMat=Pe({blendMode:"add",subRole:3}),this.coreMat=new n.MeshBasicMaterial({color:16777215,transparent:!0,opacity:.85,blending:n.AdditiveBlending,depthWrite:!1,toneMapped:!1}),this.impactMat=new n.MeshBasicMaterial({color:16777215,transparent:!0,opacity:.9,blending:n.AdditiveBlending,side:n.DoubleSide,depthWrite:!1,toneMapped:!1});let m=Je("cel_billow"),g=Je("cel_billow");this.firePuffGeo=m,this.smokePuffGeo=g,this.puffGeoCache.cel_billow={fire:m,smoke:g},this.fireMetaAttr=new n.InstancedBufferAttribute(new Float32Array(We*4),4),this.fireMetaAttr.setUsage(n.DynamicDrawUsage),this.firePuffGeo.setAttribute("aPuffMeta",this.fireMetaAttr),this.smokeMetaAttr=new n.InstancedBufferAttribute(new Float32Array(We*4),4),this.smokeMetaAttr.setUsage(n.DynamicDrawUsage),this.smokePuffGeo.setAttribute("aPuffMeta",this.smokeMetaAttr),this.firePuffMat=Xe("fire"),this.smokePuffMat=Xe("smoke"),this.firePuffMesh=new n.InstancedMesh(this.firePuffGeo,this.firePuffMat,We),this.firePuffMesh.frustumCulled=!1,this.firePuffMesh.count=0,this.smokePuffMesh=new n.InstancedMesh(this.smokePuffGeo,this.smokePuffMat,We),this.smokePuffMesh.frustumCulled=!1,this.smokePuffMesh.count=0;for(let s=0;s<We;s++){let r=s*73%97/97;this.firePuffs.push({active:!1,x:0,y:0,z:0,vx:0,vy:0,vz:0,baseScale:.7,age:0,life:.8,seed:r,heat:1,rx:s*.6,ry:s*.9}),this.smokePuffs.push({active:!1,x:0,y:0,z:0,vx:0,vy:0,vz:0,baseScale:.9,age:0,life:1.5,seed:(r+.37)%1,heat:.8,rx:s*.4,ry:s*.7})}this.sparkGeo=new n.BoxGeometry(.055,.055,.72),this.sparkMetaAttr=new n.InstancedBufferAttribute(new Float32Array(at*4),4),this.sparkMetaAttr.setUsage(n.DynamicDrawUsage),this.sparkGeo.setAttribute("aPuffMeta",this.sparkMetaAttr),this.sparkMat=Xe("spark"),this.sparkMesh=new n.InstancedMesh(this.sparkGeo,this.sparkMat,at),this.sparkMesh.frustumCulled=!1,this.sparkMesh.count=0;for(let s=0;s<at;s++)this.sparks.push({active:!1,x:0,y:0,z:0,vx:0,vy:0,vz:0,age:0,life:.6,length:1});this.flashGeo=new n.SphereGeometry(1.15,16,12),this.flashMat=new n.MeshBasicMaterial({color:16777215,transparent:!0,opacity:0,blending:n.AdditiveBlending,depthWrite:!1,toneMapped:!1}),this.flashMesh=new n.Mesh(this.flashGeo,this.flashMat),this.flashMesh.visible=!1,this.decalGeo=new n.PlaneGeometry(3.6,3.6),this.decalGeo.rotateX(-Math.PI/2);let o=this.decalGeo.attributes.position.count;this.decalGeo.setAttribute("aPuffMeta",new n.BufferAttribute(new Float32Array(o*4),4)),this.decalMat=Xe("decal"),this.decalMesh=new n.Mesh(this.decalGeo,this.decalMat),this.decalMesh.visible=!1,this.debrisGeo=Lt("pixel_cubes"),this.debrisGeoCache.pixel_cubes=this.debrisGeo,this.debrisMat=new n.MeshBasicMaterial({color:16777215,transparent:!0,opacity:.9,toneMapped:!1}),this.debrisMesh=new n.InstancedMesh(this.debrisGeo,this.debrisMat,Ve),this.debrisMesh.frustumCulled=!1,this.debrisMesh.count=0;for(let s=0;s<Ve;s++)this.debris.push({x:0,y:0,z:0,vx:0,vy:0,vz:0,rx:s*.5,ry:s*.8,scale:.7+s*37%10*.06,age:s/Ve*2,life:1.4+s*19%10*.12,phase:s*2.39996%(Math.PI*2)});for(let s=0;s<Aa;s++){let r=new n.Group,l=new n.CylinderGeometry(.28,.28,1,14,1,!0);l.rotateX(Math.PI/2),l.translate(0,0,.5);let a=new n.Mesh(l,this.primaryMat),p=new n.CylinderGeometry(.11,.11,1,10,1,!1);p.rotateX(Math.PI/2),p.translate(0,0,.5);let d=new n.Mesh(p,this.coreMat);r.add(a,d),r.visible=!1,this.bounceGroup.add(r),this.beamSegmentPool.push({group:r,outer:a,inner:d})}let t=new n.PlaneGeometry(.9,.9);for(let s=0;s<3;s++){let r=new n.Mesh(t,this.impactMat);r.rotation.y=s*Math.PI/3,r.rotation.x=s===2?Math.PI/2:0,this.impactGroup.add(r)}this.impactGroup.visible=!1,this.rootGroup.add(this.decalMesh),this.rootGroup.add(this.effectGroup),this.rootGroup.add(this.bounceGroup),this.rootGroup.add(this.impactGroup),this.rootGroup.add(this.smokePuffMesh),this.rootGroup.add(this.firePuffMesh),this.rootGroup.add(this.sparkMesh),this.rootGroup.add(this.flashMesh),this.rootGroup.add(this.debrisMesh);let e=new n.BoxGeometry(.01,.01,.01);this.warmupProxyGroup=new n.Group,this.warmupProxyGroup.visible=!1;for(let s of[this.primaryMat,this.ringMat,this.darkRoleMat,this.goldRingMat]){let r=new n.Mesh(e,s);r.position.set(0,-100,0),this.warmupProxyGroup.add(r)}this.rootGroup.add(this.warmupProxyGroup),c.add(this.rootGroup),this.rebuildArchetype("hex_shield_sphere")}prepareWarmupVisible(){let c=this.firePuffMesh.count,m=this.smokePuffMesh.count,g=this.sparkMesh.count,o=this.debrisMesh.count,t=this.flashMesh.visible,e=this.decalMesh.visible,s=this.warmupProxyGroup.visible;return this.firePuffMesh.count=Math.max(1,c),this.smokePuffMesh.count=Math.max(1,m),this.sparkMesh.count=Math.max(1,g),this.debrisMesh.count=Math.max(1,o),this.flashMesh.visible=!0,this.decalMesh.visible=!0,this.warmupProxyGroup.visible=!0,()=>{this.firePuffMesh.count=c,this.smokePuffMesh.count=m,this.sparkMesh.count=g,this.debrisMesh.count=o,this.flashMesh.visible=t,this.decalMesh.visible=e,this.warmupProxyGroup.visible=s}}rand(){return this.rngState=this.rngState*1664525+1013904223>>>0,this.rngState/4294967296}initChunkPhysics(c,m,g,o,t=.28){this.chunkPhysics=[];for(let e=0;e<c;e++){let s=e/Math.max(1,c)*Math.PI*2+(this.rand()-.5)*.45,r=m*(.55+this.rand()*.85),l=g+this.rand()*(o-g);this.chunkPhysics.push({x:Math.cos(s)*(.1+this.rand()*.16),y:t+e%3*.08,z:Math.sin(s)*(.1+this.rand()*.16),vx:Math.cos(s)*r,vy:l,vz:Math.sin(s)*r,rx:this.rand()*Math.PI*2,ry:this.rand()*Math.PI*2,vrx:(this.rand()-.5)*8.5,vry:(this.rand()-.5)*8.5,grounded:!1})}}resetCycle(){this.cycleTime=0,this.puffBurstPlays=0,this.cycleId+=1,this.impactCooldown=0,this.vulcanCooldown=0,this.peakFired=!1,this.startFired=!1,this.endFired=!1,this.burstSpawned=!1,this.lastCycleResetRequested=!0,this.hasPrevOrigin=!1,this.originSpeed=0,this.acidHazardReactivePulse=0,this.iceShardImpacted.fill(!1),this.rainDropletImpacted.fill(!1),this.currentArchetype==="debris"?this.initChunkPhysics(14,2.2,2.8,5.2,.35):this.currentArchetype==="debris_rock"?this.initChunkPhysics(16,2.35,2.5,4.9,.28):this.currentArchetype==="aura_debris"?this.initChunkPhysics(14,1.35,.55,1.45,.2):this.currentArchetype==="earth_mine_cluster"?this.initChunkPhysics(18,3.1,2.6,5.8,.45):this.chunkPhysics=[],this.effectGroup.visible=!0;for(let c of this.firePuffs)c.active=!1,c.age=0;for(let c of this.smokePuffs)c.active=!1,c.age=0;for(let c of this.sparks)c.active=!1,c.age=0;for(let c of this.debris)c.age=c.life+1;this.firePuffMesh.count=0,this.smokePuffMesh.count=0,this.sparkMesh.count=0,this.debrisMesh.count=0}getCycleId(){return this.cycleId}clearEffectGroup(){for(this.animatedParts=[],this.beamMeshes=[],this.fleenCurve=null,this.panelShieldMeshes=null,this.lastPanelShieldKey="",this.meteoriteImpacted.fill(!1);this.effectGroup.children.length>0;){let c=this.effectGroup.children[0];this.effectGroup.remove(c),c.traverse(m=>{m.geometry&&m.geometry.dispose()})}}rebuildArchetype(c){this.clearEffectGroup(),this.currentArchetype=c;let m=_a[c]??0,g=Dt(m),o=()=>`blockstorm-vfx-arch-${m}`;for(let t of[this.primaryMat,this.ringMat,this.darkRoleMat,this.crownRoleMat,this.goldRingMat,...this.earthColMats])t.fragmentShader!==g&&(t.fragmentShader=g,t.customProgramCacheKey=o,t.needsUpdate=!0);switch(c){case"hex_shield_sphere":{let t=new n.Mesh(new n.SphereGeometry(1,28,22),this.primaryMat),e=new n.Mesh(new n.SphereGeometry(.93,20,14),this.ringMat),s=new n.Mesh(new n.TorusGeometry(1.03,.025,6,36),this.ringMat);s.rotation.x=Math.PI/2,this.effectGroup.add(t,e,s),this.animatedParts.push({mesh:s,kind:"spinY",index:0}),this.animatedParts.push({mesh:e,kind:"spinSlow",index:1});break}case"hex_shield_panel":{let r=new n.Mesh(_e(2,1.45,.5,24,12),this.primaryMat),l=new n.Mesh(_e(2+.04,.065,.5,24,1),this.ringMat);l.position.y=1.45*.5;let a=new n.Mesh(_e(2+.04,.065,.5,24,1),this.ringMat);a.position.y=-1.45*.5;let p=new n.Mesh(new n.BoxGeometry(.065,1.45+.06,.04),this.ringMat),d=new n.Mesh(new n.BoxGeometry(.065,1.45+.06,.04),this.ringMat);p.position.set(-2*.5,0,0),d.position.set(2*.5,0,0);let b=new n.Mesh(new n.TorusGeometry(.42,.022,6,6),this.ringMat);b.position.z=.06,this.panelShieldMeshes={panel:r,topRim:l,bottomRim:a,leftRim:p,rightRim:d,centerHex:b},this.lastPanelShieldKey="",this.effectGroup.add(r,l,a,p,d,b),this.animatedParts.push({mesh:b,kind:"spinZ",index:0});break}case"water_sphere":case"fire_sphere":{let t=new n.Mesh(new n.SphereGeometry(1,26,20),this.primaryMat),e=new n.Mesh(new n.SphereGeometry(.58,16,12),this.coreMat),s=new n.Mesh(new n.TorusGeometry(1.16,.045,6,32),this.ringMat);s.rotation.x=Math.PI*.38;let r=new n.Mesh(new n.TorusGeometry(1.22,.035,6,32),this.ringMat);r.rotation.y=Math.PI*.42,r.rotation.x=-Math.PI*.25,this.effectGroup.add(t,e,s,r),this.animatedParts.push({mesh:s,kind:"orbitRing",index:0},{mesh:r,kind:"orbitRing",index:1},{mesh:e,kind:"pulseCore",index:2});break}case"wind_sphere":{let t=new n.Mesh(new n.SphereGeometry(.35,14,10),this.coreMat);this.effectGroup.add(t),this.animatedParts.push({mesh:t,kind:"pulseCore",index:0});for(let e=0;e<4;e++){let s=new n.Mesh(new n.TorusGeometry(.92+e*.08,.045,6,28,Math.PI*1.35),e%2===0?this.primaryMat:this.ringMat);s.rotation.set(e*Math.PI/2.5,e*.8,e*Math.PI/3),this.effectGroup.add(s),this.animatedParts.push({mesh:s,kind:"orbitRing",index:e+1})}break}case"black_hole_cosmic":{let t=new n.Mesh(new n.SphereGeometry(.68,24,18),this.voidMat),e=new n.Mesh(new n.SphereGeometry(.86,24,18),this.primaryMat),s=new n.Mesh(new n.RingGeometry(.88,1.85,40),this.goldRingMat);s.rotation.x=-Math.PI*.42,s.rotation.y=.25;let r=new n.Mesh(new n.TorusGeometry(1.38,.045,8,42),this.goldRingMat);r.rotation.x=Math.PI*.08,s.add(r),this.effectGroup.add(t,e,s),this.animatedParts.push({mesh:s,kind:"spinZ",index:0});break}case"black_hole_sphere":{let t=new n.Mesh(new n.SphereGeometry(.78,26,20),this.voidMat),e=new n.Mesh(new n.SphereGeometry(1.06,26,20),this.primaryMat);this.effectGroup.add(t,e),this.animatedParts.push({mesh:e,kind:"pulseCore",index:0});break}case"nuke":{let t=new n.Mesh(new n.CylinderGeometry(.26,.48,2.2,16,4,!0),this.primaryMat);t.position.y=1.1;let e=new n.Mesh(new n.SphereGeometry(1.18,24,16),this.primaryMat);e.scale.set(1.22,.68,1.22),e.position.y=2.35;let s=new n.Mesh(new n.TorusGeometry(1.15,.14,8,28),this.ringMat);s.rotation.x=Math.PI/2,s.position.y=2.05;let r=new n.Mesh(new n.RingGeometry(.7,1.65,32),this.ringMat);r.rotation.x=-Math.PI/2,r.position.y=.04,this.effectGroup.add(t,e,s,r),this.animatedParts.push({mesh:r,kind:"blastRing",index:0},{mesh:e,kind:"nukeCap",index:1},{mesh:s,kind:"spinY",index:2});break}case"gas":case"cloud":case"cloud_blast":{let t=c==="cloud_blast"?7:c==="cloud"?5:4;for(let e=0;e<t;e++){let s=e/t*Math.PI*2,r=e===0?.95:.65,l=new n.Mesh(new n.SphereGeometry(r,18,14),e%2===0?this.primaryMat:this.ringMat);l.scale.y=c==="cloud"?.56:.78,e>0&&l.position.set(Math.cos(s)*.72,e%2*.18,Math.sin(s)*.72),this.effectGroup.add(l),this.animatedParts.push({mesh:l,kind:"floatSlow",index:e})}break}case"toxic_area":{let t=new n.Mesh(new n.CircleGeometry(1.45,28),this.primaryMat);t.rotation.x=-Math.PI/2,t.position.y=.03;let e=new n.Mesh(new n.CylinderGeometry(1.4,1.4,.8,22,1,!0),this.ringMat);e.position.y=.42,this.effectGroup.add(t,e),this.animatedParts.push({mesh:e,kind:"spinYReverse",index:0});break}case"lighting_strike":{let t=new n.Mesh($e(4.6,.62,.095,5,101),this.primaryMat),e=new n.Mesh($e(4.6,.62,.045,5,101),this.coreMat),s=new n.Mesh(new n.RingGeometry(.18,1.05,24),this.ringMat);s.rotation.x=-Math.PI/2,s.position.y=.03,this.effectGroup.add(t,e,s),this.animatedParts.push({mesh:s,kind:"blastRing",index:0},{mesh:t,kind:"spinSlow",index:1});break}case"lighting_strike_multi":{let t=[[0,0],[-1.2,-.8],[1.1,-.7],[-.7,1.2],[1,.9]];for(let e=0;e<5;e++){let[s,r]=t[e],l=101+e*37,a=new n.Group;a.position.set(s,0,r);let p=new n.Mesh($e(4.6,.56,.085,4,l),this.primaryMat),d=new n.Mesh($e(4.6,.56,.04,4,l),this.coreMat),b=new n.Mesh(new n.RingGeometry(.15,.82,20),this.ringMat);b.rotation.x=-Math.PI/2,b.position.y=.03,a.add(p,d,b),a.visible=!1,this.effectGroup.add(a),this.animatedParts.push({mesh:a,kind:"lightningMultiStrike",index:e},{mesh:b,kind:"lightningMultiRing",index:e})}break}case"earthcrack":{let t=new n.Mesh(new n.PlaneGeometry(2.4,2.4),this.primaryMat);t.rotation.x=-Math.PI/2,this.effectGroup.add(t);for(let e=0;e<6;e++){let s=e/6*Math.PI*2+.3,r=.35+e%3*.28,l=new n.Mesh(new n.ConeGeometry(.18,.72,5),this.ringMat);l.position.set(Math.cos(s)*r,.25,Math.sin(s)*r),l.rotation.z=Math.cos(s)*.35,l.rotation.x=-Math.sin(s)*.35,this.effectGroup.add(l),this.animatedParts.push({mesh:l,kind:"rockSpike",index:e})}break}case"earth_columns":{for(let t=0;t<5;t++){let e=1.1*Math.pow(1.25,t),s=new n.CylinderGeometry(.24,.36,e,6);s.translate(0,e*.5,0);let r=new n.Mesh(s,this.earthColMats[t]||this.primaryMat);r.position.set(t%2===0?.14:-.14,0,.7+t*1.05),r.rotation.x=.12,this.effectGroup.add(r),this.animatedParts.push({mesh:r,kind:"earthPillar",index:t})}break}case"water_splash":{let t=new n.Mesh(new n.RingGeometry(.3,1.38,28),this.ringMat);t.rotation.x=-Math.PI/2,t.position.y=.03;let e=new n.Mesh(qe(.28,1.15,1.2,9),this.primaryMat),s=new n.Mesh(qe(.16,.78,1.48,7),this.ringMat);s.rotation.y=.35,this.effectGroup.add(t,e,s),this.animatedParts.push({mesh:t,kind:"blastRing",index:0},{mesh:e,kind:"waterSplashCrownRise",index:1},{mesh:s,kind:"waterSplashCrownRise",index:2});for(let r=0;r<14;r++){let l=.055+r%4*.028,a=new n.Mesh(new n.SphereGeometry(l,10,8),this.crownRoleMat);this.effectGroup.add(a),this.animatedParts.push({mesh:a,kind:"waterSplashBubble",index:r})}break}case"water_ripple":{let t=new n.Mesh(new n.PlaneGeometry(2.8,2.8),this.primaryMat);t.rotation.x=-Math.PI/2,t.position.y=.03,this.effectGroup.add(t);break}case"geyser":{let t=new n.Mesh(new n.TorusGeometry(.56,.14,8,28),this.ringMat);t.rotation.x=Math.PI/2,t.position.y=.08;let e=new n.CylinderGeometry(.24,.38,1,20,10,!0);e.translate(0,.5,0);let s=new n.Mesh(e,this.primaryMat),r=new n.CylinderGeometry(.46,.32,.96,24,10,!0);r.translate(0,.48,0);let l=new n.Mesh(r,this.ringMat),a=new n.Mesh(qe(.45,1.08,.42,10),this.crownRoleMat);a.position.y=.86,this.effectGroup.add(t,s,l,a),this.animatedParts.push({mesh:s,kind:"geyserColumn",index:0},{mesh:l,kind:"geyserColumn",index:1},{mesh:a,kind:"geyserCrownDissolveUp",index:2},{mesh:t,kind:"blastRing",index:3});break}case"geyser_flames":{let t=new n.Mesh(et(.62,1,.42,12,42,14),this.primaryMat),e=new n.Mesh(et(.36,1.05,.16,8,32,12),this.primaryMat);e.rotation.y=.45;let s=new n.Mesh(ye(.95,.68,.22,.85),this.primaryMat);s.position.set(-.42,.02,0),s.rotation.z=.22;let r=new n.Mesh(ye(.95,.68,.22,.85),this.primaryMat);r.position.set(.42,.02,0),r.rotation.z=-.22,this.effectGroup.add(t,e,s,r),this.animatedParts.push({mesh:t,kind:"geyserFlamesErupt",index:0},{mesh:e,kind:"geyserFlamesErupt",index:1},{mesh:s,kind:"geyserFlamesFlank",index:0},{mesh:r,kind:"geyserFlamesFlank",index:1});break}case"geyser_flames_directional":{for(let t=0;t<5;t++){let e=new n.Group,s=new n.Mesh(et(.42,1.45,.28,10,28,10),this.primaryMat),r=new n.Mesh(et(.24,1.55,.12,8,22,9),this.primaryMat);r.rotation.y=.45;let l=new n.Mesh(ye(1.15,.52,.16,.85),this.primaryMat);l.position.set(-.28,.02,0),l.rotation.z=.22;let a=new n.Mesh(ye(1.15,.52,.16,.85),this.primaryMat);a.position.set(.28,.02,0),a.rotation.z=-.22,e.add(s,r,l,a),e.position.set(0,0,.45+t*1.2),this.effectGroup.add(e),this.animatedParts.push({mesh:e,kind:"geyserFlamesRow",index:t})}break}case"flames_geyser":{let t=new n.Mesh(new n.RingGeometry(.18,.96,24),this.ringMat);t.rotation.x=-Math.PI/2,t.position.y=.03;let e=new n.Mesh(Ne(.95,.28,.1,18,10),this.ringMat);this.effectGroup.add(t,e),this.animatedParts.push({mesh:t,kind:"blastRing",index:0},{mesh:e,kind:"geyserSplitFlame",index:0});for(let s=0;s<10;s++){let r=s<4,l=r?4:6,p=(r?s:s-4)/l*Math.PI*2+(r?.35:0),d=r?.22:.44,b=new n.Mesh(ye(r?1:.88+s%2*.14,r?.56:.48,.22,.85),r?this.ringMat:this.primaryMat);b.position.set(Math.cos(p)*d,.02,Math.sin(p)*d),b.rotation.y=-p,b.rotation.z=r?.08:-.22,this.effectGroup.add(b),this.animatedParts.push({mesh:b,kind:"geyserSplitFlame",index:s+1})}for(let s=0;s<4;s++){let r=new n.Mesh(ie(.16,.08,.05),this.ringMat);r.position.set(Math.cos(s*1.6)*.35,.4,Math.sin(s*1.6)*.35),this.effectGroup.add(r),this.animatedParts.push({mesh:r,kind:"geyserEmberFleck",index:s})}break}case"multi_geyser":{for(let t=0;t<5;t++){let e=new n.Group,s=new n.Mesh(new n.TorusGeometry(.28,.065,6,18),this.ringMat);s.rotation.x=Math.PI/2,s.position.y=.04;let r=new n.CylinderGeometry(.12,.2,1,14,6,!0);r.translate(0,.5,0);let l=new n.Mesh(r,this.primaryMat),a=new n.CylinderGeometry(.24,.16,.96,16,6,!0);a.translate(0,.48,0);let p=new n.Mesh(a,this.ringMat),d=new n.Mesh(qe(.24,.54,.28,8),this.crownRoleMat);d.position.y=.88,e.add(s,l,p,d),e.position.set(0,0,.45+t*.95),this.effectGroup.add(e),this.animatedParts.push({mesh:e,kind:"multiGeyser",index:t})}break}case"flames_ground":{let t=new n.Mesh(new n.CircleGeometry(1.42,24),this.ringMat);t.rotation.x=-Math.PI/2,t.position.y=.03,this.effectGroup.add(t);for(let e=0;e<14;e++){let s=e/14*Math.PI*2+e%3*.22,r=.22+e%3*.36,l=.75+e%4*.22,a=new n.Mesh(ye(l,.36-e%3*.05,.22,.65+e%2*.4),e%2===0?this.primaryMat:this.ringMat);a.position.set(Math.cos(s)*r,.03,Math.sin(s)*r),a.rotation.y=-s+.3,a.rotation.z=(e%2===0?1:-1)*.14,this.effectGroup.add(a),this.animatedParts.push({mesh:a,kind:"geyserColumn",index:e})}break}case"vulcan_eruption":{let t=new n.Mesh(new n.CylinderGeometry(.35,.95,.65,12,1,!1),this.primaryMat);t.position.y=.32,this.effectGroup.add(t);for(let e=0;e<8;e++){let s=e/8*Math.PI*2,r=new n.Group;for(let l=0;l<3;l++){let a=.13-l*.02,p=new n.Mesh(re(a,0,.36,17+e*5+l),this.ringMat);p.position.set((l+1)*.08,.38+l*.48,(l-1)*.05),r.add(p)}r.position.set(Math.cos(s)*.18,.35,Math.sin(s)*.18),this.effectGroup.add(r),this.animatedParts.push({mesh:r,kind:"geyserColumn",index:e})}break}case"firebreath":{let t=new n.Mesh(se(1,.12,.72,.32,6,1.4,28,20),this.primaryMat),e=new n.Mesh(se(.94,.07,.42,.25,5,-1.6,20,16),this.ringMat);this.effectGroup.add(t,e),this.beamMeshes.push(t,e);break}case"gatling_laser":{for(let t=0;t<4;t++){let e=t/4*Math.PI*2,s=Math.cos(e)*.3,r=Math.sin(e)*.3,l=new n.Mesh(new n.SphereGeometry(.065,10,8),this.coreMat);l.position.set(s,r,0);let a=new n.Mesh(se(1,.055,.115,.18,4,2,14,10),t%2===0?this.primaryMat:this.ringMat);a.position.set(s,r,0),this.effectGroup.add(l,a),this.beamMeshes.push(a),this.animatedParts.push({mesh:l,kind:"gatlingMuzzle",index:t})}break}case"gatling_projectile":{for(let t=0;t<4;t++){let e=t/4*Math.PI*2,s=Math.cos(e)*.3,r=Math.sin(e)*.3,l=new n.Mesh(new n.SphereGeometry(.065,10,8),this.coreMat);l.position.set(s,r,0);let a=new n.Group,p=new n.Mesh(new n.OctahedronGeometry(.09,0),this.coreMat);p.scale.set(.85,.85,2.4);let d=se(.95,.01,.085,.22,4,1.5,10,8);d.translate(0,0,-.95);let b=new n.Mesh(d,t%2===0?this.primaryMat:this.ringMat);a.add(p,b),a.position.set(s,r,0),this.effectGroup.add(l,a),this.animatedParts.push({mesh:l,kind:"gatlingMuzzle",index:t},{mesh:a,kind:"gatlingBolt",index:t})}break}case"laser_blast":{let t=new n.Mesh(se(1,.16,.56,.36,7,1.6,28,18),this.primaryMat),e=new n.Mesh(se(.96,.24,.68,.42,5,-1.2,24,14),this.ringMat),s=new n.Mesh(se(1,.06,.18,.16,4,2,14,10),this.coreMat);this.effectGroup.add(t,e,s),this.beamMeshes.push(t,e,s);break}case"electric_circuit":{let t=new n.Mesh(Ae(55),this.primaryMat),e=new n.Mesh(Ae(55),this.coreMat);e.scale.set(.45,.45,1),this.effectGroup.add(t,e),this.beamMeshes.push(t,e);break}case"laser_beam":case"concentrated_laser_beam":{let t=new n.CylinderGeometry(.28,.28,1,16,1,!0);t.rotateX(Math.PI/2),t.translate(0,0,.5);let e=new n.Mesh(t,this.primaryMat),s=new n.CylinderGeometry(.11,.11,1,12,1,!1);s.rotateX(Math.PI/2),s.translate(0,0,.5);let r=new n.Mesh(s,this.coreMat);this.effectGroup.add(e,r),this.beamMeshes.push(e,r);break}case"circling_trail":{let t=new n.Group,e=new n.Mesh(me(1.14,Math.PI*1.48,.015,.36,.09,3,46),this.primaryMat),s=new n.Mesh(me(.86,Math.PI*1.15,.01,.22,.06,4,38),this.ringMat);s.rotation.y=.4;let r=new n.Mesh(new n.SphereGeometry(.11,12,10),this.coreMat);r.position.set(1.14,0,0),t.add(e,s,r),this.effectGroup.add(t),this.animatedParts.push({mesh:t,kind:"orbitDraw",index:0});break}case"directional_trail":{let t=new n.Mesh(new n.SphereGeometry(.14,12,10),this.coreMat),e=new n.Mesh(se(4.2,.04,.28,.24,5,1.3,20,18),this.primaryMat),s=new n.Mesh(se(4,.02,.42,.3,4,-1.1,16,14),this.ringMat);this.effectGroup.add(t,e,s),this.animatedParts.push({mesh:t,kind:"pulseCore",index:0});break}case"signal_flare":{for(let t=0;t<5;t++){let e=new n.Mesh(new n.TorusGeometry(.72,.048,8,32),t%2===0?this.primaryMat:this.ringMat);e.position.z=t*.7,this.effectGroup.add(e),this.animatedParts.push({mesh:e,kind:"signalFlareEven",index:t})}break}case"signal_wave":{for(let t=0;t<4;t++){let e=new n.Mesh(new n.TorusGeometry(.45+t*.22,.045,6,28),this.primaryMat);e.position.z=t*.7,this.effectGroup.add(e),this.animatedParts.push({mesh:e,kind:"signalPulse",index:t})}break}case"wind_blow":{for(let t=0;t<3;t++){let e=new n.Mesh(Ca(2.1-t*.25,1.35-t*.16,.65,24,10),t===0?this.primaryMat:this.ringMat);e.position.z=t*.55,this.effectGroup.add(e),this.animatedParts.push({mesh:e,kind:"windBlowAdvance",index:t})}break}case"whirlwind":{[{r:.62,w:.28,y:.24,tiltX:.22,tiltZ:-.18},{r:.92,w:.34,y:.52,tiltX:-.24,tiltZ:.2},{r:1.18,w:.38,y:.84,tiltX:.18,tiltZ:.24},{r:.96,w:.3,y:1.14,tiltX:-.2,tiltZ:-.22},{r:.7,w:.24,y:1.42,tiltX:.16,tiltZ:.15}].forEach((e,s)=>{let r=new n.Mesh(Ra(e.r,e.w,2+s%2,44),s%2===0?this.primaryMat:this.ringMat);r.position.y=e.y,r.rotation.set(e.tiltX,s*1.1,e.tiltZ),this.effectGroup.add(r),this.animatedParts.push({mesh:r,kind:"whirlwindBand",index:s})});break}case"aura_charge_chakra":{let t=new n.Mesh(Mt(.96,1,12,48,14),this.primaryMat),e=new n.Mesh(Mt(.68,.92,10,40,12),this.primaryMat);e.rotation.y=Math.PI/10;let s=new n.Mesh(Mt(1.12,1.06,14,48,12),this.primaryMat);s.rotation.y=Math.PI/7,this.effectGroup.add(t,e,s),this.animatedParts.push({mesh:t,kind:"chakraMantlePulse",index:0},{mesh:e,kind:"chakraMantlePulse",index:1},{mesh:s,kind:"chakraMantlePulse",index:2});break}case"liquid_aura":{let t=new n.Mesh(xe(.92,.58,8,36,12),this.primaryMat),e=new n.Mesh(xe(.6,.52,6,30,10),this.primaryMat);e.rotation.y=.7,this.effectGroup.add(t,e),this.animatedParts.push({mesh:t,kind:"shadowVeilRise",index:0},{mesh:e,kind:"shadowVeilRise",index:1});for(let s=0;s<6;s++){let r=new n.Mesh(vt(.54+s%3*.14,Math.PI*.62,.16+s%2*.06,.55+s%3*.18,22),this.ringMat);r.rotation.y=s/6*Math.PI*2+s%2*.3,r.rotation.z=(s%2===0?1:-1)*.18,this.effectGroup.add(r),this.animatedParts.push({mesh:r,kind:"liquidAuraArc",index:s})}for(let s=0;s<10;s++){let r=new n.Mesh(yt(.08+s%3*.035,.24+s%3*.09,10,8),this.ringMat);r.rotation.x=Math.PI,this.effectGroup.add(r),this.animatedParts.push({mesh:r,kind:"liquidAuraDrop",index:s})}break}case"aura_eldritch":{let t=new n.Mesh(new n.CircleGeometry(1.38,44),this.ringMat);t.rotation.x=-Math.PI/2,t.position.y=.03,this.effectGroup.add(t);for(let e=0;e<7;e++){let s=e/7*Math.PI*2+e%2*.22,r=.36+e%3*.24,l=.78+e%3*.18,a=new n.Mesh(xa(l,.14+e%2*.04,.34+e%3*.08,e+1,22,8),this.primaryMat);a.position.set(Math.cos(s)*r,.02,Math.sin(s)*r),a.rotation.y=-s,this.effectGroup.add(a),this.animatedParts.push({mesh:a,kind:"eldritchTentacle",index:e})}break}case"explosion_dome":{let t=new n.Mesh(new n.SphereGeometry(1.15,28,16,0,Math.PI*2,0,Math.PI*.52),this.primaryMat),e=new n.Mesh(new n.SphereGeometry(.82,22,14,0,Math.PI*2,0,Math.PI*.52),this.ringMat),s=new n.Mesh(new n.TorusGeometry(1.12,.08,8,40),this.ringMat);s.rotation.x=Math.PI/2,s.position.y=.06,this.effectGroup.add(t,e,s),this.animatedParts.push({mesh:t,kind:"explosionDomeExpand",index:0},{mesh:e,kind:"explosionDomeExpand",index:1},{mesh:s,kind:"thorusGroundRing",index:0});break}case"disc_vortex":case"disc_vortex_directional":{let t=new n.Group,e=[{rx:.08,rz:-.14,r:1.25,span:Math.PI*1.45,w:.44},{rx:-.28,rz:.24,r:1.05,span:Math.PI*1.28,w:.36},{rx:.34,rz:.18,r:.85,span:Math.PI*1.15,w:.28},{rx:-.16,rz:-.32,r:1.38,span:Math.PI*.95,w:.24}];e.forEach((r,l)=>{let a=new n.Mesh(me(r.r,r.span,.02,r.w,.04,3,42),l%2===0?this.primaryMat:this.ringMat);a.rotation.set(r.rx,l/e.length*Math.PI*2,r.rz),t.add(a),this.animatedParts.push({mesh:a,kind:"discVortexRibbon",index:l})});let s=new n.Mesh(new n.TorusGeometry(.46,.06,8,28),this.ringMat);s.rotation.x=Math.PI/2,t.add(s),this.effectGroup.add(t),c==="disc_vortex_directional"&&this.animatedParts.push({mesh:t,kind:"slashRiftAdvance",index:0});break}case"zigzag_wave":{let t=[];t.push(new n.Vector3(0,0,0));let e=14;for(let a=1;a<e;a++){let p=a/e,d=Math.sin(p*Math.PI)*.75,b=(Math.sin(a*3.7)>0?1:-1)*(.28+.42*Math.abs(Math.sin(a*2.1)))*d,f=(Math.cos(a*2.9)>0?1:-1)*(.28+.42*Math.abs(Math.cos(a*1.7)))*d;t.push(new n.Vector3(b,f,p*8))}t.push(new n.Vector3(0,0,8));let s=new n.CatmullRomCurve3(t),r=new n.TubeGeometry(s,52,.08,6,!1),l=new n.Mesh(r,this.primaryMat);this.effectGroup.add(l),this.beamMeshes.push(l);break}case"fleen":{let t=po(77,14,2.8,.48);this.fleenCurve=new n.CatmullRomCurve3(t,!1,"catmullrom",.15);let e=new n.Mesh(new n.TubeGeometry(this.fleenCurve,64,.035,6,!1),this.primaryMat),s=new n.Mesh(new n.SphereGeometry(.09,10,8),this.coreMat);this.effectGroup.add(e,s),this.animatedParts.push({mesh:s,kind:"fleenDot",index:0});break}case"radiation":{let t=new n.Mesh(new n.RingGeometry(.45,.56,32),this.primaryMat);t.rotation.x=-Math.PI/2;let e=new n.Mesh(new n.RingGeometry(.82,.94,32),this.ringMat);e.rotation.x=-Math.PI/2;let s=new n.Mesh(new n.RingGeometry(.62,.72,32),this.ringMat);s.rotation.x=Math.PI*.15;let r=new n.Mesh(new n.SphereGeometry(1,22,16),this.ringMat);this.effectGroup.add(t,e,s,r),this.animatedParts.push({mesh:t,kind:"radiationPulseRing",index:0},{mesh:e,kind:"radiationPulseRing",index:1},{mesh:s,kind:"radiationPulseRing",index:2},{mesh:r,kind:"pulseCore",index:3});break}case"electricity_isolated":{let t=new n.Mesh(new n.SphereGeometry(.48,16,12),this.coreMat),e=new n.Mesh(new n.SphereGeometry(.84,20,14),this.primaryMat),s=new n.Mesh(ft(.96,7,.04,77),this.primaryMat),r=new n.Mesh(ft(1.14,5,.03,123),this.ringMat);this.effectGroup.add(t,e,s,r),this.animatedParts.push({mesh:t,kind:"pulseCore",index:0},{mesh:s,kind:"orbitRing",index:1},{mesh:r,kind:"orbitRing",index:2});break}case"charge_blast":{let t=new n.Mesh(new n.SphereGeometry(.55,18,14),this.coreMat),e=new n.Mesh(new n.SphereGeometry(.95,22,16),this.primaryMat),s=new n.Mesh(new n.TorusGeometry(1.15,.04,6,28),this.ringMat),r=new n.Mesh(new n.TorusGeometry(1.3,.035,6,28),this.ringMat);r.rotation.y=Math.PI/2,this.effectGroup.add(t,e,s,r),this.animatedParts.push({mesh:t,kind:"chargeCore",index:0},{mesh:e,kind:"chargeAura",index:1},{mesh:s,kind:"orbitRing",index:2},{mesh:r,kind:"orbitRing",index:3});break}case"blast":{let t=new n.Mesh(new n.SphereGeometry(.88,22,14,0,Math.PI*2,0,Math.PI*.55),this.primaryMat),e=new n.Mesh(new n.RingGeometry(.65,1.15,28),this.ringMat);e.rotation.x=-Math.PI/2,e.position.y=.03,this.effectGroup.add(t,e),this.animatedParts.push({mesh:e,kind:"blastRing",index:0});break}case"magic_circle":{let t=new n.Mesh(new n.PlaneGeometry(2.4,2.4),this.primaryMat);t.rotation.x=-Math.PI/2;let e=new n.Mesh(new n.RingGeometry(.75,.92,24),this.ringMat);e.rotation.x=-Math.PI/2,e.position.y=.35,this.effectGroup.add(t,e),this.animatedParts.push({mesh:t,kind:"spinY",index:0},{mesh:e,kind:"spinYReverse",index:1});break}case"static_magic_circle":{let t=new n.Mesh(new n.PlaneGeometry(2.6,2.6),this.primaryMat);t.rotation.x=-Math.PI/2,t.position.y=.03,this.effectGroup.add(t);break}case"meteor":{let t=new n.Group,e=new n.Mesh(new n.SphereGeometry(.42,18,14),this.coreMat),s=new n.Mesh(new n.SphereGeometry(.66,22,16),this.primaryMat),r=new n.Mesh(re(.56,1,.24,17),this.ringMat);t.add(e,s,r);let l=new n.Group,a=se(2.4,.62,.06,.28,6,1.8,22,14),p=new n.Mesh(a,this.ringMat),d=new n.Mesh(se(1.75,.36,.04,.18,5,-1.4,16,10),this.primaryMat);l.add(p,d),l.visible=!1,this.effectGroup.add(t,l),this.animatedParts.push({mesh:t,kind:"meteorFloat",index:0},{mesh:l,kind:"meteorWindTrail",index:0});break}case"meteorites":{let t=[[0,0,0],[-1.3,0,-1],[1.4,0,-.7],[-.9,0,1.2],[1.2,0,1],[-1.7,0,.2],[1.8,0,.3],[.2,0,1.5]];this.meteoriteImpacted.fill(!1);for(let e=0;e<8;e++){let[s,r,l]=t[e],a=new n.Group,p=new n.Mesh(re(.3,1,.36,30+e*11),this.primaryMat),d=se(1.3,.28,.05,.28,5,1.4,14,10);d.rotateX(-Math.PI/2);let b=new n.Mesh(d,this.ringMat);b.position.y=.1,a.add(p,b),a.position.set(s,r,l),a.userData.baseXZ=[s,l],this.effectGroup.add(a),this.animatedParts.push({mesh:a,kind:"meteoriteFrag",index:e})}break}case"ground_smash":{let t=new n.Mesh(re(.68,1,.38,43),this.primaryMat),e=new n.Mesh(new n.RingGeometry(.35,1.75,32),this.ringMat);e.rotation.x=-Math.PI/2,e.position.y=.03,this.effectGroup.add(t,e),this.animatedParts.push({mesh:t,kind:"groundSmashAscent",index:0},{mesh:e,kind:"blastRing",index:1});break}case"tornado":{let t=new n.Mesh(new n.CylinderGeometry(1.05,.22,1,20,8,!0),this.primaryMat);t.position.y=.5;let e=new n.Mesh(new n.CylinderGeometry(.55,.12,.95,16,6,!0),this.ringMat);e.position.y=.48,this.effectGroup.add(t,e),this.animatedParts.push({mesh:t,kind:"spinY",index:0},{mesh:e,kind:"spinYReverse",index:1});break}case"vortex_spiral":{let t=new n.Mesh(be(2.8,.14,.92,1,.052),this.primaryMat),e=new n.Mesh(be(2.8,.14,.92,1,.038),this.ringMat);e.rotation.y=Math.PI,this.effectGroup.add(t,e),this.animatedParts.push({mesh:t,kind:"spinY",index:0},{mesh:e,kind:"spinY",index:1});break}case"spiral_tornado":{let t=se(1,.2,1.08,.24,5,2.4,24,18);t.rotateX(-Math.PI/2);let e=new n.Mesh(t,this.primaryMat),s=new n.Mesh(be(3.6,.18,1.18,1,.068),this.primaryMat),r=new n.Mesh(be(3.6,.18,1.18,1,.05),this.ringMat);r.rotation.y=Math.PI*.66;let l=new n.Mesh(be(3.6,.18,1.18,1,.042),this.ringMat);l.rotation.y=Math.PI*1.33,this.effectGroup.add(e,s,r,l),this.animatedParts.push({mesh:e,kind:"spinYReverse",index:0},{mesh:s,kind:"spinY",index:1},{mesh:r,kind:"spinY",index:2},{mesh:l,kind:"spinY",index:3});break}case"spiral":{let t=new n.Mesh(be(3.2,.2,1.1,1,.055),this.primaryMat),e=new n.Mesh(be(3.2,.2,1.1,1,.04),this.ringMat);e.rotation.y=Math.PI,this.effectGroup.add(t,e),this.animatedParts.push({mesh:t,kind:"spinY",index:0},{mesh:e,kind:"spinY",index:1});break}case"aura_blast":{let t=new n.Mesh(new n.RingGeometry(.35,1.55,32),this.ringMat);t.rotation.x=-Math.PI/2,t.position.y=.03,this.effectGroup.add(t),this.animatedParts.push({mesh:t,kind:"blastRing",index:0});for(let r=0;r<4;r++){let l=r/4*Math.PI*2+.4,a=new n.Mesh(new n.IcosahedronGeometry(r===0?.56:.42,2),r%2===0?this.primaryMat:this.ringMat);a.position.set(r===0?0:Math.cos(l)*.38,.38+r%2*.16,r===0?0:Math.sin(l)*.38),this.effectGroup.add(a),this.animatedParts.push({mesh:a,kind:"auraBlastCore",index:r})}for(let r=0;r<8;r++){let l=r/8*Math.PI*2,a=.55+r%2*.22,p=new n.Mesh(new n.IcosahedronGeometry(.46+r%3*.09,2),this.darkRoleMat);p.position.set(Math.cos(l)*a,.25+r*3%4*.14,Math.sin(l)*a),this.effectGroup.add(p),this.animatedParts.push({mesh:p,kind:"auraBlastSmoke",index:r})}let e=new n.Mesh(new n.TorusGeometry(1.22,.045,6,36),this.ringMat);e.position.y=.44,e.rotation.set(Math.PI*.38,.2,.15);let s=new n.Mesh(new n.TorusGeometry(.98,.036,6,32),this.ringMat);s.position.y=.44,s.rotation.set(-Math.PI*.32,-.35,.6),this.effectGroup.add(e,s),this.animatedParts.push({mesh:e,kind:"auraBlastRing",index:0},{mesh:s,kind:"auraBlastRing",index:1});break}case"aura_charge":{let t=new n.Mesh(new n.RingGeometry(.62,1.05,32),this.ringMat);t.rotation.x=-Math.PI/2,t.position.y=.03;let e=new n.Mesh(xe(1,.78,.44,15,56,14),this.primaryMat),s=new n.Mesh(xe(.84,.6,.32,12,44,12),this.ringMat);s.rotation.y=.24;let r=new n.Mesh(xe(.66,.4,.18,9,36,10),this.ringMat);r.rotation.y=-.32;let l=new n.Mesh(new n.SphereGeometry(.28,14,10),this.coreMat);l.position.y=.34,this.effectGroup.add(t,e,s,r,l),this.animatedParts.push({mesh:t,kind:"auraChargeGroundRing",index:0},{mesh:e,kind:"auraChargeShell",index:0},{mesh:s,kind:"auraChargeShell",index:1},{mesh:r,kind:"auraChargeShell",index:2},{mesh:l,kind:"pulseCore",index:3});break}case"flames_spiral":{let t=new n.Mesh(be(3.2,.25,.98,1,.075),this.primaryMat),e=new n.Mesh(be(3.2,.25,.98,1,.055),this.ringMat);e.rotation.y=Math.PI*2/3;let s=new n.Mesh(be(3.2,.25,.98,1,.048),this.primaryMat);s.rotation.y=Math.PI*4/3,this.effectGroup.add(t,e,s),this.animatedParts.push({mesh:t,kind:"spinY",index:0},{mesh:e,kind:"spinY",index:1},{mesh:s,kind:"spinY",index:2});for(let r=0;r<6;r++){let l=r/6*Math.PI*2,a=new n.Mesh(ye(.55,.34,.22,.8),r%2===0?this.primaryMat:this.ringMat);a.position.set(Math.cos(l)*.38,.02,Math.sin(l)*.38),a.rotation.y=-l,this.effectGroup.add(a),this.animatedParts.push({mesh:a,kind:"geyserColumn",index:r+3})}break}case"energy_disc":{let t=new n.Mesh(new n.SphereGeometry(.26,14,10),this.coreMat),e=new n.Mesh(qt(.24,1.15,12,.28,60),this.primaryMat),s=new n.Mesh(qt(.3,.82,8,.18,48),this.ringMat);s.rotation.x=.08,this.effectGroup.add(t,e,s),this.animatedParts.push({mesh:t,kind:"pulseCore",index:0},{mesh:e,kind:"spinY",index:1},{mesh:s,kind:"spinYReverse",index:2});break}case"earthquake":{let t=new n.PlaneGeometry(1,.92,28,4);t.rotateX(-Math.PI/2),t.rotateY(-Math.PI/2),t.translate(0,.035,.5);let e=new n.Mesh(t,this.ringMat);this.effectGroup.add(e),this.animatedParts.push({mesh:e,kind:"earthquakeFissureAdvance",index:0});for(let s=0;s<10;s++){let r=new n.Mesh(re(.18+s%3*.06,1,.44,41+s*7),this.primaryMat);r.rotation.set((s%3-1)*.35,s*1.1,(s%2===0?1:-1)*.28),this.effectGroup.add(r),this.animatedParts.push({mesh:r,kind:"earthquakeRockAlongPath",index:s})}break}case"lava_bubbles":{let t=new n.Mesh(new n.CircleGeometry(1.45,28),this.primaryMat);t.rotation.x=-Math.PI/2,t.position.y=.02,this.effectGroup.add(t);for(let e=0;e<8;e++){let s=e/8*Math.PI*2+e*.35,r=.25+e%3*.36,l=new n.Group,a=new n.Mesh(new n.SphereGeometry(.24,14,10,0,Math.PI*2,0,Math.PI*.68),e%2===0?this.primaryMat:this.ringMat),p=new n.Mesh(new n.RingGeometry(.22,.36,16),this.ringMat);p.rotation.x=-Math.PI/2,p.position.y=.02,l.add(a,p),l.position.set(Math.cos(s)*r,.03,Math.sin(s)*r),this.effectGroup.add(l),this.animatedParts.push({mesh:l,kind:"lavaBubble",index:e})}break}case"acid_tornado":{for(let e=0;e<4;e++){let s=new n.Mesh(Sa(.24+e*.05,.92+e*.12,.98,1.65+e%2*.35,.18+e%2*.06,52),e%2===0?this.primaryMat:this.ringMat);s.rotation.y=e/4*Math.PI*2,this.effectGroup.add(s),this.animatedParts.push({mesh:s,kind:"acidFluidCoil",index:e})}for(let e=0;e<6;e++){let s=e/5,r=new n.Mesh(vt(.42+s*.62,Math.PI*.65,.14+s*.08,.16,20),e%2===0?this.ringMat:this.primaryMat);r.position.y=.08+s*.82,r.rotation.y=e*1.15,this.effectGroup.add(r),this.animatedParts.push({mesh:r,kind:"acidTornadoBand",index:e})}let t=new n.Mesh(gt(.88,36),this.ringMat);t.position.y=.02,this.effectGroup.add(t),this.animatedParts.push({mesh:t,kind:"spinY",index:0});break}case"aura_sphere":{let t=new n.Mesh(new n.RingGeometry(.55,1.32,32),this.ringMat);t.rotation.x=-Math.PI/2,t.position.y=-.45;let e=new n.Mesh(new n.SphereGeometry(.58,16,12),this.coreMat),s=new n.Mesh(new n.SphereGeometry(1.02,28,20),this.primaryMat);this.effectGroup.add(t,e,s),this.animatedParts.push({mesh:t,kind:"auraSphereGroundRing",index:0},{mesh:e,kind:"auraSphereCore",index:0},{mesh:s,kind:"auraSphereCore",index:1});for(let r=0;r<8;r++){let l=new n.Mesh(me(1.04+r%3*.14,Math.PI*(1.05+r%2*.3),.02,.24+r%2*.08,.04,2,28),this.ringMat);l.position.y=(r-3.5)/3.5*.42,l.rotation.set((r%3-1)*.24,r/8*Math.PI*2,(r%2-.5)*.28),this.effectGroup.add(l),this.animatedParts.push({mesh:l,kind:"auraSphereWind",index:r})}break}case"bullet_row_directional":{for(let t=0;t<6;t++){let e=new n.Group,s=new n.Mesh(Vt(.58,8,41+t*11),this.darkRoleMat);s.rotation.x=-Math.PI/2,s.position.y=.02;let r=new n.Mesh(Ce(2.05,.28,5,16,10),this.primaryMat);r.rotation.x=-Math.PI/2;let l=new n.Mesh(Ce(1.65,.14,4,12,8),this.ringMat);l.rotation.x=-Math.PI/2,e.add(s,r,l);for(let a=0;a<3;a++){let p=new n.Mesh(ie(.2,.08,.05),this.ringMat),d=a/3*Math.PI*2+t*.9;p.position.set(Math.cos(d)*.2,.48+a*.34,Math.sin(d)*.2),e.add(p)}e.position.z=.4+t*1.4,this.effectGroup.add(e),this.animatedParts.push({mesh:e,kind:"bulletRowSparkle",index:t})}break}case"bullet_sparkle":{let t=new n.Mesh(Vt(.75,9,41),this.darkRoleMat),e=new n.Mesh(Ce(2.35,.28,5,20,12),this.primaryMat),s=new n.Mesh(Ce(1.85,.12,4,14,10),this.ringMat);this.effectGroup.add(t,e,s),this.animatedParts.push({mesh:t,kind:"bulletCrackBase",index:0},{mesh:e,kind:"bulletSparklePlume",index:0},{mesh:s,kind:"bulletSparklePlume",index:1});for(let r=0;r<5;r++){let l=new n.Mesh(ie(.22,.08,.05),this.ringMat);this.effectGroup.add(l),this.animatedParts.push({mesh:l,kind:"bulletCinder",index:r})}break}case"burst":{let t=new n.Mesh(Le(.85,.72,12,32,10),this.primaryMat);t.position.z=.05;let e=new n.Mesh(new n.RingGeometry(.32,.78,24),this.ringMat);e.position.z=.15,this.effectGroup.add(t,e),this.animatedParts.push({mesh:t,kind:"burstOriginFlare",index:0},{mesh:e,kind:"burstOriginFlare",index:1});for(let s=0;s<5;s++){let r=new n.Group,l=new n.Mesh(new n.OctahedronGeometry(.16,0),this.coreMat);l.scale.set(.85,.85,2.6);let a=Ce(1.6,.19,4,14,10);a.rotateY(Math.PI);let p=new n.Mesh(a,s%2===0?this.primaryMat:this.ringMat);r.add(l,p),this.effectGroup.add(r),this.animatedParts.push({mesh:r,kind:"burstProjectile",index:s})}break}case"circuit_break":{let t=new n.Mesh(Nt(2.6,1.55,3,.085,33),this.primaryMat),e=new n.Mesh(Nt(2.6,1.55,2,.04,77),this.ringMat);this.effectGroup.add(t,e),this.animatedParts.push({mesh:t,kind:"circuitArchRise",index:0},{mesh:e,kind:"circuitArchRise",index:1});for(let s=0;s<2;s++){let r=new n.Mesh(Wt(.65,.44,6,17+s*23),this.ringMat);r.position.set(s===0?-1.24:1.24,.06,0),r.rotation.x=-Math.PI*.42,this.effectGroup.add(r),this.animatedParts.push({mesh:r,kind:"circuitBaseSpark",index:s})}break}case"tesla_circuit_directional":{let t=new n.Mesh(Ae(88,.24,12),this.primaryMat),e=new n.Mesh(Ae(88,.16,12),this.coreMat);e.scale.set(.45,.45,1),this.lastTeslaTurb=-1,this.lastTeslaDistort=-1,this.effectGroup.add(t,e),this.beamMeshes.push(t,e);break}case"consecutive_punches":{for(let t=0;t<7;t++){let e=new n.Group,s=new n.Mesh(Qe(1.3,.46,8,28,12),t%2===0?this.primaryMat:this.ringMat),r=new n.Mesh(Qe(1.05,.28,6,20,10),this.ringMat),l=new n.Mesh(Ce(1.15,.085,4,12,8),this.ringMat);l.position.z=-.35,e.add(s,r,l),this.effectGroup.add(e),this.animatedParts.push({mesh:e,kind:"punchFlurry",index:t})}break}case"impact_punch_directional":{let t=new n.Mesh(Qe(2.35,.92,10,36,14),this.primaryMat),e=new n.Mesh(Qe(1.85,.62,8,28,12),this.ringMat),s=new n.Mesh(new n.RingGeometry(.55,1.38,32),this.ringMat);s.position.z=.45,this.effectGroup.add(t,e,s),this.animatedParts.push({mesh:t,kind:"heavyPunch",index:0},{mesh:e,kind:"heavyPunch",index:1},{mesh:s,kind:"heavyPunchRing",index:2});break}case"electric_star":{let t=new n.Mesh(ge(8,.35,1.25,.16),this.primaryMat),e=new n.Mesh(ft(1.3,6,.04,73),this.ringMat),s=new n.Mesh(new n.SphereGeometry(.25,12,10),this.coreMat);this.effectGroup.add(t,e,s),this.animatedParts.push({mesh:t,kind:"spinZ",index:0},{mesh:e,kind:"orbitRing",index:1},{mesh:s,kind:"pulseCore",index:2});break}case"star_glow":{let t=new n.Mesh(Ea(1.75,.32),this.ringMat),e=new n.Mesh(ge(4,.08,1.35,.1),this.primaryMat),s=new n.Mesh(new n.SphereGeometry(.24,14,10),this.coreMat);this.effectGroup.add(t,e,s),this.animatedParts.push({mesh:t,kind:"starGlowOnce",index:0},{mesh:e,kind:"starGlowOnce",index:1},{mesh:s,kind:"starGlowOnce",index:2});break}case"white_star":{let t=new n.Mesh(ge(4,.24,1.2,.14),this.primaryMat),e=new n.Mesh(new n.SphereGeometry(.28,14,10),this.coreMat);this.effectGroup.add(t,e),this.animatedParts.push({mesh:t,kind:"starPulse",index:0});break}case"fire_column_single":{let t=new n.Mesh(Ne(1,.62,.15,28,14),this.primaryMat),e=new n.Mesh(Ne(.95,.38,.09,20,12),this.ringMat),s=new n.Mesh(new n.RingGeometry(.32,1.02,28),this.ringMat);s.rotation.x=-Math.PI/2,s.position.y=.03,this.effectGroup.add(t,e,s),this.animatedParts.push({mesh:t,kind:"fireColumnStatic",index:0},{mesh:e,kind:"fireColumnStatic",index:1},{mesh:s,kind:"fireColumnBaseRing",index:2});for(let r=0;r<4;r++){let l=r/4*Math.PI*2,a=new n.Mesh(ye(.92,.38,.12,.9),this.ringMat);a.position.set(Math.cos(l)*.3,.02,Math.sin(l)*.3),a.rotation.y=-l,this.effectGroup.add(a),this.animatedParts.push({mesh:a,kind:"fireColumnStatic",index:r+3})}break}case"fire_columns_directional":{for(let t=0;t<5;t++){let e=new n.Group,s=new n.Mesh(Ne(2.35,.42+t*.025,.13,22,12),this.primaryMat),r=new n.Mesh(Ne(2.2,.25+t*.015,.08,16,10),this.ringMat),l=new n.Mesh(new n.RingGeometry(.24,.74,20),this.ringMat);l.rotation.x=-Math.PI/2,l.position.y=.03,e.add(s,r,l),e.position.z=.5+t*1.4,this.effectGroup.add(e),this.animatedParts.push({mesh:e,kind:"fireColumnRow",index:t})}break}case"spatial_shift":{for(let t=0;t<18;t++){let e=t*2.39996,s=.28+Math.sqrt((t+.5)/18)*1.95,r=new n.Mesh(ie(.54+t%4*.16,.28+t%3*.1,.07),t%3===0?this.ringMat:this.primaryMat);r.position.set(Math.cos(e)*s,(t%5-2)*.24,Math.sin(e)*s),r.rotation.set((t%3-1)*.35,-e+.5,(t%4-1.5)*.28),this.effectGroup.add(r),this.animatedParts.push({mesh:r,kind:"spatialShardScatter",index:t})}break}case"glass_floor":{let t=new n.Mesh(new n.RingGeometry(.35,1.95,32),this.ringMat);t.rotation.x=-Math.PI/2,t.position.y=.03,this.effectGroup.add(t),this.animatedParts.push({mesh:t,kind:"blastRing",index:0});for(let e=0;e<12;e++){let s=e/12*Math.PI*2+e%3*.18,r=.48+e%3*.45,l=new n.Mesh(ie(.68+e%3*.22,.36+e%2*.14,.09),e%3===0?this.ringMat:this.primaryMat);l.position.set(Math.cos(s)*r,.06,Math.sin(s)*r),l.rotation.y=-s+.4,this.effectGroup.add(l),this.animatedParts.push({mesh:l,kind:"glassShard",index:e})}break}case"ice_spike_single":{let t=new n.Group,e=new n.Mesh(ve(1,.44,6),this.primaryMat),s=new n.Mesh(ve(.62,.24,5),this.ringMat);s.position.set(-.24,0,.14),s.rotation.z=.28;let r=new n.Mesh(ve(.54,.22,5),this.primaryMat);r.position.set(.24,0,-.12),r.rotation.z=-.32,t.add(e,s,r);let l=new n.Mesh(new n.RingGeometry(.3,1.1,24),this.ringMat);l.rotation.x=-Math.PI/2,l.position.y=.03,this.effectGroup.add(t,l),this.animatedParts.push({mesh:t,kind:"iceSpireGrow",index:0});break}case"ice_spikes_circle":{let t=new n.Mesh(new n.RingGeometry(.46,.78,28),this.ringMat);t.rotation.x=-Math.PI/2,t.position.y=.03,this.effectGroup.add(t),this.animatedParts.push({mesh:t,kind:"blastRing",index:0});for(let e=0;e<8;e++){let s=e/8*Math.PI*2,r=.68,l=new n.Group,a=new n.Mesh(ve(.62+e%2*.16,.24,5),e%2===0?this.primaryMat:this.ringMat),p=new n.Mesh(ve(.38,.14,5),this.ringMat);p.position.set(.11,0,.07),p.rotation.z=-.32,l.add(a,p),l.position.set(Math.cos(s)*r,.02,Math.sin(s)*r),l.rotation.y=-s,l.rotation.z=-.22,this.effectGroup.add(l),this.animatedParts.push({mesh:l,kind:"iceSpireGrow",index:e})}break}case"ice_spikes_directional":{for(let t=0;t<6;t++){let e=new n.Group,s=new n.Mesh(ve(1.6+t*.24,.36,5),t%2===0?this.primaryMat:this.ringMat),r=new n.Mesh(ve(.95+t*.12,.2,5),this.ringMat);r.position.set(t%2===0?.22:-.22,0,.08),r.rotation.z=t%2===0?-.28:.28,e.add(s,r),e.position.set((t%2-.5)*.35,.02,.5+t*1.2),e.rotation.x=.2,this.effectGroup.add(e),this.animatedParts.push({mesh:e,kind:"iceSpireRowGrow",index:t})}break}case"impact":{let t=new n.Mesh(Le(1.9,1.28,14,48,14),this.primaryMat),e=new n.Mesh(Le(1.4,.78,10,32,10),this.ringMat),s=new n.Mesh(bt(.48,1.48,18,19),this.ringMat);s.position.z=1.15,this.effectGroup.add(t,e,s),this.animatedParts.push({mesh:t,kind:"megaDashShell",index:0},{mesh:e,kind:"megaDashShell",index:1},{mesh:s,kind:"impactBurstRing",index:0});for(let r=0;r<8;r++){let l=r/8*Math.PI*2+.18,a=new n.Mesh(new n.ConeGeometry(.05,.78,4),this.ringMat);a.rotation.z=l-Math.PI/2,a.position.set(Math.cos(l)*.85,Math.sin(l)*.85,.9),this.effectGroup.add(a),this.animatedParts.push({mesh:a,kind:"impactSpeedRay",index:r})}break}case"straight_nuke":{let t=new n.Mesh(new n.IcosahedronGeometry(.76,2),this.ringMat);t.position.y=1.12;let e=new n.Mesh(new n.TorusGeometry(1.12,.05,6,32),this.ringMat);e.position.y=1.12,e.rotation.x=Math.PI/2;let s=new n.Mesh(new n.TorusGeometry(1.65,.065,8,40),this.ringMat);s.rotation.x=Math.PI/2,s.position.y=1.06;let r=new n.Mesh(new n.CylinderGeometry(.42,.26,.98,16,4,!0),this.primaryMat);r.position.y=.52,this.effectGroup.add(t,e,s,r),this.animatedParts.push({mesh:t,kind:"thorusOrb",index:0},{mesh:e,kind:"thorusOrb",index:1},{mesh:s,kind:"thorusGroundRing",index:0},{mesh:r,kind:"thorusStem",index:0});let l=[1.48,1.24,.95,.65];for(let a=0;a<4;a++){let p=l[a],d=new n.Mesh(new n.CylinderGeometry(p*.84,p,.34,24,3),this.darkRoleMat);d.scale.y=.52,d.position.y=.14+a*.16,this.effectGroup.add(d),this.animatedParts.push({mesh:d,kind:"straightNukeTier",index:a})}break}case"thorus_nuke":{let t=new n.Mesh(new n.IcosahedronGeometry(.72,2),this.ringMat);t.position.y=.45;let e=new n.Mesh(new n.TorusGeometry(1.05,.045,6,32),this.ringMat);e.position.y=.45,e.rotation.x=Math.PI/2;let s=new n.Mesh(new n.TorusGeometry(1.65,.06,8,40),this.ringMat);s.rotation.x=Math.PI/2,s.position.y=.06;let r=new n.Mesh(new n.CylinderGeometry(.24,.42,.95,16,4,!0),this.primaryMat);r.position.y=.45,this.effectGroup.add(t,e,s,r),this.animatedParts.push({mesh:t,kind:"thorusOrb",index:0},{mesh:e,kind:"thorusOrb",index:1},{mesh:s,kind:"thorusGroundRing",index:0},{mesh:r,kind:"thorusStem",index:0});let l=[.65,.95,1.24,1.48];for(let a=0;a<4;a++){let p=l[a],d=new n.Mesh(new n.CylinderGeometry(p*.84,p,.34,24,3),this.darkRoleMat);d.scale.y=.52,d.position.y=.25+a*.16,this.effectGroup.add(d),this.animatedParts.push({mesh:d,kind:"thorusTier",index:a})}break}case"lava_droplet":{let t=new n.Mesh(new n.SphereGeometry(.38,18,14),this.primaryMat);t.position.y=.22;let e=new n.Mesh(yt(.62,.22,16,12),this.primaryMat);e.position.y=.42,this.effectGroup.add(t,e),this.animatedParts.push({mesh:t,kind:"lavaBubblePop",index:0},{mesh:e,kind:"lavaOrb",index:0});for(let s=0;s<4;s++){let r=new n.Mesh(vt(.56+s%2*.18,Math.PI*.62,.24,.48+s%2*.14,22),this.ringMat);r.rotation.y=s/4*Math.PI*2+.25,this.effectGroup.add(r),this.animatedParts.push({mesh:r,kind:"lavaCrescent",index:s})}for(let s=0;s<6;s++){let r=new n.Mesh(new n.SphereGeometry(.11+s%2*.04,10,8),this.primaryMat);this.effectGroup.add(r),this.animatedParts.push({mesh:r,kind:"acidSplashDrop",index:s})}break}case"mega_dash":{let t=new n.Mesh(Le(2.5,1.38,14,52,16),this.primaryMat),e=new n.Mesh(Le(1.9,.85,10,36,12),this.ringMat),s=new n.Mesh(new n.TorusGeometry(1.08,.045,6,36),this.ringMat);s.position.z=2.05,this.effectGroup.add(t,e,s),this.animatedParts.push({mesh:t,kind:"megaDashShell",index:0},{mesh:e,kind:"megaDashShell",index:1},{mesh:s,kind:"megaDashRing",index:2});break}case"side_dust":{let t=new n.Group;for(let e=0;e<7;e++){let s=new n.Mesh(new n.IcosahedronGeometry(.28+e%3*.08,1),this.darkRoleMat);s.position.set((e%3-1)*.24,.14+e%2*.16,.2+e*.34),t.add(s)}for(let e=0;e<5;e++){let s=new n.Mesh(new n.BoxGeometry(.16,.16,.16),this.darkRoleMat);s.position.set((e%2-.5)*.42,.12+e%3*.12,.15+e*.42),t.add(s)}this.effectGroup.add(t),this.animatedParts.push({mesh:t,kind:"sidePlumeForward",index:0});break}case"rain_fireballs":case"rain_ice_shard":case"rain_lava_droplets":case"rain_water":{let t=c==="rain_ice_shard",e=c==="rain_lava_droplets",s=c==="rain_fireballs",r=s?6:e?8:t?10:18;this.iceShardImpacted.fill(!1),this.rainDropletImpacted.fill(!1);for(let l=0;l<r;l++){let a=(l%4-1.5)*.72+Math.sin(l*2.3)*.22,p=(Math.floor(l/4)%4-1.5)*.72+Math.cos(l*1.9)*.22;if(t){let d=l%4-1.5,b=Math.floor(l/4)-1,f=d*.56+Math.sin(l*2.1)*.16,v=b*.42+Math.cos(l*1.7)*.14,y=new n.Mesh(wt(1.12,.22,.14),this.primaryMat);y.userData.baseXY=[f,v],y.position.set(f,v,0),this.effectGroup.add(y),this.animatedParts.push({mesh:y,kind:"rainIceDiagonal",index:l})}else if(s){let d=new n.Group,b=new n.Mesh(new n.SphereGeometry(.18,12,10),this.coreMat),f=new n.Mesh(new n.SphereGeometry(.3,14,12),this.primaryMat);d.add(b,f),d.userData.baseXZ=[a,p],d.position.set(a,1.4+l%4*.25,p),this.effectGroup.add(d),this.animatedParts.push({mesh:d,kind:"rainFireball",index:l})}else if(e){let d=new n.Group,b=new n.Mesh(yt(.72,.18,14,10),this.primaryMat),f=new n.Mesh(new n.ConeGeometry(.08,.42,8),this.ringMat);f.position.y=.35,d.add(b,f),d.userData.baseXZ=[a,p],d.position.set(a,1.4+l%4*.25,p),this.effectGroup.add(d),this.animatedParts.push({mesh:d,kind:"rainLavaDrop",index:l})}else{let d=new n.Group,b=new n.Mesh(new n.SphereGeometry(.14,12,10),this.ringMat),f=new n.Mesh(new n.IcosahedronGeometry(.24,2),this.primaryMat);d.add(b,f),d.userData.baseXZ=[a,p],d.position.set(a,1.4+l%4*.25,p),this.effectGroup.add(d),this.animatedParts.push({mesh:d,kind:"rainWaterDrop",index:l})}}break}case"ice_shard_shot":{this.iceShardImpacted.fill(!1);let t=new n.Group,e=new n.Mesh(wt(1.38,.28,.18),this.primaryMat),s=new n.Mesh(wt(1.06,.16,.11),this.ringMat);t.add(e,s),t.userData.baseXY=[0,0],this.effectGroup.add(t),this.animatedParts.push({mesh:t,kind:"iceShardShot",index:0});break}case"sparkle_fuzz":{for(let t=0;t<8;t++){let e=t/8*Math.PI*2,s=.4+t%3*.35,r=new n.Mesh(ge(4,.14,.42,.08),t%2===0?this.primaryMat:this.ringMat);r.position.set(Math.cos(e)*s,.4+t%4*.35,Math.sin(e)*s),this.effectGroup.add(r),this.animatedParts.push({mesh:r,kind:"starPulse",index:t})}break}case"sparkles_directional":{for(let t=0;t<3;t++){let e=new n.Mesh(Wt(1.9,.85,9,73+t*19),t%2===0?this.primaryMat:this.ringMat);e.position.z=t*1.4,this.effectGroup.add(e),this.animatedParts.push({mesh:e,kind:"directionalSparkleFan",index:t})}for(let t=0;t<8;t++){let e=new n.Mesh(ie(.32,.09,.04),this.ringMat);e.position.set((t%3-1)*.34,((t+1)%3-1)*.22,t*.7),this.effectGroup.add(e),this.animatedParts.push({mesh:e,kind:"directionalSparkleFly",index:t})}break}case"water_run_directional":{for(let t=0;t<5;t++){let e=new n.Mesh(wa(1.45+t*.12,.44,24),t%2===0?this.primaryMat:this.ringMat);e.position.set(0,.34,t*1.5),this.effectGroup.add(e),this.animatedParts.push({mesh:e,kind:"waterWaveSurge",index:t})}break}case"acid_hazard":{let t=new n.Mesh(gt(1.38,56),this.primaryMat),e=new n.Mesh(va(1.08,1.44,7,56),this.ringMat);e.position.y=.018,this.effectGroup.add(t,e);for(let s=0;s<2;s++){let r=new n.Mesh(new n.RingGeometry(.18,.26,36),this.ringMat);r.rotation.x=-Math.PI/2,r.position.y=.028+s*.004,this.effectGroup.add(r),this.animatedParts.push({mesh:r,kind:"acidHazardRipple",index:s})}for(let s=0;s<6;s++){let r=s/6*Math.PI*2+.4,l=.28+s%3*.34,a=new n.Mesh(new n.SphereGeometry(.11+s%2*.04,10,8,0,Math.PI*2,0,Math.PI*.72),this.ringMat);a.position.set(Math.cos(r)*l,.02,Math.sin(r)*l),this.effectGroup.add(a),this.animatedParts.push({mesh:a,kind:"lavaBubble",index:s})}break}case"acid_pool":{let t=new n.Mesh(Yt(1.42,64,8),this.primaryMat);t.position.y=.018,this.effectGroup.add(t);for(let e=0;e<6;e++){let s=new n.Mesh(new n.SphereGeometry(.11+e%2*.04,12,10),this.ringMat);this.effectGroup.add(s),this.animatedParts.push({mesh:s,kind:"acidBubbleRise",index:e})}for(let e=0;e<4;e++){let s=new n.Mesh(ge(4,.04,.2,.04),this.ringMat),r=e/4*Math.PI*2+.5;s.position.set(Math.cos(r)*.72,.26+e%2*.14,Math.sin(r)*.72),this.effectGroup.add(s),this.animatedParts.push({mesh:s,kind:"starPulse",index:e})}break}case"acid_puddle":{let t=new n.Mesh(gt(1.44,64),this.primaryMat);this.effectGroup.add(t);for(let e=0;e<4;e++){let s=e/4*Math.PI*2+.6,r=.34+e%2*.32,l=new n.Mesh(new n.SphereGeometry(.18,12,10,0,Math.PI*2,0,Math.PI*.65),this.ringMat);l.position.set(Math.cos(s)*r,.02,Math.sin(s)*r),this.effectGroup.add(l),this.animatedParts.push({mesh:l,kind:"lavaBubble",index:e})}break}case"acid_splash":{let t=new n.Mesh(qe(.28,.92,1.45,7,42,12),this.primaryMat),e=new n.Mesh(bt(.55,1.18,12,19),this.ringMat);e.rotation.x=-Math.PI/2,e.position.y=.03,this.effectGroup.add(t,e),this.animatedParts.push({mesh:t,kind:"acidSplashCrown",index:0},{mesh:e,kind:"blastRing",index:1});for(let s=0;s<6;s++){let r=new n.Mesh(new n.SphereGeometry(.11,10,8),this.ringMat);this.effectGroup.add(r),this.animatedParts.push({mesh:r,kind:"acidSplashDrop",index:s})}break}case"acid_spread":{let t=new n.Mesh(Yt(1.45,64,8),this.primaryMat);t.position.y=.018,this.effectGroup.add(t),this.animatedParts.push({mesh:t,kind:"acidSpreadScale",index:0});for(let e=0;e<4;e++){let s=new n.Mesh(new n.SphereGeometry(.1,10,8),this.ringMat);this.effectGroup.add(s),this.animatedParts.push({mesh:s,kind:"acidBubbleRise",index:e})}break}case"aura_flash":{let t=new n.Mesh(xe(1,.72,.34,14,48,14),this.primaryMat),e=new n.Mesh(new n.ConeGeometry(.42,.95,14,1,!0),this.ringMat);e.position.y=.48;let s=new n.Mesh(new n.RingGeometry(.45,1.15,28),this.ringMat);s.rotation.x=-Math.PI/2,s.position.y=.03,this.effectGroup.add(t,e,s),this.animatedParts.push({mesh:t,kind:"auraChargeShell",index:0},{mesh:e,kind:"auraChargeShell",index:1},{mesh:s,kind:"blastRing",index:2});break}case"aura_nuke":{let t=new n.Mesh(new n.CircleGeometry(1.35,48),this.ringMat);t.rotation.x=-Math.PI/2,t.position.y=.03;let e=new n.CylinderGeometry(.56,.68,1,28,6,!0);e.translate(0,-.5,0);let s=new n.Mesh(e,this.primaryMat);s.position.y=1;let r=new n.Mesh(xe(.42,.92,.56,14,42,10),this.ringMat),l=new n.Mesh(new n.TorusGeometry(1.08,.18,10,36),this.darkRoleMat);l.rotation.x=Math.PI/2,l.position.y=.16;let a=new n.Mesh(new n.CircleGeometry(1.68,48),this.ringMat);a.rotation.x=-Math.PI/2,a.position.y=.04,this.effectGroup.add(t,s,r,l,a),this.animatedParts.push({mesh:t,kind:"auraNukeDisc",index:0},{mesh:s,kind:"auraNukeBeam",index:0},{mesh:r,kind:"auraNukeCrown",index:1},{mesh:l,kind:"auraNukeCollar",index:0},{mesh:a,kind:"auraNukeCrack",index:0});break}case"blade_vortex":{for(let s=0;s<6;s++){let r=new n.Mesh(me(.92+s%3*.22,Math.PI*1.18,.02,.34,.05,3,28),s%2===0?this.primaryMat:this.ringMat);r.position.y=(s-2.5)/2.5*.58,r.rotation.set((s%3-1)*.28,s/6*Math.PI*2,(s%2-.5)*.32),this.effectGroup.add(r),this.animatedParts.push({mesh:r,kind:"bladeVortexArc",index:s})}let t=new n.Mesh(new n.TorusGeometry(1.04,.035,6,32),this.ringMat);t.rotation.x=Math.PI/2,t.position.y=.52;let e=new n.Mesh(new n.TorusGeometry(1.04,.035,6,32),this.ringMat);e.rotation.x=Math.PI/2,e.position.y=-.42,this.effectGroup.add(t,e),this.animatedParts.push({mesh:t,kind:"spinY",index:0},{mesh:e,kind:"spinYReverse",index:1});break}case"burning_tornado":{let t=new n.Mesh(Ma(1,.22,.78,.24,28,18),this.primaryMat);this.effectGroup.add(t),this.animatedParts.push({mesh:t,kind:"spinY",index:0});for(let e=0;e<8;e++){let s=e/7,r=new n.Mesh(jt(.32+s*.48,.24+e%3*.08,.12+e%2*.05,.28+s*.34,24),this.ringMat);r.position.y=.04+s*.72,r.rotation.y=e/8*Math.PI*2,this.effectGroup.add(r),this.animatedParts.push({mesh:r,kind:"burningTornadoFlame",index:e})}break}case"crater_nuke":{let t=new n.Mesh(new n.SphereGeometry(1,32,22,0,Math.PI*2,0,Math.PI*.56),this.darkRoleMat),e=new n.Mesh(new n.SphereGeometry(.7,24,16,0,Math.PI*2,0,Math.PI*.52),this.primaryMat);this.effectGroup.add(t,e),this.animatedParts.push({mesh:t,kind:"craterNukeDome",index:0},{mesh:e,kind:"craterNukeDome",index:1});break}case"aura_debris":{let t=new n.Mesh(new n.PlaneGeometry(2.6,2.6),this.ringMat);t.rotation.x=-Math.PI/2,t.position.y=.03,this.effectGroup.add(t),this.animatedParts.push({mesh:t,kind:"auraDebrisRing",index:0});for(let e=0;e<16;e++){let s=e%3===0,r=new n.Mesh(s?ie(.28+e%3*.08,.09,.07):re(.14+e%4*.055,1,.44,19+e*7),this.primaryMat);this.effectGroup.add(r),this.animatedParts.push({mesh:r,kind:"auraDebrisLevitate",index:e})}for(let e=0;e<8;e++){let s=new n.Mesh(new n.PlaneGeometry(.055,.85+e%3*.25),this.crownRoleMat);this.effectGroup.add(s),this.animatedParts.push({mesh:s,kind:"auraDebrisStreak",index:e})}break}case"debris":{for(let t=0;t<14;t++){let e=new n.Mesh(re(.2+t%4*.06,1,.42,19+t*7),this.primaryMat);this.effectGroup.add(e),this.animatedParts.push({mesh:e,kind:"debrisChunkFly",index:t})}this.initChunkPhysics(14,2.2,2.8,5.2,.35);break}case"earth_mine":{let t=new n.Group,e=[];for(let r=-1;r<=1;r++)for(let l=-1;l<=1;l++)for(let a=-1;a<=1;a++){let p=r*r+l*l+a*a;p>0&&p<=2&&e.push([r,l,a])}let s=new n.Mesh(new n.BoxGeometry(.46,.46,.46),this.darkRoleMat);t.add(s);for(let r=0;r<e.length;r++){let[l,a,p]=e[r],d=new n.Mesh(r%3===0?re(.22,0,.34,41+r*7):new n.BoxGeometry(.26,.24,.26),r%2===0?this.primaryMat:this.darkRoleMat);d.position.set(l*.28,a*.28,p*.28),d.rotation.set(l*.25,a*.4+r*.12,p*.25),d.userData.basePos=[l*.28,a*.28,p*.28],t.add(d),this.animatedParts.push({mesh:d,kind:"earthMineFloatShard",index:r})}this.effectGroup.add(t),this.animatedParts.push({mesh:t,kind:"earthMineFloatGroup",index:0});break}case"earth_mine_cluster":{for(let t=0;t<18;t++){let e=new n.Mesh(t%2===0?re(.19+t%3*.05,0,.38,61+t*11):new n.BoxGeometry(.24,.2,.24),t%3===0?this.darkRoleMat:this.primaryMat);this.effectGroup.add(e),this.animatedParts.push({mesh:e,kind:"earthMineClusterShard",index:t})}for(let t=0;t<4;t++){let e=t/4*Math.PI*2+.35,s=new n.Mesh(Ce(1.65,.26,3,12,8),this.ringMat);s.rotation.set(-Math.PI*.36,e,0),s.position.set(Math.cos(e)*.18,.1,Math.sin(e)*.18),this.effectGroup.add(s),this.animatedParts.push({mesh:s,kind:"earthMineFin",index:t})}this.initChunkPhysics(18,3.1,2.6,5.8,.45);break}case"earth_spikes_circle":{let t=new n.Mesh(new n.RingGeometry(.65,1.55,32),this.ringMat);t.rotation.x=-Math.PI/2,t.position.y=.03,this.effectGroup.add(t),this.animatedParts.push({mesh:t,kind:"blastRing",index:0});for(let e=0;e<8;e++){let s=e/8*Math.PI*2,r=1.42,l=new n.Mesh(ve(1.15+e%2*.28,.32,5),this.darkRoleMat);l.position.set(Math.cos(s)*r,.02,Math.sin(s)*r),l.rotation.y=-s,l.rotation.z=-.24,this.effectGroup.add(l),this.animatedParts.push({mesh:l,kind:"iceSpireGrow",index:e})}break}case"explosion_cluster":{let t=[[0,.45,0],[-.75,.65,-.52],[.82,.55,-.35],[.12,.72,.78]];for(let e=0;e<4;e++){let s=new n.Group,r=new n.Mesh(new n.IcosahedronGeometry(.52,1),this.primaryMat),l=new n.Mesh(bt(.28,.96,12,19+e*11),this.ringMat),a=new n.Mesh(new n.TorusGeometry(.84,.045,6,24),this.ringMat);a.rotation.x=Math.PI/2,s.add(r,l,a),s.position.set(t[e][0],t[e][1],t[e][2]),this.effectGroup.add(s),this.animatedParts.push({mesh:s,kind:"explosionClusterNode",index:e})}break}case"fireball":{let t=new n.Group,e=new n.Mesh(new n.SphereGeometry(.36,18,14),this.coreMat),s=new n.Mesh(new n.SphereGeometry(.56,22,16),this.primaryMat);t.add(e,s),this.effectGroup.add(t),this.animatedParts.push({mesh:t,kind:"fireballHeadAdvance",index:0});break}case"ice_shard":{let t=new n.Group,e=ie(1.45,.62,.36);e.rotateX(Math.PI/2);let s=new n.Mesh(e,this.primaryMat),r=ie(.85,.38,.22);r.rotateX(Math.PI/2);let l=new n.Mesh(r,this.ringMat);l.position.set(-.32,-.18,.12),l.rotation.z=.28;let a=ie(.72,.32,.18);a.rotateX(Math.PI/2);let p=new n.Mesh(a,this.primaryMat);p.position.set(.3,-.22,-.1),p.rotation.z=-.32,t.add(s,l,p),this.effectGroup.add(t),this.animatedParts.push({mesh:t,kind:"floatSlow",index:0});for(let d=0;d<4;d++){let b=new n.Mesh(ge(4,.05,.22,.04),this.ringMat);this.effectGroup.add(b),this.animatedParts.push({mesh:b,kind:"iceShardGlint",index:d})}break}case"portal":{let t=new n.Mesh(new n.CircleGeometry(1.15,40),this.primaryMat),e=new n.Mesh(new n.RingGeometry(.84,1.18,36),this.ringMat);e.position.z=.02;let s=new n.Mesh(new n.CircleGeometry(.38,24),this.voidMat);s.position.z=.03;let r=new n.Mesh(new n.CircleGeometry(.38,24),this.voidMat);r.rotation.y=Math.PI,r.position.z=-.03,this.effectGroup.add(t,e,s,r),this.animatedParts.push({mesh:t,kind:"spinZ",index:0},{mesh:e,kind:"spinZReverse",index:1});break}case"ring":{let t=new n.Mesh(new n.RingGeometry(.58,.74,32),this.ringMat);t.rotation.x=-Math.PI/2,t.position.y=.03;let e=new n.Mesh(new n.RingGeometry(.94,1.1,32),this.ringMat);e.rotation.x=-Math.PI/2,e.position.y=.04;let s=new n.CylinderGeometry(1.04,1.04,1,32,4,!0);s.translate(0,.5,0);let r=new n.Mesh(s,this.primaryMat);this.effectGroup.add(t,e,r),this.animatedParts.push({mesh:t,kind:"ringExpandPulse",index:0},{mesh:e,kind:"ringExpandPulse",index:1},{mesh:r,kind:"ringCurtainRise",index:0});break}case"shift_sphere":{let t=new n.Mesh(new n.SphereGeometry(1.18,32,24),this.primaryMat),e=new n.Mesh(new n.SphereGeometry(.92,24,18),this.darkRoleMat),s=new n.Mesh(new n.TorusGeometry(1.22,.035,8,48),this.ringMat);s.rotation.x=Math.PI/2,this.effectGroup.add(t,e,s);break}case"slash":{let t=new n.Group,e=new n.Mesh(me(1.36,Math.PI*1.32,.015,.38,.03,3,52),this.primaryMat),s=new n.Mesh(me(1.42,Math.PI*1.24,.008,.14,.02,2,48),this.ringMat);s.position.y=.02;let r=new n.Mesh(me(1.16,Math.PI*1.18,.014,.32,.02,2,40),this.darkRoleMat);r.rotation.y=-.1;let l=new n.Mesh(new n.PlaneGeometry(.68,.68),this.crownRoleMat);l.rotation.x=-Math.PI/2;let a=Math.PI*.62;l.position.set(Math.cos(a)*1.38,.03,Math.sin(a)*1.38),t.add(e,s,r,l),t.rotation.z=-.24,this.effectGroup.add(t),this.animatedParts.push({mesh:t,kind:"slashSweep",index:0},{mesh:l,kind:"slashSparkFan",index:0});break}case"claw_slash":{let t=new n.Group,e=[-.34,0,.34],s=[.92,1.06,.92],r=[-.08,.06,-.08];for(let l=0;l<3;l++){let a=new n.Group,p=new n.Mesh(me(1.28*s[l],Math.PI*.88,.012,.24,.02,3,44),this.primaryMat),d=new n.Mesh(me(1.29*s[l],Math.PI*.84,.008,.11,.015,2,40),this.ringMat);d.position.y=.015,a.position.set(0,e[l],r[l]),a.rotation.y=(l-1)*.06,a.add(p,d),t.add(a)}t.rotation.set(.22,0,-.58),this.effectGroup.add(t),this.animatedParts.push({mesh:t,kind:"slashSweep",index:0});break}case"saber_slash":{let t=new n.Group,e=new n.Mesh(ka(.26,1.85,Math.PI*.78,36),this.primaryMat),s=Math.PI*.39,r=new n.PlaneGeometry(.14,1.72);r.rotateX(-Math.PI/2),r.translate(0,.025,.98);let l=new n.Mesh(r,this.ringMat);l.rotation.y=Math.PI*.5-s;let a=new n.Mesh(new n.PlaneGeometry(.76,.76),this.crownRoleMat);a.rotation.x=-Math.PI/2,a.position.set(Math.cos(s)*1.82,.04,Math.sin(s)*1.82),t.add(e,l,a),t.rotation.z=-.32,this.effectGroup.add(t),this.animatedParts.push({mesh:t,kind:"saberSlashSweep",index:0},{mesh:a,kind:"slashSparkFan",index:0});break}case"lighting_sword":{let t=new n.Group,e=new n.Mesh(Kt(2.35,.28,.14),this.primaryMat),s=new n.Mesh(Kt(2.46,.38,.2),this.ringMat);t.add(e,s),this.effectGroup.add(t),this.animatedParts.push({mesh:t,kind:"lightingSwordAdvance",index:0});break}case"thunder_dome":{let t=new n.Mesh(new n.TorusGeometry(1.44,.055,8,48),this.ringMat);t.rotation.x=Math.PI/2,t.position.y=.04;let e=new n.Mesh($t(1.44,12,17),this.primaryMat),s=new n.Mesh($t(1.46,10,53),this.primaryMat);this.effectGroup.add(t,e,s),this.animatedParts.push({mesh:t,kind:"thunderDomeRing",index:0},{mesh:e,kind:"thunderDomeArcs",index:0},{mesh:s,kind:"thunderDomeArcs",index:1});break}case"thunder_blast":{let t=new n.Mesh(Jt(1.95,14,43),this.primaryMat),e=new n.Mesh(Jt(1.75,12,97),this.primaryMat);this.effectGroup.add(t,e),this.animatedParts.push({mesh:t,kind:"thunderBlastBolts",index:0},{mesh:e,kind:"thunderBlastBolts",index:1});break}case"whoosh":{let t=new n.Mesh(new n.PlaneGeometry(1.6,1.6),this.ringMat);t.rotation.x=-Math.PI/2,t.position.set(0,-.35,.15),this.effectGroup.add(t),this.animatedParts.push({mesh:t,kind:"whooshGroundRing",index:0});for(let e=0;e<9;e++){let s=new n.Mesh(Qt(1.35+e%3*.55,.028+e%2*.016,10),this.primaryMat);this.effectGroup.add(s),this.animatedParts.push({mesh:s,kind:"whooshStreak",index:e})}break}case"pulsar_wave":{let t=new n.Mesh(tt(.14,1.72,.88,.38,0,48),this.primaryMat),e=new n.Mesh(tt(.14,1.72,.88,.38,Math.PI,48),this.primaryMat),s=new n.Mesh(tt(.22,1.54,.76,.22,.24,36),this.ringMat),r=new n.Mesh(tt(.22,1.54,.76,.22,Math.PI+.24,36),this.ringMat);this.effectGroup.add(t,e,s,r),this.animatedParts.push({mesh:t,kind:"pulsarSpiralSpin",index:0},{mesh:e,kind:"pulsarSpiralSpin",index:1},{mesh:s,kind:"pulsarSpiralSpin",index:2},{mesh:r,kind:"pulsarSpiralSpin",index:3});break}case"laser_sweep":{let t=new n.PlaneGeometry(3.8,.72,32,4);t.rotateX(-Math.PI/2),t.rotateY(-Math.PI/2);let e=new n.Mesh(t,this.primaryMat);e.position.y=.03;let s=new n.PlaneGeometry(3.6,.32,24,2);s.rotateX(-Math.PI/2),s.rotateY(-Math.PI/2);let r=new n.Mesh(s,this.ringMat);r.position.y=.04,this.effectGroup.add(e,r);break}case"burrow_dust":{let t=new n.Group;for(let e=0;e<8;e++){let s=e/8*Math.PI*2,r=e===0?0:.22+e%3*.14,l=e===0?.32:.16+e%3*.06,a=new n.Mesh(re(l,1,.38,71+e*13),this.primaryMat);a.position.set(Math.cos(s)*r,l*.45,Math.sin(s)*r*.85),t.add(a),this.animatedParts.push({mesh:a,kind:"burrowMoundTumble",index:e})}this.effectGroup.add(t),this.animatedParts.push({mesh:t,kind:"burrowClusterAdvance",index:0});break}case"slash_blow":{let t=new n.Group,e=new n.Mesh(Xt(2.8,.72,.42,36),this.primaryMat),s=new n.Mesh(Xt(3,.96,.36,32),this.darkRoleMat);s.position.z=-.14,t.add(e,s);for(let r=0;r<6;r++){let l=new n.Mesh(ie(.24+r%2*.08,.11,.05),this.ringMat),a=(r/5-.5)*2.2;l.position.set(a,(r%3-1)*.24,-.25-r%3*.28),t.add(l)}t.rotation.z=1.28,this.effectGroup.add(t),this.animatedParts.push({mesh:t,kind:"slashRiftAdvance",index:0});break}case"slash_rift":{let t=new n.Mesh(Zt(4.2,.95,11,32),this.primaryMat),e=new n.Mesh(Zt(4,.56,11,32),this.darkRoleMat);e.position.y=.012;let s=new n.PlaneGeometry(3.6,1.25,24,4);s.rotateY(Math.PI/2),s.translate(0,.62,0);let r=new n.Mesh(s,this.ringMat);this.effectGroup.add(t,e,r),this.animatedParts.push({mesh:t,kind:"groundRiftBreach",index:0},{mesh:e,kind:"groundRiftBreach",index:1},{mesh:r,kind:"groundRiftWall",index:0});for(let l=0;l<8;l++){let a=new n.Mesh(ie(.24+l%2*.09,.1,.05),this.ringMat);a.position.set((l%3-1)*.24,.15+l%4*.25,(l/7-.5)*3.2),this.effectGroup.add(a),this.animatedParts.push({mesh:a,kind:"sparklesTwinkle",index:l})}break}case"smoke_trail":break;case"sparkles":{for(let t=0;t<10;t++){let e=t%2===0?new n.Mesh(ge(4,.06,.28,.05),this.ringMat):new n.Mesh(ie(.28,.12,.06),this.primaryMat);this.effectGroup.add(e),this.animatedParts.push({mesh:e,kind:"sparklesTwinkle",index:t})}break}case"teleport":{let t=new n.Mesh(new n.CircleGeometry(1.22,48),this.goldRingMat);t.rotation.x=-Math.PI/2,t.position.y=.03;let e=new n.CylinderGeometry(.46,.46,1,28,6,!0);e.translate(0,.5,0);let s=new n.Mesh(e,this.primaryMat);this.effectGroup.add(t,s);for(let r=0;r<8;r++){let l=new n.Mesh(ge(4,.04,.16,.04),this.ringMat);this.effectGroup.add(l),this.animatedParts.push({mesh:l,kind:"teleportMote",index:r})}break}case"warp":{let t=new n.CylinderGeometry(.92,.92,1,28,4,!0);t.translate(0,.5,0);let e=new n.Mesh(t,this.primaryMat),s=new n.Mesh(new n.TorusGeometry(.96,.045,6,36),this.ringMat);s.rotation.x=Math.PI/2;let r=new n.Mesh(new n.TorusGeometry(.74,.035,6,32),this.ringMat);r.rotation.x=Math.PI/2,this.effectGroup.add(e,s,r),this.animatedParts.push({mesh:e,kind:"pulseCore",index:0},{mesh:s,kind:"warpRingSweep",index:0},{mesh:r,kind:"warpRingSweep",index:1});break}case"warp_wave":{let t=new n.Mesh(new n.TorusGeometry(.96,.05,8,40),this.ringMat);t.rotation.x=Math.PI/2;let e=new n.Mesh(new n.TorusGeometry(.74,.038,6,36),this.ringMat);e.rotation.x=Math.PI/2,this.effectGroup.add(t,e),this.animatedParts.push({mesh:t,kind:"warpRingSweep",index:0},{mesh:e,kind:"warpRingSweep",index:1});break}case"cylinder_glow":{let t=new n.CylinderGeometry(.92,.92,1,32,6,!0);t.translate(0,.5,0);let e=new n.Mesh(t,this.primaryMat);this.effectGroup.add(e),this.animatedParts.push({mesh:e,kind:"pulseCore",index:0});break}case"whoosh_multi":{for(let t=0;t<18;t++){let e=new n.Mesh(Qt(1.15+t%4*.45,.026+t%3*.015,10),t%3===0?this.ringMat:this.primaryMat);this.effectGroup.add(e),this.animatedParts.push({mesh:e,kind:"whooshMultiStreak",index:t})}break}case"debris_rock":{for(let t=0;t<16;t++){let e=new n.Mesh(re(.2+t%4*.055,0,.36,101+t*13),t%4===0?this.darkRoleMat:this.primaryMat),s=t/16*Math.PI*2,r=t<4?.14:.32+t%3*.12;e.userData.clusterPos=[Math.cos(s)*r,.12+(t<4?.16:0),Math.sin(s)*r],this.effectGroup.add(e),this.animatedParts.push({mesh:e,kind:"debrisRockChunk",index:t})}this.initChunkPhysics(16,2.35,2.5,4.9,.28);break}case"lighting_bolt":{let t=new n.Mesh(ea(2.25,.72,17,10,14),this.primaryMat),e=new n.Mesh(ea(2.15,.68,41,10,14),this.primaryMat);e.rotation.y=Math.PI*.5;let s=new n.Mesh(ta(2.75,.24,37,16),this.ringMat),r=new n.Mesh(ta(2.65,.22,83,16),this.ringMat);r.rotation.y=Math.PI*.5,this.effectGroup.add(t,e,s,r),this.animatedParts.push({mesh:t,kind:"lightingBoltPlume",index:0},{mesh:e,kind:"lightingBoltPlume",index:1},{mesh:s,kind:"lightingBoltShaft",index:0},{mesh:r,kind:"lightingBoltShaft",index:1});for(let l=0;l<6;l++){let a=l/6*Math.PI*2+.3,p=new n.PlaneGeometry(.16,.88+l%2*.24);p.translate(0,.44,0);let d=new n.Mesh(p,this.crownRoleMat);d.position.set(Math.cos(a)*.28,.04,Math.sin(a)*.28),d.rotation.y=-a,d.rotation.z=-.62-l%3*.14,this.effectGroup.add(d),this.animatedParts.push({mesh:d,kind:"lightingBoltSplinter",index:l})}break}case"magma_sphere":{let t=new n.Group,e=new n.Mesh(new n.SphereGeometry(.76,16,12),this.coreMat),s=new n.Mesh(new n.SphereGeometry(.95,32,24),this.primaryMat);t.add(e,s),this.effectGroup.add(t),this.animatedParts.push({mesh:t,kind:"spinSlow",index:0});break}case"tornado_pole":case"frozen_tornado":{let t=c==="frozen_tornado",e=t?"frozenTornadoStatic":"tornadoPoleCore",s=t?"frozenTornadoStatic":"tornadoPoleHalo",r=t?"frozenTornadoStatic":"tornadoPoleRibbon",l=new n.Mesh(Ta(1,.24,.44,24,24),this.primaryMat),a=new n.Mesh(aa(.32,.98,.14,36),this.ringMat);a.position.y=.96;let p=new n.Mesh(aa(.28,1.06,-.05,36),this.ringMat);p.position.y=.04,this.effectGroup.add(l,a,p),this.animatedParts.push({mesh:l,kind:e,index:0},{mesh:a,kind:s,index:0},{mesh:p,kind:s,index:1});for(let d=0;d<6;d++){let b=d/5,f=new n.Mesh(jt(.36+b*.24,.26,.12,.46+b*.22,22),this.darkRoleMat);f.position.y=.1+b*.72,f.rotation.y=d/6*Math.PI*2,this.effectGroup.add(f),this.animatedParts.push({mesh:f,kind:r,index:d})}break}case"magma_ring":{let t=new n.Mesh(new n.PlaneGeometry(2.8,2.8),this.primaryMat);t.rotation.x=-Math.PI/2,t.position.y=.03,this.effectGroup.add(t);break}case"shift_ring":{let t=new n.Mesh(new n.PlaneGeometry(3,3),this.primaryMat);t.rotation.x=-Math.PI/2,t.position.y=.03,this.effectGroup.add(t),this.animatedParts.push({mesh:t,kind:"shiftRingExpand",index:0});break}case"shift_spikes":{let t=new n.Mesh(oa(.54,1.16,1.25,16,23),this.darkRoleMat),e=new n.Mesh(oa(.42,.86,.88,22,67),this.primaryMat);this.effectGroup.add(t,e),this.animatedParts.push({mesh:t,kind:"shiftSpikesPop",index:0},{mesh:e,kind:"shiftSpikesPop",index:1});break}}}spawnExplosionBurst(c,m,g,o,t,e){let s=o.shape.scale,r=Math.max(.4,o.shape.duration),l=Math.max(.05,o.shape.puffLifetime??r*.25),a=o.archetype==="aura_blast",p=o.archetype==="straight_nuke";for(let b=0;b<t;b++){let f=b/Math.max(1,t)*Math.PI*2+this.rand()*.7,v=(this.rand()-.12)*Math.PI*.55,y=(a?1.2+this.rand()*1.8:1.6+this.rand()*2.8)*Math.max(.6,s*.7),M=this.firePuffs[b];M.active=!0,M.x=c+Math.cos(f)*.25*s,M.y=m+(e&&b%3===0?1.4:a?.42:.15)*s,M.z=g+Math.sin(f)*.25*s,M.vx=Math.cos(f)*Math.cos(v)*y,M.vy=(Math.sin(v)*y+(e?2.4:a?.65:1.1))*(e&&b%3===0?1.35:1),M.vz=Math.sin(f)*Math.cos(v)*y,M.baseScale=(a?.28+this.rand()*.34:.38+this.rand()*.48)*s,M.age=this.rand()*.08,M.life=l*(p?1.15+this.rand()*.5:.8+this.rand()*.48),M.heat=.85+this.rand()*.15,M.rx=this.rand()*Math.PI,M.ry=this.rand()*Math.PI;let E=this.smokePuffs[b];E.active=!0,E.x=c+Math.cos(f+.3)*.35*s,E.y=m+(e&&b%2===0?1.8:a?.45:.22)*s,E.z=g+Math.sin(f+.3)*.35*s,E.vx=Math.cos(f+.3)*Math.cos(v)*y*.9,E.vy=Math.abs(Math.sin(v))*y*.72+(e?2.1:a?.7:1.25),E.vz=Math.sin(f+.3)*Math.cos(v)*y*.9,E.baseScale=(.55+this.rand()*.68)*s,E.age=a?-this.rand()*.12:-.14-this.rand()*.18,E.life=l*(p?1.45+this.rand()*.55:1.1+this.rand()*.52),E.heat=.9,E.rx=this.rand()*Math.PI,E.ry=this.rand()*Math.PI}let d=Math.min(at,Math.max(12,t*2));for(let b=0;b<d;b++){let f=this.rand()*Math.PI*2,v=this.rand()*Math.PI*.45+.08,y=(4.5+this.rand()*6.5)*Math.max(.7,s*.65),M=this.sparks[b];M.active=!0,M.x=c,M.y=m+.15,M.z=g,M.vx=Math.cos(f)*Math.cos(v)*y,M.vy=Math.sin(v)*y+1.2,M.vz=Math.sin(f)*Math.cos(v)*y,M.age=0,M.life=.35+this.rand()*.45,M.length=.7+this.rand()*1.1}}step(c,m,g,o,t,e){if(this.currentArchetype!==o.archetype&&(this.rebuildArchetype(o.archetype),this.resetCycle()),this.currentPuffStyle!==o.shape.puffStyle){this.currentPuffStyle=o.shape.puffStyle;let A=this.puffGeoCache[this.currentPuffStyle];if(!A){let O=Je(this.currentPuffStyle),Q=Je(this.currentPuffStyle);O.setAttribute("aPuffMeta",this.fireMetaAttr),Q.setAttribute("aPuffMeta",this.smokeMetaAttr),A={fire:O,smoke:Q},this.puffGeoCache[this.currentPuffStyle]=A}this.firePuffGeo=A.fire,this.smokePuffGeo=A.smoke,this.firePuffMesh.geometry=A.fire,this.smokePuffMesh.geometry=A.smoke}if(this.currentDebrisStyle!==o.shape.debrisStyle){this.currentDebrisStyle=o.shape.debrisStyle;let A=this.debrisGeoCache[this.currentDebrisStyle];A||(A=Lt(this.currentDebrisStyle),this.debrisGeoCache[this.currentDebrisStyle]=A),this.debrisGeo=A,this.debrisMesh.geometry=A}let s=Math.max(.3,o.shape.duration);if(m){if(this.elapsed+=c*o.shape.animSpeed,this.cycleTime+=c,this.impactCooldown>0&&(this.impactCooldown-=c),this.vulcanCooldown>0&&(this.vulcanCooldown-=c),!this.startFired&&(this.startFired=!0,e.onStart?.(o),o.archetype==="blast"||o.archetype==="nuke"||o.archetype==="lighting_strike"||o.archetype==="earthcrack")){let A=o.archetype==="nuke"?.75:.48;e.onCameraShake?.(Math.max(A,o.events.atPeak.cameraShake))}this.cycleTime>=s&&(this.endFired||(this.endFired=!0,e.onEnd?.(o)),g==="loop"?(this.cycleTime=0,this.puffBurstPlays=0,this.cycleId+=1,this.peakFired=!1,this.startFired=!1,this.endFired=!1,this.burstSpawned=!1,this.iceShardImpacted.fill(!1),this.rainDropletImpacted.fill(!1),o.archetype==="debris"?this.initChunkPhysics(14,2.2,2.8,5.2,.35):o.archetype==="debris_rock"?this.initChunkPhysics(16,2.35,2.5,4.9,.28):o.archetype==="aura_debris"?this.initChunkPhysics(14,1.35,.55,1.45,.2):o.archetype==="earth_mine_cluster"&&this.initChunkPhysics(18,3.1,2.6,5.8,.45)):this.cycleTime=s)}let r=ga(this.cycleTime,s,o.shape.fadeInTime,o.shape.fadeOutTime,o.shape.fadeStyle,g),l=r.completed,a=r.progress,p=l?0:1,d=r.envelope;if(this.effectGroup.visible=!l,l)return this.impactGroup.visible=!1,this.bounceGroup.visible=!1,this.flashMesh.visible=!1,this.decalMesh.visible=!1,this.firePuffMesh.count=0,this.smokePuffMesh.count=0,this.sparkMesh.count=0,this.debrisMesh.count=0,!0;this.bounceGroup.visible=!0;let b=o.shader.pixelMode==="pixelated"?0:o.shader.pixelMode==="dithered"?1:2,f=_a[o.archetype],v=o.shader.blendMode==="add"?n.AdditiveBlending:n.NormalBlending,y=o.directional.offsetX,M=o.directional.offsetY,E=o.directional.offsetZ;if(o.directional.aimMode==="orbit"){let A=this.elapsed*o.directional.orbitSpeed,[O,Q,$]=Ft(A,o.directional.orbitRadius,o.directional.orbitStyle,o.directional.orbitWave);y+=O,M+=Q,E+=$}if((o.collision.snapToGround||o.directional.aimMode==="ground_projected")&&(M=Ke(y,M+.5,E,t)+.03+(o.directional.offsetY-1.5)),this.hasPrevOrigin&&c>1e-4){let A=Math.hypot(y-this.prevOrigin.x,M-this.prevOrigin.y,E-this.prevOrigin.z)/c;this.originSpeed=this.originSpeed*.72+A*.28}this.prevOrigin.set(y,M,E),this.hasPrevOrigin=!0,this.currentOrigin.set(y,M,E),this.effectGroup.position.set(y,M,E);let R=o.directional.yaw,P=o.directional.pitch,q=o.directional.roll;if(o.directional.aimMode==="entity_facing"){let A=0-y,O=1.2-M,Q=2.2-E,$=Math.hypot(A,Q)||1;R=Math.atan2(A,Q)*180/Math.PI,P=Math.atan2(O,$)*180/Math.PI}else o.directional.followGizmo&&(R+=t.location.rotY,P+=t.location.rotX,q+=t.location.rotZ);let[I,z,B]=ya(R,P),T=o.shape.scale,Y=o.shape.length,Ue=o.shape.thickness,pe=o.archetype==="laser_beam"||o.archetype==="concentrated_laser_beam"||o.archetype==="laser_blast"||o.archetype==="gatling_laser"||o.archetype==="gatling_projectile"||o.archetype==="electric_circuit"||o.archetype==="tesla_circuit_directional",de=o.archetype==="firebreath",Va=pe||de||o.archetype==="hex_shield_panel"||o.archetype==="directional_trail"||o.archetype==="earth_columns"||o.archetype==="earthquake"||o.archetype==="signal_flare"||o.archetype==="signal_wave"||o.archetype==="zigzag_wave"||o.archetype==="burst"||o.archetype==="bullet_sparkle"||o.archetype==="bullet_row_directional"||o.archetype==="sparkles_directional"||o.archetype==="impact"||o.archetype==="mega_dash"||o.archetype==="side_dust"||o.archetype==="consecutive_punches"||o.archetype==="impact_punch_directional"||o.archetype==="water_run_directional"||o.archetype==="fire_columns_directional"||o.archetype==="geyser_flames_directional"||o.archetype==="multi_geyser"||o.archetype==="ice_spikes_directional"||o.archetype==="rain_ice_shard"||o.archetype==="ice_shard_shot"||o.archetype==="rain_fireballs"||o.archetype==="fireball"||o.archetype==="slash"||o.archetype==="claw_slash"||o.archetype==="saber_slash"||o.archetype==="slash_blow"||o.archetype==="disc_vortex_directional"||o.archetype==="wind_blow"||o.archetype==="smoke_trail"||o.archetype==="lighting_sword"||o.archetype==="whoosh"||o.archetype==="whoosh_multi"||o.archetype==="burrow_dust"||o.archetype==="laser_sweep",It=o.archetype==="geyser"||o.archetype==="geyser_flames"||o.archetype==="flames_geyser"||o.archetype==="tornado"||o.archetype==="tornado_pole"||o.archetype==="frozen_tornado"||o.archetype==="spiral_tornado"||o.archetype==="vortex_spiral"||o.archetype==="spiral"||o.archetype==="flames_spiral"||o.archetype==="aura_blast"||o.archetype==="aura_charge"||o.archetype==="aura_charge_chakra"||o.archetype==="aura_eldritch"||o.archetype==="liquid_aura"||o.archetype==="aura_flash"||o.archetype==="aura_nuke"||o.archetype==="acid_tornado"||o.archetype==="burning_tornado"||o.archetype==="fire_column_single"||o.archetype==="ice_spike_single"||o.archetype==="lighting_bolt"||o.archetype==="straight_nuke"||o.archetype==="teleport"||o.archetype==="thorus_nuke"||o.archetype==="warp"||o.archetype==="warp_wave"||o.archetype==="cylinder_glow"||o.archetype==="shift_spikes"||o.archetype==="whirlwind";Va?(Ga.set(I,z,B).normalize(),le.setFromUnitVectors(sa,Ga),Me.setFromQuaternion(le,"YXZ"),Me.z+=q*Math.PI/180,this.effectGroup.rotation.copy(Me)):this.effectGroup.rotation.set(P*Math.PI/180,R*Math.PI/180,q*Math.PI/180);let rt=0,De=[0,-99,0],ze=[.5,.5,.5],nt=Y,oe=null;for(let A of this.beamSegmentPool)A.group.visible=!1;if(pe||de){let A=Ze([y,M,E],[I,z,B],Y,o,t);if(A.occluder&&(o.collision.hitBehavior==="hollow"||o.collision.hitBehavior==="skip")&&(rt=1,De=A.occluder.center,ze=A.occluder.halfSize,nt=A.occluder.hitDist),de)this.effectGroup.scale.set(T,T,Y);else{this.effectGroup.scale.set(1,1,1);let $=T*Ue*2.4,X=Math.max(.15,A.segments[0]?.length??Y);for(let G of this.beamMeshes)G.scale.set($,$,X);for(let G=1;G<Math.min(A.segments.length,Aa+1);G++){let W=A.segments[G],N=this.beamSegmentPool[G-1];if(!N)break;N.group.visible=!0,N.group.position.set(W.start[0],W.start[1],W.start[2]),Ha.set(W.dir[0],W.dir[1],W.dir[2]).normalize(),le.setFromUnitVectors(sa,Ha),N.group.quaternion.copy(le);let te=Math.max(.55,1-W.bounceDepth*.22);N.outer.scale.set($*te,$*te,Math.max(.1,W.length)),N.inner.scale.set($*te,$*te,Math.max(.1,W.length))}if(o.archetype==="gatling_laser"||o.archetype==="gatling_projectile"){let G=Math.max(.15,o.directional.orbitRadius);for(let W of this.animatedParts)if(W.kind==="gatlingMuzzle"){let N=W.index/4*Math.PI*2+this.elapsed*2.2;W.mesh.position.set(Math.cos(N)*G*T,Math.sin(N)*G*T,0)}else if(W.kind==="gatlingBolt"){let N=W.index/4*Math.PI*2+this.elapsed*2.2,te=(this.elapsed*3.2+W.index*.25)%1;W.mesh.position.set(Math.cos(N)*G*T,Math.sin(N)*G*T,te*X)}if(o.archetype==="gatling_laser")for(let W=0;W<this.beamMeshes.length;W++){let N=W/4*Math.PI*2+this.elapsed*2.2;this.beamMeshes[W].position.set(Math.cos(N)*G*T,Math.sin(N)*G*T,0)}}if(o.archetype==="tesla_circuit_directional"&&this.beamMeshes.length>=2){let G=Math.round(o.shape.turbulence*20)/20,W=Math.round(o.shader.distortion*20)/20;if(G!==this.lastTeslaTurb||W!==this.lastTeslaDistort){this.lastTeslaTurb=G,this.lastTeslaDistort=W;let N=.06+G*.34+W*.14,te=Math.round(6+G*11),ee=this.beamMeshes[0],i=this.beamMeshes[1];ee.geometry.dispose(),i.geometry.dispose(),ee.geometry=Ae(88,N,te),i.geometry=Ae(88,N*.68,te)}}}let O=A.impacts[0],Q=!pe||o.shape.fadeStyle!=="root_tail"||o.shape.fadeInTime<=.04||r.inLevel>=.78;if(O&&O.hit&&Q){if(o.collision.spawnImpactFlare){this.impactGroup.visible=!0,this.impactGroup.position.set(O.point[0],O.point[1],O.point[2]);let $=.75+.35*Math.sin(this.elapsed*18);this.impactGroup.scale.setScalar(Math.max(.45,T*Ue*2.6*$)),this.impactGroup.rotation.y+=c*4.5}else this.impactGroup.visible=!1;m&&this.impactCooldown<=0&&(this.impactCooldown=.22,e.onImpact?.(O.point[0],O.point[1],O.point[2],O.kind==="entity"?"entity":"block",o))}else this.impactGroup.visible=!1}else{if(this.impactGroup.visible=!1,It){let i=o.archetype==="geyser"||o.archetype==="geyser_flames"?o.shape.height??Y:Y;this.effectGroup.scale.set(T,i,T)}else o.archetype==="earth_columns"||o.archetype==="signal_wave"||o.archetype==="zigzag_wave"?this.effectGroup.scale.set(T,T,Y/4.2):o.archetype==="laser_sweep"?this.effectGroup.scale.set(T,T,Math.max(.4,Y/3.8)):this.effectGroup.scale.set(T,T,T);if(o.archetype==="hex_shield_panel"&&this.panelShieldMeshes){let i=Math.round(Math.max(.6,Math.min(8,o.shape.length))*20)/20,h=Math.round(Math.max(.6,Math.min(6,.9+o.shape.thickness*1.9))*20)/20,w=Math.round(Math.min(1,Math.max(0,o.shape.swirl/1.5))*40)/40,k=Math.round(Math.max(.04,Math.min(.22,.045+o.shape.thickness*.04))*100)/100,D=`${i}|${h}|${w}|${k}`;if(D!==this.lastPanelShieldKey){this.lastPanelShieldKey=D;let V=this.panelShieldMeshes;V.panel.geometry.dispose(),V.topRim.geometry.dispose(),V.bottomRim.geometry.dispose(),V.leftRim.geometry.dispose(),V.rightRim.geometry.dispose(),V.panel.geometry=_e(i,h,w,24,12),V.topRim.geometry=_e(i+k*.6,k,w,24,1),V.bottomRim.geometry=_e(i+k*.6,k,w,24,1),V.topRim.position.y=h*.5,V.bottomRim.position.y=-h*.5,V.leftRim.geometry=new n.BoxGeometry(k,h+k,.045),V.rightRim.geometry=new n.BoxGeometry(k,h+k,.045);let _=i*.5,x=0,C=0;if(w>=.005){let U=w*(Math.PI*.62),L=i/U;_=Math.sin(U*.5)*L,x=Math.cos(U*.5)*L-L,C=U*.5}V.leftRim.position.set(-_,0,x),V.leftRim.rotation.y=-C,V.rightRim.position.set(_,0,x),V.rightRim.rotation.y=C,V.centerHex.position.z=.06,V.centerHex.scale.setScalar(Math.max(.5,Math.min(1.6,Math.min(i,h)/1.45)))}}let A=1/Math.max(.2,T),O=Y*A,Q=Y,$=!1,X=o.archetype==="slash"||o.archetype==="claw_slash"||o.archetype==="saber_slash",G=o.archetype==="impact_punch_directional"||o.archetype==="slash_rift"||o.archetype==="slash_blow"||o.archetype==="fireball"||o.archetype==="earthquake"||o.archetype==="lighting_sword"||o.archetype==="whoosh"||o.archetype==="whoosh_multi"||o.archetype==="burrow_dust";if(o.archetype==="burst"||o.archetype==="bullet_row_directional"||X||G){let i=X?Math.max(1.25,T*1.65):Y,h=Ze([y,M,E],[I,z,B],i,o,t);Q=Math.max(.35,h.segments[0]?.length??i),h.occluder&&(o.collision.hitBehavior==="hollow"||o.collision.hitBehavior==="skip")&&(rt=1,De=h.occluder.center,ze=h.occluder.halfSize,nt=h.occluder.hitDist);let w=h.impacts[0];if($=!!(w&&w.hit),w&&w.hit&&X)(o.collision.stopOnCollision||o.collision.hitBehavior==="stop")&&(rt=1,De=w.point,ze=[.45,.85,.45],nt=Math.max(.25,Q)),a>=.18&&a<=.78&&(o.collision.spawnImpactFlare&&(this.impactGroup.visible=!0,this.impactGroup.position.set(w.point[0],w.point[1],w.point[2]),this.impactGroup.scale.setScalar(Math.max(.4,T*.72))),m&&this.impactCooldown<=0&&(this.impactCooldown=.28,e.onImpact?.(w.point[0],w.point[1],w.point[2],w.kind==="entity"?"entity":"block",o)));else if(w&&w.hit&&G){let k=o.archetype==="impact_punch_directional"?1.85:o.archetype==="whoosh"||o.archetype==="whoosh_multi"?1.55:1.2;Math.min(1,a*k)>=Q/Math.max(.35,Y)-.08&&(o.collision.spawnImpactFlare&&(this.impactGroup.visible=!0,this.impactGroup.position.set(w.point[0],w.point[1],w.point[2]),this.impactGroup.scale.setScalar(Math.max(.45,T*.85))),m&&this.impactCooldown<=0&&(this.impactCooldown=.35,e.onImpact?.(w.point[0],w.point[1],w.point[2],w.kind==="entity"?"entity":"block",o)))}}let W=Q*A;oe=o.archetype==="burrow_dust"?Pa(a,O,W,$,o.collision.stopOnCollision,o.collision.hitBehavior):null;let N=o.collision.collideWith!=="none"?Se(t):null,te=Ke(y,M+.5,E,t)+.14;this.effectGroup.updateMatrixWorld(),Ba.copy(this.effectGroup.quaternion).invert();let ee=o.archetype!=="debris_rock"||a>=.12;if(m&&ee&&(o.archetype==="debris"||o.archetype==="debris_rock"||o.archetype==="aura_debris"||o.archetype==="earth_mine_cluster")&&this.chunkPhysics.length>0){let i=o.archetype==="aura_debris"?Math.max(2.2,Math.abs(o.collision.debrisGravity)*.65):o.collision.debrisGravity,h=o.collision.debrisDrag,w=o.collision.debrisBounce,k=Math.exp(-h*c),D=Math.max(.08,(Ke(y,M+.5,E,t)-M)*A+.14),V=o.collision.collideWith!=="none"?Se(t):null;for(let _ of this.chunkPhysics)if(!_.grounded&&(_.vx*=k,_.vy=_.vy*k+i*c,_.vz*=k,_.x+=_.vx*c,_.y+=_.vy*c,_.z+=_.vz*c,_.rx+=_.vrx*c,_.ry+=_.vry*c,o.collision.collideWith!=="none"&&_.y<D&&(_.y=D,Math.abs(_.vy)>.45?(_.vy=-_.vy*w,_.vx*=.72,_.vz*=.72,_.vrx*=.65,_.vry*=.65):(_.vy=0,_.vx*=.5,_.vz*=.5,Math.hypot(_.vx,_.vz)<.08&&(_.grounded=!0))),V&&(o.collision.collideWith==="both"||o.collision.collideWith==="blocks"))){let x=y+_.x*T,C=M+_.y*T,U=E+_.z*T;for(let L of V.blocks)x>=L.minX&&x<=L.maxX&&C>=L.minY&&C<=L.maxY&&U>=L.minZ&&U<=L.maxZ&&(_.vy=Math.abs(_.vy)*w,_.y=(L.maxY-M)*A+.12,_.vx*=.75,_.vz*=.75)}}for(let i of this.animatedParts)if(i.kind==="spinY")i.mesh.rotation.y=this.elapsed*1.4;else if(i.kind==="spinYReverse")i.mesh.rotation.y=-this.elapsed*1.9;else if(i.kind==="spinZ")i.mesh.rotation.z=this.elapsed*2.2;else if(i.kind==="spinZReverse")i.mesh.rotation.z=-this.elapsed*2.4;else if(i.kind==="spinSlow")i.mesh.rotation.y=-this.elapsed*.6;else if(i.kind==="pulseCore"){let h=.9+.14*Math.sin(this.elapsed*6);i.mesh.scale.setScalar(h)}else if(i.kind==="orbitRing")i.mesh.rotation.z=this.elapsed*(1.8+i.index*.7),i.mesh.rotation.y=this.elapsed*.9*(i.index%2===0?1:-1);else if(i.kind==="orbitDraw")i.mesh.rotation.y=this.elapsed*Math.max(1.2,Math.abs(o.directional.orbitSpeed));else if(i.kind==="floatSlow")i.mesh.position.y=Math.sin(this.elapsed*1.4+i.index)*.1,i.mesh.rotation.y=this.elapsed*.35;else if(i.kind==="nukeCap"){let h=2+a*.65;i.mesh.position.y=h}else if(i.kind==="rockSpike"){let h=Math.min(1,a*3.2);i.mesh.scale.set(1,h,1)}else if(i.kind==="earthPillar"){let h=Math.min(1,Math.max(.06,(a-i.index*.08)/.14));i.mesh.scale.set(1,h,1),i.mesh.position.y=0}else if(i.kind==="geyserColumn"){let h=.14+Math.min(.24,o.shape.turbulence*.11),w=o.archetype==="geyser"?1-h+h*Math.sin(this.elapsed*7.5):1-h+h*Math.sin(this.elapsed*7.5+i.index);i.mesh.scale.set(1,w,1);let k=o.shape.swirl*.65;i.mesh.rotation.y=this.elapsed*((i.index===0?1.2:-.9)+k*(i.index===0?1:-.7))}else if(i.kind==="geyserCrownDissolveUp"){let h=.14+Math.min(.24,o.shape.turbulence*.11),w=1-h+h*Math.sin(this.elapsed*7.5),k=Math.max(0,1-r.outLevel);i.mesh.position.y=w*.9,i.mesh.scale.set(1+k*.15,1+k*.1,1+k*.15),i.mesh.rotation.y=0}else if(i.kind==="waterSplashCrownRise"){let h=Math.min(1,a/.22),w=Math.max(0,(a-.35)/.65);i.mesh.scale.set(.82+h*.22+w*.14,Math.max(.15,h*(1+w*.12)),.82+h*.22+w*.14),i.mesh.position.y=w*.22}else if(i.kind==="waterSplashBubble"){let h=.2+i.index%5*.06,w=a>h;if(i.mesh.visible=w,w){let k=Math.min(1,(a-h)/Math.max(.15,1-h)),D=i.index/14*Math.PI*2+Math.sin(this.elapsed*3+i.index)*.16,V=.45+i.index%3*.26+k*.28;i.mesh.position.set(Math.cos(D)*V,.38+k*(1.35+i.index%4*.22),Math.sin(D)*V);let _=k>.78?Math.max(.05,1-(k-.78)/.22):Math.min(1,k*3.5);i.mesh.scale.setScalar(_)}}else if(i.kind==="geyserSplitFlame"){let h=Math.min(1,a/.16),w=a>.78?Math.max(.35,1-(a-.78)*1.8):1;i.mesh.scale.set(h*(.9+.12*Math.sin(this.elapsed*9+i.index)),Math.max(.12,h*w),h)}else if(i.kind==="geyserEmberFleck"){let h=a>.52;if(i.mesh.visible=h,h){let w=(a-.52)/.48;i.mesh.position.y=.35+w*.75+i.index*.08,i.mesh.scale.setScalar(1-w*.6)}}else if(i.kind==="multiGeyser"){let h=i.index/4,w=.45+h*Math.max(1.2,O-.5);i.mesh.position.set(0,0,w);let k=Math.min(1,Math.max(0,(a-h*.32)/.22));if(i.mesh.visible=k>.02,i.mesh.visible){let D=(o.shape.height??2.2)*A,V=1+Math.min(.2,o.shape.turbulence*.09)*Math.sin(this.elapsed*7.5+i.index*1.1),_=(.68+h*.45)*(.28+.72*k)*D*V;i.mesh.scale.set(1,_,1),i.mesh.rotation.y=0;let x=i.mesh.children[1],C=i.mesh.children[2],U=i.mesh.children[3],L=o.shape.swirl*.65;x&&(x.rotation.y=this.elapsed*(1.2+L)+i.index*.6),C&&(C.rotation.y=-this.elapsed*(.9+L*.7)+i.index*.4),U&&(U.rotation.y=0)}}else if(i.kind==="dirTrail")i.mesh.rotation.y=-Math.PI/2+Math.sin(a*Math.PI)*.55;else if(i.kind==="signalPulse"){let h=(a*2+i.index*.25)%1;i.mesh.position.z=h*3.6,i.mesh.scale.setScalar(.55+h*1.4)}else if(i.kind==="fleenDot"&&this.fleenCurve){let h=this.fleenCurve.getPoint(this.elapsed*.55%1,ne);i.mesh.position.copy(h)}else if(i.kind==="chargeCore"){let h=o.events.atPeak.peakProgress,w=a<h?.25+a/h*.95:1.2+(a-h)/Math.max(.05,1-h)*1.6;i.mesh.scale.setScalar(w)}else if(i.kind==="chargeAura"){let h=o.events.atPeak.peakProgress,w=a<h?1.35-a/h*.75:.6+(a-h)/Math.max(.05,1-h)*2.2;i.mesh.scale.setScalar(w)}else if(i.kind==="blastRing")i.mesh.scale.setScalar(.35+a*1.65);else if(i.kind==="blastSpire")i.mesh.scale.set(.5+a*.8,Math.max(.1,1.3-a*.7),.5+a*.8);else if(i.kind==="lightningMultiStrike"){let h=i.index*.18,w=.24,k=a>=h&&a<=h+w;if(i.mesh.visible=k,k){let D=(a-h)/w,V=D<.25?.6+D/.25*.75:Math.max(.25,1.35-(D-.25)*1.4);i.mesh.scale.set(V,1,V)}}else if(i.kind==="lightningMultiRing"){let h=i.index*.18,w=.24;if(a>=h&&a<=h+w){let k=(a-h)/w;i.mesh.scale.setScalar(.35+k*1.65)}}else if(i.kind==="meteorFloat"){i.mesh.position.set(0,Math.sin(this.elapsed*2.6)*.12,0),i.mesh.rotation.y=this.elapsed*1.4,i.mesh.rotation.x=this.elapsed*.7;let h=.94+.08*Math.sin(this.elapsed*7.5);i.mesh.scale.setScalar(h)}else if(i.kind==="meteorWindTrail"){let h=o.directional.aimMode==="orbit"||this.originSpeed>.2;if(i.mesh.visible=h,h){let w=Math.min(1.6,Math.max(.55,this.originSpeed*.25));i.mesh.scale.set(.85,.85,w),i.mesh.rotation.z=this.elapsed*5.2}}else if(i.kind==="meteoriteFrag"){let h=(a*1.5+i.index*.12)%1,w=i.mesh.position.x,k=i.mesh.position.z,D=4.4,V=.18,_="block";if(o.collision.collideWith!=="none"){let U=Ze([y+w*T,M+D*T,E+k*T],[0,-1,0],D*T+.5,o,t).impacts[0];U&&U.hit&&(o.collision.stopOnCollision||o.collision.hitBehavior==="stop")&&(V=Math.max(.12,(U.point[1]-M)*A),_=U.kind==="entity"?"entity":"block")}let x=D*(1-h)+V*h;if(h<.25)this.meteoriteImpacted[i.index]=!1,i.mesh.visible=!0,i.mesh.position.y=x;else if(h>=.92&&(o.collision.stopOnCollision||o.collision.collideWith!=="none")){if(i.mesh.position.y=V,i.mesh.visible=h<.98,!this.meteoriteImpacted[i.index]&&m){this.meteoriteImpacted[i.index]=!0;let C=y+w*T,U=M+V*T,L=E+k*T;o.collision.spawnImpactFlare&&(this.impactGroup.visible=!0,this.impactGroup.position.set(C,U,L),this.impactGroup.scale.setScalar(Math.max(.45,T*.8))),e.onImpact?.(C,U,L,_,o)}}else i.mesh.visible=!0,i.mesh.position.y=x;i.mesh.rotation.y=this.elapsed*2.5+i.index}else if(i.kind==="groundSmashAscent")i.mesh.position.y=.35+Math.sin(a*Math.PI)*2.8,i.mesh.rotation.x=this.elapsed*2,i.mesh.rotation.y=this.elapsed*1.5;else if(i.kind==="waveWhip")i.mesh.rotation.z=this.elapsed*3.5,i.mesh.position.z=Math.sin(this.elapsed*4)*.2;else if(i.kind==="auraChargeShell"){let h=.32+.68*Math.min(1,a/.22),w=.92+.08*Math.sin(this.elapsed*10+i.index),k=a>.65?Math.max(.65,1-(a-.65)*.55):1;i.mesh.scale.set(w*k,Math.max(.28,h),w*k),i.mesh.rotation.y=this.elapsed*(1.2+i.index*.65)}else if(i.kind==="auraChargeGroundRing")i.mesh.scale.setScalar(.82+.18*Math.sin(this.elapsed*7)),i.mesh.rotation.z=this.elapsed*1.5;else if(i.kind==="auraBlastCore"){let h=Math.min(1.15,.2+a*2.4)*(1-Math.max(0,a-.5)*1.3);i.mesh.scale.setScalar(Math.max(.05,h))}else if(i.kind==="auraBlastSmoke"){let h=i.index/8*Math.PI*2,w=.45+a*.92;i.mesh.position.set(Math.cos(h)*w,.22+a*.58+i.index%3*.08,Math.sin(h)*w);let k=Math.min(1.35,.35+a*1.9)*(1-Math.max(0,a-.68)*1.4);i.mesh.scale.setScalar(Math.max(.06,k))}else if(i.kind==="auraBlastRing"){let h=.45+a*1.55;i.mesh.scale.setScalar(h),i.mesh.rotation.z=this.elapsed*(i.index===0?2.4:-2.1)}else if(i.kind==="acidFluidCoil"){i.mesh.rotation.y=this.elapsed*(3.6+i.index*.55)+i.index/4*Math.PI*2;let h=Math.sin(this.elapsed*3.2+i.index)*.05;i.mesh.position.set(h,0,Math.cos(this.elapsed*2.9+i.index)*.05)}else if(i.kind==="burningTornadoFlame"){let h=(this.elapsed*.85+i.index/8)%1;i.mesh.position.y=h*.82,i.mesh.rotation.y=this.elapsed*(4.4+i.index%3*1.1)+i.index/8*Math.PI*2;let w=Math.sin(h*Math.PI);i.mesh.scale.set(.75+h*.65,.6+w*.75,.75+h*.65)}else if(i.kind==="acidTornadoBand"){let h=Math.sin(this.elapsed*4.5+i.index*.7)*.06;i.mesh.position.x=h,i.mesh.rotation.y=this.elapsed*(4.2+i.index%3*1.4)+i.index*.85;let w=Math.min(1,a*3.5);i.mesh.scale.setScalar(w)}else if(i.kind==="auraSphereGroundRing"){let h=a<.52;i.mesh.visible=h,i.mesh.scale.setScalar(.35+Math.min(1,a/.45)*1.25)}else if(i.kind==="auraSphereCore"){let h=a<.3?a/.3:1,w=a>.65?Math.max(.05,1-(a-.65)/.35):1;i.mesh.scale.setScalar(Math.max(.05,(.3+h*.72)*w)),i.mesh.rotation.y=this.elapsed*1.2}else if(i.kind==="auraSphereWind"){let h=.75+Math.max(0,a-.42)*1.45;i.mesh.scale.setScalar(h),i.mesh.rotation.y=this.elapsed*(3.2+i.index*.55)+i.index/8*Math.PI*2}else if(i.kind==="impactBurstRing"){let h=.35+a*1.45;i.mesh.scale.setScalar(h*(i.index===0?1:.85)),i.mesh.rotation.z=this.elapsed*(i.index===0?.4:-.6)}else if(i.kind==="impactSpeedRay"){let h=i.index/10*Math.PI*2+.15,w=.55+a*1.45;i.mesh.position.set(Math.cos(h)*w,Math.sin(h)*w,0),i.mesh.scale.set(1-a*.4,.5+a*.8,1)}else if(i.kind==="thorusOrb"){let h=a<.35;if(i.mesh.visible=h,h){let w=a/.35;i.mesh.scale.setScalar(Math.sin(w*Math.PI)*1.35+.15)}}else if(i.kind==="thorusGroundRing")i.mesh.scale.setScalar(.32+a*1.65);else if(i.kind==="thorusStem"){let h=Math.min(1,a/.45);i.mesh.scale.set(.85+a*.3,Math.max(.08,h),.85+a*.3),i.mesh.position.y=h*.44}else if(i.kind==="thorusTier"){let h=Math.min(1,Math.max(.05,(a-.08)/.65));i.mesh.position.y=.18+h*(.36+i.index*.18);let w=.35+h*.85;i.mesh.scale.set(w,.45+(1-Math.max(0,a-.65))*.25,w)}else if(i.kind==="straightNukeTier"){let h=Math.min(1,Math.max(.05,(a-.05)/.62));i.mesh.position.y=.1+h*(.14+i.index*.18);let w=.38+h*.88;i.mesh.scale.set(w,.48+(1-Math.max(0,a-.68))*.22,w)}else if(i.kind==="lavaBubblePop"){let h=a<.35?.4+a/.35*.85:Math.max(.06,1.25-(a-.35)/.3*1.2);i.mesh.visible=a<.65,i.mesh.scale.set(h*1.08,h*.88,h*1.08)}else if(i.kind==="lavaOrb"){let h=a<.45?.35+a/.45*.85:Math.max(.15,1.2-(a-.45)*1.35);i.mesh.scale.setScalar(h),i.mesh.position.y=.22+Math.sin(a*Math.PI)*.52}else if(i.kind==="lavaCrescent"){let h=Math.min(1,Math.max(0,(a-.1)/.82));i.mesh.scale.set(.4+h*1.25,.35+Math.sin(h*Math.PI)*1.05,.4+h*1.25),i.mesh.position.y=.06+Math.sin(h*Math.PI)*.26,i.mesh.rotation.y=i.index/4*Math.PI*2+.25+h*.45}else if(i.kind==="megaDashShell"){let h=Math.min(1,a/.85);i.mesh.position.z=h*Math.max(1.2,O*.55),i.mesh.scale.setScalar(.55+h*.72)}else if(i.kind==="megaDashRing"){let h=Math.min(1,a/.85);i.mesh.position.z=1.1+h*Math.max(1.5,O*.72),i.mesh.scale.setScalar(.65+h*.88)}else if(i.kind==="sidePlumeForward"){let h=Math.min(1,a*1.45);i.mesh.position.z=h*Math.max(.8,O*.42),i.mesh.scale.set(.65+h*.6,.55+h*.55,.65+h*.85)}else if(i.kind==="circuitArchRise"){let h=Math.min(1,a/.35);i.mesh.scale.set(.75+h*.35,.25+h*.85,1),i.mesh.position.y=Math.max(0,a-.5)*.55}else if(i.kind==="circuitBaseSpark"){let h=.75+.35*Math.sin(this.elapsed*22+i.index*2.1);i.mesh.scale.setScalar(h*(1-Math.max(0,a-.7)*2.5))}else if(i.kind==="starGlowOnce"){let h=Math.max(.05,Math.pow(Math.sin(a*Math.PI),.45));i.mesh.scale.setScalar(h*1.25),i.mesh.rotation.set(0,0,0)}else if(i.kind==="fireColumnStatic"){let h=.42+.58*Math.min(1,a/.22);i.mesh.scale.set(1,Math.max(.38,h),1)}else if(i.kind==="fireColumnBaseRing"){let h=Math.min(1,a/.32);i.mesh.scale.setScalar(.45+h*.75)}else if(i.kind==="fireColumnRow"){let h=i.index/4;i.mesh.position.z=.45+h*Math.max(1.2,O-.5);let w=Math.min(1,Math.max(0,(a-h*.32)/.22));i.mesh.visible=w>.02,i.mesh.visible&&i.mesh.scale.set(1,.28+.72*w,1)}else if(i.kind==="glassShard"){let h=i.index/12*Math.PI*2+i.index%3*.18,w=.48+i.index%3*.45;if(a<.3){let k=Math.min(1,a/.2);i.mesh.position.set(Math.cos(h)*w,.04*k,Math.sin(h)*w),i.mesh.rotation.set(0,-h+.4,0),i.mesh.scale.setScalar(k)}else{let k=(a-.3)/.7,D=w+k*1.45,V=.05+k*(1.55+i.index%3*.35)-k*k*.9;i.mesh.position.set(Math.cos(h)*D,Math.max(.03,V),Math.sin(h)*D),i.mesh.rotation.set(k*(2.5+i.index*.4),-h+k*3,k*2.2),i.mesh.scale.setScalar(Math.max(.08,1-k*.65))}}else if(i.kind==="burstOriginFlare"){let h=a<.22?.5+a/.22*.85:Math.max(.15,1.35-(a-.22)*1.6);i.mesh.scale.setScalar(h)}else if(i.kind==="burstProjectile"){let h=Re(a,i.index,5,.42,.52);if(i.mesh.visible=h.active,h.active){let w=(i.index-2)/2*(o.directional.spreadAngle*Math.PI)/180,k=(i.index%2-.5)*.16,D=.3+h.travel*Math.max(1,W);i.mesh.position.set(Math.sin(w)*D*.35,k*D*.4,D),i.mesh.scale.set(.7+h.fade*.35,.7+h.fade*.35,.8+h.travel*.5)}}else if(i.kind==="bulletSparklePlume"){let h=Math.min(1,a/.24),w=a>.68?Math.max(.12,1-(a-.68)*2.2):1;i.mesh.scale.set(.85*w,.85*w,Math.max(.08,h*Math.max(.8,O*.38)))}else if(i.kind==="bulletCrackBase"){let h=Math.min(1,a/.14);i.mesh.scale.setScalar(h)}else if(i.kind==="bulletCinder"){let h=i.index/5*Math.PI*2+.4,w=Math.min(1,a/.85);i.mesh.position.set(Math.cos(h)*w*.65,Math.sin(h)*w*.65,.2+w*Math.max(.9,O*.32)),i.mesh.scale.setScalar(Math.max(.08,1-w*.75))}else if(i.kind==="bulletRowSparkle"){let h=i.index/5;i.mesh.position.z=.4+h*Math.max(1.2,W-.5);let w=Re(a,i.index,6,.42,.55);if(i.mesh.visible=w.active,w.active){let k=Math.min(1,w.travel*2.4);i.mesh.scale.set(1,Math.max(.1,k*w.fade*1.25),1)}}else if(i.kind==="quakeSlab"){let h=Math.sin(Math.min(1,Math.max(0,a*1.6-i.index%4*.12))*Math.PI);i.mesh.scale.set(1.15,Math.max(.15,h*1.9),.65),i.mesh.position.y=h*.45}else if(i.kind==="lavaBubble"){let h=(this.elapsed*.85+i.index*.23)%1,w=h<.78?.25+h/.78*.95:Math.max(.05,(1-h)*4.5);i.mesh.scale.setScalar(w),i.mesh.position.y=.03+h*.22}else if(i.kind==="starPulse"){let h=.88+.18*Math.sin(this.elapsed*8+i.index*1.5);i.mesh.scale.setScalar(h),i.mesh.rotation.z+=c*3}else if(i.kind==="punchFlurry"){let h=Re(a,i.index,7,.52,.42);if(i.mesh.visible=h.active,h.active){let w=(i.index%3-1)*.42,k=((i.index+1)%3-1)*.32;i.mesh.position.set(w,k,h.travel*Math.max(1.2,O*.78)),i.mesh.scale.setScalar(.55+Math.sin(h.travel*Math.PI)*.65)}}else if(i.kind==="heavyPunch"){let h=Math.min(1,a*1.85),w=Math.max(.35,Math.min(W,O*.72));i.mesh.position.z=Math.min(w,h*Math.max(1.2,O*.72)),i.mesh.scale.setScalar(.5+Math.sin(Math.min(1,h)*Math.PI)*.85)}else if(i.kind==="heavyPunchRing"){let h=Math.min(1,a*1.85),w=Math.max(.35,Math.min(W,O*.62));i.mesh.position.z=Math.min(w,.35+h*Math.max(1,O*.62)),i.mesh.scale.setScalar(.55+h*1.35)}else if(i.kind==="smokeColumnClimb"){let h=(a+i.index*.125)%1;i.mesh.position.set(Math.sin(h*Math.PI*2+i.index)*(.14+h*.24),h*.96,Math.cos(h*Math.PI*1.5+i.index)*(.12+h*.2)),i.mesh.scale.setScalar((.36+h*.95)*(1-Math.max(0,h-.78)*2.5))}else if(i.kind==="iceSpireGrow"){let h=Math.min(1,Math.max(.05,(a*2.2-i.index*.08)*2.5));i.mesh.scale.set(1,h,1)}else if(i.kind==="iceSpireRowGrow"){let h=i.index/5;i.mesh.position.z=.4+h*Math.max(1.2,O-.5);let w=Math.min(1,Math.max(.05,(a-h*.38)/.22));i.mesh.visible=w>.02,i.mesh.scale.set(1,w,1)}else if(i.kind==="rainIceDiagonal"||i.kind==="iceShardShot"){let w=i.kind==="iceShardShot"?Math.min(1,a*1.25):(a*1.55+i.index*.1)%1,[k,D]=i.mesh.userData.baseXY||[0,0];ne.set(k,D,0).applyMatrix4(this.effectGroup.matrixWorld);let V=Ze([ne.x,ne.y,ne.z],[I,z,B],Y,o,t),_=V.impacts[0],x=!!(_&&_.hit),C=(V.segments[0]?.length??Y)*A,U=Ia(w,Math.max(1.2,O),C,x,o.collision.stopOnCollision,o.collision.hitBehavior,o.collision.debrisBounce);if(!U.impacted)this.iceShardImpacted[i.index]=!1,i.mesh.position.set(k,D,U.dist),i.mesh.rotation.set(0,0,this.elapsed*2.8+i.index),i.mesh.scale.setScalar(U.fadeScale);else{if(U.bounced&&_){let L=V.segments[1],F=L?.dir[0]??_.normal[0],j=L?.dir[1]??_.normal[1],Z=L?.dir[2]??_.normal[2];kt.set(F,j,Z).normalize().applyQuaternion(Ba);let K=U.bounceT*Math.max(.65,o.collision.debrisBounce*1.65);i.mesh.position.set(k+kt.x*K,D+kt.y*K,U.dist+kt.z*K),i.mesh.rotation.set(U.bounceT*3.8,i.index,U.bounceT*2.6)}else i.mesh.position.set(k,D,U.dist),i.mesh.rotation.set(0,0,i.index*.7);if(i.mesh.scale.setScalar(U.fadeScale),!this.iceShardImpacted[i.index]&&m&&_){this.iceShardImpacted[i.index]=!0;let L=_.point[0],F=_.point[1],j=_.point[2],Z=i.index*3%Math.max(1,Ve);for(let K=0;K<3;K++){let ae=this.debris[(Z+K)%Ve];if(!ae)continue;let ce=K/3*Math.PI*2+i.index*.7+this.rand()*.5;ae.age=0,ae.life=.5+this.rand()*.35,ae.x=L,ae.y=F,ae.z=j,ae.vx=Math.cos(ce)*(1.2+this.rand()*1.4),ae.vy=1.6+this.rand()*1.8,ae.vz=Math.sin(ce)*(1.2+this.rand()*1.4)}this.impactCooldown<=0&&(this.impactCooldown=.14,e.onImpact?.(L,F,j,_.kind==="entity"?"entity":"block",o))}}}else if(i.kind==="rainFireball"){let[h,w]=i.mesh.userData.baseXZ||[(i.index%4-1.5)*.72,(Math.floor(i.index/4)%4-1.5)*.72],k=(a*2.1+i.index*.17)%1,D=2.32+i.index%4*.2,V=N?xt(y+h*T,E+w*T,M+D*T,N.blocks,N.entities,o.collision.collideWith,te):te,_=Math.max(.12,(V-M)*A+.08),x=Ct(k,D,_,o.collision.stopOnCollision,o.collision.hitBehavior,o.collision.collideWith,o.collision.debrisBounce),C=k<.6?-(1-k/.6)*1.4:x.bouncing?x.bouncePhase*.65:0;i.mesh.position.set(h,x.y,w+C),i.mesh.scale.setScalar(x.bouncing?Math.max(.18,1.05-x.bouncePhase*.6):x.scaleY*.9)}else if(i.kind==="rainLavaDrop"){let[h,w]=i.mesh.userData.baseXZ||[i.mesh.position.x,i.mesh.position.z],k=(a*2.2+i.index*.14)%1,D=2.35+i.index%4*.22,V=y+h*T,_=E+w*T,x=N?xt(V,_,M+D*T,N.blocks,N.entities,o.collision.collideWith,te):te,C=Math.max(.08,(x-M)*A+.06),U=Ct(k,D,C,o.collision.stopOnCollision,o.collision.hitBehavior,o.collision.collideWith,o.collision.debrisBounce);U.impactedNow?!this.rainDropletImpacted[i.index]&&m&&(this.rainDropletImpacted[i.index]=!0,this.impactCooldown<=0&&(this.impactCooldown=.18,e.onImpact?.(V,x,_,"block",o))):this.rainDropletImpacted[i.index]=!1,i.mesh.position.set(h,U.y,w),i.mesh.scale.set(U.scaleX,U.scaleY,U.scaleX)}else if(i.kind==="rainWaterDrop"){let[h,w]=i.mesh.userData.baseXZ||[(i.index%4-1.5)*.72+Math.sin(i.index*2.3)*.22,(Math.floor(i.index/4)%4-1.5)*.72+Math.cos(i.index*1.9)*.22],k=(a*2.4+i.index*.09)%1,D=Math.sin(this.elapsed*8+i.index*1.7)*.12*(.5+o.shape.turbulence),V=2.35+i.index%4*.2,_=y+(h+D)*T,x=E+w*T,C=N?xt(_,x,M+V*T,N.blocks,N.entities,o.collision.collideWith,te):te,U=Math.max(.08,(C-M)*A+.06),L=Ct(k,V,U,o.collision.stopOnCollision,o.collision.hitBehavior,o.collision.collideWith,o.collision.debrisBounce);L.impactedNow?!this.rainDropletImpacted[i.index]&&m&&(this.rainDropletImpacted[i.index]=!0,this.impactCooldown<=0&&(this.impactCooldown=.18,e.onImpact?.(_,C,x,"block",o))):this.rainDropletImpacted[i.index]=!1,i.mesh.position.set(h+D*.65,L.y,w),i.mesh.scale.set(L.scaleX,L.scaleY,L.scaleX)}else if(i.kind==="rainSplashRing")i.mesh.visible=!1;else if(i.kind==="directionalSparkleFan"){let h=i.index/2;i.mesh.position.z=.2+h*Math.max(.8,O*.55);let w=Re(a,i.index,3,.36,.65);i.mesh.visible=w.active,w.active&&i.mesh.scale.setScalar(.6+w.fade*.55)}else if(i.kind==="directionalSparkleFly"){let h=(a*2.4+i.index*.12)%1;i.mesh.position.z=h*Math.max(1,O),i.mesh.scale.setScalar(1-h*.45)}else if(i.kind==="waterWaveSurge"){let h=(a*2+i.index*.18)%1;i.mesh.position.z=h*Math.max(1.2,O),i.mesh.scale.set(1+h*.35,.4+Math.sin(h*Math.PI)*.85,1)}else if(i.kind==="acidHazardRipple"){let h=this.acidHazardReactivePulse,w=(this.elapsed*(.75+h*1.4)+i.index*.5)%1,k=.6+w*(3.6+h*1.6);i.mesh.scale.setScalar(k),i.mesh.visible=h>.08||w<.78}else if(i.kind==="acidSpreadScale"){let h=Math.min(1,Math.pow(a/.68,.7)),w=a>.84?Math.max(.05,1-(a-.84)/.16):1,k=(.14+h*1.15)*w;i.mesh.scale.set(k,1,k)}else if(i.kind==="acidHazardPool")i.mesh.scale.set(1,1,1);else if(i.kind==="acidHazardSat"){let h=i.index/6*Math.PI*2+.35,w=1.24+.12*Math.sin(this.elapsed*2.8+i.index);i.mesh.position.set(Math.cos(h)*w,.025,Math.sin(h)*w)}else if(i.kind==="acidBubbleRise"){let h=(this.elapsed*.9+i.index*.17)%1,w=i.index/6*Math.PI*2+.4,k=.32+i.index%3*.24;i.mesh.position.set(Math.cos(w)*k,.06+h*.95,Math.sin(w)*k),i.mesh.scale.setScalar(.35+Math.sin(h*Math.PI)*.85)}else if(i.kind==="acidSplashCrown"){let h=Math.min(1,a/.22),w=Math.max(0,(a-.35)/.65);i.mesh.scale.set(.78+h*.32+w*.12,Math.max(.18,h),.78+h*.32+w*.12),i.mesh.position.y=w*.14}else if(i.kind==="acidSplashDrop"){let h=i.index/6*Math.PI*2+.2,w=(a*1.8+i.index*.14)%1,k=.35+w*.95,D=.25+w*1.45-w*w*1.15;i.mesh.position.set(Math.cos(h)*k,Math.max(.05,D),Math.sin(h)*k),i.mesh.scale.setScalar(1-w*.45)}else if(i.kind==="auraNukeDisc"){let h=a<.34;if(i.mesh.visible=h,h){let w=a/.34;i.mesh.scale.setScalar(.35+w*1.25),i.mesh.rotation.z=this.elapsed*2.8}}else if(i.kind==="auraNukeBeam"){let h=a>=.18&&a<=.82;if(i.mesh.visible=h,h){let w=(a-.18)/.64,k=Math.min(1,w*3.2),D=Math.sin(w*Math.PI)*1.15+.25;i.mesh.position.y=1,i.mesh.scale.set(D,Math.max(.02,k),D)}}else if(i.kind==="auraNukeCrown"){let h=a>=.32&&a<=.84;if(i.mesh.visible=h,h){let w=(a-.32)/.52,k=.45+Math.sin(w*Math.PI)*.95;i.mesh.scale.set(k,Math.max(.15,k*.9),k)}}else if(i.kind==="auraNukeCollar"){let h=a>=.24&&a<=.96;if(i.mesh.visible=h,h){let w=(a-.24)/.72;i.mesh.scale.setScalar(.42+Math.pow(w,.75)*1.75),i.mesh.position.y=.12+w*.24}}else if(i.kind==="auraNukeCrack"){let h=a>=.45;if(i.mesh.visible=h,h){let w=(a-.45)/.55;i.mesh.scale.setScalar(.65+Math.min(1,w*2)*.7)}}else if(i.kind==="bladeVortexArc"){i.mesh.rotation.y=this.elapsed*(4.2+i.index%3*.9)+i.index/6*Math.PI*2;let h=.85+.22*Math.sin(this.elapsed*7.5+i.index);i.mesh.scale.setScalar(h)}else if(i.kind==="craterNukeDome"){let h=Math.min(1,a/.62),w=(.32+h*1.12)*Math.max(.55,Math.min(2,.7+o.shape.thickness*.65)),k=w*Math.max(.55,Math.min(2.2,o.shape.length/2.2));i.mesh.visible=!0,i.mesh.scale.set(w,k,w),i.mesh.position.y=h*.14,i.mesh.rotation.y=this.elapsed*(.4+o.shape.swirl*.55)*(i.index===0?1:-1)}else if(i.kind==="craterNukeFlare"){let h=Math.min(1,a/.58);i.mesh.visible=a<.75,i.mesh.scale.set(1,1,.4+h*1.1)}else if(i.kind==="debrisChunkFly"){let h=this.chunkPhysics[i.index];if(h){i.mesh.position.set(h.x,h.y,h.z),i.mesh.rotation.set(h.rx,h.ry,i.index*.5);let w=a>.88?Math.max(.05,1-(a-.88)/.12):1;i.mesh.scale.setScalar(w)}}else if(i.kind==="earthMineFloatGroup")i.mesh.position.y=Math.sin(this.elapsed*2.2)*.16,i.mesh.rotation.y=this.elapsed*.65,i.mesh.rotation.x=Math.sin(this.elapsed*1.3)*.12;else if(i.kind==="earthMineFloatShard"){let h=i.mesh.userData.basePos||[0,0,0],w=1+Math.sin(this.elapsed*3.8+i.index*.65)*.1;i.mesh.position.set(h[0]*w,h[1]*w,h[2]*w)}else if(i.kind==="earthMineClusterShard"){let h=this.chunkPhysics[i.index];if(h){i.mesh.position.set(h.x,h.y,h.z),i.mesh.rotation.set(h.rx,h.ry,i.index*.4);let w=a>.85?Math.max(.05,1-(a-.85)/.15):1;i.mesh.scale.setScalar(w)}}else if(i.kind==="earthMineFin"){let h=a<=.58;if(i.mesh.visible=h,h){let w=a/.58;i.mesh.scale.set(.9,.9,Math.sin(w*Math.PI)*1.25)}}else if(i.kind==="fireballHeadAdvance"){let h=Math.min(1,a*1.15);i.mesh.position.set(0,0,Math.min(W,h*Math.max(1.2,O))),i.mesh.rotation.y=this.elapsed*2.2;let w=.92+.1*Math.sin(this.elapsed*12);i.mesh.scale.setScalar(w)}else if(i.kind==="explosionClusterNode"){let h=Re(a,i.index,4,.38,.62);if(i.mesh.visible=h.active,h.active){let w=Math.sin(h.travel*Math.PI);i.mesh.scale.setScalar(Math.max(.1,w*1.35))}}else if(i.kind==="iceShardGlint"){let h=this.elapsed*2.2+i.index/4*Math.PI*2;i.mesh.position.set(Math.cos(h)*.72,(i.index%2-.5)*.42,Math.sin(h)*.72),i.mesh.rotation.z=this.elapsed*3.5,i.mesh.scale.setScalar(.65+.45*Math.sin(this.elapsed*9+i.index*1.7))}else if(i.kind==="ringExpandPulse"){let h=(a+i.index*.15)%1;i.mesh.scale.setScalar(.7+Math.sin(h*Math.PI)*.45)}else if(i.kind==="ringCurtainRise"){let h=.55+.45*Math.sin(this.elapsed*3);i.mesh.scale.set(1,h,1)}else if(i.kind==="slashSweep")i.mesh.rotation.y=-Math.PI*.45+a*Math.PI*.95,i.mesh.scale.setScalar(.95+Math.sin(a*Math.PI)*.16);else if(i.kind==="slashSparkFan"){let h=a>.12&&a<.92;if(i.mesh.visible=h,h){let w=(a-.12)/.8;i.mesh.scale.setScalar(.55+Math.sin(w*Math.PI)*.95)}}else if(i.kind==="slashRiftAdvance"){let h=Math.min(1,a*1.15);i.mesh.position.set(0,0,Math.min(W,h*Math.max(1.2,O)))}else if(i.kind==="groundRiftBreach"){let h=Math.min(1,a/.22),w=a>.78?Math.max(.05,1-(a-.78)/.22):1;i.mesh.scale.set(h*w,1,Math.min(1,a/.18))}else if(i.kind==="groundRiftWall"){let h=Math.sin(Math.min(1,a)*Math.PI);i.mesh.scale.set(1,Math.max(.05,h*1.15),Math.min(1,a/.2))}else if(i.kind==="signalFlareEven"){let h=(a*1.45+i.index*.2)%1,w=(o.shape.swirl*.16+o.shape.turbulence*.14)*Math.sin(h*Math.PI),k=this.elapsed*(3.2+o.shape.swirl*1.4)+i.index*1.25;i.mesh.position.set(Math.sin(k)*w,Math.cos(k*.85)*w*.8,h*Math.max(1.2,W)),i.mesh.rotation.set(Math.cos(k)*o.shape.turbulence*.18,Math.sin(k)*o.shape.swirl*.18,this.elapsed*o.shape.swirl*.9),i.mesh.scale.setScalar(1)}else if(i.kind==="windBlowAdvance"){let h=(a*1.35+i.index*.22)%1;i.mesh.position.z=h*Math.max(1.2,W);let w=.75+Math.sin(h*Math.PI)*.45;i.mesh.scale.set(w,w,1)}else if(i.kind==="whirlwindBand"){let h=i.index%2===0?1:-1;i.mesh.rotation.y=this.elapsed*(3.2+i.index*.55)*h;let w=.92+Math.sin(this.elapsed*5+i.index*1.3)*.1;i.mesh.scale.set(w,1,w)}else if(i.kind==="chakraMantlePulse"){let h=.94+Math.sin(this.elapsed*14+i.index*2.1)*.08,w=.85+Math.sin(this.elapsed*10+i.index)*.14;i.mesh.scale.set(h,w,h),i.mesh.rotation.y=this.elapsed*(i.index===1?-1.4:.9)+i.index*.8}else if(i.kind==="shadowVeilRise"){i.mesh.rotation.y=this.elapsed*(i.index%2===0?1.1:-.85)+i.index*.9;let h=.92+Math.sin(this.elapsed*3.6+i.index*1.4)*.1;i.mesh.scale.set(h,.95+Math.cos(this.elapsed*2.8+i.index)*.08,h)}else if(i.kind==="eldritchTentacle"){let h=Math.min(1,a/.28);i.mesh.scale.set(1,Math.max(.08,h),1),i.mesh.rotation.z=Math.sin(this.elapsed*2.6+i.index*1.5)*.18,i.mesh.rotation.x=Math.cos(this.elapsed*2.1+i.index*1.1)*.14}else if(i.kind==="geyserFlamesErupt"){let h=a<.25?a/.25:1,w=a>.55?Math.max(.28,1-(a-.55)/.45*.72):1;i.mesh.scale.set(w,Math.max(.1,h),w),i.mesh.rotation.y=this.elapsed*(i.index===0?1.6:-2.2)}else if(i.kind==="geyserFlamesFlank"){let h=i.index===0?-1:1,w=a<.35?.48:Math.max(.1,.48*(1-(a-.35)/.65)),k=a<.22?a/.22:Math.max(.15,1-Math.max(0,a-.65)/.35);i.mesh.position.x=h*w,i.mesh.scale.set(.85,Math.max(.08,k),.85)}else if(i.kind==="geyserFlamesRow"){let h=i.index/4;i.mesh.position.set(0,0,.45+h*Math.max(1.2,O-.5));let w=Math.min(1,Math.max(0,(a-h*.32)/.22));if(i.mesh.visible=w>.02,i.mesh.visible){let k=Math.max(0,Math.min(1,(a-h*.32)/Math.max(.25,1-h*.32))),D=k>.62?Math.max(.32,1-(k-.62)/.38*.68):1,V=(o.shape.height??2.2)*A/1.45,_=(.72+h*.42)*(.24+.76*w)*V;i.mesh.scale.set(D,_,D);let x=i.mesh.children[0],C=i.mesh.children[1],U=i.mesh.children[2],L=i.mesh.children[3],F=o.shape.swirl*.35;x&&(x.rotation.y=this.elapsed*(1.4+F)+i.index*.5),C&&(C.rotation.y=-this.elapsed*(2+F)+i.index*.7);let j=k<.35?.32:Math.max(.08,.32*(1-(k-.35)/.65)),Z=Math.max(.12,w*(1-Math.max(0,k-.68)/.32));U&&(U.position.x=-j,U.scale.set(.85,Z,.85)),L&&(L.position.x=j,L.scale.set(.85,Z,.85))}}else if(i.kind==="spatialShardScatter"){let h=i.index*2.39996,w=.28+Math.sqrt((i.index+.5)/18)*1.85,k=a*.65;i.mesh.position.set(Math.cos(h)*(w+k),(i.index%5-2)*.24+Math.sin(this.elapsed*2.4+i.index)*.14+a*.28,Math.sin(h)*(w+k)),i.mesh.rotation.y=-h+this.elapsed*(i.index%2===0?.9:-.9);let D=a>.78?Math.max(.05,1-(a-.78)/.22):Math.min(1,a/.16);i.mesh.scale.setScalar(D)}else if(i.kind==="explosionDomeExpand"){let h=Math.pow(Math.min(1,a/.65),.58),w=i.index===0?.25+h*1.2:.18+h*.95;i.mesh.scale.set(w,w*.92,w),i.mesh.rotation.y=this.elapsed*(i.index===0?.7:-1.1)}else if(i.kind==="discVortexRibbon")i.mesh.rotation.y=this.elapsed*(4.5+i.index*1.1)*(i.index%2===0?1:-1);else if(i.kind==="sparklesTwinkle"){let h=i.index/10*Math.PI*2+.3,w=(a*1.6+i.index*.13)%1,k=.24+i.index%3*.28+w*.35;i.mesh.position.set(Math.cos(h)*k,.15+w*1.15,Math.sin(h)*k),i.mesh.rotation.z=this.elapsed*3+i.index,i.mesh.scale.setScalar(Math.max(.1,Math.sin(w*Math.PI)*1.2))}else if(i.kind==="teleportMote"){let h=(a*1.8+i.index*.125)%1,w=i.index/8*Math.PI*2+this.elapsed*1.2;i.mesh.position.set(Math.cos(w)*.56,h*.96,Math.sin(w)*.56),i.mesh.scale.setScalar(Math.sin(h*Math.PI))}else if(i.kind==="warpRingSweep"){let h=(this.elapsed*1.15+i.index*.45)%1,w=.08+Math.sin(h*Math.PI)*.86;i.mesh.position.y=w,i.mesh.scale.setScalar(.85+Math.sin(h*Math.PI)*.25)}else if(i.kind==="liquidAuraArc"){let h=i.index/6*Math.PI*2,w=Math.sin(this.elapsed*5.2+i.index*1.7)*.14,k=(this.elapsed*(.7+i.index%3*.18)+i.index*.19)%1;i.mesh.rotation.y=h+Math.sin(this.elapsed*2.1+i.index)*(.28+o.shape.swirl*.12),i.mesh.position.y=.06+k*.24,i.mesh.scale.set(.92+w,.78+Math.sin(k*Math.PI)*.42,.92-w*.6)}else if(i.kind==="liquidAuraDrop"){let h=(this.elapsed*(.95+i.index%4*.14)+i.index*.09)%1,w=i.index/10*Math.PI*2+Math.sin(h*6+i.index)*.25,k=.34+i.index%3*.14-h*.1;i.mesh.position.set(Math.cos(w)*k,.1+h*.92,Math.sin(w)*k);let D=Math.sin(h*Math.PI)*1.15;i.mesh.scale.set(D*.85,D*1.25,D*.85)}else if(i.kind==="radiationPulseRing"){let h=(this.elapsed*.85+i.index/3)%1;i.mesh.position.set(0,0,0),i.mesh.scale.setScalar(.45+h*1.55),i.mesh.rotation.z=this.elapsed*(i.index%2===0?.55:-.55)}else if(i.kind==="earthquakeFissureAdvance"){let h=Math.min(1,a*1.2),w=Math.max(.25,Math.min(W,h*Math.max(1.6,O)));i.mesh.scale.set(1+Math.sin(this.elapsed*14)*.04,1,w/4.2),i.mesh.position.set(0,.04,0)}else if(i.kind==="earthquakeRockAlongPath"){let w=(i.index+.5)/10*Math.max(1.6,O),k=Math.min(1,a*1.2)*Math.max(1.6,O),D=w<=W+.15,V=k>=w&&D;if(i.mesh.visible=V,V){let _=Math.min(1,(k-w)/.55),x=i.index%2===0?1:-1;i.mesh.position.set(x*(.28+i.index%3*.14),.08*_,w),i.mesh.scale.setScalar(.35+_*.85),i.mesh.rotation.y=i.index*1.1}}else if(i.kind==="auraDebrisRing"){i.mesh.rotation.z=this.elapsed*.35;let h=.94+Math.sin(this.elapsed*3.2)*.08;i.mesh.scale.setScalar(h)}else if(i.kind==="auraDebrisLevitate"){let h=(this.elapsed*(.38+i.index%4*.08)+i.index*.0625)%1,w=i.index/16*Math.PI*2+this.elapsed*(.25+i.index%3*.1),k=.42+i.index%4*.24+Math.sin(h*Math.PI)*.12;i.mesh.position.set(Math.cos(w)*k,.12+h*1.85,Math.sin(w)*k),i.mesh.rotation.set(this.elapsed*.9+i.index,this.elapsed*1.2+i.index*.7,i.index*.4);let D=h>.82?Math.max(.05,1-(h-.82)/.18):Math.min(1,h*4);i.mesh.scale.setScalar(D)}else if(i.kind==="auraDebrisStreak"){let h=(this.elapsed*(.85+i.index%3*.2)+i.index*.125)%1,w=i.index/8*Math.PI*2+.35,k=.55+i.index%3*.28;i.mesh.position.set(Math.cos(w)*k,.25+h*1.65,Math.sin(w)*k),i.mesh.rotation.y=-w+Math.PI*.5,i.mesh.scale.set(1,Math.sin(h*Math.PI)*1.2,1)}else if(i.kind==="saberSlashSweep")i.mesh.rotation.y=Math.PI*.52-a*Math.PI*1.08,i.mesh.scale.setScalar(.96+Math.sin(a*Math.PI)*.14);else if(i.kind==="lightingSwordAdvance"){let h=Math.min(1,a*1.2);i.mesh.position.set(0,0,Math.min(W,h*Math.max(1.5,O))),i.mesh.rotation.z=Math.sin(this.elapsed*42)*.08}else if(i.kind==="thunderDomeRing")i.mesh.rotation.z=this.elapsed*1.8,i.mesh.scale.setScalar(.92+.1*Math.sin(this.elapsed*22));else if(i.kind==="thunderDomeArcs"){let h=Math.floor(this.elapsed*16);i.mesh.rotation.y=(h*1.37+i.index*2.1)%(Math.PI*2),i.mesh.rotation.x=Math.sin(h*2.3+i.index)*.14;let w=.9+(h+i.index)%3*.06;i.mesh.scale.setScalar(w)}else if(i.kind==="thunderBlastBolts"){let h=Math.floor(this.elapsed*18),w=Math.min(1,a/.18);i.mesh.rotation.set(Math.sin(h*1.9+i.index)*.18,(h*.95+i.index*1.7)%(Math.PI*2),Math.cos(h*2.1+i.index)*.18),i.mesh.scale.setScalar(.3+w*(.85+(h+i.index)%2*.12))}else if(i.kind==="whooshGroundRing"){let h=Math.min(1,a*1.6);i.mesh.scale.setScalar(.45+h*1.35),i.mesh.visible=a<.72}else if(i.kind==="whooshStreak"){let h=(a*1.55+i.index*.09)%1,w=Math.min(W,h*Math.max(1.8,O));i.mesh.position.z=w;let k=.7+Math.sin(h*Math.PI)*.9;i.mesh.scale.set(1,1,k)}else if(i.kind==="whooshMultiStreak"){let h=(a*2.6+i.index*.13)%1,w=(i.index%6-2.5)*.36+Math.sin(i.index*1.9)*.14,k=(Math.floor(i.index/6)%3-.8)*.42,D=Math.min(W,-.4+h*Math.max(1.6,O*.75));i.mesh.position.set(w,k,D),i.mesh.scale.set(1,1,.85+Math.sin(h*Math.PI)*.95)}else if(i.kind==="pulsarSpiralSpin")i.mesh.rotation.y=this.elapsed*(i.index<2?3.2:2.9),i.mesh.scale.setScalar(1);else if(i.kind==="burrowClusterAdvance")if(oe)i.mesh.visible=oe.moundsVisible,i.mesh.position.set(0,0,oe.headDist);else{let h=Math.min(1,a*1.2);i.mesh.position.set(0,0,Math.min(W,h*Math.max(1.5,O)))}else if(i.kind==="burrowMoundTumble"){i.mesh.rotation.x=this.elapsed*(4.5+i.index%3*1.2)+i.index,i.mesh.rotation.z=Math.sin(this.elapsed*6+i.index*1.4)*.35;let h=Math.abs(Math.sin(this.elapsed*7.5+i.index*1.1))*.14;i.mesh.position.y=.1+h}else if(i.kind==="debrisRockChunk"){let h=this.chunkPhysics[i.index],w=i.mesh.userData.clusterPos||[0,.15,0];if(a<.12){let k=1+a/.12*.25;i.mesh.position.set(w[0]*k,w[1],w[2]*k),i.mesh.rotation.set(i.index*.4,i.index*.8,0),i.mesh.scale.setScalar(1)}else if(h){i.mesh.position.set(h.x,h.y,h.z),i.mesh.rotation.set(h.rx,h.ry,i.index*.45);let k=a>.86?Math.max(.05,1-(a-.86)/.14):1;i.mesh.scale.setScalar(k)}}else if(i.kind==="lightingBoltPlume"){let h=a<.46;if(i.mesh.visible=h,h){let w=a/.46,k=w<.35?.55+w/.35*.65:Math.max(.25,1.2-(w-.35)*.85);i.mesh.scale.set(k,.5+w*.65,k)}}else if(i.kind==="lightingBoltShaft"){let h=a>=.35;if(i.mesh.visible=h,h){let w=Math.floor(this.elapsed*18);i.mesh.rotation.y=i.index*Math.PI*.5+w%3*.22;let k=(a-.35)/.65;i.mesh.scale.set(Math.max(.45,1.1-k*.45),1,Math.max(.45,1.1-k*.45))}}else if(i.kind==="lightingBoltSplinter"){let h=a>=.36&&a<=.96;if(i.mesh.visible=h,h){let w=(a-.36)/.6;i.mesh.scale.set(1,Math.sin(w*Math.PI)*1.15,1)}}else if(i.kind==="tornadoPoleCore")i.mesh.rotation.y=this.elapsed*3.8;else if(i.kind==="tornadoPoleHalo"){i.mesh.rotation.y=this.elapsed*(i.index===0?-4.2:3.6);let h=.96+Math.sin(this.elapsed*7+i.index)*.05;i.mesh.scale.set(h,1,h)}else if(i.kind==="tornadoPoleRibbon")i.mesh.rotation.y=this.elapsed*(4.2+i.index%3*.9)+i.index/6*Math.PI*2;else if(i.kind!=="frozenTornadoStatic"){if(i.kind==="shiftRingExpand"){let h=Math.min(1,a*1.15);i.mesh.scale.setScalar(.86+Math.sin(h*Math.PI*.5)*.22)}else if(i.kind==="shiftSpikesPop"){let h=Math.min(1,a/.16),w=a>.82?Math.max(.2,1-(a-.82)/.18):1,k=(.35+h*.72)*w;i.mesh.scale.set(.82+h*.22,Math.max(.12,k),.82+h*.22)}}if(o.collision.shieldImpactRipple&&(o.archetype==="hex_shield_sphere"||o.archetype==="hex_shield_panel")){let{entities:i}=Se(t);for(let h of i){let w=(h.minX+h.maxX)*.5,k=(h.minY+h.maxY)*.5,D=(h.minZ+h.maxZ)*.5;Math.hypot(w-y,k-M,D-E)<T*1.35&&m&&this.impactCooldown<=0&&(this.impactCooldown=.5,e.onImpact?.(w,k,D,"entity",o))}}o.archetype==="vulcan_eruption"&&m&&this.vulcanCooldown<=0&&(this.vulcanCooldown=.25,e.onSpawnVanillaAux?.(y,M+.7,E,"Smoke",4))}this.cachedPrimaryHex!==o.shader.primaryColor&&(this.cachedPrimaryHex=o.shader.primaryColor,this.cachedPrimaryColor.set(o.shader.primaryColor)),this.cachedSecondaryHex!==o.shader.secondaryColor&&(this.cachedSecondaryHex=o.shader.secondaryColor,this.cachedSecondaryColor.set(o.shader.secondaryColor)),this.cachedAccentHex!==o.shader.accentColor&&(this.cachedAccentHex=o.shader.accentColor,this.cachedAccentColor.set(o.shader.accentColor));let Wa=o.shader.blendMode==="alpha_cutout"?1:o.shader.blendMode==="translucent"?2:0;for(let A of[this.primaryMat,this.ringMat,this.darkRoleMat,this.crownRoleMat,this.goldRingMat,...this.earthColMats,this.firePuffMat,this.smokePuffMat,this.sparkMat,this.decalMat]){if(A.uniforms.uTime.value=this.elapsed,A.uniforms.uProgress.value=a,A.uniforms.uOnceFade.value=p,A.uniforms.uPixelMode.value=b,A.uniforms.uPixelRes.value=o.shader.pixelResolution,A.uniforms.uColorSteps.value=o.shader.colorSteps,A.uniforms.uPrimaryColor.value.copy(this.cachedPrimaryColor),A.uniforms.uSecondaryColor.value.copy(this.cachedSecondaryColor),A.uniforms.uAccentColor.value.copy(this.cachedAccentColor),A.uniforms.uFresnelPower.value=o.shader.fresnelPower,A.uniforms.uScrollSpeed.value=o.shader.scrollSpeed,A.uniforms.uAlphaCutout.value=o.shader.alphaCutout,A.uniforms.uDistortion.value=o.shader.distortion,A.uniforms.uEmissiveBoost.value=o.shader.emissiveBoost,A.uniforms.uSwirl.value=o.shape.swirl,A.uniforms.uTurbulence.value=o.shape.turbulence,A.uniforms.uThickness.value=o.shape.thickness,A.uniforms.uBlendMode&&(A.uniforms.uBlendMode.value=Wa),o.archetype==="acid_hazard"){let{entities:O}=Se(t),Q=!1;for(let $ of O){let X=($.minX+$.maxX)*.5,G=($.minZ+$.maxZ)*.5;if(Math.hypot(X-y,G-E)<T*1.5&&$.minY<=M+.65){Q=!0;break}}Q||this.originSpeed>.25?this.acidHazardReactivePulse=Math.min(1,this.acidHazardReactivePulse+c*4.5):this.acidHazardReactivePulse=Math.max(0,this.acidHazardReactivePulse-c*1.6)}A.uniforms.uImpactPulse.value=o.archetype==="acid_hazard"?this.acidHazardReactivePulse:o.collision.shieldImpactRipple?1:0,A.uniforms.uArchetype.value=f,A.uniforms.uHitMode.value=rt,A.uniforms.uBillow.value=o.shape.billowAmount,A.uniforms.uDissolveEdge.value=o.shader.dissolveEdge,A.uniforms.uBeamOrigin.value.set(y,M,E),A.uniforms.uBeamDir.value.set(I,z,B),A.uniforms.uOccluderPos.value.set(De[0],De[1],De[2]),A.uniforms.uOccluderHalf.value.set(ze[0],ze[1],ze[2]),A.uniforms.uHitDist.value=nt,A.uniforms.uNoGlow.value=o.shader.noGlow?1:0,A.uniforms.uGlowRange.value=o.shader.glowRange,A.uniforms.uDoubleSided.value=o.shader.doubleSided?1:0,A.uniforms.uFadeInLevel.value=r.inLevel,A.uniforms.uFadeOutLevel.value=r.outLevel,A.uniforms.uFadeStyle.value=r.styleIndex}if(o.archetype==="earth_columns"){let A=Math.max(.01,o.shape.fadeInTime),O=Math.max(.01,o.shape.fadeOutTime),Q=Math.max(0,s-O);for(let $=0;$<this.earthColMats.length;$++){let X=this.earthColMats[$],G=$/5*A*.72,W=Math.max(.02,A*.28),N=o.shape.fadeInTime<=.01?1:Math.min(1,Math.max(0,(this.cycleTime-G)/W)),te=Q+$/5*O*.72,ee=Math.max(.02,O*.28),i=o.shape.fadeOutTime<=.01?1:Math.min(1,Math.max(0,1-(this.cycleTime-te)/ee));X.uniforms.uFadeInLevel.value=N,X.uniforms.uFadeOutLevel.value=i}}let Ya=o.shape.puffStyle==="voxel_blocks"?1:o.shape.puffStyle==="wispy_rings"?2:o.shape.puffStyle==="soft_clouds"?3:0;for(let A of[this.firePuffMat,this.smokePuffMat,this.sparkMat,this.decalMat])A.uniforms.uPuffStyle&&(A.uniforms.uPuffStyle.value=Ya);let ha=o.shader.blendMode==="alpha_cutout";for(let A of[this.primaryMat,this.ringMat,this.darkRoleMat,this.crownRoleMat,this.goldRingMat,...this.earthColMats])(A.blending!==v||A.depthWrite!==ha)&&(A.blending=v,A.depthWrite=ha);this.voidMat.opacity=d,this.coreMat.color.copy(this.cachedAccentColor),this.coreMat.opacity=.85*d,this.impactMat.color.copy(this.cachedAccentColor),this.impactMat.opacity=.9*d,this.debrisMat.color.copy(this.cachedPrimaryColor),this.debrisMat.opacity=.9*d,m&&!this.peakFired&&a>=o.events.atPeak.peakProgress&&(this.peakFired=!0,e.onPeak?.(y,M,E,o),o.events.atPeak.cameraShake>.01&&e.onCameraShake?.(o.events.atPeak.cameraShake));let we=Math.min(We,Math.max(0,Math.round(o.shape.puffDensity))),ue=Math.max(.05,o.shape.puffLifetime??s*.25),lt=o.archetype==="blast"||o.archetype==="nuke"||o.archetype==="thorus_nuke"||o.archetype==="aura_blast"||o.archetype==="charge_blast"||o.archetype==="crater_nuke"||o.archetype==="earth_mine_cluster"||o.archetype==="explosion_cluster"||o.archetype==="straight_nuke",ja=o.archetype==="nuke"||o.archetype==="thorus_nuke"||o.archetype==="aura_nuke"||o.archetype==="crater_nuke"||o.archetype==="straight_nuke",At=o.archetype==="ice_spikes_directional"||o.archetype==="fire_columns_directional"||o.archetype==="geyser_flames_directional"||o.archetype==="multi_geyser"||o.archetype==="bullet_row_directional"||o.archetype==="earth_columns",_t=o.archetype==="ice_spikes_circle"||o.archetype==="earth_spikes_circle",Xa=we>0&&(o.archetype==="blast"||o.archetype==="nuke"||o.archetype==="thorus_nuke"||o.archetype==="aura_blast"||o.archetype==="aura_flash"||o.archetype==="aura_nuke"||o.archetype==="charge_blast"||o.archetype==="crater_nuke"||o.archetype==="earth_mine_cluster"||o.archetype==="explosion_cluster"||o.archetype==="straight_nuke"||o.archetype==="vulcan_eruption"||o.archetype==="earthcrack"||o.archetype==="lighting_strike"||o.archetype==="flames_ground"),Gt=o.archetype==="charge_blast"?Math.max(0,a-o.events.atPeak.peakProgress):o.archetype==="crater_nuke"?Math.max(0,a-.48):a;if(we>0&&(lt||o.archetype==="lighting_strike")&&Gt>=0&&Gt<.16&&(o.archetype!=="crater_nuke"||a>=.48)){let A=Gt/.16;this.flashMesh.visible=!0,this.flashMesh.position.set(y,M+.15,E),this.flashMesh.scale.setScalar((.55+A*1.95)*T),this.flashMat.color.set(o.shader.accentColor),this.flashMat.opacity=Math.pow(1-A,2)*.95*d}else this.flashMesh.visible=!1;if(Xa){let A=Ke(y,M+.5,E,t);this.decalMesh.visible=!0,this.decalMesh.position.set(y,A+.025,E),this.decalMesh.scale.setScalar(Math.max(.6,T*1.15)),this.decalMat.uniforms.uDecalAge.value=o.archetype==="charge_blast"?Math.max(0,(a-o.events.atPeak.peakProgress)/Math.max(.1,1-o.events.atPeak.peakProgress)):o.archetype==="crater_nuke"?Math.max(0,(a-.48)/.52):a}else this.decalMesh.visible=!1;if(we===0)this.firePuffMesh.count=0,this.smokePuffMesh.count=0,this.sparkMesh.count=0;else{let A=Math.max(.05,o.shape.puffLifetime||s*.25),O=Math.max(1,Math.min(999,Math.floor((s+1e-6)/A))),Q=Math.max(1,Math.min(Math.round(o.shape.playCount??1),O));if(lt){let C=(o.archetype==="charge_blast"?o.events.atPeak.peakProgress:o.archetype==="crater_nuke"?.48:0)*s+this.puffBurstPlays*A;this.puffBurstPlays<Q&&this.cycleTime>=C&&C<s+1e-4&&(this.burstSpawned=!0,this.puffBurstPlays+=1,this.spawnExplosionBurst(y,M,E,o,we,ja))}let $=o.collision.debrisGravity,X=0,G=0,W=0,N=o.archetype!=="meteor"||o.directional.aimMode==="orbit"||this.originSpeed>.2,te=o.archetype==="smoke_trail"?a<.92:this.cycleTime<Q*A,ee=o.archetype!=="laser_blast"&&o.archetype!=="side_dust"&&o.archetype!=="acid_spread"&&o.archetype!=="debris"&&o.archetype!=="aura_debris"&&o.archetype!=="aura_eldritch"&&o.archetype!=="liquid_aura"&&o.archetype!=="earth_spikes_circle"&&o.archetype!=="earthquake"&&o.archetype!=="burrow_dust"&&o.archetype!=="slash_blow"&&o.archetype!=="slash_rift"&&o.archetype!=="smoke_trail"&&N,i=!pe&&o.archetype!=="lighting_strike"&&o.archetype!=="burst"&&o.archetype!=="ice_spike_single"&&o.archetype!=="ice_spikes_circle"&&o.archetype!=="ice_spikes_directional"&&N,h=oe?oe.emitAllowed:!0,w=te&&ee&&h,k=te&&i&&h;for(let _=0;_<we;_++){let x=this.firePuffs[_],C=this.smokePuffs[_];if(!lt&&m){if(w&&(!x.active||x.age>=x.life)){let U=!x.active;x.active=!0;let L=(_*2.39996+this.elapsed*2.1)%(Math.PI*2);if(o.archetype==="firebreath"){let F=(this.rand()-.5)*.44,j=(this.rand()-.5)*.36,Z=4.6+this.rand()*3.4;x.x=y+I*.35,x.y=M+z*.35,x.z=E+B*.35,x.vx=(I+-B*F)*Z,x.vy=(z+j)*Z+.35,x.vz=(B+I*F)*Z,x.baseScale=(.28+this.rand()*.34)*T,x.life=Math.min(1.15,Math.max(.4,Y/6)),x.heat=1}else if(o.archetype==="burst"){let F=_%5,Z=.3+Re(a,F,5,.42,.52).travel*Math.min(Y,8);x.x=y+I*Z+(this.rand()-.5)*.25*T,x.y=M+z*Z+(this.rand()-.5)*.25*T,x.z=E+B*Z+(this.rand()-.5)*.25*T,x.vx=-I*.8+(this.rand()-.5)*.7,x.vy=-z*.8+.35,x.vz=-B*.8+(this.rand()-.5)*.7,x.baseScale=(.18+this.rand()*.22)*T,x.life=.26+this.rand()*.22,x.heat=1}else if(o.archetype==="rain_fireballs"){let F=(a*2.1+_%6*.17)%1,j=(_%4-1.5)*.72*T,Z=(Math.floor(_%6/4)%4-1.5)*.72*T-(1-F)*1.65*T,K=M+(2.25-F*2.35)*T;x.x=y+j+(this.rand()-.5)*.3,x.y=Math.max(.15,K+.25),x.z=E+Z+(this.rand()-.5)*.3,x.vx=-I*.5+(this.rand()-.5)*.6,x.vy=.8+this.rand()*.7,x.vz=-B*.5+.4,x.baseScale=(.28+this.rand()*.3)*T,x.life=.45+this.rand()*.3,x.heat=.95}else if(At){let F=o.archetype==="ice_spikes_directional",j=o.archetype==="earth_columns",Z=F||o.archetype==="bullet_row_directional"?6:5,K=y,ae=M,ce=E;if(j){let fe=_%5,Oe=(.7+fe*1.05)*(Y/4.2),pa=(fe%2===0?.14:-.14)*T;K=y+I*Oe-B*pa,ae=M+z*Oe,ce=E+B*Oe+I*pa}else{let fe=Et([y,M,E],[I,z,B],Y,Z,_,a,.4);K=fe.x,ae=fe.y,ce=fe.z}x.x=K+(this.rand()-.5)*.3*T,x.y=ae+(F?.24+this.rand()*.35:.18),x.z=ce+(this.rand()-.5)*.3*T,x.vx=(this.rand()-.5)*.7;let ht=o.archetype==="multi_geyser"||o.archetype==="geyser_flames_directional"?Math.max(.6,(o.shape.height??2.2)*.45):1;x.vy=F?.75+this.rand()*.85:(1.4+this.rand()*1.4)*ht,x.vz=(this.rand()-.5)*.7,x.baseScale=F?(.14+this.rand()*.12)*T*.55:(.28+this.rand()*.36)*T,x.life=.48+this.rand()*.35,x.heat=F?1:.9}else if(_t){let F=o.archetype==="ice_spikes_circle",j=F?8:6,Z=(F?.68:1)*T,K=St([y,M,E],Z,j,_,(this.rand()-.5)*.14);x.x=K.x,x.y=K.y+(F?.24+this.rand()*.35:.16),x.z=K.z,x.vx=(K.x-y)*.35,x.vy=F?.7+this.rand()*.7:1.4+this.rand()*1.4,x.vz=(K.z-E)*.35,x.baseScale=F?(.13+this.rand()*.11)*T*.45:(.24+this.rand()*.24)*T*.7,x.life=.48+this.rand()*.36,x.heat=F?1:.9}else if(It||o.archetype==="vulcan_eruption"){let F=(.12+this.rand()*.45)*T,j=o.archetype==="geyser"||o.archetype==="geyser_flames"?o.shape.height??Y:Y;x.x=y+Math.cos(L)*F,x.y=M+.1,x.z=E+Math.sin(L)*F,x.vx=-Math.sin(L)*o.shape.swirl*.28+Math.cos(L)*.55,x.vy=(1.6+this.rand()*2.2)*Math.max(.7,j*.28),x.vz=Math.cos(L)*o.shape.swirl*.28+Math.sin(L)*.55,x.baseScale=(.34+this.rand()*.42)*T,x.life=.65+this.rand()*.55,x.heat=.9}else if(pe){let F=this.rand()*Math.min(Y,8);x.x=y+I*F+Math.cos(L)*.14*T,x.y=M+z*F+Math.sin(L)*.14*T,x.z=E+B*F,x.vx=Math.cos(L)*.6,x.vy=.5+this.rand()*.6,x.vz=Math.sin(L)*.6,x.baseScale=(.22+this.rand()*.22)*T,x.life=.32+this.rand()*.28,x.heat=1}else if(o.archetype==="fireball"){let j=Math.min(1,a*1.15)*Math.max(1.2,Y);x.x=y+I*j+(this.rand()-.5)*.28*T,x.y=M+z*j+(this.rand()-.5)*.28*T,x.z=E+B*j+(this.rand()-.5)*.28*T,x.vx=-I*(1.2+this.rand()*.9)+(this.rand()-.5)*.45,x.vy=-z*1.1+.45+this.rand()*.45,x.vz=-B*(1.2+this.rand()*.9)+(this.rand()-.5)*.45,x.baseScale=(.3+this.rand()*.26)*T,x.life=ue*(.65+this.rand()*.45),x.heat=1}else{let F=(.25+this.rand()*.75)*T;x.x=y+Math.cos(L)*F,x.y=M+(this.rand()-.3)*.5*T,x.z=E+Math.sin(L)*F,x.vx=Math.cos(L)*.45-Math.sin(L)*o.shape.swirl*.2,x.vy=.65+this.rand()*1.1,x.vz=Math.sin(L)*.45+Math.cos(L)*o.shape.swirl*.2,x.baseScale=(.36+this.rand()*.44)*T,x.life=ue*(.75+this.rand()*.5),x.heat=.85}o.archetype!=="fireball"&&(x.life=Math.max(.05,ue*(.72+this.rand()*.52))),x.age=U?-(_/Math.max(1,we))*x.life:0}if(k&&(!C.active||C.age>=C.life)){let U=!C.active;C.active=!0;let L=(_*2.39996+this.elapsed*1.3+.5)%(Math.PI*2);if(o.archetype==="firebreath"){let F=(this.rand()-.5)*.52,j=3.8+this.rand()*2.8;C.x=y+I*1.15,C.y=M+z*1.15+.18,C.z=E+B*1.15,C.vx=(I+-B*F)*j,C.vy=z*j+1.45,C.vz=(B+I*F)*j,C.baseScale=(.28+this.rand()*.34)*T,C.life=.75+this.rand()*.5,C.heat=.75}else if(o.archetype==="side_dust"){let F=(this.rand()-.5)*.42,j=2.4+this.rand()*1.8;C.x=y+I*.25+(this.rand()-.5)*.35*T,C.y=M+.16+this.rand()*.25*T,C.z=E+B*.25+(this.rand()-.5)*.35*T,C.vx=(I+-B*F)*j,C.vy=.28+this.rand()*.55,C.vz=(B+I*F)*j,C.baseScale=(.36+this.rand()*.42)*T,C.life=.65+this.rand()*.45,C.heat=.2}else if(At){let F=o.archetype==="earth_columns",j=o.archetype==="ice_spikes_directional"||o.archetype==="bullet_row_directional"?6:5,Z=y,K=M,ae=E;if(F){let ce=Math.max(1,Math.min(5,Math.ceil((a+.08)/.12))),ht=_%ce,fe=(.7+ht*1.05)*(Y/4.2),Oe=(ht%2===0?.14:-.14)*T;Z=y+I*fe-B*Oe,K=M+z*fe,ae=E+B*fe+I*Oe}else{let ce=Et([y,M,E],[I,z,B],Y,j,_,a,.4);Z=ce.x,K=ce.y,ae=ce.z}C.x=Z+(this.rand()-.5)*.42*T,C.y=K+.22,C.z=ae+(this.rand()-.5)*.42*T,C.vx=(this.rand()-.5)*.65,C.vy=.95+this.rand()*.85,C.vz=(this.rand()-.5)*.65,C.baseScale=(.36+this.rand()*.42)*T,C.life=.72+this.rand()*.48,C.heat=.4}else if(o.archetype==="fireball"){let F=Math.min(1,a*1.15),j=Math.max(0,F*Math.max(1.2,Y)-.35*T);C.x=y+I*j+(this.rand()-.5)*.32*T,C.y=M+z*j+(this.rand()-.5)*.32*T,C.z=E+B*j+(this.rand()-.5)*.32*T,C.vx=-I*(.9+this.rand()*.6)+(this.rand()-.5)*.4,C.vy=-z*.8+.55+this.rand()*.5,C.vz=-B*(.9+this.rand()*.6)+(this.rand()-.5)*.4,C.baseScale=(.34+this.rand()*.34)*T,C.life=ue*(.95+this.rand()*.55),C.heat=.45}else if(o.archetype==="rain_fireballs"){let F=(a*2.1+_%6*.17)%1,j=(_%4-1.5)*.72*T,Z=(Math.floor(_%6/4)%4-1.5)*.72*T-(1-F)*1.65*T,K=M+(2.25-F*2.35)*T;C.x=y+j+(this.rand()-.5)*.25,C.y=Math.max(.2,K+.38),C.z=E+Z+(this.rand()-.5)*.25,C.vx=(this.rand()-.5)*.45,C.vy=.9+this.rand()*.6,C.vz=.5+(this.rand()-.5)*.45,C.baseScale=(.28+this.rand()*.28)*T,C.life=ue*(.85+this.rand()*.45),C.heat=.35}else if(o.archetype==="slash_rift"||o.archetype==="slash_blow"){let F=Math.min(1,a*1.15),j=Math.max(0,F*Math.max(1.2,Y)-.25*T),Z=(this.rand()-.5)*1.8*T;C.x=y+I*j+-B*Z,C.y=M+z*j+(o.archetype==="slash_blow"?(this.rand()-.4)*.45*T:Z*.55),C.z=E+B*j+I*Z,C.vx=-I*.6+(this.rand()-.5)*.3,C.vy=.25+this.rand()*.35,C.vz=-B*.6+(this.rand()-.5)*.3,C.baseScale=(.24+this.rand()*.24)*T,C.life=ue*(.8+this.rand()*.45),C.heat=.55}else if(o.archetype==="earthquake"||o.archetype==="burrow_dust"){let F=Math.min(1,a*1.2),j=oe?oe.headDist*T:F*Math.max(1.5,Y),Z=o.archetype==="earthquake"?this.rand()*Math.max(.4,F*Math.max(1.6,Y)):Math.max(0,j-this.rand()*.45*T),K=(this.rand()-.5)*(o.archetype==="earthquake"?.95:.75)*T;C.x=y+I*Z+-B*K,C.y=M+.14+this.rand()*.18*T,C.z=E+B*Z+I*K,C.vx=-I*.25+(this.rand()-.5)*.55,C.vy=.55+this.rand()*.75,C.vz=-B*.25+(this.rand()-.5)*.55,C.baseScale=(.34+this.rand()*.36)*T,C.life=ue*(.95+this.rand()*.5),C.heat=o.archetype==="earthquake"?.32:.18}else if(o.archetype==="smoke_trail"){let F=Math.min(1,a*1.15),j=Math.max(.5,Y),Z=F*j;C.x=y+I*Z+(this.rand()-.5)*.22*T,C.y=M+z*Z+(this.rand()-.5)*.22*T,C.z=E+B*Z+(this.rand()-.5)*.22*T,C.vx=-I*.3+(this.rand()-.5)*.28,C.vy=-z*.2+.22+this.rand()*.3,C.vz=-B*.3+(this.rand()-.5)*.28,C.baseScale=(.34+this.rand()*.34)*T,C.life=Math.max(ue*1.8,s*.58)*(.85+this.rand()*.35),C.heat=.14}else if(_t){let F=o.archetype==="ice_spikes_circle",j=F||o.archetype==="earth_spikes_circle"?8:6,Z=(F?.62:o.archetype==="earth_spikes_circle"?1.42:1)*T,K=St([y,M,E],Z,j,_,(this.rand()-.5)*.14);C.x=K.x,C.y=K.y+.22,C.z=K.z,C.vx=(K.x-y)*.35,C.vy=.95+this.rand()*.85,C.vz=(K.z-E)*.35,C.baseScale=(.28+this.rand()*.32)*T*.7,C.life=ue*(.9+this.rand()*.5),C.heat=.4}else{let F=(.2+this.rand()*.85)*T;C.x=y+Math.cos(L)*F,C.y=M+(o.archetype==="cloud"||o.archetype==="gas"?(this.rand()-.4)*.6*T:.25*T),C.z=E+Math.sin(L)*F,C.vx=Math.cos(L)*.35-Math.sin(L)*o.shape.swirl*.18,C.vy=(o.archetype==="cloud"||o.archetype==="gas"?.25:1.15)+this.rand()*.85,C.vz=Math.sin(L)*.35+Math.cos(L)*o.shape.swirl*.18,C.baseScale=(.44+this.rand()*.52)*T,C.life=ue*(1+this.rand()*.55),C.heat=.65}o.archetype!=="smoke_trail"&&(C.life=Math.max(.05,ue*(.9+this.rand()*.55))),C.age=U?-(_/Math.max(1,we))*(o.archetype==="smoke_trail"?Math.min(C.life,s*.65):C.life):0}}if(x.active&&ee)if(o.archetype==="burrow_dust"&&oe?.collided&&x.age<0)x.active=!1;else{if(m){x.age+=c*o.shape.animSpeed;let U=Math.exp(-1.35*c);x.vx*=U,x.vy=x.vy*U+.9*c,x.vz*=U,x.x+=x.vx*c,x.y+=x.vy*c,x.z+=x.vz*c}if(x.age>=0&&x.age<x.life){let U=Math.min(1,x.age/x.life),L=Math.sin(Math.min(1,U*2.2)*(Math.PI*.5))*(1+U*.45);ne.set(x.x,x.y,x.z),Me.set(x.rx+U*.8,x.ry+U*1.1,0),le.setFromEuler(Me),ke.setScalar(Math.max(.05,x.baseScale*L)),Te.compose(ne,le,ke),this.firePuffMesh.setMatrixAt(X,Te),this.fireMetaAttr.setXYZW(X,U,x.seed,x.heat,1),X++}}if(C.active&&i)if(o.archetype==="burrow_dust"&&oe?.collided&&C.age<0)C.active=!1;else{if(m&&(C.age+=o.archetype==="smoke_trail"?c:c*o.shape.animSpeed,C.age>0)){let U=Math.exp(-1.1*c);C.vx*=U,C.vy=C.vy*U+.65*c,C.vz*=U,C.x+=C.vx*c,C.y+=C.vy*c,C.z+=C.vz*c}if(C.age>=0&&C.age<C.life){let U=Math.min(1,C.age/C.life),L=(.65+Math.sin(U*Math.PI*.65)*.85)*(1-U*.25);ne.set(C.x,C.y,C.z),Me.set(C.rx+U*.5,C.ry-U*.7,0),le.setFromEuler(Me),ke.setScalar(Math.max(.08,C.baseScale*L)),Te.compose(ne,le,ke),this.smokePuffMesh.setMatrixAt(G,Te),this.smokeMetaAttr.setXYZW(G,U,C.seed,C.heat,1),G++}}}let V=o.archetype==="earth_spikes_circle"||o.archetype==="smoke_trail"||o.archetype==="burrow_dust"||o.archetype==="earthquake"?0:Math.min(at,we*2);for(let _=0;_<V;_++){let x=this.sparks[_];if(!lt&&m&&(!x.active||x.age>=x.life)){x.active=!0,x.age=0;let C=this.rand()*Math.PI*2;if(o.archetype==="firebreath"||pe){let U=5.5+this.rand()*5;x.x=y,x.y=M,x.z=E,x.vx=(I+(this.rand()-.5)*.4)*U,x.vy=(z+(this.rand()-.5)*.4)*U,x.vz=(B+(this.rand()-.5)*.4)*U,x.life=.35+this.rand()*.35,x.length=.8+this.rand()*.9}else{let U=2.4+this.rand()*3.6;x.x=y+Math.cos(C)*.25*T,x.y=M+.15,x.z=E+Math.sin(C)*.25*T,x.vx=Math.cos(C)*U,x.vy=1.6+this.rand()*2.8,x.vz=Math.sin(C)*U,x.life=.4+this.rand()*.4,x.length=.6+this.rand()*.8}}if(x.active&&(m&&(x.age+=c*o.shape.animSpeed,x.vy+=$*.32*c,x.x+=x.vx*c,x.y+=x.vy*c,x.z+=x.vz*c),x.age>=0&&x.age<x.life)){let C=Math.min(1,x.age/x.life);ne.set(x.x,x.y,x.z),Rt.set(x.vx,x.vy,x.vz);let U=Rt.length();U>.05?(Rt.divideScalar(U),le.setFromUnitVectors(sa,Rt)):le.identity();let L=x.length*Math.max(.35,Math.min(2.6,U*.28))*(1-C*.5);ke.set(1,1,L),Te.compose(ne,le,ke),this.sparkMesh.setMatrixAt(W,Te),this.sparkMetaAttr.setXYZW(W,C,_*.13,1,1),W++}}this.firePuffMesh.count=X,this.firePuffMesh.instanceMatrix.needsUpdate=!0,this.fireMetaAttr.needsUpdate=!0,this.smokePuffMesh.count=G,this.smokePuffMesh.instanceMatrix.needsUpdate=!0,this.smokeMetaAttr.needsUpdate=!0,this.sparkMesh.count=W,this.sparkMesh.instanceMatrix.needsUpdate=!0,this.sparkMetaAttr.needsUpdate=!0}let ct=Math.min(Ve,Math.max(0,o.shape.debrisCount));if(this.debrisMesh.count=ct,ct>0&&m){let A=o.collision.debrisGravity,O=o.collision.debrisDrag,Q=o.collision.debrisBounce,$=oe?oe.emitAllowed:!0;for(let X=0;X<ct;X++){let G=this.debris[X];if(G.age+=c,G.age>=G.life&&$||this.lastCycleResetRequested){G.age=0;let N=G.phase+this.elapsed*1.7,te=(.3+X*13%10*.09)*T;if(pe||de){let ee=X*29%100/100*Math.min(Y,6);G.x=y+I*ee+Math.cos(N)*.22*T,G.y=M+z*ee+Math.sin(N)*.22*T,G.z=E+B*ee,G.vx=I*2.5+Math.cos(N)*.9,G.vy=z*2.5+Math.sin(N)*.9,G.vz=B*2.5}else if(o.archetype==="side_dust"){let ee=(this.rand()-.5)*.45,i=2.6+X%5*.45;G.x=y+I*.3+(this.rand()-.5)*.35*T,G.y=M+.14+X%3*.08*T,G.z=E+B*.3+(this.rand()-.5)*.35*T,G.vx=(I+-B*ee)*i,G.vy=.45+X%4*.18,G.vz=(B+I*ee)*i}else if(o.archetype==="burst"){let ee=X%5,h=.3+Re(a,ee,5,.42,.52).travel*Math.min(Y,8);G.x=y+I*h+Math.cos(N)*.18*T,G.y=M+z*h+Math.sin(N)*.18*T,G.z=E+B*h,G.vx=I*2.2+Math.cos(N)*.7,G.vy=z*2.2+Math.sin(N)*.7,G.vz=B*2.2}else if(o.archetype==="slash_blow"||o.archetype==="burrow_dust"||o.archetype==="earthquake"){let ee=Math.min(1,a*1.18),i=oe?oe.headDist*T:ee*Math.max(1.2,Y),h=o.archetype==="earthquake"?X*23%100/100*Math.max(.5,ee*Math.max(1.5,Y)):i,w=(X%7-3)*.24*T;G.x=y+I*h-B*w,G.y=M+z*h+(o.archetype==="slash_blow"?(this.rand()-.4)*.35*T:.14),G.z=E+B*h+I*w,G.vx=-I*.8+Math.cos(N)*1.1,G.vy=1.6+X*13%8*.28,G.vz=-B*.8+Math.sin(N)*1.1}else if(At){let ee=o.archetype==="earth_columns",i=o.archetype==="ice_spikes_directional"||o.archetype==="bullet_row_directional"?6:5,h=y,w=M,k=E;if(ee){let D=X%5,V=(.7+D*1.05)*(Y/4.2),_=(D%2===0?.14:-.14)*T;h=y+I*V-B*_,w=M+z*V,k=E+B*V+I*_}else{let D=Et([y,M,E],[I,z,B],Y,i,X,a,.4);h=D.x,w=D.y,k=D.z}G.x=h+Math.cos(N)*.25*T,G.y=w+.12,G.z=k+Math.sin(N)*.25*T,G.vx=Math.cos(N)*1.3,G.vy=2.2+X*17%10*.35,G.vz=Math.sin(N)*1.3}else if(_t){let ee=o.archetype==="ice_spikes_circle"?8:6,i=(o.archetype==="ice_spikes_circle"?.62:1)*T,h=St([y,M,E],i,ee,X,(X%3-1)*.12);G.x=h.x,G.y=h.y+.12,G.z=h.z,G.vx=(h.x-y)*.75+Math.cos(N)*.5,G.vy=2.2+X*17%10*.35,G.vz=(h.z-E)*.75+Math.sin(N)*.5}else if(It||o.archetype==="earthcrack"||o.archetype==="vulcan_eruption")G.x=y+Math.cos(N)*te,G.y=M+.1,G.z=E+Math.sin(N)*te,G.vx=Math.cos(N)*1.4*(.4+o.shape.turbulence),G.vy=(o.archetype==="vulcan_eruption"?3.8:2.6)+X*17%10*.45,G.vz=Math.sin(N)*1.4*(.4+o.shape.turbulence);else{let ee=Math.sin(X*1.13)*.85;G.x=y+Math.cos(N)*te,G.y=M+ee*T*.6,G.z=E+Math.sin(N)*te,G.vx=-Math.sin(N)*o.shape.swirl*.35+Math.cos(N)*.6,G.vy=.7+X*7%5*.25,G.vz=Math.cos(N)*o.shape.swirl*.35+Math.sin(N)*.6}}let W=Math.exp(-O*c);G.vx*=W,G.vy=G.vy*W+A*c*.35,G.vz*=W,G.x+=G.vx*c,G.y+=G.vy*c,G.z+=G.vz*c,G.rx+=c*3,G.ry+=c*2.4,o.collision.collideWith!=="none"&&G.y<.06&&(G.y=.06,G.vy<0&&(G.vy=-G.vy*Q,G.vx*=.8,G.vz*=.8))}this.lastCycleResetRequested=!1}for(let A=0;A<ct;A++){let O=this.debris[A],Q=O.age>=O.life,$=Q?0:1-Math.pow(Math.min(1,O.age/O.life),2),X=Q?0:O.scale*Math.max(.05,$)*Math.min(1.8,Math.max(.6,T*.7));ne.set(O.x,O.y,O.z),Me.set(O.rx,O.ry,0),le.setFromEuler(Me),ke.setScalar(X),Te.compose(ne,le,ke),this.debrisMesh.setMatrixAt(A,Te),o.shape.debrisStyle==="ember_motes"?ot.set(A%2===0?o.shader.accentColor:o.shader.primaryColor):o.shape.debrisStyle==="stone_chunks"?ot.set(A%3===0?o.shader.primaryColor:o.shader.secondaryColor):o.shape.debrisStyle==="shard_crystals"?ot.set(A%2===0?o.shader.accentColor:o.shader.primaryColor):ot.set(A%3===0?o.shader.accentColor:o.shader.primaryColor),this.debrisMesh.setColorAt(A,ot)}return this.debrisMesh.instanceMatrix.needsUpdate=!0,this.debrisMesh.instanceColor&&(this.debrisMesh.instanceColor.needsUpdate=!0),!1}dispose(){this.clearEffectGroup(),this.primaryMat.dispose(),this.ringMat.dispose(),this.darkRoleMat.dispose(),this.crownRoleMat.dispose();for(let c of this.earthColMats)c.dispose();this.voidMat.dispose(),this.goldRingMat.dispose(),this.coreMat.dispose(),this.impactMat.dispose();for(let c of Object.values(this.puffGeoCache))c?.fire.dispose(),c?.smoke.dispose();this.puffGeoCache={},this.firePuffMat.dispose(),this.smokePuffMat.dispose(),this.sparkGeo.dispose(),this.sparkMat.dispose(),this.flashGeo.dispose(),this.flashMat.dispose(),this.decalGeo.dispose(),this.decalMat.dispose();for(let c of Object.values(this.debrisGeoCache))c?.dispose();this.debrisGeoCache={},this.debrisMat.dispose()}};var Ua=["Acid Hazard","Acid Pool","Acid Puddle","Acid Splash","Acid Spread","Acid Tornado","Aura (Eldritch)","Aura Blast","Aura Charge","Aura Charge (Chakra)","Aura Debris","Aura Flash","Aura Nuke","Aura Sphere","Black Hole (Cosmic)","Black Hole (Sphere)","Blade Vortex","Blast","Bullet Row (Directional)","Bullet Sparkle","Burning Tornado","Burrow Dust","Burst","Charge Blast","Circling Trail","Circuit Break","Claw Slash","Cloud","Cloud Blast","Concentrated Laser Beam","Consecutive Punches","Crater Nuke","Cylinder Glow","Debris","Debris Rock","Directional Trail","Disc Vortex","Disc Vortex (Directional)","Earth Columns","Earth Mine","Earth Mine (Cluster)","Earth Spikes (Circle)","Earthcrack","Earthquake","Electric Circuit","Electric Star","Electricity (Isolated)","Energy Disc","Explosion (Dome)","Explosion Cluster","Fire Column (Single)","Fire Columns (Directional)","Fire Sphere","Fireball","Firebreath","Flames (Geyser)","Flames (Ground)","Flames Spiral","Fleen","Frozen Tornado","Gas","Gatling Gun (Laser)","Gatling Gun (Projectile)","Geyser","Geyser (Directional)","Geyser Flames","Geyser Flames (Directional)","Glass Floor","Ground Smash","Hexagon Shield","Ice Shard","Ice Shard (Shot)","Ice Shards (Multi)","Ice Spike (Single)","Ice Spikes (Circle)","Ice Spikes (Directional)","Impact","Impact Punch (Directional)","Laser Beam","Laser Blast","Laser Sweep","Lava Bubbles","Lava Droplet","Lighting Bolt","Lighting Strike","Lighting Strike (Multi)","Lighting Sword","Liquid Aura","Magic Circle","Magma Ring","Magma Sphere","Mega Dash","Meteor","Meteorites","Nuke","Panel Shield","Portal","Pulsar Wave","Radiation","Rain (Fireballs)","Rain (Lava Droplets)","Rain (Water)","Ring","Saber Slash","Shift Ring","Shift Sphere","Shift Spikes","Side Dust","Signal Flare","Signal Wave","Slash","Slash Blow","Slash Rift","Smoke Trail","Sparkle Fuzz","Sparkles","Sparkles (Directional)","Spatial Shift","Spiral","Spiral Tornado","Star Glow","Static Magic Circle","Straight Nuke","Teleport","Tesla Circuit (Directional)","Thorus Nuke","Thunder Blast","Thunder Dome","Tornado","Tornado Pole","Toxic Area","Vortex Spiral","Vulcan Eruption","Warp","Warp Wave","Water Ripple","Water Run (Directional)","Water Sphere","Water Splash","Whirlwind","White Star","Whoosh","Whoosh (Multi)","Wind Blow","Wind Sphere","Zig-Zag Wave"];function Da(u,c,m){return Number.isFinite(u)?Math.min(m,Math.max(c,u)):c}var Ge={"Acid Hazard":{name:"Acid Hazard",category:"Elemental",archetype:"acid_hazard",description:"Neon lime-green organic irregular ground puddle ring with dark contour ink and floating satellite drops.",primaryColor:"#84f536",secondaryColor:"#2e8c14",accentColor:"#e7ffc4",scale:1.75,length:1.75,thickness:.35,duration:2.6,animSpeed:1.5,swirl:1.2,turbulence:.4,debrisCount:0,pixelResolution:22,colorSteps:5,fresnelPower:1.1,scrollSpeed:1.6,alphaCutout:.14,distortion:.35,emissiveBoost:1,blendMode:"alpha_cutout",snapToGround:!0,stopOnCollision:!1,hitBehavior:"pass",shieldImpactRipple:!1,defaultSfx:"poison",defaultImpactParticle:"Acid"},"Acid Pool":{name:"Acid Pool",category:"Elemental",archetype:"acid_pool",description:"Bubbling overflowing neon toxic slime rim with rising spherical bubbles and crisp 4-point glints.",primaryColor:"#88eb1e",secondaryColor:"#3f7a0b",accentColor:"#dcff8a",scale:1.7,length:1.7,thickness:.36,duration:2.4,animSpeed:1.7,swirl:.8,turbulence:.5,debrisCount:0,pixelResolution:22,colorSteps:5,fresnelPower:1.2,scrollSpeed:2,alphaCutout:.14,distortion:.3,emissiveBoost:1,blendMode:"alpha_cutout",snapToGround:!0,stopOnCollision:!1,hitBehavior:"pass",shieldImpactRipple:!1,defaultSfx:"poison",defaultImpactParticle:"Acid"},"Acid Puddle":{name:"Acid Puddle",category:"Elemental",archetype:"acid_puddle",description:"Irregular ragged ground acid splatter disc with dark interior toxic holes and popping bubble domes.",primaryColor:"#73d126",secondaryColor:"#3c7311",accentColor:"#c8ff66",scale:1.65,length:1.65,thickness:.3,duration:2.5,animSpeed:1.4,swirl:.4,turbulence:.45,debrisCount:0,pixelResolution:22,colorSteps:5,fresnelPower:1.1,scrollSpeed:1.4,alphaCutout:.16,distortion:.25,emissiveBoost:1,blendMode:"alpha_cutout",snapToGround:!0,stopOnCollision:!1,hitBehavior:"pass",shieldImpactRipple:!1,defaultSfx:"poison",defaultImpactParticle:"Acid"},"Acid Splash":{name:"Acid Splash",category:"Elemental",archetype:"acid_splash",description:"Asymmetric tall neon-lime corrosive fluid crown surging inside a ragged foaming base ring with arcing drops.",primaryColor:"#94ed24",secondaryColor:"#4f8f0f",accentColor:"#d4ff7a",scale:1.55,length:2.2,thickness:.38,duration:1.6,animSpeed:2.2,swirl:1.2,turbulence:.55,debrisCount:0,pixelResolution:20,colorSteps:5,fresnelPower:1.4,scrollSpeed:3,alphaCutout:.14,distortion:.35,emissiveBoost:1,blendMode:"alpha_cutout",snapToGround:!0,stopOnCollision:!1,hitBehavior:"pass",shieldImpactRipple:!1,defaultSfx:"poison",defaultImpactParticle:"Acid"},"Acid Spread":{name:"Acid Spread",category:"Elemental",archetype:"acid_spread",description:"Expanding chartreuse ground crackle shockwave ring trailing toxic green smoke collar puffs.",primaryColor:"#a8ff29",secondaryColor:"#3e7808",accentColor:"#eeff9e",scale:1.85,length:1.85,thickness:.35,duration:1.8,animSpeed:2.3,swirl:1.5,turbulence:.65,debrisCount:18,pixelResolution:22,colorSteps:5,fresnelPower:1.5,scrollSpeed:3.2,alphaCutout:.14,distortion:.4,emissiveBoost:1,blendMode:"add",snapToGround:!0,stopOnCollision:!1,hitBehavior:"pass",shieldImpactRipple:!1,defaultSfx:"poison",defaultImpactParticle:"Acid"},"Acid Tornado":{name:"Acid Tornado",category:"Elemental",archetype:"acid_tornado",description:"Violent toxic cyclone funnel of corrosive neon acid slime, spiraling droplets, and acrid green vapor.",primaryColor:"#84cc16",secondaryColor:"#15803d",accentColor:"#ecfccb",scale:1.6,length:4.5,thickness:.38,duration:2.5,animSpeed:2.4,swirl:7.5,turbulence:.7,debrisCount:36,pixelResolution:20,colorSteps:5,fresnelPower:1.5,scrollSpeed:4,alphaCutout:.16,distortion:.55,emissiveBoost:1.1,blendMode:"add",snapToGround:!0,stopOnCollision:!1,hitBehavior:"pass",shieldImpactRipple:!1,defaultSfx:"poison",defaultImpactParticle:"Acid"},"Aura (Eldritch)":{name:"Aura (Eldritch)",category:"Arcane",archetype:"aura_eldritch",description:"Curling abyssal shadow tentacles and dark miasma emerging from an eerie ground circle plane.",primaryColor:"#4c1d95",secondaryColor:"#09050f",accentColor:"#a855f7",scale:1.85,length:3.4,thickness:.36,duration:2.6,animSpeed:1.8,swirl:2.4,turbulence:.72,debrisCount:0,pixelResolution:22,colorSteps:5,fresnelPower:1.8,scrollSpeed:2.4,alphaCutout:.14,distortion:.48,emissiveBoost:1,blendMode:"translucent",snapToGround:!0,stopOnCollision:!1,hitBehavior:"pass",shieldImpactRipple:!1,defaultSfx:"portal",defaultImpactParticle:"Smoke"},"Aura Blast":{name:"Aura Blast",category:"Arcane",archetype:"aura_blast",description:"Explosive radial ki shockwave detonation with outward flame tongues, dark billowing cloud lobes, and concentric torus rings.",primaryColor:"#ec4899",secondaryColor:"#831843",accentColor:"#fce7f3",scale:1.95,length:3.5,thickness:.42,duration:1.8,animSpeed:2.6,swirl:4,turbulence:.8,debrisCount:36,pixelResolution:24,colorSteps:5,fresnelPower:1.9,scrollSpeed:4.2,alphaCutout:.12,distortion:.45,emissiveBoost:1,blendMode:"add",snapToGround:!0,stopOnCollision:!1,hitBehavior:"pass",shieldImpactRipple:!1,defaultSfx:"explosion",defaultImpactParticle:"Sparkle Burst"},"Aura Charge":{name:"Aura Charge",category:"Arcane",archetype:"aura_charge",description:"Swirling inward power-up aura sheath of rising tapered flame blades, rotating horizontal halos, and contracting ki core.",primaryColor:"#0ea5e9",secondaryColor:"#38bdf8",accentColor:"#ffffff",scale:1.55,length:3,thickness:.38,duration:2.4,animSpeed:2.2,swirl:5.5,turbulence:.6,debrisCount:28,pixelResolution:24,colorSteps:5,fresnelPower:2,scrollSpeed:3.8,alphaCutout:.14,distortion:.4,emissiveBoost:1.4,blendMode:"add",snapToGround:!0,stopOnCollision:!1,hitBehavior:"pass",shieldImpactRipple:!1,defaultSfx:"whoosh",defaultImpactParticle:"Sparkles"},"Aura Charge (Chakra)":{name:"Aura Charge (Chakra)",category:"Arcane",archetype:"aura_charge_chakra",description:"Razor-spiked rising anime chakra mantle with incandescent white core, cyan mid-band, and deep indigo outer flame silhouette.",primaryColor:"#38bdf8",secondaryColor:"#312e81",accentColor:"#f8fafc",scale:1.65,length:3.2,thickness:.36,duration:2.2,animSpeed:2.5,swirl:1.4,turbulence:.65,debrisCount:16,pixelResolution:28,colorSteps:4,fresnelPower:1.9,scrollSpeed:4.4,alphaCutout:.14,distortion:.45,emissiveBoost:1.35,blendMode:"add",snapToGround:!0,stopOnCollision:!1,hitBehavior:"pass",shieldImpactRipple:!1,defaultSfx:"whoosh",defaultImpactParticle:"Sparkles"},"Aura Debris":{name:"Aura Debris",category:"Elemental",archetype:"aura_debris",description:"Craggy levitating stone pebbles lifting and accelerating skyward under upward aura gravity.",primaryColor:"#78716c",secondaryColor:"#292524",accentColor:"#d6d3d1",scale:1.6,length:3.8,thickness:.32,duration:2.2,animSpeed:1.8,swirl:1.8,turbulence:.4,debrisCount:18,pixelResolution:20,colorSteps:4,fresnelPower:.8,scrollSpeed:1.4,alphaCutout:.16,distortion:.2,emissiveBoost:.9,blendMode:"alpha_cutout",snapToGround:!0,stopOnCollision:!1,hitBehavior:"pass",shieldImpactRipple:!1,defaultSfx:"thud",defaultImpactParticle:"Dirt"},"Aura Flash":{name:"Aura Flash",category:"Arcane",archetype:"aura_flash",description:"Fierce tall golden-yellow spiky energy flash pillar surging upward with flying stone chunks and dark smoke.",primaryColor:"#fde047",secondaryColor:"#92400e",accentColor:"#fef9c3",scale:1.65,length:3.6,thickness:.44,duration:1.6,animSpeed:2.6,swirl:3.2,turbulence:.7,debrisCount:32,pixelResolution:22,colorSteps:5,fresnelPower:1.8,scrollSpeed:4.2,alphaCutout:.12,distortion:.4,emissiveBoost:1,blendMode:"add",snapToGround:!0,stopOnCollision:!1,hitBehavior:"pass",shieldImpactRipple:!1,defaultSfx:"explosion",defaultImpactParticle:"Sparkle Burst"},"Aura Nuke":{name:"Aura Nuke",category:"Arcane",archetype:"aura_nuke",description:"Three-stage dark magenta ultimate spell: expanding vortex disc, colossal beam pillar with shock collar, and cracked floor.",primaryColor:"#f43f8e",secondaryColor:"#6b0f47",accentColor:"#ffe4b5",scale:2.1,length:5.2,thickness:.58,duration:2.8,animSpeed:1.8,swirl:4.5,turbulence:.8,debrisCount:44,pixelResolution:20,colorSteps:5,fresnelPower:1.7,scrollSpeed:3.8,alphaCutout:.12,distortion:.45,emissiveBoost:1,blendMode:"add",snapToGround:!0,stopOnCollision:!1,hitBehavior:"pass",shieldImpactRipple:!1,defaultSfx:"explosion",defaultImpactParticle:"Explosion"},"Aura Sphere":{name:"Aura Sphere",category:"Spheres",archetype:"aura_sphere",description:"Luminous celestial energy orb enveloped in dancing aura corona tongues, pulsating ripples, and orbital light sparks.",primaryColor:"#38bdf8",secondaryColor:"#4f46e5",accentColor:"#ffffff",scale:1.5,length:1.5,thickness:.45,duration:2.2,animSpeed:1.8,swirl:3.5,turbulence:.5,debrisCount:24,pixelResolution:22,colorSteps:5,fresnelPower:1.8,scrollSpeed:2.4,alphaCutout:.1,distortion:.35,emissiveBoost:1.2,blendMode:"add",snapToGround:!1,stopOnCollision:!1,hitBehavior:"pass",shieldImpactRipple:!1,defaultSfx:"crystal",defaultImpactParticle:"Sparkles"},"Black Hole (Cosmic)":{name:"Black Hole (Cosmic)",category:"Arcane",archetype:"black_hole_cosmic",description:"Gravitational pitch-black singularity core ringed by a spinning golden accretion disc.",primaryColor:"#f59e0b",secondaryColor:"#09090b",accentColor:"#fef08a",scale:1.45,length:1.45,thickness:.35,duration:3.2,animSpeed:1.5,swirl:6,turbulence:.45,debrisCount:0,pixelResolution:28,colorSteps:5,fresnelPower:2.2,scrollSpeed:2.4,alphaCutout:.08,distortion:.45,emissiveBoost:1,blendMode:"add",snapToGround:!1,stopOnCollision:!1,hitBehavior:"pass",shieldImpactRipple:!1,defaultSfx:"whoosh",defaultImpactParticle:"Gravitational Pull"},"Black Hole (Sphere)":{name:"Black Hole (Sphere)",category:"Arcane",archetype:"black_hole_sphere",description:"Pure pitch-black void singularity orb surrounded by a tight gravitational lens rim (no ring).",primaryColor:"#7c3aed",secondaryColor:"#050507",accentColor:"#ddd6fe",scale:1.35,length:1.35,thickness:.3,duration:3,animSpeed:1.4,swirl:4.5,turbulence:.4,debrisCount:0,pixelResolution:28,colorSteps:5,fresnelPower:2.6,scrollSpeed:1.8,alphaCutout:.05,distortion:.6,emissiveBoost:1,blendMode:"translucent",snapToGround:!1,stopOnCollision:!1,hitBehavior:"pass",shieldImpactRipple:!1,defaultSfx:"whoosh",defaultImpactParticle:"Outside Inside"},"Blade Vortex":{name:"Blade Vortex",category:"Trails",archetype:"blade_vortex",description:"Orbiting lime-green crescent slash blades sweeping rapidly around the vertical axis with crisp cutting arcs.",primaryColor:"#a3e635",secondaryColor:"#3f7d18",accentColor:"#ecfccb",scale:1.65,length:2.2,thickness:.34,duration:2,animSpeed:3.2,swirl:7.5,turbulence:.3,debrisCount:16,pixelResolution:26,colorSteps:5,fresnelPower:1.6,scrollSpeed:4.4,alphaCutout:.12,distortion:.2,emissiveBoost:1,blendMode:"add",snapToGround:!1,stopOnCollision:!1,hitBehavior:"pass",shieldImpactRipple:!1,defaultSfx:"whoosh",defaultImpactParticle:"Sparkles"},Blast:{name:"Blast",category:"Beams",archetype:"blast",description:"Explosive expanding hemispherical shockwave dome with ground impact ring.",primaryColor:"#fb923c",secondaryColor:"#9a3412",accentColor:"#fef08a",scale:2.4,length:2.4,thickness:.4,duration:1.5,animSpeed:1.9,swirl:.5,turbulence:.75,debrisCount:60,pixelResolution:18,colorSteps:4,fresnelPower:1.7,scrollSpeed:2.5,alphaCutout:.2,distortion:.55,emissiveBoost:1.5,blendMode:"add",snapToGround:!0,stopOnCollision:!1,hitBehavior:"pass",shieldImpactRipple:!1,defaultSfx:"explosion",defaultImpactParticle:"Explosion"},"Bullet Row (Directional)":{name:"Bullet Row (Directional)",category:"Beams",archetype:"bullet_row_directional",description:"Sequential row of bullet-hole fracture blasts erupting upward in tight staggered formation along the ground trajectory.",primaryColor:"#f97316",secondaryColor:"#991b1b",accentColor:"#fef08a",scale:1.2,length:10,thickness:.24,duration:1.6,animSpeed:3.2,swirl:.5,turbulence:.2,debrisCount:0,pixelResolution:24,colorSteps:5,fresnelPower:1.5,scrollSpeed:4.5,alphaCutout:.12,distortion:.2,emissiveBoost:1,blendMode:"add",snapToGround:!0,stopOnCollision:!0,hitBehavior:"stop",shieldImpactRipple:!1,defaultSfx:"laser",defaultImpactParticle:"Spark"},"Bullet Sparkle":{name:"Bullet Sparkle",category:"Beams",archetype:"bullet_sparkle",description:"Charred bullet-hole fracture base erupting into a thin directional needle explosion along the aim vector.",primaryColor:"#f97316",secondaryColor:"#991b1b",accentColor:"#fef08a",scale:1.15,length:4.8,thickness:.24,duration:1.4,animSpeed:3.4,swirl:0,turbulence:.15,debrisCount:0,pixelResolution:24,colorSteps:5,fresnelPower:1.6,scrollSpeed:5,alphaCutout:.1,distortion:.2,emissiveBoost:1,blendMode:"add",snapToGround:!1,stopOnCollision:!0,hitBehavior:"stop",shieldImpactRipple:!1,defaultSfx:"laser",defaultImpactParticle:"Sparkles"},"Burning Tornado":{name:"Burning Tornado",category:"Elemental",archetype:"burning_tornado",description:"Towering S-curved fiery orange-gold twisted tornado funnel wrapped in outward whipping flame slashes.",primaryColor:"#ff6b00",secondaryColor:"#b91c1c",accentColor:"#fef08a",scale:1.6,length:4.6,thickness:.42,duration:2.4,animSpeed:2.4,swirl:7.8,turbulence:.75,debrisCount:38,pixelResolution:20,colorSteps:5,fresnelPower:1.4,scrollSpeed:4.2,alphaCutout:.14,distortion:.45,emissiveBoost:1,blendMode:"add",snapToGround:!0,stopOnCollision:!1,hitBehavior:"pass",shieldImpactRipple:!1,defaultSfx:"fire",defaultImpactParticle:"Flame"},"Burrow Dust":{name:"Burrow Dust",category:"Elemental",archetype:"burrow_dust",description:"Directional ground-skimming cluster of tumbling dirt mounds and trailing warm tan billowing dust puffs.",primaryColor:"#a67c52",secondaryColor:"#5c4028",accentColor:"#e7d2b5",scale:1.65,length:6.4,thickness:.5,duration:2.2,animSpeed:2.2,swirl:.3,turbulence:.7,debrisCount:36,pixelResolution:18,colorSteps:5,fresnelPower:.75,scrollSpeed:2.6,alphaCutout:.12,distortion:.25,emissiveBoost:.85,blendMode:"alpha_cutout",snapToGround:!0,stopOnCollision:!0,hitBehavior:"stop",shieldImpactRipple:!1,defaultSfx:"thud",defaultImpactParticle:"Granulate"},Burst:{name:"Burst",category:"Beams",archetype:"burst",description:"Spreading multi-shot barrage of timed projectile bolts bursting with trailing light tails and staggered delays.",primaryColor:"#facc15",secondaryColor:"#ea580c",accentColor:"#ffffff",scale:1.4,length:9,thickness:.28,duration:2,animSpeed:2.8,swirl:1.2,turbulence:.4,debrisCount:16,pixelResolution:22,colorSteps:5,fresnelPower:1.6,scrollSpeed:4,alphaCutout:.14,distortion:.35,emissiveBoost:1,blendMode:"add",snapToGround:!1,stopOnCollision:!0,hitBehavior:"stop",shieldImpactRipple:!1,defaultSfx:"laser",defaultImpactParticle:"Sparkle Burst"},"Consecutive Punches":{name:"Consecutive Punches",category:"Trails",archetype:"consecutive_punches",description:"Torrential barrage of high-speed shockwave impact fists and cone blasts punching rapidly forward.",primaryColor:"#f97316",secondaryColor:"#b91c1c",accentColor:"#ffffff",scale:1.5,length:4.8,thickness:.45,duration:1.8,animSpeed:3.5,swirl:1,turbulence:.5,debrisCount:24,pixelResolution:20,colorSteps:5,fresnelPower:1.5,scrollSpeed:4.2,alphaCutout:.15,distortion:.4,emissiveBoost:1,blendMode:"add",snapToGround:!1,stopOnCollision:!1,hitBehavior:"pass",shieldImpactRipple:!1,defaultSfx:"punch",defaultImpactParticle:"Explosion"},"Charge Blast":{name:"Charge Blast",category:"Beams",archetype:"charge_blast",description:"Inward energy gathering sphere that condenses and detonates into an outward wave.",primaryColor:"#60a5fa",secondaryColor:"#1e3a8a",accentColor:"#ffffff",scale:1.7,length:3,thickness:.45,duration:2.4,animSpeed:1.4,swirl:5.5,turbulence:.65,debrisCount:52,pixelResolution:20,colorSteps:5,fresnelPower:1.9,scrollSpeed:3,alphaCutout:.14,distortion:.5,emissiveBoost:1,blendMode:"add",snapToGround:!1,stopOnCollision:!1,hitBehavior:"pass",shieldImpactRipple:!1,defaultSfx:"laser",defaultImpactParticle:"Explosion"},"Circuit Break":{name:"Circuit Break",category:"Elemental",archetype:"circuit_break",description:"Sudden electrical discharge bursting into high-voltage angular fractal branches and surging fracture conduits.",primaryColor:"#facc15",secondaryColor:"#ea580c",accentColor:"#cffafe",scale:1.7,length:3.2,thickness:.32,duration:1.5,animSpeed:2.6,swirl:1.5,turbulence:.85,debrisCount:20,pixelResolution:24,colorSteps:4,fresnelPower:1.5,scrollSpeed:4.5,alphaCutout:.16,distortion:.5,emissiveBoost:1,blendMode:"add",snapToGround:!0,stopOnCollision:!0,hitBehavior:"stop",shieldImpactRipple:!1,defaultSfx:"electric",defaultImpactParticle:"Spark"},"Claw Slash":{name:"Claw Slash",category:"Trails",archetype:"claw_slash",description:"Triple parallel diagonal curved claw rake slashes with incandescent white cores, fiery red-orange wakes, and mesh hitbox contact.",primaryColor:"#f97316",secondaryColor:"#dc2626",accentColor:"#ffffff",scale:1.95,length:2.8,thickness:.28,duration:1.15,animSpeed:3.2,swirl:1.8,turbulence:.25,debrisCount:18,pixelResolution:26,colorSteps:5,fresnelPower:1.7,scrollSpeed:4.5,alphaCutout:.1,distortion:.22,emissiveBoost:1.15,blendMode:"add",snapToGround:!1,stopOnCollision:!0,hitBehavior:"stop",shieldImpactRipple:!1,defaultSfx:"whoosh",defaultImpactParticle:"Directional Burst"},"Circling Trail":{name:"Circling Trail",category:"Trails",archetype:"circling_trail",description:"Orbit-translating luminous trail tracing a crisp circular arc around the origin.",primaryColor:"#22d3ee",secondaryColor:"#6366f1",accentColor:"#ffffff",scale:1.65,length:2.4,thickness:.22,duration:2.2,animSpeed:2.2,swirl:4,turbulence:.15,debrisCount:0,pixelResolution:28,colorSteps:6,fresnelPower:1,scrollSpeed:3.4,alphaCutout:.12,distortion:.1,emissiveBoost:1,blendMode:"add",snapToGround:!1,stopOnCollision:!1,hitBehavior:"pass",shieldImpactRipple:!1,defaultSfx:"crystal",defaultImpactParticle:"Sparkles"},Cloud:{name:"Cloud",category:"Elemental",archetype:"cloud",description:"Soft calm ambient voxel cloud cluster hovering without debris or stylized puffs.",primaryColor:"#e2e8f0",secondaryColor:"#94a3b8",accentColor:"#ffffff",scale:1.8,length:1.8,thickness:.55,duration:3.6,animSpeed:.65,swirl:.1,turbulence:.2,debrisCount:0,pixelResolution:16,colorSteps:5,fresnelPower:.6,scrollSpeed:.5,alphaCutout:.12,distortion:.2,emissiveBoost:1,blendMode:"translucent",snapToGround:!1,stopOnCollision:!1,hitBehavior:"pass",shieldImpactRipple:!1,defaultSfx:"whoosh",defaultImpactParticle:"Smoke"},"Cloud Blast":{name:"Cloud Blast",category:"Elemental",archetype:"cloud_blast",description:"Stylized billowing cumulus blast expanding with layered volumetric cloud puffs.",primaryColor:"#e2e8f0",secondaryColor:"#94a3b8",accentColor:"#ffffff",scale:1.9,length:1.9,thickness:.55,duration:3.4,animSpeed:.75,swirl:.25,turbulence:.5,debrisCount:20,pixelResolution:18,colorSteps:5,fresnelPower:1,scrollSpeed:.8,alphaCutout:.12,distortion:.35,emissiveBoost:1,blendMode:"translucent",snapToGround:!1,stopOnCollision:!1,hitBehavior:"pass",shieldImpactRipple:!1,defaultSfx:"whoosh",defaultImpactParticle:"Smoke"},"Concentrated Laser Beam":{name:"Concentrated Laser Beam",category:"Beams",archetype:"concentrated_laser_beam",description:"Hyper-dense dual-core plasma beam raycasting cleanly with Stop, Skip, or Bounce.",primaryColor:"#f43f5e",secondaryColor:"#881337",accentColor:"#fff1f2",scale:1.1,length:10.5,thickness:.36,duration:2,animSpeed:2.8,swirl:4.5,turbulence:.4,debrisCount:0,pixelResolution:24,colorSteps:6,fresnelPower:1.8,scrollSpeed:5,alphaCutout:.08,distortion:.3,emissiveBoost:1,blendMode:"add",snapToGround:!1,stopOnCollision:!0,hitBehavior:"stop",shieldImpactRipple:!1,defaultSfx:"laser",defaultImpactParticle:"Sparkle Burst"},"Crater Nuke":{name:"Crater Nuke",category:"Elemental",archetype:"crater_nuke",description:"Rising magma-cracked obsidian dome erupting mid-cycle into massive billowing yellow-orange explosion clouds.",primaryColor:"#f97316",secondaryColor:"#29150e",accentColor:"#fef9c3",scale:2.15,length:3.4,thickness:.55,duration:2.6,animSpeed:1.8,swirl:1.2,turbulence:.85,debrisCount:48,pixelResolution:18,colorSteps:5,fresnelPower:1.2,scrollSpeed:2.6,alphaCutout:.12,distortion:.45,emissiveBoost:1,blendMode:"alpha_cutout",snapToGround:!0,stopOnCollision:!1,hitBehavior:"pass",shieldImpactRipple:!1,defaultSfx:"explosion",defaultImpactParticle:"Explosion"},"Cylinder Glow":{name:"Cylinder Glow",category:"Arcane",archetype:"cylinder_glow",description:"Shimmering vertical Warp spatial light cylinder curtain without sweeping outer rings.",primaryColor:"#38bdf8",secondaryColor:"#0284c7",accentColor:"#e0f2fe",scale:1.55,length:2.8,thickness:.3,duration:2.2,animSpeed:2,swirl:2.2,turbulence:.25,debrisCount:0,pixelResolution:26,colorSteps:5,fresnelPower:1.6,scrollSpeed:3,alphaCutout:.12,distortion:.22,emissiveBoost:1,blendMode:"add",snapToGround:!0,stopOnCollision:!1,hitBehavior:"pass",shieldImpactRipple:!1,defaultSfx:"whoosh",defaultImpactParticle:"Portal"},Debris:{name:"Debris",category:"Elemental",archetype:"debris",description:"Tight faceted boulder cluster shattering outward into tumbling craggy stone chunks and grey dust clouds.",primaryColor:"#94a3b8",secondaryColor:"#334155",accentColor:"#e2e8f0",scale:1.6,length:2.2,thickness:.42,duration:1.8,animSpeed:2.1,swirl:.4,turbulence:.7,debrisCount:44,pixelResolution:18,colorSteps:4,fresnelPower:.8,scrollSpeed:1.4,alphaCutout:.14,distortion:.25,emissiveBoost:1,blendMode:"alpha_cutout",snapToGround:!0,stopOnCollision:!0,hitBehavior:"stop",shieldImpactRipple:!1,defaultSfx:"thud",defaultImpactParticle:"Granulate"},"Debris Rock":{name:"Debris Rock",category:"Elemental",archetype:"debris_rock",description:"Cohesive craggy grey stone boulder cluster that cracks and shatters radially outward with rocky chunks.",primaryColor:"#94a3b8",secondaryColor:"#334155",accentColor:"#e2e8f0",scale:1.65,length:2.2,thickness:.44,duration:1.9,animSpeed:1.9,swirl:.2,turbulence:.5,debrisCount:36,pixelResolution:22,colorSteps:5,fresnelPower:.8,scrollSpeed:1,alphaCutout:.14,distortion:.18,emissiveBoost:1,blendMode:"alpha_cutout",snapToGround:!0,stopOnCollision:!0,hitBehavior:"stop",shieldImpactRipple:!1,defaultSfx:"thud",defaultImpactParticle:"Granulate"},"Directional Trail":{name:"Directional Trail",category:"Trails",archetype:"directional_trail",description:"Origin point that rapidly extends into a focused laser beam ending at length along Aim Direction.",primaryColor:"#fbbf24",secondaryColor:"#ea580c",accentColor:"#fefce8",scale:1.6,length:6.5,thickness:.34,duration:1.4,animSpeed:2.4,swirl:1.6,turbulence:.35,debrisCount:0,pixelResolution:24,colorSteps:5,fresnelPower:1.2,scrollSpeed:4,alphaCutout:.16,distortion:.25,emissiveBoost:1,blendMode:"add",snapToGround:!1,stopOnCollision:!0,hitBehavior:"stop",shieldImpactRipple:!1,defaultSfx:"whoosh",defaultImpactParticle:"Directional Burst"},"Disc Vortex":{name:"Disc Vortex",category:"Trails",archetype:"disc_vortex",description:"Layered slash-to-circling-trail orbital disc ribbons spinning around a radiant energy core.",primaryColor:"#38bdf8",secondaryColor:"#1d4ed8",accentColor:"#f0f9ff",scale:1.85,length:2.8,thickness:.3,duration:2,animSpeed:3,swirl:6.5,turbulence:.42,debrisCount:22,pixelResolution:24,colorSteps:5,fresnelPower:1.8,scrollSpeed:4.6,alphaCutout:.12,distortion:.32,emissiveBoost:1.15,blendMode:"add",snapToGround:!1,stopOnCollision:!1,hitBehavior:"pass",shieldImpactRipple:!1,defaultSfx:"whoosh",defaultImpactParticle:"Sparkles"},"Disc Vortex (Directional)":{name:"Disc Vortex (Directional)",category:"Trails",archetype:"disc_vortex_directional",description:"Spinning multi-ribbon slash vortex disc advancing forward along the aim vector with collision physics.",primaryColor:"#38bdf8",secondaryColor:"#1d4ed8",accentColor:"#f0f9ff",scale:1.75,length:7.5,thickness:.3,duration:1.75,animSpeed:3.2,swirl:7,turbulence:.42,debrisCount:24,pixelResolution:24,colorSteps:5,fresnelPower:1.8,scrollSpeed:4.8,alphaCutout:.12,distortion:.32,emissiveBoost:1.2,blendMode:"add",snapToGround:!1,stopOnCollision:!0,hitBehavior:"stop",shieldImpactRipple:!1,defaultSfx:"whoosh",defaultImpactParticle:"Sparkles"},"Earth Columns":{name:"Earth Columns",category:"Elemental",archetype:"earth_columns",description:"Five stepped earth columns erupting forward at full height with column-tracking dust puffs and sequential 1-to-5 fade.",primaryColor:"#a8a29e",secondaryColor:"#57534e",accentColor:"#f59e0b",scale:1.6,length:5.5,thickness:.65,duration:2.2,animSpeed:1.5,swirl:0,turbulence:.6,debrisCount:36,pixelResolution:16,colorSteps:5,fresnelPower:.8,scrollSpeed:1.1,alphaCutout:.1,distortion:.25,emissiveBoost:1,blendMode:"alpha_cutout",snapToGround:!0,stopOnCollision:!0,hitBehavior:"stop",shieldImpactRipple:!1,defaultSfx:"thud",defaultImpactParticle:"Granulate"},"Earth Mine":{name:"Earth Mine",category:"Elemental",archetype:"earth_mine",description:"Floating voxel stone block/sphere assembled from smaller interlocked rock shards hovering and pulsing before detonation.",primaryColor:"#9c6444",secondaryColor:"#593622",accentColor:"#f3e0b5",scale:1.5,length:2,thickness:.4,duration:2,animSpeed:1.8,swirl:.35,turbulence:.4,debrisCount:0,pixelResolution:20,colorSteps:5,fresnelPower:1.1,scrollSpeed:1.4,alphaCutout:.14,distortion:.2,emissiveBoost:1,blendMode:"alpha_cutout",snapToGround:!1,stopOnCollision:!1,hitBehavior:"pass",shieldImpactRipple:!1,defaultSfx:"thud",defaultImpactParticle:"Granulate"},"Earth Mine (Cluster)":{name:"Earth Mine (Cluster)",category:"Elemental",archetype:"earth_mine_cluster",description:"Detonating voxel mine bursting outward into flying interlocked stone shards, shock fins, and heavy debris physics.",primaryColor:"#9c6444",secondaryColor:"#593622",accentColor:"#f3e0b5",scale:1.75,length:2.6,thickness:.45,duration:1.9,animSpeed:2.4,swirl:.25,turbulence:.65,debrisCount:48,pixelResolution:20,colorSteps:5,fresnelPower:1.15,scrollSpeed:2.4,alphaCutout:.14,distortion:.35,emissiveBoost:1.05,blendMode:"alpha_cutout",snapToGround:!0,stopOnCollision:!1,hitBehavior:"pass",shieldImpactRipple:!1,defaultSfx:"explosion",defaultImpactParticle:"Granulate"},"Earth Spikes (Circle)":{name:"Earth Spikes (Circle)",category:"Elemental",archetype:"earth_spikes_circle",description:"Expanding sandy-gold dust shockwave ring erupting into a defensive perimeter circle of craggy dark rock spikes.",primaryColor:"#d9b36c",secondaryColor:"#3f2d21",accentColor:"#fef0c7",scale:1.85,length:2.6,thickness:.44,duration:2,animSpeed:2.4,swirl:.2,turbulence:.5,debrisCount:32,pixelResolution:20,colorSteps:5,fresnelPower:1,scrollSpeed:2.2,alphaCutout:.14,distortion:.28,emissiveBoost:1,blendMode:"alpha_cutout",snapToGround:!0,stopOnCollision:!1,hitBehavior:"pass",shieldImpactRipple:!1,defaultSfx:"thud",defaultImpactParticle:"Granulate"},Earthcrack:{name:"Earthcrack",category:"Elemental",archetype:"earthcrack",description:"Tectonic ground fissure with glowing magma seams and jagged stone shards.",primaryColor:"#f59e0b",secondaryColor:"#451a03",accentColor:"#fef08a",scale:2.3,length:3.8,thickness:.5,duration:2.4,animSpeed:1.2,swirl:0,turbulence:.75,debrisCount:48,pixelResolution:24,colorSteps:5,fresnelPower:.6,scrollSpeed:.8,alphaCutout:.28,distortion:.4,emissiveBoost:1,blendMode:"alpha_cutout",snapToGround:!0,stopOnCollision:!0,hitBehavior:"stop",shieldImpactRipple:!1,defaultSfx:"thud",defaultImpactParticle:"Granulate"},Earthquake:{name:"Earthquake",category:"Elemental",archetype:"earthquake",description:"Directional jagged glowing seismic fissure ripping forward along the ground with path-following rock chunks, dust puffs, and hitbox contact.",primaryColor:"#f59e0b",secondaryColor:"#451a03",accentColor:"#fef08a",scale:1.95,length:6.4,thickness:.45,duration:2.2,animSpeed:2,swirl:.15,turbulence:.85,debrisCount:54,pixelResolution:20,colorSteps:5,fresnelPower:.9,scrollSpeed:2.4,alphaCutout:.16,distortion:.4,emissiveBoost:1.15,blendMode:"add",snapToGround:!0,stopOnCollision:!0,hitBehavior:"stop",shieldImpactRipple:!1,defaultSfx:"explosion",defaultImpactParticle:"Granulate"},"Electric Circuit":{name:"Electric Circuit",category:"Beams",archetype:"electric_circuit",description:"Collision-conducting electric circuit trails branching across struck blocks and mob surfaces.",primaryColor:"#38bdf8",secondaryColor:"#0284c7",accentColor:"#fef08a",scale:1.2,length:7.5,thickness:.22,duration:1.8,animSpeed:3,swirl:2,turbulence:.9,debrisCount:32,pixelResolution:32,colorSteps:4,fresnelPower:1.6,scrollSpeed:4.8,alphaCutout:.22,distortion:.55,emissiveBoost:1,blendMode:"add",snapToGround:!1,stopOnCollision:!0,hitBehavior:"bounce",shieldImpactRipple:!1,defaultSfx:"laser",defaultImpactParticle:"Grind Sparkle"},"Electric Star":{name:"Electric Star",category:"Arcane",archetype:"electric_star",description:"Rotating 8-pointed celestial starlight crest enveloped in crackling electric arcs and high-voltage corona points.",primaryColor:"#38bdf8",secondaryColor:"#1d4ed8",accentColor:"#ffffff",scale:1.6,length:1.6,thickness:.3,duration:2.2,animSpeed:2,swirl:4,turbulence:.3,debrisCount:16,pixelResolution:24,colorSteps:5,fresnelPower:1.6,scrollSpeed:3.5,alphaCutout:.12,distortion:.25,emissiveBoost:1,blendMode:"add",snapToGround:!1,stopOnCollision:!1,hitBehavior:"pass",shieldImpactRipple:!1,defaultSfx:"electric",defaultImpactParticle:"Sparkles"},"Electricity (Isolated)":{name:"Electricity (Isolated)",category:"Arcane",archetype:"electricity_isolated",description:"Self-contained crackling plasma arcs snapping around the local origin sphere.",primaryColor:"#60a5fa",secondaryColor:"#1d4ed8",accentColor:"#ffffff",scale:1.45,length:1.45,thickness:.24,duration:1.8,animSpeed:3.2,swirl:3.5,turbulence:1.1,debrisCount:28,pixelResolution:32,colorSteps:4,fresnelPower:1.9,scrollSpeed:4.5,alphaCutout:.25,distortion:.65,emissiveBoost:1,blendMode:"add",snapToGround:!1,stopOnCollision:!1,hitBehavior:"pass",shieldImpactRipple:!1,defaultSfx:"crystal",defaultImpactParticle:"Sparkles"},"Energy Disc":{name:"Energy Disc",category:"Beams",archetype:"energy_disc",description:"High-RPM serrated plasma chakram disc ringed by sweeping crescent slash blades.",primaryColor:"#facc15",secondaryColor:"#ea580c",accentColor:"#ffffff",scale:1.65,length:2,thickness:.28,duration:2,animSpeed:3.2,swirl:7.5,turbulence:.25,debrisCount:24,pixelResolution:28,colorSteps:5,fresnelPower:1.5,scrollSpeed:4.5,alphaCutout:.14,distortion:.2,emissiveBoost:1,blendMode:"add",snapToGround:!1,stopOnCollision:!1,hitBehavior:"pass",shieldImpactRipple:!1,defaultSfx:"laser",defaultImpactParticle:"Grind Sparkle"},"Explosion (Dome)":{name:"Explosion (Dome)",category:"Spheres",archetype:"explosion_dome",description:"Expanding layered hemispherical shockwave dome with incandescent plasma veins and ground dust ring.",primaryColor:"#f97316",secondaryColor:"#991b1b",accentColor:"#fef08a",scale:2.2,length:2.4,thickness:.42,duration:1.85,animSpeed:2.4,swirl:1.8,turbulence:.65,debrisCount:36,pixelResolution:22,colorSteps:5,fresnelPower:2,scrollSpeed:3.6,alphaCutout:.12,distortion:.48,emissiveBoost:1.2,blendMode:"add",snapToGround:!0,stopOnCollision:!1,hitBehavior:"pass",shieldImpactRipple:!1,defaultSfx:"explosion",defaultImpactParticle:"Explosion"},"Explosion Cluster":{name:"Explosion Cluster",category:"Beams",archetype:"explosion_cluster",description:"Staggered multi-node orange-white starburst blast cores detonating rapidly with billowing fire and smoke puffs.",primaryColor:"#fb923c",secondaryColor:"#431407",accentColor:"#fffbeb",scale:2,length:2.8,thickness:.48,duration:1.9,animSpeed:2.4,swirl:.8,turbulence:.8,debrisCount:44,pixelResolution:18,colorSteps:5,fresnelPower:1.5,scrollSpeed:3,alphaCutout:.14,distortion:.45,emissiveBoost:1,blendMode:"add",snapToGround:!0,stopOnCollision:!1,hitBehavior:"pass",shieldImpactRipple:!1,defaultSfx:"explosion",defaultImpactParticle:"Explosion"},"Fire Column (Single)":{name:"Fire Column (Single)",category:"Elemental",archetype:"fire_column_single",description:"Single towering geyser of concentrated roaring flames, fiery core tongues, and rising ember motes.",primaryColor:"#ea580c",secondaryColor:"#991b1b",accentColor:"#fef08a",scale:1.5,length:5.5,thickness:.42,duration:2.2,animSpeed:2.2,swirl:2.5,turbulence:.7,debrisCount:32,pixelResolution:20,colorSteps:4,fresnelPower:1.3,scrollSpeed:4,alphaCutout:.16,distortion:.5,emissiveBoost:1,blendMode:"add",snapToGround:!0,stopOnCollision:!1,hitBehavior:"pass",shieldImpactRipple:!1,defaultSfx:"fire",defaultImpactParticle:"Flame"},"Fire Columns (Directional)":{name:"Fire Columns (Directional)",category:"Elemental",archetype:"fire_columns_directional",description:"Disciplined advancing row of ground-erupting fire pillars surging consecutively along the aim trajectory.",primaryColor:"#f97316",secondaryColor:"#991b1b",accentColor:"#fef08a",scale:1.6,length:8.5,thickness:.45,duration:2.4,animSpeed:2.4,swirl:2,turbulence:.65,debrisCount:40,pixelResolution:20,colorSteps:4,fresnelPower:1.3,scrollSpeed:4,alphaCutout:.16,distortion:.5,emissiveBoost:1,blendMode:"add",snapToGround:!0,stopOnCollision:!1,hitBehavior:"pass",shieldImpactRipple:!1,defaultSfx:"fire",defaultImpactParticle:"Flame"},"Fire Sphere":{name:"Fire Sphere",category:"Spheres",archetype:"fire_sphere",description:"Blazing pixelated plasma sphere with rising flame tongues and ember halo.",primaryColor:"#f97316",secondaryColor:"#b91c1c",accentColor:"#fef08a",scale:1.35,length:1.35,thickness:.5,duration:2,animSpeed:1.6,swirl:1.8,turbulence:.9,debrisCount:44,pixelResolution:18,colorSteps:4,fresnelPower:1.5,scrollSpeed:2.4,alphaCutout:.18,distortion:.7,emissiveBoost:1,blendMode:"add",snapToGround:!1,stopOnCollision:!1,hitBehavior:"pass",shieldImpactRipple:!1,defaultSfx:"whoosh",defaultImpactParticle:"Explosion"},Fireball:{name:"Fireball",category:"Elemental",archetype:"fireball",description:"Incandescent white-yellow orb core streaking along a curved crescent flame whip wake with fire and smoke puffs.",primaryColor:"#f97316",secondaryColor:"#991b1b",accentColor:"#ffffff",scale:1.45,length:2.4,thickness:.36,duration:1.7,animSpeed:2.6,swirl:2.4,turbulence:.65,debrisCount:28,pixelResolution:22,colorSteps:5,fresnelPower:1.6,scrollSpeed:3.8,alphaCutout:.14,distortion:.35,emissiveBoost:1,blendMode:"add",snapToGround:!1,stopOnCollision:!0,hitBehavior:"stop",shieldImpactRipple:!1,defaultSfx:"fire",defaultImpactParticle:"Explosion"},Firebreath:{name:"Firebreath",category:"Elemental",archetype:"firebreath",description:"Roaring dragon flame cone blasting forward; supports Hollow Behind obstacle sheltering.",primaryColor:"#f97316",secondaryColor:"#991b1b",accentColor:"#fef08a",scale:1.55,length:7.5,thickness:.72,duration:2.4,animSpeed:2.2,swirl:1.5,turbulence:1,debrisCount:64,pixelResolution:20,colorSteps:4,fresnelPower:1.2,scrollSpeed:4.5,alphaCutout:.18,distortion:.7,emissiveBoost:1,blendMode:"add",snapToGround:!1,stopOnCollision:!0,hitBehavior:"hollow",shieldImpactRipple:!1,defaultSfx:"whoosh",defaultImpactParticle:"Fireplace Smoke"},"Flames (Geyser)":{name:"Flames (Geyser)",category:"Elemental",archetype:"flames_geyser",description:"High-pressure volcanic flame plume with tiered rising flame particle tongues and turbulent cinder jets.",primaryColor:"#fb923c",secondaryColor:"#b91c1c",accentColor:"#fef9c3",scale:1.35,length:5.2,thickness:.52,duration:2,animSpeed:2.2,swirl:2.8,turbulence:.85,debrisCount:48,pixelResolution:18,colorSteps:4,fresnelPower:1.3,scrollSpeed:4,alphaCutout:.18,distortion:.6,emissiveBoost:1,blendMode:"add",snapToGround:!0,stopOnCollision:!1,hitBehavior:"pass",shieldImpactRipple:!1,defaultSfx:"whoosh",defaultImpactParticle:"Flame"},"Flames (Ground)":{name:"Flames (Ground)",category:"Elemental",archetype:"flames_ground",description:"Blazing ground fire tongues and ember bed anchored flat onto terrain blocks.",primaryColor:"#f97316",secondaryColor:"#7f1d1d",accentColor:"#fef08a",scale:1.9,length:2.2,thickness:.45,duration:2.6,animSpeed:1.7,swirl:.6,turbulence:.85,debrisCount:42,pixelResolution:20,colorSteps:4,fresnelPower:.9,scrollSpeed:2.6,alphaCutout:.22,distortion:.55,emissiveBoost:1,blendMode:"add",snapToGround:!0,stopOnCollision:!1,hitBehavior:"pass",shieldImpactRipple:!1,defaultSfx:"whoosh",defaultImpactParticle:"Fireplace Smoke"},"Flames Spiral":{name:"Flames Spiral",category:"Elemental",archetype:"flames_spiral",description:"Twin swirling helical fire ribbons ascending in a scorching solar vortex with glowing ember motes.",primaryColor:"#f97316",secondaryColor:"#991b1b",accentColor:"#fef08a",scale:1.5,length:4.2,thickness:.36,duration:2.4,animSpeed:2.2,swirl:7.5,turbulence:.75,debrisCount:44,pixelResolution:20,colorSteps:4,fresnelPower:1.3,scrollSpeed:3.8,alphaCutout:.18,distortion:.55,emissiveBoost:1,blendMode:"add",snapToGround:!0,stopOnCollision:!1,hitBehavior:"pass",shieldImpactRipple:!1,defaultSfx:"whoosh",defaultImpactParticle:"Explosion"},Fleen:{name:"Fleen",category:"Trails",archetype:"fleen",description:"Dizzy fly dotted motion trail darting erratically along a single jagged zig-zag vector.",primaryColor:"#a3e635",secondaryColor:"#3f6212",accentColor:"#fef08a",scale:1.2,length:5,thickness:.16,duration:2,animSpeed:2.8,swirl:1.5,turbulence:1.2,debrisCount:0,pixelResolution:32,colorSteps:4,fresnelPower:.9,scrollSpeed:4,alphaCutout:.28,distortion:.35,emissiveBoost:1,blendMode:"add",snapToGround:!1,stopOnCollision:!0,hitBehavior:"stop",shieldImpactRipple:!1,defaultSfx:"pop",defaultImpactParticle:"Sparkles"},"Frozen Tornado":{name:"Frozen Tornado",category:"Elemental",archetype:"frozen_tornado",description:"Completely static crystalline ice tornado column with top and bottom frost halos driven by fade-in/out.",primaryColor:"#7dd3fc",secondaryColor:"#0369a1",accentColor:"#f0f9ff",scale:1.5,length:3.8,thickness:.42,duration:2.4,animSpeed:1,swirl:0,turbulence:.25,debrisCount:0,pixelResolution:24,colorSteps:5,fresnelPower:1.5,scrollSpeed:0,alphaCutout:.14,distortion:.22,emissiveBoost:1.05,blendMode:"add",snapToGround:!0,stopOnCollision:!1,hitBehavior:"pass",shieldImpactRipple:!1,defaultSfx:"crystal",defaultImpactParticle:"Snowflake"},Gas:{name:"Gas",category:"Elemental",archetype:"gas",description:"Slow swelling toxic vapor pockets billowing gently around origin without solid geometry.",primaryColor:"#86efac",secondaryColor:"#166534",accentColor:"#dcfce7",scale:1.95,length:1.95,thickness:.5,duration:3.4,animSpeed:.8,swirl:.9,turbulence:.7,debrisCount:0,pixelResolution:16,colorSteps:5,fresnelPower:1.1,scrollSpeed:.9,alphaCutout:.1,distortion:.6,emissiveBoost:1,blendMode:"translucent",snapToGround:!1,stopOnCollision:!1,hitBehavior:"pass",shieldImpactRipple:!1,defaultSfx:"whoosh",defaultImpactParticle:"Gas"},"Gatling Gun (Laser)":{name:"Gatling Gun (Laser)",category:"Beams",archetype:"gatling_laser",description:"Four staggered laser barrels spinning in circular vertical orbit, firing continuous laser streams.",primaryColor:"#38bdf8",secondaryColor:"#1d4ed8",accentColor:"#ffffff",scale:.95,length:9.5,thickness:.24,duration:1.6,animSpeed:3.6,swirl:0,turbulence:.25,debrisCount:0,pixelResolution:28,colorSteps:5,fresnelPower:1.4,scrollSpeed:5,alphaCutout:.14,distortion:.15,emissiveBoost:1,blendMode:"add",snapToGround:!1,stopOnCollision:!0,hitBehavior:"stop",shieldImpactRipple:!1,defaultSfx:"laser",defaultImpactParticle:"Bullet",defaultDirectional:{orbitStyle:"circular_vertical",orbitRadius:.3}},"Gatling Gun (Projectile)":{name:"Gatling Gun (Projectile)",category:"Beams",archetype:"gatling_projectile",description:"Four staggered projectile barrels spinning in circular vertical orbit, launching high-velocity slugs with trails.",primaryColor:"#fbbf24",secondaryColor:"#b45309",accentColor:"#fef9c3",scale:1,length:9.5,thickness:.28,duration:1.6,animSpeed:3.4,swirl:0,turbulence:.2,debrisCount:0,pixelResolution:24,colorSteps:4,fresnelPower:1,scrollSpeed:4.5,alphaCutout:.12,distortion:.1,emissiveBoost:1,blendMode:"add",snapToGround:!1,stopOnCollision:!0,hitBehavior:"stop",shieldImpactRipple:!1,defaultSfx:"laser",defaultImpactParticle:"Magazine Shells",defaultDirectional:{orbitStyle:"circular_vertical",orbitRadius:.3}},Geyser:{name:"Geyser",category:"Elemental",archetype:"geyser",description:"Vertical high-pressure steam and water spout erupting from a shockwave base.",primaryColor:"#38bdf8",secondaryColor:"#0369a1",accentColor:"#ffffff",scale:1.2,length:4.8,height:4.8,thickness:.45,duration:2,animSpeed:1.8,swirl:2.8,turbulence:.7,debrisCount:56,pixelResolution:18,colorSteps:5,fresnelPower:1.2,scrollSpeed:3.5,alphaCutout:.18,distortion:.5,emissiveBoost:1,blendMode:"add",snapToGround:!0,stopOnCollision:!0,hitBehavior:"stop",shieldImpactRipple:!1,defaultSfx:"water",defaultImpactParticle:"Geyser"},"Geyser (Directional)":{name:"Geyser (Directional)",category:"Elemental",archetype:"multi_geyser",description:"Directional row of five cascading hydro-geysers erupting consecutively along Aim Direction.",primaryColor:"#22d3ee",secondaryColor:"#0284c7",accentColor:"#e0f2fe",scale:1.45,length:6.5,height:2.2,thickness:.38,duration:2.4,animSpeed:2,swirl:2.4,turbulence:.65,debrisCount:44,pixelResolution:18,colorSteps:5,fresnelPower:1.2,scrollSpeed:3.2,alphaCutout:.18,distortion:.45,emissiveBoost:1,blendMode:"add",snapToGround:!0,stopOnCollision:!1,hitBehavior:"pass",shieldImpactRipple:!1,defaultSfx:"water",defaultImpactParticle:"Multi Geyser (6 spots)"},"Geyser Flames":{name:"Geyser Flames",category:"Elemental",archetype:"geyser_flames",description:"Twin erupting serrated flame splash flanks merging into a roaring fiery geyser column before narrowing into rising embers.",primaryColor:"#f97316",secondaryColor:"#dc2626",accentColor:"#fef08a",scale:1.5,length:4.8,height:4.8,thickness:.46,duration:1.9,animSpeed:2.5,swirl:1.2,turbulence:.85,debrisCount:40,pixelResolution:24,colorSteps:4,fresnelPower:1.25,scrollSpeed:4.8,alphaCutout:.16,distortion:.58,emissiveBoost:1.25,blendMode:"add",snapToGround:!0,stopOnCollision:!1,hitBehavior:"pass",shieldImpactRipple:!1,defaultSfx:"fire",defaultImpactParticle:"Flame"},"Geyser Flames (Directional)":{name:"Geyser Flames (Directional)",category:"Elemental",archetype:"geyser_flames_directional",description:"Advancing directional row of five roaring fiery geyser eruptions surging consecutively along Aim Direction.",primaryColor:"#f97316",secondaryColor:"#dc2626",accentColor:"#fef08a",scale:1.5,length:7.5,height:2.2,thickness:.44,duration:2.4,animSpeed:2.4,swirl:1.5,turbulence:.8,debrisCount:44,pixelResolution:24,colorSteps:4,fresnelPower:1.25,scrollSpeed:4.8,alphaCutout:.16,distortion:.58,emissiveBoost:1.25,blendMode:"add",snapToGround:!0,stopOnCollision:!1,hitBehavior:"pass",shieldImpactRipple:!1,defaultSfx:"fire",defaultImpactParticle:"Flame"},"Glass Floor":{name:"Glass Floor",category:"Shields",archetype:"glass_floor",description:"Expansive crystalline floor mosaic of fractured prismatic glass polygons glowing with refractive caustics.",primaryColor:"#38bdf8",secondaryColor:"#0284c7",accentColor:"#e0f2fe",scale:2.6,length:2.6,thickness:.22,duration:2.5,animSpeed:1.2,swirl:0,turbulence:.1,debrisCount:16,pixelResolution:26,colorSteps:5,fresnelPower:1.8,scrollSpeed:1.4,alphaCutout:.1,distortion:.2,emissiveBoost:1,blendMode:"add",snapToGround:!0,stopOnCollision:!1,hitBehavior:"pass",shieldImpactRipple:!1,defaultSfx:"crystal",defaultImpactParticle:"Sparkles"},"Ground Smash":{name:"Ground Smash",category:"Elemental",archetype:"ground_smash",description:"Kinetic rock launched from ground to sky then plummeting back to earth with devastating crater shockwave.",primaryColor:"#d97706",secondaryColor:"#78350f",accentColor:"#fef08a",scale:2.2,length:5,thickness:.6,duration:2.8,animSpeed:1.6,swirl:1.2,turbulence:.8,debrisCount:72,pixelResolution:20,colorSteps:4,fresnelPower:1.1,scrollSpeed:2.8,alphaCutout:.2,distortion:.55,emissiveBoost:1,blendMode:"add",snapToGround:!0,stopOnCollision:!0,hitBehavior:"stop",shieldImpactRipple:!1,defaultSfx:"explosion",defaultImpactParticle:"Explosion"},"Hexagon Shield":{name:"Hexagon Shield",category:"Shields",archetype:"hex_shield_sphere",description:"Seamless regular honeycomb hexagonal dome with zero pole pinch and Fresnel barrier waves.",primaryColor:"#38bdf8",secondaryColor:"#0369a1",accentColor:"#e0f2fe",scale:1.75,length:1.75,thickness:.3,duration:2.4,animSpeed:1.2,swirl:.8,turbulence:.25,debrisCount:24,pixelResolution:28,colorSteps:6,fresnelPower:2.1,scrollSpeed:1.4,alphaCutout:.12,distortion:.15,emissiveBoost:1,blendMode:"add",snapToGround:!1,stopOnCollision:!1,hitBehavior:"pass",shieldImpactRipple:!0,defaultSfx:"crystal",defaultImpactParticle:"Sparkle Burst"},"Ice Shard":{name:"Ice Shard",category:"Elemental",archetype:"ice_shard",description:"Sharp faceted cobalt and sky-blue double-diamond ice crystal cluster framed by four crisp orbiting star glints.",primaryColor:"#3b82f6",secondaryColor:"#1e3a8a",accentColor:"#e0f2fe",scale:1.4,length:2.2,thickness:.34,duration:2.2,animSpeed:1.8,swirl:1.5,turbulence:.2,debrisCount:16,pixelResolution:24,colorSteps:5,fresnelPower:1.7,scrollSpeed:2.2,alphaCutout:.12,distortion:.18,emissiveBoost:1,blendMode:"alpha_cutout",snapToGround:!1,stopOnCollision:!1,hitBehavior:"pass",shieldImpactRipple:!1,defaultSfx:"crystal",defaultImpactParticle:"Snowflake"},"Ice Shard (Shot)":{name:"Ice Shard (Shot)",category:"Elemental",archetype:"ice_shard_shot",description:"Single razor-sharp 3D ice shard projectile firing cleanly along Aim Direction with per-shard hitbox collision.",primaryColor:"#38bdf8",secondaryColor:"#0369a1",accentColor:"#f0f9ff",scale:1.25,length:7.5,thickness:.32,duration:1.25,animSpeed:2.6,swirl:.6,turbulence:.2,debrisCount:16,pixelResolution:24,colorSteps:5,fresnelPower:1.6,scrollSpeed:3.2,alphaCutout:.12,distortion:.18,emissiveBoost:1,blendMode:"alpha_cutout",snapToGround:!1,stopOnCollision:!0,hitBehavior:"stop",shieldImpactRipple:!1,defaultSfx:"crystal",defaultImpactParticle:"Snowflake"},"Ice Shards (Multi)":{name:"Ice Shards (Multi)",category:"Elemental",archetype:"rain_ice_shard",description:"Directional volley of 3D pointed ice shards flying along Aim Direction with independent per-shard collision.",primaryColor:"#38bdf8",secondaryColor:"#0369a1",accentColor:"#f0f9ff",scale:1.45,length:7.5,thickness:.3,duration:1.8,animSpeed:2.5,swirl:.4,turbulence:.25,debrisCount:36,pixelResolution:24,colorSteps:5,fresnelPower:1.6,scrollSpeed:3.4,alphaCutout:.14,distortion:.2,emissiveBoost:1,blendMode:"alpha_cutout",snapToGround:!1,stopOnCollision:!0,hitBehavior:"stop",shieldImpactRipple:!1,defaultSfx:"crystal",defaultImpactParticle:"Snowflake"},"Ice Spike (Single)":{name:"Ice Spike (Single)",category:"Elemental",archetype:"ice_spike_single",description:"Towering sharp glacial ice spire thrusting violently upward from subterranean frost.",primaryColor:"#38bdf8",secondaryColor:"#0369a1",accentColor:"#ffffff",scale:1.5,length:4,thickness:.4,duration:2,animSpeed:2.5,swirl:0,turbulence:.2,debrisCount:18,pixelResolution:22,colorSteps:5,fresnelPower:1.6,scrollSpeed:2,alphaCutout:.14,distortion:.25,emissiveBoost:1,blendMode:"add",snapToGround:!0,stopOnCollision:!1,hitBehavior:"pass",shieldImpactRipple:!1,defaultSfx:"crystal",defaultImpactParticle:"Snowflake"},"Ice Spikes (Circle)":{name:"Ice Spikes (Circle)",category:"Elemental",archetype:"ice_spikes_circle",description:"Radial defensive perimeter of sharp glacial ice spears erupting simultaneously around the origin.",primaryColor:"#38bdf8",secondaryColor:"#0284c7",accentColor:"#e0f2fe",scale:2.4,length:3.5,thickness:.38,duration:2.2,animSpeed:2.4,swirl:.5,turbulence:.25,debrisCount:32,pixelResolution:22,colorSteps:5,fresnelPower:1.6,scrollSpeed:2.2,alphaCutout:.14,distortion:.25,emissiveBoost:1,blendMode:"add",snapToGround:!0,stopOnCollision:!1,hitBehavior:"pass",shieldImpactRipple:!1,defaultSfx:"crystal",defaultImpactParticle:"Snowflake"},"Ice Spikes (Directional)":{name:"Ice Spikes (Directional)",category:"Elemental",archetype:"ice_spikes_directional",description:"Linear cascading trench of towering jagged ice spires erupting sequentially forward along the ground.",primaryColor:"#38bdf8",secondaryColor:"#0369a1",accentColor:"#ffffff",scale:1.6,length:8,thickness:.42,duration:2.2,animSpeed:2.6,swirl:.2,turbulence:.3,debrisCount:36,pixelResolution:22,colorSteps:5,fresnelPower:1.6,scrollSpeed:2.4,alphaCutout:.14,distortion:.25,emissiveBoost:1,blendMode:"add",snapToGround:!0,stopOnCollision:!1,hitBehavior:"pass",shieldImpactRipple:!1,defaultSfx:"crystal",defaultImpactParticle:"Snowflake"},Impact:{name:"Impact",category:"Arcane",archetype:"impact",description:"Sudden explosive comic starburst with bold comic radial speed lines, central flash core, and expanding shock ring.",primaryColor:"#facc15",secondaryColor:"#ea580c",accentColor:"#ffffff",scale:1.8,length:1.8,thickness:.35,duration:1.2,animSpeed:3,swirl:.5,turbulence:.4,debrisCount:28,pixelResolution:24,colorSteps:4,fresnelPower:1.4,scrollSpeed:3.5,alphaCutout:.12,distortion:.3,emissiveBoost:1,blendMode:"add",snapToGround:!1,stopOnCollision:!1,hitBehavior:"pass",shieldImpactRipple:!1,defaultSfx:"explosion",defaultImpactParticle:"Explosion"},"Impact Punch (Directional)":{name:"Impact Punch (Directional)",category:"Trails",archetype:"impact_punch_directional",description:"Single devastating kinetic shock fist blasting forward with inverse recoil air funnels and supersonic rings.",primaryColor:"#f97316",secondaryColor:"#991b1b",accentColor:"#ffffff",scale:1.75,length:5.2,thickness:.5,duration:1.5,animSpeed:3.6,swirl:1.2,turbulence:.45,debrisCount:20,pixelResolution:22,colorSteps:4,fresnelPower:1.5,scrollSpeed:4.5,alphaCutout:.14,distortion:.4,emissiveBoost:1,blendMode:"add",snapToGround:!1,stopOnCollision:!0,hitBehavior:"stop",shieldImpactRipple:!1,defaultSfx:"punch",defaultImpactParticle:"Explosion"},"Laser Beam":{name:"Laser Beam",category:"Beams",archetype:"laser_beam",description:"Pure focused pixelated energy beam supporting Stop, Hollow, Skip, or Bounce on hitbox contact.",primaryColor:"#38bdf8",secondaryColor:"#1d4ed8",accentColor:"#ffffff",scale:.85,length:9,thickness:.28,duration:1.8,animSpeed:2.2,swirl:1.2,turbulence:.3,debrisCount:0,pixelResolution:24,colorSteps:5,fresnelPower:1.4,scrollSpeed:4.2,alphaCutout:.08,distortion:.25,emissiveBoost:1,blendMode:"add",snapToGround:!1,stopOnCollision:!0,hitBehavior:"stop",shieldImpactRipple:!1,defaultSfx:"laser",defaultImpactParticle:"Grind Sparkle"},"Laser Blast":{name:"Laser Blast",category:"Beams",archetype:"laser_blast",description:"Heavy high-energy cannon beam blast with uneven turbulent shock wave.",primaryColor:"#a855f7",secondaryColor:"#4c1d95",accentColor:"#fae8ff",scale:1.4,length:11,thickness:.56,duration:1.6,animSpeed:2.5,swirl:3,turbulence:.45,debrisCount:40,pixelResolution:22,colorSteps:5,fresnelPower:1.6,scrollSpeed:4.5,alphaCutout:.1,distortion:.4,emissiveBoost:1,blendMode:"add",snapToGround:!1,stopOnCollision:!0,hitBehavior:"stop",shieldImpactRipple:!1,defaultSfx:"laser",defaultImpactParticle:"Explosion"},"Laser Sweep":{name:"Laser Sweep",category:"Beams",archetype:"laser_sweep",description:"Static molten ground-burn burrow furrow with white-hot core and crimson-orange scorched edges for collision events.",primaryColor:"#ef4444",secondaryColor:"#7f1d1d",accentColor:"#fff7ed",scale:1.65,length:5.8,thickness:.36,duration:2.4,animSpeed:2.2,swirl:.25,turbulence:.65,debrisCount:22,pixelResolution:24,colorSteps:5,fresnelPower:1.4,scrollSpeed:2.8,alphaCutout:.14,distortion:.35,emissiveBoost:1.35,blendMode:"add",snapToGround:!0,stopOnCollision:!1,hitBehavior:"pass",shieldImpactRipple:!1,defaultSfx:"laser",defaultImpactParticle:"Sparkles"},"Lava Bubbles":{name:"Lava Bubbles",category:"Elemental",archetype:"lava_bubbles",description:"Simmering molten magma pool inflating and popping incandescent lava blisters with ember pops.",primaryColor:"#f97316",secondaryColor:"#7f1d1d",accentColor:"#fef08a",scale:1.8,length:2,thickness:.42,duration:2.8,animSpeed:1.35,swirl:.8,turbulence:.6,debrisCount:36,pixelResolution:20,colorSteps:5,fresnelPower:1.2,scrollSpeed:1.5,alphaCutout:.14,distortion:.45,emissiveBoost:1,blendMode:"add",snapToGround:!0,stopOnCollision:!1,hitBehavior:"pass",shieldImpactRipple:!1,defaultSfx:"pop",defaultImpactParticle:"Fireplace Smoke"},"Lava Droplet":{name:"Lava Droplet",category:"Elemental",archetype:"lava_droplet",description:"Incandescent molten magma globule splashing onto the ground with radial ember rings.",primaryColor:"#f97316",secondaryColor:"#991b1b",accentColor:"#fef08a",scale:1.35,length:1.6,thickness:.36,duration:1.8,animSpeed:1.8,swirl:.4,turbulence:.45,debrisCount:24,pixelResolution:20,colorSteps:5,fresnelPower:1.3,scrollSpeed:2,alphaCutout:.14,distortion:.35,emissiveBoost:1,blendMode:"add",snapToGround:!0,stopOnCollision:!0,hitBehavior:"stop",shieldImpactRipple:!1,defaultSfx:"pop",defaultImpactParticle:"Explosion"},"Lighting Bolt":{name:"Lighting Bolt",category:"Elemental",archetype:"lighting_bolt",description:"Stylized jagged electric flame-bolt plume fracturing into broken vertical lightning shafts and splinters without an impact ring.",primaryColor:"#818cf8",secondaryColor:"#312e81",accentColor:"#ffffff",scale:1.55,length:4.5,thickness:.36,duration:1.25,animSpeed:2.8,swirl:0,turbulence:.75,debrisCount:0,pixelResolution:28,colorSteps:4,fresnelPower:1.4,scrollSpeed:4.2,alphaCutout:.12,distortion:.35,emissiveBoost:1.15,blendMode:"add",snapToGround:!0,stopOnCollision:!1,hitBehavior:"pass",shieldImpactRipple:!1,defaultSfx:"explosion",defaultImpactParticle:"Sparkle Burst"},"Lighting Strike":{name:"Lighting Strike",category:"Elemental",archetype:"lighting_strike",description:"Jagged high-voltage lightning bolt flashing vertically downward with ground shock ring.",primaryColor:"#60a5fa",secondaryColor:"#1e3a8a",accentColor:"#ffffff",scale:1.35,length:6.5,thickness:.28,duration:1.1,animSpeed:3.8,swirl:0,turbulence:1.1,debrisCount:36,pixelResolution:32,colorSteps:4,fresnelPower:1.5,scrollSpeed:5,alphaCutout:.18,distortion:.65,emissiveBoost:1,blendMode:"add",snapToGround:!0,stopOnCollision:!1,hitBehavior:"pass",shieldImpactRipple:!1,defaultSfx:"explosion",defaultImpactParticle:"Sparkle Burst"},"Lighting Strike (Multi)":{name:"Lighting Strike (Multi)",category:"Elemental",archetype:"lighting_strike_multi",description:"Five staggered high-voltage lightning strikes flashing from sky to ground with ground shock rings.",primaryColor:"#60a5fa",secondaryColor:"#1e3a8a",accentColor:"#ffffff",scale:2.4,length:7,thickness:.28,duration:1.6,animSpeed:3.5,swirl:0,turbulence:1.2,debrisCount:48,pixelResolution:32,colorSteps:4,fresnelPower:1.6,scrollSpeed:5,alphaCutout:.18,distortion:.65,emissiveBoost:1,blendMode:"add",snapToGround:!0,stopOnCollision:!1,hitBehavior:"pass",shieldImpactRipple:!1,defaultSfx:"explosion",defaultImpactParticle:"Sparkle Burst"},"Lighting Sword":{name:"Lighting Sword",category:"Beams",archetype:"lighting_sword",description:"Directional luminous fissured light-sword projectile with Ground Smash electric-core energy and hitbox contact.",primaryColor:"#38bdf8",secondaryColor:"#1d4ed8",accentColor:"#fef9c3",scale:1.85,length:6.8,thickness:.36,duration:1.8,animSpeed:2.6,swirl:1.2,turbulence:.55,debrisCount:20,pixelResolution:26,colorSteps:5,fresnelPower:1.8,scrollSpeed:3.6,alphaCutout:.1,distortion:.32,emissiveBoost:1.3,blendMode:"add",snapToGround:!1,stopOnCollision:!0,hitBehavior:"stop",shieldImpactRipple:!1,defaultSfx:"laser",defaultImpactParticle:"Sparkle Burst"},"Liquid Aura":{name:"Liquid Aura",category:"Arcane",archetype:"liquid_aura",description:"Unsteady upward-flowing liquid aura keeping a dark undulating base mantle topped by splash arcs and rising droplet globs.",primaryColor:"#3b0764",secondaryColor:"#050208",accentColor:"#9333ea",scale:1.6,length:3.4,thickness:.36,duration:2.4,animSpeed:2.1,swirl:2.4,turbulence:.88,debrisCount:16,pixelResolution:22,colorSteps:5,fresnelPower:2.1,scrollSpeed:3.4,alphaCutout:.14,distortion:.68,emissiveBoost:1.05,blendMode:"translucent",snapToGround:!0,stopOnCollision:!1,hitBehavior:"pass",shieldImpactRipple:!1,defaultSfx:"whoosh",defaultImpactParticle:"Smoke"},"Magic Circle":{name:"Magic Circle",category:"Arcane",archetype:"magic_circle",description:"Pixelated multi-ring arcane sigil disc with rotating runes, star geometry, and floating motes.",primaryColor:"#c084fc",secondaryColor:"#6d28d9",accentColor:"#fef08a",scale:2.4,length:2.4,thickness:.2,duration:3,animSpeed:1,swirl:1.4,turbulence:.15,debrisCount:30,pixelResolution:48,colorSteps:6,fresnelPower:.8,scrollSpeed:1,alphaCutout:.24,distortion:.08,emissiveBoost:1,blendMode:"add",snapToGround:!0,stopOnCollision:!1,hitBehavior:"pass",shieldImpactRipple:!1,defaultSfx:"crystal",defaultImpactParticle:"Sparkles"},"Magma Ring":{name:"Magma Ring",category:"Elemental",archetype:"magma_ring",description:"Instant angular broken molten ground ring with interior fiery fissures and dark radial scorch rays.",primaryColor:"#f97316",secondaryColor:"#7f1d1d",accentColor:"#fef08a",scale:2.2,length:2.2,thickness:.32,duration:2.2,animSpeed:1.4,swirl:0,turbulence:.45,debrisCount:0,pixelResolution:24,colorSteps:5,fresnelPower:.8,scrollSpeed:1.2,alphaCutout:.12,distortion:.2,emissiveBoost:1.2,blendMode:"add",snapToGround:!0,stopOnCollision:!1,hitBehavior:"pass",shieldImpactRipple:!1,defaultSfx:"explosion",defaultImpactParticle:"Flame"},"Magma Sphere":{name:"Magma Sphere",category:"Spheres",archetype:"magma_sphere",description:"Cracked dark obsidian volcanic sphere with blazing golden-orange Voronoi molten lava fissures.",primaryColor:"#f97316",secondaryColor:"#1c1917",accentColor:"#fef08a",scale:1.55,length:1.55,thickness:.45,duration:2.4,animSpeed:1.4,swirl:.4,turbulence:.35,debrisCount:0,pixelResolution:26,colorSteps:5,fresnelPower:1.6,scrollSpeed:1,alphaCutout:.08,distortion:.18,emissiveBoost:1.2,blendMode:"alpha_cutout",snapToGround:!1,stopOnCollision:!1,hitBehavior:"pass",shieldImpactRipple:!1,defaultSfx:"fire",defaultImpactParticle:"Flame"},"Mega Dash":{name:"Mega Dash",category:"Trails",archetype:"mega_dash",description:"Supersonic forward dash shock cone piercing through dual pressure rings.",primaryColor:"#38bdf8",secondaryColor:"#1d4ed8",accentColor:"#ffffff",scale:1.75,length:6,thickness:.48,duration:1.4,animSpeed:3.4,swirl:2.2,turbulence:.4,debrisCount:28,pixelResolution:24,colorSteps:5,fresnelPower:1.7,scrollSpeed:4.8,alphaCutout:.12,distortion:.3,emissiveBoost:1,blendMode:"add",snapToGround:!1,stopOnCollision:!1,hitBehavior:"pass",shieldImpactRipple:!1,defaultSfx:"whoosh",defaultImpactParticle:"Directional Burst"},Meteor:{name:"Meteor",category:"Elemental",archetype:"meteor",description:"Colossal flaming meteor rock hurtling from sky to ground, leaving a burning smoke trail and fiery crater.",primaryColor:"#f97316",secondaryColor:"#7f1d1d",accentColor:"#fef08a",scale:2.2,length:6.5,thickness:.65,duration:2.5,animSpeed:1.8,swirl:1.5,turbulence:.85,debrisCount:68,pixelResolution:20,colorSteps:4,fresnelPower:1.3,scrollSpeed:3.2,alphaCutout:.18,distortion:.6,emissiveBoost:1,blendMode:"add",snapToGround:!0,stopOnCollision:!0,hitBehavior:"stop",shieldImpactRipple:!1,defaultSfx:"explosion",defaultImpactParticle:"Explosion"},Meteorites:{name:"Meteorites",category:"Elemental",archetype:"meteorites",description:"Eight staggered flaming meteorite fragments raining down across the bombardment zone with hitbox contact and impact events.",primaryColor:"#fb923c",secondaryColor:"#991b1b",accentColor:"#fef08a",scale:2.5,length:6,thickness:.45,duration:2.8,animSpeed:2,swirl:1.2,turbulence:.8,debrisCount:80,pixelResolution:20,colorSteps:4,fresnelPower:1.2,scrollSpeed:3.5,alphaCutout:.2,distortion:.55,emissiveBoost:1,blendMode:"add",snapToGround:!0,stopOnCollision:!0,hitBehavior:"stop",shieldImpactRipple:!1,defaultSfx:"explosion",defaultImpactParticle:"Explosion"},Nuke:{name:"Nuke",category:"Beams",archetype:"nuke",description:"Towering atomic mushroom cloud stem, blazing cap, and sweeping ground shockwave ring.",primaryColor:"#f97316",secondaryColor:"#7f1d1d",accentColor:"#fef9c3",scale:2.2,length:5.5,thickness:.6,duration:3.2,animSpeed:1.35,swirl:1.8,turbulence:.9,debrisCount:84,pixelResolution:18,colorSteps:5,fresnelPower:1.4,scrollSpeed:2.2,alphaCutout:.14,distortion:.65,emissiveBoost:1,blendMode:"add",snapToGround:!0,stopOnCollision:!1,hitBehavior:"pass",shieldImpactRipple:!1,defaultSfx:"explosion",defaultImpactParticle:"Explosion"},"Panel Shield":{name:"Panel Shield",category:"Shields",archetype:"hex_shield_panel",description:"Tactical hexagonal energy shield panel; lower Swirl to flatten completely and adjust Length/Thickness to expand border side lengths.",primaryColor:"#38bdf8",secondaryColor:"#0284c7",accentColor:"#ffffff",scale:1.65,length:2,thickness:.25,duration:2.4,animSpeed:1.3,swirl:.5,turbulence:.2,debrisCount:0,pixelResolution:28,colorSteps:6,fresnelPower:2,scrollSpeed:1.6,alphaCutout:.14,distortion:.12,emissiveBoost:1,blendMode:"add",snapToGround:!1,stopOnCollision:!1,hitBehavior:"pass",shieldImpactRipple:!0,defaultSfx:"crystal",defaultImpactParticle:"Sparkle Burst"},Portal:{name:"Portal",category:"Arcane",archetype:"portal",description:"Standing swirling electric-blue circular vortex ring with spiraling energy arms around a dark void center.",primaryColor:"#0ea5e9",secondaryColor:"#1d4ed8",accentColor:"#a5f3fc",scale:1.75,length:1.75,thickness:.32,duration:2.8,animSpeed:1.9,swirl:6.5,turbulence:.4,debrisCount:22,pixelResolution:24,colorSteps:5,fresnelPower:1.7,scrollSpeed:3.4,alphaCutout:.14,distortion:.35,emissiveBoost:1,blendMode:"add",snapToGround:!1,stopOnCollision:!1,hitBehavior:"pass",shieldImpactRipple:!1,defaultSfx:"whoosh",defaultImpactParticle:"Portal"},"Pulsar Wave":{name:"Pulsar Wave",category:"Trails",archetype:"pulsar_wave",description:"Twin opposite-facing sweeping spiral plasma ribbon trails rotating outward from center.",primaryColor:"#3b82f6",secondaryColor:"#1d4ed8",accentColor:"#ffffff",scale:1.95,length:3.4,thickness:.34,duration:1.9,animSpeed:2.6,swirl:3.2,turbulence:.45,debrisCount:16,pixelResolution:26,colorSteps:5,fresnelPower:1.7,scrollSpeed:4,alphaCutout:.1,distortion:.3,emissiveBoost:1.25,blendMode:"add",snapToGround:!1,stopOnCollision:!1,hitBehavior:"pass",shieldImpactRipple:!1,defaultSfx:"whoosh",defaultImpactParticle:"Sparkles"},Radiation:{name:"Radiation",category:"Arcane",archetype:"radiation",description:"Pulsing toxic hazard rings expanding radially around the centered ionizing sphere.",primaryColor:"#a3e635",secondaryColor:"#3f6212",accentColor:"#ecfccb",scale:2.1,length:2.1,thickness:.3,duration:2.6,animSpeed:1.6,swirl:1.2,turbulence:.45,debrisCount:38,pixelResolution:26,colorSteps:5,fresnelPower:1.5,scrollSpeed:2.4,alphaCutout:.18,distortion:.35,emissiveBoost:1,blendMode:"add",snapToGround:!1,stopOnCollision:!1,hitBehavior:"pass",shieldImpactRipple:!1,defaultSfx:"crystal",defaultImpactParticle:"Gas"},"Rain (Fireballs)":{name:"Rain (Fireballs)",category:"Elemental",archetype:"rain_fireballs",description:"Volley of blazing meteoric fireballs raining diagonally across the arena.",primaryColor:"#f97316",secondaryColor:"#991b1b",accentColor:"#fef08a",scale:1.8,length:5,thickness:.4,duration:2.4,animSpeed:2.2,swirl:.8,turbulence:.7,debrisCount:44,pixelResolution:20,colorSteps:4,fresnelPower:1.2,scrollSpeed:3.2,alphaCutout:.16,distortion:.45,emissiveBoost:1,blendMode:"add",snapToGround:!0,stopOnCollision:!0,hitBehavior:"stop",shieldImpactRipple:!1,defaultSfx:"explosion",defaultImpactParticle:"Explosion"},"Rain (Lava Droplets)":{name:"Rain (Lava Droplets)",category:"Elemental",archetype:"rain_lava_droplets",description:"Shower of molten volcanic droplets and glowing cinders falling over the ground.",primaryColor:"#fb923c",secondaryColor:"#7f1d1d",accentColor:"#fef08a",scale:1.8,length:4.8,thickness:.35,duration:2.4,animSpeed:2,swirl:.5,turbulence:.6,debrisCount:40,pixelResolution:20,colorSteps:4,fresnelPower:1.2,scrollSpeed:2.8,alphaCutout:.16,distortion:.4,emissiveBoost:1,blendMode:"add",snapToGround:!0,stopOnCollision:!0,hitBehavior:"stop",shieldImpactRipple:!1,defaultSfx:"pop",defaultImpactParticle:"Rain"},"Rain (Water)":{name:"Rain (Water)",category:"Elemental",archetype:"rain_water",description:"Crisp vertical downpour of translucent aqua rain streaks.",primaryColor:"#38bdf8",secondaryColor:"#0284c7",accentColor:"#e0f2fe",scale:1.8,length:4.5,thickness:.24,duration:2.2,animSpeed:2.4,swirl:0,turbulence:.2,debrisCount:24,pixelResolution:24,colorSteps:5,fresnelPower:1.1,scrollSpeed:3.6,alphaCutout:.12,distortion:.2,emissiveBoost:1,blendMode:"translucent",snapToGround:!0,stopOnCollision:!1,hitBehavior:"pass",shieldImpactRipple:!1,defaultSfx:"pop",defaultImpactParticle:"Rain"},Ring:{name:"Ring",category:"Arcane",archetype:"ring",description:"Glowing neon-green concentric double ground rings emitting rising light-curtain aurora streaks.",primaryColor:"#84cc16",secondaryColor:"#365314",accentColor:"#d9f99d",scale:1.65,length:2.4,thickness:.28,duration:2.4,animSpeed:1.7,swirl:1.2,turbulence:.25,debrisCount:14,pixelResolution:24,colorSteps:5,fresnelPower:1.5,scrollSpeed:2.6,alphaCutout:.12,distortion:.15,emissiveBoost:1,blendMode:"add",snapToGround:!0,stopOnCollision:!1,hitBehavior:"pass",shieldImpactRipple:!1,defaultSfx:"chime",defaultImpactParticle:"Sparkles"},"Saber Slash":{name:"Saber Slash",category:"Trails",archetype:"saber_slash",description:"Straight luminous leading energy blade sweeping an angular wedge plasma fan with bright outer tip flare and mesh hitbox contact.",primaryColor:"#f472b6",secondaryColor:"#be185d",accentColor:"#ffffff",scale:1.95,length:2.6,thickness:.34,duration:1.05,animSpeed:3.4,swirl:1.6,turbulence:.3,debrisCount:18,pixelResolution:26,colorSteps:5,fresnelPower:1.8,scrollSpeed:4.8,alphaCutout:.08,distortion:.22,emissiveBoost:1.3,blendMode:"add",snapToGround:!1,stopOnCollision:!0,hitBehavior:"stop",shieldImpactRipple:!1,defaultSfx:"laser",defaultImpactParticle:"Sparkle Burst"},"Shift Ring":{name:"Shift Ring",category:"Arcane",archetype:"shift_ring",description:"Flat radiant violet aura ground circle with crooked radial veins and a spiked crisp white outer shockwave perimeter.",primaryColor:"#9333ea",secondaryColor:"#3b0764",accentColor:"#ffffff",scale:2.3,length:2.3,thickness:.3,duration:2,animSpeed:2,swirl:1.5,turbulence:.35,debrisCount:0,pixelResolution:28,colorSteps:5,fresnelPower:1.2,scrollSpeed:2.6,alphaCutout:.1,distortion:.25,emissiveBoost:1.15,blendMode:"add",snapToGround:!0,stopOnCollision:!1,hitBehavior:"pass",shieldImpactRipple:!1,defaultSfx:"whoosh",defaultImpactParticle:"Outside Inside"},"Shift Sphere":{name:"Shift Sphere",category:"Spheres",archetype:"shift_sphere",description:"White-hot central void core ringed by jagged obsidian shards inside a wide purple ground aura disc.",primaryColor:"#9333ea",secondaryColor:"#3b0764",accentColor:"#ffffff",scale:1.75,length:2,thickness:.36,duration:2.4,animSpeed:2,swirl:3.5,turbulence:.4,debrisCount:20,pixelResolution:24,colorSteps:5,fresnelPower:1.8,scrollSpeed:3.2,alphaCutout:.12,distortion:.3,emissiveBoost:1,blendMode:"add",snapToGround:!0,stopOnCollision:!1,hitBehavior:"pass",shieldImpactRipple:!1,defaultSfx:"whoosh",defaultImpactParticle:"Outside Inside"},"Shift Spikes":{name:"Shift Spikes",category:"Arcane",archetype:"shift_spikes",description:"Jagged dark obsidian-violet outward spike crown paired with luminous cyan-white inner serrated fangs.",primaryColor:"#7e22ce",secondaryColor:"#090314",accentColor:"#e0f2fe",scale:1.75,length:1.9,thickness:.36,duration:2,animSpeed:1.8,swirl:.6,turbulence:.2,debrisCount:0,pixelResolution:26,colorSteps:5,fresnelPower:1.8,scrollSpeed:1.6,alphaCutout:.1,distortion:.15,emissiveBoost:1.15,blendMode:"alpha_cutout",snapToGround:!0,stopOnCollision:!1,hitBehavior:"pass",shieldImpactRipple:!1,defaultSfx:"crystal",defaultImpactParticle:"Sparkles"},"Side Dust":{name:"Side Dust",category:"Trails",archetype:"side_dust",description:"Single-direction forward dust plume billowing along the aim vector with voxel debris.",primaryColor:"#cbd5e1",secondaryColor:"#475569",accentColor:"#f8fafc",scale:1.5,length:2.6,thickness:.42,duration:1.6,animSpeed:1.8,swirl:.4,turbulence:.6,debrisCount:28,pixelResolution:18,colorSteps:4,fresnelPower:.9,scrollSpeed:2,alphaCutout:.14,distortion:.35,emissiveBoost:1,blendMode:"translucent",snapToGround:!0,stopOnCollision:!1,hitBehavior:"pass",shieldImpactRipple:!1,defaultSfx:"whoosh",defaultImpactParticle:"Smoke"},"Signal Flare":{name:"Signal Flare",category:"Beams",archetype:"signal_flare",description:"Uniformly sized stacked pulse rings propagating cleanly along the aim vector like a beacon flare.",primaryColor:"#f43f5e",secondaryColor:"#9f1239",accentColor:"#ffe4e6",scale:1.45,length:7,thickness:.24,duration:2,animSpeed:2.4,swirl:.4,turbulence:.12,debrisCount:10,pixelResolution:24,colorSteps:5,fresnelPower:1.8,scrollSpeed:3.2,alphaCutout:.12,distortion:.15,emissiveBoost:1.25,blendMode:"add",snapToGround:!1,stopOnCollision:!0,hitBehavior:"stop",shieldImpactRipple:!1,defaultSfx:"chime",defaultImpactParticle:"Sparkles"},"Signal Wave":{name:"Signal Wave",category:"Beams",archetype:"signal_wave",description:"Sequential sonar/energy pulse rings broadcasting forward down the aim direction.",primaryColor:"#22d3ee",secondaryColor:"#0369a1",accentColor:"#ffffff",scale:1.35,length:8,thickness:.28,duration:1.8,animSpeed:2.2,swirl:0,turbulence:.2,debrisCount:0,pixelResolution:28,colorSteps:5,fresnelPower:1.2,scrollSpeed:3.5,alphaCutout:.16,distortion:.15,emissiveBoost:1,blendMode:"add",snapToGround:!1,stopOnCollision:!0,hitBehavior:"stop",shieldImpactRipple:!1,defaultSfx:"crystal",defaultImpactParticle:"Sparkles"},Slash:{name:"Slash",category:"Trails",archetype:"slash",description:"Crisp wide golden-amber curved crescent sword arc backed by a dark trail wake and bright cream cutting rim.",primaryColor:"#f59e0b",secondaryColor:"#78350f",accentColor:"#fffbeb",scale:1.85,length:2.4,thickness:.32,duration:1.1,animSpeed:3.2,swirl:2,turbulence:.25,debrisCount:14,pixelResolution:26,colorSteps:5,fresnelPower:1.6,scrollSpeed:4.5,alphaCutout:.12,distortion:.2,emissiveBoost:1,blendMode:"add",snapToGround:!1,stopOnCollision:!0,hitBehavior:"stop",shieldImpactRipple:!1,defaultSfx:"whoosh",defaultImpactParticle:"Directional Burst"},"Slash Blow":{name:"Slash Blow",category:"Trails",archetype:"slash_blow",description:"Steep vertically tilted glowing dimensional slash wave projecting forward directionally with aura wake and diamond sparks.",primaryColor:"#38bdf8",secondaryColor:"#1d4ed8",accentColor:"#f0f9ff",scale:1.9,length:6.8,thickness:.28,duration:1.35,animSpeed:2.8,swirl:1.2,turbulence:.35,debrisCount:18,pixelResolution:26,colorSteps:5,fresnelPower:1.75,scrollSpeed:3.8,alphaCutout:.1,distortion:.3,emissiveBoost:1.25,blendMode:"add",snapToGround:!1,stopOnCollision:!0,hitBehavior:"stop",shieldImpactRipple:!1,defaultSfx:"whoosh",defaultImpactParticle:"Sparkles"},"Slash Rift":{name:"Slash Rift",category:"Arcane",archetype:"slash_rift",description:"Dimensional ground breach fissure ripping across the floor with a glowing jagged void tear and rising rift sparks.",primaryColor:"#38bdf8",secondaryColor:"#1e1b4b",accentColor:"#e0f2fe",scale:1.85,length:5.5,thickness:.34,duration:1.85,animSpeed:2.4,swirl:1.4,turbulence:.45,debrisCount:24,pixelResolution:26,colorSteps:5,fresnelPower:1.9,scrollSpeed:3.4,alphaCutout:.12,distortion:.42,emissiveBoost:1.25,blendMode:"add",snapToGround:!0,stopOnCollision:!1,hitBehavior:"pass",shieldImpactRipple:!1,defaultSfx:"portal",defaultImpactParticle:"Sparkles"},"Smoke Trail":{name:"Smoke Trail",category:"Trails",archetype:"smoke_trail",description:"Directional billowing cel-shaded smoke puff trail projected along the aim vector with an invisible projectile head.",primaryColor:"#64748b",secondaryColor:"#1e293b",accentColor:"#fb923c",scale:1.65,length:4.2,thickness:.32,duration:1.9,animSpeed:2.2,swirl:.5,turbulence:.45,debrisCount:16,pixelResolution:20,colorSteps:4,fresnelPower:1,scrollSpeed:2.8,alphaCutout:.14,distortion:.28,emissiveBoost:1,blendMode:"alpha_cutout",snapToGround:!1,stopOnCollision:!0,hitBehavior:"stop",shieldImpactRipple:!1,defaultSfx:"whoosh",defaultImpactParticle:"Smoke"},"Sparkle Fuzz":{name:"Sparkle Fuzz",category:"Arcane",archetype:"sparkle_fuzz",description:"Orbiting cluster of twinkling 4-point star prisms shimmering around the emitter.",primaryColor:"#fde047",secondaryColor:"#f59e0b",accentColor:"#ffffff",scale:1.45,length:2,thickness:.26,duration:2.4,animSpeed:1.8,swirl:1.5,turbulence:.35,debrisCount:24,pixelResolution:28,colorSteps:5,fresnelPower:1.4,scrollSpeed:2.4,alphaCutout:.14,distortion:.15,emissiveBoost:1,blendMode:"add",snapToGround:!1,stopOnCollision:!1,hitBehavior:"pass",shieldImpactRipple:!1,defaultSfx:"chime",defaultImpactParticle:"Sparkles"},Sparkles:{name:"Sparkles",category:"Arcane",archetype:"sparkles",description:"Clustered diagonal warm amber-gold pixel diamond shards and 4-point star glints popping and twinkling.",primaryColor:"#fb923c",secondaryColor:"#ea580c",accentColor:"#fef08a",scale:1.45,length:1.8,thickness:.26,duration:2,animSpeed:2.4,swirl:1.2,turbulence:.25,debrisCount:16,pixelResolution:26,colorSteps:5,fresnelPower:1.5,scrollSpeed:3,alphaCutout:.12,distortion:.15,emissiveBoost:1,blendMode:"add",snapToGround:!1,stopOnCollision:!1,hitBehavior:"pass",shieldImpactRipple:!1,defaultSfx:"chime",defaultImpactParticle:"Sparkles"},"Sparkles (Directional)":{name:"Sparkles (Directional)",category:"Trails",archetype:"sparkles_directional",description:"Linear stream of bright 4-point star sparkles darting forward along the aim vector.",primaryColor:"#facc15",secondaryColor:"#eab308",accentColor:"#ffffff",scale:1.35,length:7.5,thickness:.28,duration:1.8,animSpeed:2.4,swirl:.8,turbulence:.3,debrisCount:24,pixelResolution:28,colorSteps:5,fresnelPower:1.4,scrollSpeed:3.6,alphaCutout:.12,distortion:.15,emissiveBoost:1,blendMode:"add",snapToGround:!1,stopOnCollision:!0,hitBehavior:"stop",shieldImpactRipple:!1,defaultSfx:"chime",defaultImpactParticle:"Sparkles"},"Spatial Shift":{name:"Spatial Shift",category:"Arcane",archetype:"spatial_shift",description:"Area scatter of floating crystalline glass shards drifting and shattering outward without a circular floor panel.",primaryColor:"#38bdf8",secondaryColor:"#0e7490",accentColor:"#ecfeff",scale:2.1,length:2.4,thickness:.22,duration:2,animSpeed:2.1,swirl:1.2,turbulence:.35,debrisCount:30,pixelResolution:26,colorSteps:5,fresnelPower:1.9,scrollSpeed:2.6,alphaCutout:.14,distortion:.38,emissiveBoost:1.15,blendMode:"translucent",snapToGround:!1,stopOnCollision:!1,hitBehavior:"pass",shieldImpactRipple:!1,defaultSfx:"crystal",defaultImpactParticle:"Sparkles"},Spiral:{name:"Spiral",category:"Arcane",archetype:"spiral",description:"Clean expanding 3D helical ribbon spiral radiating outward with crisp pixel bands.",primaryColor:"#818cf8",secondaryColor:"#4338ca",accentColor:"#e0e7ff",scale:1.75,length:3.5,thickness:.28,duration:2.4,animSpeed:1.6,swirl:6,turbulence:.3,debrisCount:0,pixelResolution:24,colorSteps:6,fresnelPower:1.2,scrollSpeed:2.6,alphaCutout:.18,distortion:.2,emissiveBoost:1,blendMode:"add",snapToGround:!1,stopOnCollision:!1,hitBehavior:"pass",shieldImpactRipple:!1,defaultSfx:"crystal",defaultImpactParticle:"Vertical Spiral"},"Spiral Tornado":{name:"Spiral Tornado",category:"Elemental",archetype:"spiral_tornado",description:"Twin high-speed spiral cyclone ribbons climbing smoothly into a wide vortex funnel.",primaryColor:"#5eead4",secondaryColor:"#0f766e",accentColor:"#f0fdfa",scale:1.65,length:4.4,thickness:.36,duration:2.6,animSpeed:2.4,swirl:8.5,turbulence:.65,debrisCount:64,pixelResolution:22,colorSteps:5,fresnelPower:1.3,scrollSpeed:4,alphaCutout:.18,distortion:.45,emissiveBoost:1,blendMode:"add",snapToGround:!0,stopOnCollision:!1,hitBehavior:"pass",shieldImpactRipple:!1,defaultSfx:"whoosh",defaultImpactParticle:"Whirwind Spiral"},"Star Glow":{name:"Star Glow",category:"Arcane",archetype:"star_glow",description:"Radiant 4-point star prism framed by a spinning luminous halo ring.",primaryColor:"#fde047",secondaryColor:"#f97316",accentColor:"#ffffff",scale:1.55,length:1.8,thickness:.3,duration:2.2,animSpeed:1.8,swirl:1.6,turbulence:.2,debrisCount:16,pixelResolution:28,colorSteps:5,fresnelPower:1.6,scrollSpeed:2.2,alphaCutout:.12,distortion:.15,emissiveBoost:1,blendMode:"add",snapToGround:!1,stopOnCollision:!1,hitBehavior:"pass",shieldImpactRipple:!1,defaultSfx:"chime",defaultImpactParticle:"Sparkles"},"Static Magic Circle":{name:"Static Magic Circle",category:"Arcane",archetype:"static_magic_circle",description:"Completely static horizontal rune circle resting flat on the ground plane without rotation.",primaryColor:"#a855f7",secondaryColor:"#4c1d95",accentColor:"#fef08a",scale:2.4,length:2.4,thickness:.22,duration:3,animSpeed:.9,swirl:1,turbulence:.05,debrisCount:16,pixelResolution:48,colorSteps:6,fresnelPower:.6,scrollSpeed:.8,alphaCutout:.24,distortion:.02,emissiveBoost:1,blendMode:"add",snapToGround:!0,stopOnCollision:!1,hitBehavior:"pass",shieldImpactRipple:!1,defaultSfx:"crystal",defaultImpactParticle:"Sparkles"},"Straight Nuke":{name:"Straight Nuke",category:"Beams",archetype:"straight_nuke",description:"Towering vertical mushroom nuke pillar using the Thorus Nuke procedural mesh with tuned puff and debris lifetimes.",primaryColor:"#f59e0b",secondaryColor:"#7c2d12",accentColor:"#fffbeb",scale:2.1,length:4.8,thickness:.56,duration:2.8,animSpeed:1.7,swirl:2,turbulence:.75,debrisCount:44,pixelResolution:20,colorSteps:5,fresnelPower:1.4,scrollSpeed:3,alphaCutout:.12,distortion:.45,emissiveBoost:1,blendMode:"add",snapToGround:!0,stopOnCollision:!1,hitBehavior:"pass",shieldImpactRipple:!1,defaultSfx:"explosion",defaultImpactParticle:"Explosion"},Teleport:{name:"Teleport",category:"Arcane",archetype:"teleport",description:"Tall crisp white vertical warp beam with vivid magenta-pink rim rising from a golden ground sigil ring.",primaryColor:"#ec4899",secondaryColor:"#831843",accentColor:"#ffffff",scale:1.5,length:4.2,thickness:.34,duration:2,animSpeed:2.2,swirl:2.8,turbulence:.25,debrisCount:22,pixelResolution:26,colorSteps:5,fresnelPower:1.8,scrollSpeed:3.4,alphaCutout:.12,distortion:.2,emissiveBoost:1,blendMode:"add",snapToGround:!0,stopOnCollision:!1,hitBehavior:"pass",shieldImpactRipple:!1,defaultSfx:"chime",defaultImpactParticle:"Sparkles"},"Tesla Circuit (Directional)":{name:"Tesla Circuit (Directional)",category:"Beams",archetype:"tesla_circuit_directional",description:"High-voltage branching lightning circuit arc channeled down a focused beam axis.",primaryColor:"#38bdf8",secondaryColor:"#1d4ed8",accentColor:"#ffffff",scale:1.35,length:8.5,thickness:.3,duration:1.6,animSpeed:3.2,swirl:.6,turbulence:.9,debrisCount:28,pixelResolution:32,colorSteps:4,fresnelPower:1.5,scrollSpeed:4.8,alphaCutout:.16,distortion:.45,emissiveBoost:1,blendMode:"add",snapToGround:!1,stopOnCollision:!0,hitBehavior:"stop",shieldImpactRipple:!1,defaultSfx:"crystal",defaultImpactParticle:"Grind Sparkle"},"Thorus Nuke":{name:"Thorus Nuke",category:"Beams",archetype:"thorus_nuke",description:"Expanding incandescent torus shockwave ring surrounding a rising thermal fire stem.",primaryColor:"#f97316",secondaryColor:"#7f1d1d",accentColor:"#fef9c3",scale:2.1,length:5,thickness:.55,duration:2.8,animSpeed:1.6,swirl:2,turbulence:.8,debrisCount:64,pixelResolution:20,colorSteps:5,fresnelPower:1.4,scrollSpeed:2.8,alphaCutout:.14,distortion:.55,emissiveBoost:1,blendMode:"add",snapToGround:!0,stopOnCollision:!1,hitBehavior:"pass",shieldImpactRipple:!1,defaultSfx:"explosion",defaultImpactParticle:"Explosion"},"Thunder Blast":{name:"Thunder Blast",category:"Beams",archetype:"thunder_blast",description:"Jagged branching lightning bolts erupting outward in random 3D directions from a crackling origin.",primaryColor:"#38bdf8",secondaryColor:"#0284c7",accentColor:"#ffffff",scale:2.1,length:3.6,thickness:.28,duration:1.4,animSpeed:3.6,swirl:.8,turbulence:.85,debrisCount:24,pixelResolution:28,colorSteps:4,fresnelPower:1.8,scrollSpeed:5.2,alphaCutout:.1,distortion:.4,emissiveBoost:1.4,blendMode:"add",snapToGround:!1,stopOnCollision:!1,hitBehavior:"pass",shieldImpactRipple:!1,defaultSfx:"explosion",defaultImpactParticle:"Sparkle Burst"},"Thunder Dome":{name:"Thunder Dome",category:"Shields",archetype:"thunder_dome",description:"Hemispherical cage of branching lightning strike arcs crawling down to a glowing electric base ring with no solid sphere.",primaryColor:"#38bdf8",secondaryColor:"#0369a1",accentColor:"#ffffff",scale:2.1,length:2.4,thickness:.26,duration:2.2,animSpeed:3.2,swirl:1.4,turbulence:.78,debrisCount:16,pixelResolution:28,colorSteps:4,fresnelPower:1.8,scrollSpeed:4.8,alphaCutout:.1,distortion:.35,emissiveBoost:1.35,blendMode:"add",snapToGround:!0,stopOnCollision:!1,hitBehavior:"pass",shieldImpactRipple:!1,defaultSfx:"laser",defaultImpactParticle:"Sparkles"},Tornado:{name:"Tornado",category:"Elemental",archetype:"tornado",description:"Towering swirling wind funnel pulling voxel debris up a tapered vortex cone.",primaryColor:"#7dd3fc",secondaryColor:"#334155",accentColor:"#f8fafc",scale:1.45,length:3.8,thickness:.45,duration:2.8,animSpeed:2,swirl:7.5,turbulence:.85,debrisCount:72,pixelResolution:20,colorSteps:5,fresnelPower:1.4,scrollSpeed:3.8,alphaCutout:.22,distortion:.65,emissiveBoost:1,blendMode:"translucent",snapToGround:!0,stopOnCollision:!1,hitBehavior:"pass",shieldImpactRipple:!1,defaultSfx:"whoosh",defaultImpactParticle:"Whirwind Spiral"},"Tornado Pole":{name:"Tornado Pole",category:"Elemental",archetype:"tornado_pole",description:"S-curved blazing solar cyclone core with outer ink wind ribbons and wide top and ground fiery energy halos.",primaryColor:"#f97316",secondaryColor:"#431407",accentColor:"#fef08a",scale:1.5,length:3.8,thickness:.44,duration:2.4,animSpeed:2.2,swirl:7.5,turbulence:.65,debrisCount:24,pixelResolution:22,colorSteps:5,fresnelPower:1.5,scrollSpeed:4.5,alphaCutout:.16,distortion:.45,emissiveBoost:1.15,blendMode:"add",snapToGround:!0,stopOnCollision:!1,hitBehavior:"pass",shieldImpactRipple:!1,defaultSfx:"whoosh",defaultImpactParticle:"Whirwind Spiral"},"Toxic Area":{name:"Toxic Area",category:"Elemental",archetype:"toxic_area",description:"Bubbling corrosive venom pool expanding across terrain with rising poison fumes.",primaryColor:"#4ade80",secondaryColor:"#14532d",accentColor:"#bef264",scale:2.5,length:2.5,thickness:.35,duration:3,animSpeed:1.25,swirl:1.2,turbulence:.65,debrisCount:36,pixelResolution:24,colorSteps:5,fresnelPower:.8,scrollSpeed:1.4,alphaCutout:.2,distortion:.45,emissiveBoost:1,blendMode:"add",snapToGround:!0,stopOnCollision:!1,hitBehavior:"pass",shieldImpactRipple:!1,defaultSfx:"water",defaultImpactParticle:"Gas"},"Vortex Spiral":{name:"Vortex Spiral",category:"Arcane",archetype:"vortex_spiral",description:"Pure intertwined helical energy ribbons spiraling upward (cone removed).",primaryColor:"#2dd4bf",secondaryColor:"#0f766e",accentColor:"#ccfbf1",scale:1.6,length:4.5,thickness:.32,duration:2.5,animSpeed:2.2,swirl:8.5,turbulence:.5,debrisCount:0,pixelResolution:24,colorSteps:6,fresnelPower:1.5,scrollSpeed:4.2,alphaCutout:.16,distortion:.35,emissiveBoost:1,blendMode:"add",snapToGround:!1,stopOnCollision:!1,hitBehavior:"pass",shieldImpactRipple:!1,defaultSfx:"whoosh",defaultImpactParticle:"Vortex"},"Vulcan Eruption":{name:"Vulcan Eruption",category:"Elemental",archetype:"vulcan_eruption",description:"Molten volcanic vent launching glowing magma pebbles with bouncing debris and smoke bursts.",primaryColor:"#f97316",secondaryColor:"#450a0a",accentColor:"#fef08a",scale:1.7,length:4.5,thickness:.45,duration:2.5,animSpeed:1.8,swirl:1.2,turbulence:.9,debrisCount:88,pixelResolution:18,colorSteps:4,fresnelPower:1.1,scrollSpeed:2.8,alphaCutout:.16,distortion:.55,emissiveBoost:1,blendMode:"add",snapToGround:!0,stopOnCollision:!0,hitBehavior:"stop",shieldImpactRipple:!1,defaultSfx:"explosion",defaultImpactParticle:"Fireplace Smoke"},Warp:{name:"Warp",category:"Arcane",archetype:"warp",description:"Double concentric cyan and sky-blue halo rings sweeping vertically along a shimmering spatial warp curtain.",primaryColor:"#38bdf8",secondaryColor:"#0284c7",accentColor:"#e0f2fe",scale:1.55,length:2.8,thickness:.3,duration:2.2,animSpeed:2,swirl:2.4,turbulence:.25,debrisCount:16,pixelResolution:26,colorSteps:5,fresnelPower:1.6,scrollSpeed:3,alphaCutout:.12,distortion:.22,emissiveBoost:1,blendMode:"add",snapToGround:!0,stopOnCollision:!1,hitBehavior:"pass",shieldImpactRipple:!1,defaultSfx:"whoosh",defaultImpactParticle:"Portal"},"Warp Wave":{name:"Warp Wave",category:"Arcane",archetype:"warp_wave",description:"Double concentric Warp halo rings sweeping vertically without the center curtain cylinder.",primaryColor:"#38bdf8",secondaryColor:"#0284c7",accentColor:"#e0f2fe",scale:1.55,length:2.8,thickness:.3,duration:2.2,animSpeed:2,swirl:2.4,turbulence:.25,debrisCount:0,pixelResolution:26,colorSteps:5,fresnelPower:1.6,scrollSpeed:3,alphaCutout:.12,distortion:.22,emissiveBoost:1,blendMode:"add",snapToGround:!0,stopOnCollision:!1,hitBehavior:"pass",shieldImpactRipple:!1,defaultSfx:"whoosh",defaultImpactParticle:"Portal"},"Water Ripple":{name:"Water Ripple",category:"Elemental",archetype:"water_ripple",description:"Horizontal flat concentric aqua wave rings rippling across the surface.",primaryColor:"#38bdf8",secondaryColor:"#0284c7",accentColor:"#e0f2fe",scale:2.4,length:2.4,thickness:.25,duration:2,animSpeed:1.4,swirl:0,turbulence:.2,debrisCount:16,pixelResolution:28,colorSteps:5,fresnelPower:1,scrollSpeed:2.2,alphaCutout:.16,distortion:.25,emissiveBoost:1,blendMode:"translucent",snapToGround:!0,stopOnCollision:!1,hitBehavior:"pass",shieldImpactRipple:!1,defaultSfx:"water",defaultImpactParticle:"Splat"},"Water Run (Directional)":{name:"Water Run (Directional)",category:"Elemental",archetype:"water_run_directional",description:"Cascading row of forward-surging tidal wave crests skimming along the ground.",primaryColor:"#38bdf8",secondaryColor:"#0284c7",accentColor:"#f0f9ff",scale:1.5,length:7.5,thickness:.36,duration:2,animSpeed:2.2,swirl:1.6,turbulence:.45,debrisCount:32,pixelResolution:22,colorSteps:5,fresnelPower:1.4,scrollSpeed:3.4,alphaCutout:.14,distortion:.4,emissiveBoost:1,blendMode:"translucent",snapToGround:!0,stopOnCollision:!1,hitBehavior:"pass",shieldImpactRipple:!1,defaultSfx:"whoosh",defaultImpactParticle:"Splat"},"Water Sphere":{name:"Water Sphere",category:"Spheres",archetype:"water_sphere",description:"Swirling pixelated ocean orb with animated caustic ridges and mist spray.",primaryColor:"#0ea5e9",secondaryColor:"#1e40af",accentColor:"#bae6fd",scale:1.35,length:1.35,thickness:.45,duration:2.2,animSpeed:1.35,swirl:2.5,turbulence:.65,debrisCount:0,pixelResolution:20,colorSteps:5,fresnelPower:1.8,scrollSpeed:1.8,alphaCutout:.08,distortion:.45,emissiveBoost:1,blendMode:"translucent",snapToGround:!1,stopOnCollision:!1,hitBehavior:"pass",shieldImpactRipple:!1,defaultSfx:"water",defaultImpactParticle:"Splat"},"Water Splash":{name:"Water Splash",category:"Elemental",archetype:"water_splash",description:"Explosive hydro crown erupting radially with arching droplet spray.",primaryColor:"#38bdf8",secondaryColor:"#0369a1",accentColor:"#ffffff",scale:1.85,length:2.2,thickness:.35,duration:1.5,animSpeed:1.9,swirl:1,turbulence:.65,debrisCount:64,pixelResolution:20,colorSteps:5,fresnelPower:1.3,scrollSpeed:2.8,alphaCutout:.16,distortion:.45,emissiveBoost:1,blendMode:"translucent",snapToGround:!0,stopOnCollision:!1,hitBehavior:"pass",shieldImpactRipple:!1,defaultSfx:"water",defaultImpactParticle:"Splat"},Whirlwind:{name:"Whirlwind",category:"Elemental",archetype:"whirlwind",description:"Overhauled tearing cyclone of stacked tilted torus wind bands and razor-sharp slicing slipstreams.",primaryColor:"#5eead4",secondaryColor:"#0f766e",accentColor:"#f0fdfa",scale:1.75,length:3.4,thickness:.28,duration:2,animSpeed:3.1,swirl:7.5,turbulence:.55,debrisCount:26,pixelResolution:24,colorSteps:5,fresnelPower:1.85,scrollSpeed:4.5,alphaCutout:.12,distortion:.42,emissiveBoost:1.05,blendMode:"add",snapToGround:!0,stopOnCollision:!1,hitBehavior:"pass",shieldImpactRipple:!1,defaultSfx:"whoosh",defaultImpactParticle:"Wind"},"White Star":{name:"White Star",category:"Arcane",archetype:"white_star",description:"Pure blinding white 4-point celestial star flash with a crisp radiant core.",primaryColor:"#f8fafc",secondaryColor:"#94a3b8",accentColor:"#ffffff",scale:1.45,length:1.6,thickness:.28,duration:1.6,animSpeed:2.2,swirl:.8,turbulence:.15,debrisCount:12,pixelResolution:28,colorSteps:5,fresnelPower:1.6,scrollSpeed:2.4,alphaCutout:.12,distortion:.1,emissiveBoost:1,blendMode:"add",snapToGround:!1,stopOnCollision:!1,hitBehavior:"pass",shieldImpactRipple:!1,defaultSfx:"chime",defaultImpactParticle:"Sparkle Burst"},Whoosh:{name:"Whoosh",category:"Trails",archetype:"whoosh",description:"Crisp directional horizontal speed-line streaks racing forward with a subtle expanding ground ring.",primaryColor:"#e2e8f0",secondaryColor:"#94a3b8",accentColor:"#ffffff",scale:1.75,length:6.4,thickness:.22,duration:1.2,animSpeed:3.4,swirl:.2,turbulence:.25,debrisCount:0,pixelResolution:28,colorSteps:4,fresnelPower:1.6,scrollSpeed:5.5,alphaCutout:.08,distortion:.12,emissiveBoost:1.25,blendMode:"add",snapToGround:!1,stopOnCollision:!0,hitBehavior:"stop",shieldImpactRipple:!1,defaultSfx:"whoosh",defaultImpactParticle:"Wind"},"Whoosh (Multi)":{name:"Whoosh (Multi)",category:"Trails",archetype:"whoosh_multi",description:"Dense rapid bursts of in-place horizontal speed-line whoosh streaks evoking blinding sprint velocity.",primaryColor:"#e2e8f0",secondaryColor:"#94a3b8",accentColor:"#ffffff",scale:1.8,length:3.6,thickness:.22,duration:1.2,animSpeed:3.6,swirl:.2,turbulence:.3,debrisCount:0,pixelResolution:28,colorSteps:4,fresnelPower:1.6,scrollSpeed:5.5,alphaCutout:.08,distortion:.12,emissiveBoost:1.15,blendMode:"add",snapToGround:!1,stopOnCollision:!1,hitBehavior:"pass",shieldImpactRipple:!1,defaultSfx:"whoosh",defaultImpactParticle:"Wind"},"Wind Blow":{name:"Wind Blow",category:"Trails",archetype:"wind_blow",description:"Curved rushing wind wave panel advancing along the aim vector with crisp stylized gale streaks.",primaryColor:"#99f6e4",secondaryColor:"#0d9488",accentColor:"#ffffff",scale:1.7,length:6.5,thickness:.26,duration:1.5,animSpeed:2.8,swirl:1,turbulence:.45,debrisCount:16,pixelResolution:24,colorSteps:5,fresnelPower:1.6,scrollSpeed:4.2,alphaCutout:.12,distortion:.35,emissiveBoost:1,blendMode:"add",snapToGround:!1,stopOnCollision:!0,hitBehavior:"stop",shieldImpactRipple:!1,defaultSfx:"whoosh",defaultImpactParticle:"Wind"},"Wind Sphere":{name:"Wind Sphere",category:"Spheres",archetype:"wind_sphere",description:"High-speed cyclonic gale dome wrapped in swirling pixel air ribbons.",primaryColor:"#5eead4",secondaryColor:"#0f766e",accentColor:"#f0fdfa",scale:1.55,length:1.55,thickness:.25,duration:2,animSpeed:2.1,swirl:5.5,turbulence:.55,debrisCount:32,pixelResolution:20,colorSteps:5,fresnelPower:2.3,scrollSpeed:3,alphaCutout:.22,distortion:.5,emissiveBoost:1,blendMode:"add",snapToGround:!1,stopOnCollision:!1,hitBehavior:"pass",shieldImpactRipple:!1,defaultSfx:"whoosh",defaultImpactParticle:"Wind"},"Zig-Zag Wave":{name:"Zig-Zag Wave",category:"Beams",archetype:"zigzag_wave",description:"Zig-zag energy path starting at origin point and darting erratically until reaching length along Aim Direction.",primaryColor:"#facc15",secondaryColor:"#ca8a04",accentColor:"#ffffff",scale:1.25,length:8,thickness:.26,duration:1.8,animSpeed:2.6,swirl:2,turbulence:.75,debrisCount:0,pixelResolution:28,colorSteps:4,fresnelPower:1.2,scrollSpeed:4.5,alphaCutout:.18,distortion:.35,emissiveBoost:1,blendMode:"add",snapToGround:!1,stopOnCollision:!0,hitBehavior:"stop",shieldImpactRipple:!1,defaultSfx:"laser",defaultImpactParticle:"Zig-Zag"}};function za(u){switch(u){case"nuke":return{puffDensity:36,billowAmount:1.05,dissolveEdge:.42,bloomEnabled:!0,bloomStrength:1};case"blast":return{puffDensity:32,billowAmount:.95,dissolveEdge:.38,bloomEnabled:!0,bloomStrength:1};case"charge_blast":return{puffDensity:0,billowAmount:.5,dissolveEdge:.25,bloomEnabled:!0,bloomStrength:1};case"meteor":return{puffDensity:18,billowAmount:.65,dissolveEdge:.3,bloomEnabled:!0,bloomStrength:1};case"meteorites":return{puffDensity:28,billowAmount:.8,dissolveEdge:.32,bloomEnabled:!0,bloomStrength:1};case"ground_smash":return{puffDensity:28,billowAmount:.85,dissolveEdge:.35,bloomEnabled:!0,bloomStrength:1};case"vulcan_eruption":return{puffDensity:34,billowAmount:.95,dissolveEdge:.44,bloomEnabled:!0,bloomStrength:.95};case"firebreath":return{puffDensity:30,billowAmount:.85,dissolveEdge:.35,bloomEnabled:!0,bloomStrength:.95};case"flames_ground":return{puffDensity:24,billowAmount:.75,dissolveEdge:.34,bloomEnabled:!0,bloomStrength:.9};case"flames_geyser":return{puffDensity:0,billowAmount:.18,dissolveEdge:.24,bloomEnabled:!0,bloomStrength:1};case"fire_sphere":return{puffDensity:20,billowAmount:.65,dissolveEdge:.28,bloomEnabled:!0,bloomStrength:.85};case"cloud_blast":return{puffDensity:32,billowAmount:.95,dissolveEdge:.44,bloomEnabled:!1,bloomStrength:.6};case"cloud":return{puffDensity:0,billowAmount:0,dissolveEdge:.1,bloomEnabled:!1,bloomStrength:.5};case"gas":return{puffDensity:42,billowAmount:.9,dissolveEdge:.46,bloomEnabled:!1,bloomStrength:.6};case"toxic_area":return{puffDensity:26,billowAmount:.78,dissolveEdge:.42,bloomEnabled:!0,bloomStrength:.72};case"geyser":case"water_splash":return{puffDensity:22,billowAmount:.55,dissolveEdge:.24,bloomEnabled:!0,bloomStrength:.65};case"multi_geyser":return{puffDensity:0,billowAmount:.5,dissolveEdge:.24,bloomEnabled:!0,bloomStrength:.65};case"tornado":case"spiral_tornado":return{puffDensity:22,billowAmount:.62,dissolveEdge:.36,bloomEnabled:!1,bloomStrength:.6};case"earthcrack":return{puffDensity:18,billowAmount:.45,dissolveEdge:.38,bloomEnabled:!0,bloomStrength:.75};case"earth_columns":return{puffDensity:24,billowAmount:.6,dissolveEdge:.35,bloomEnabled:!0,bloomStrength:.75};case"burrow_dust":return{puffDensity:30,billowAmount:.8,dissolveEdge:.36,bloomEnabled:!1,bloomStrength:.45};case"laser_blast":return{puffDensity:0,billowAmount:.35,dissolveEdge:.22,bloomEnabled:!0,bloomStrength:1};case"laser_beam":case"concentrated_laser_beam":case"gatling_laser":case"gatling_projectile":case"lighting_strike":case"lighting_strike_multi":case"electricity_isolated":case"electric_circuit":case"radiation":case"signal_wave":case"spiral":case"vortex_spiral":case"circling_trail":case"directional_trail":case"fleen":case"water_sphere":return{puffDensity:0,billowAmount:0,dissolveEdge:.14,bloomEnabled:!0,bloomStrength:1};case"zigzag_wave":return{puffDensity:0,billowAmount:0,dissolveEdge:.14,bloomEnabled:!0,bloomStrength:1};case"black_hole_cosmic":case"black_hole_sphere":return{puffDensity:0,billowAmount:.08,dissolveEdge:0,bloomEnabled:!0,bloomStrength:.9};case"hex_shield_sphere":case"hex_shield_panel":case"magic_circle":case"static_magic_circle":case"water_ripple":return{puffDensity:0,billowAmount:0,dissolveEdge:0,bloomEnabled:!0,bloomStrength:.75};case"aura_blast":return{puffDensity:22,billowAmount:.65,dissolveEdge:.3,bloomEnabled:!0,bloomStrength:1};case"aura_charge":return{puffDensity:0,billowAmount:.15,dissolveEdge:.18,bloomEnabled:!0,bloomStrength:1};case"earthquake":return{puffDensity:28,billowAmount:.75,dissolveEdge:.4,bloomEnabled:!1,bloomStrength:.65};case"flames_spiral":return{puffDensity:18,billowAmount:.55,dissolveEdge:.32,bloomEnabled:!0,bloomStrength:.95};case"lava_bubbles":return{puffDensity:14,billowAmount:.4,dissolveEdge:.24,bloomEnabled:!0,bloomStrength:.9};case"energy_disc":return{puffDensity:0,billowAmount:0,dissolveEdge:.12,bloomEnabled:!0,bloomStrength:1};case"thorus_nuke":return{puffDensity:30,billowAmount:.9,dissolveEdge:.36,bloomEnabled:!0,bloomStrength:1};case"rain_fireballs":return{puffDensity:18,billowAmount:.48,dissolveEdge:.26,bloomEnabled:!0,bloomStrength:.95};case"ice_spike_single":case"ice_spikes_circle":case"ice_spikes_directional":return{puffDensity:14,billowAmount:.32,dissolveEdge:.2,bloomEnabled:!0,bloomStrength:.9};case"side_dust":return{puffDensity:18,billowAmount:.5,dissolveEdge:.3,bloomEnabled:!1,bloomStrength:.5};case"acid_spread":return{puffDensity:0,billowAmount:.35,dissolveEdge:.2,bloomEnabled:!0,bloomStrength:.85};case"aura_flash":return{puffDensity:22,billowAmount:.72,dissolveEdge:.3,bloomEnabled:!0,bloomStrength:1};case"aura_nuke":return{puffDensity:28,billowAmount:.85,dissolveEdge:.35,bloomEnabled:!0,bloomStrength:1};case"aura_eldritch":case"liquid_aura":return{puffDensity:14,billowAmount:.45,dissolveEdge:.28,bloomEnabled:!1,bloomStrength:.45};case"aura_charge_chakra":return{puffDensity:0,billowAmount:.2,dissolveEdge:.16,bloomEnabled:!0,bloomStrength:1};case"aura_debris":return{puffDensity:0,billowAmount:.2,dissolveEdge:.16,bloomEnabled:!1,bloomStrength:.4};case"burning_tornado":return{puffDensity:22,billowAmount:.65,dissolveEdge:.32,bloomEnabled:!0,bloomStrength:.95};case"crater_nuke":return{puffDensity:40,billowAmount:1.05,dissolveEdge:.42,bloomEnabled:!0,bloomStrength:1};case"explosion_dome":return{puffDensity:26,billowAmount:.82,dissolveEdge:.34,bloomEnabled:!0,bloomStrength:1};case"geyser_flames":case"geyser_flames_directional":return{puffDensity:20,billowAmount:.58,dissolveEdge:.3,bloomEnabled:!0,bloomStrength:1};case"straight_nuke":return{puffDensity:30,billowAmount:.9,dissolveEdge:.36,bloomEnabled:!0,bloomStrength:1};case"debris":return{puffDensity:0,billowAmount:.25,dissolveEdge:.18,bloomEnabled:!1,bloomStrength:.4};case"earth_mine":return{puffDensity:0,billowAmount:.2,dissolveEdge:.14,bloomEnabled:!1,bloomStrength:.45};case"earth_mine_cluster":return{puffDensity:24,billowAmount:.72,dissolveEdge:.32,bloomEnabled:!1,bloomStrength:.55};case"earth_spikes_circle":return{puffDensity:16,billowAmount:.52,dissolveEdge:.28,bloomEnabled:!1,bloomStrength:.5};case"explosion_cluster":return{puffDensity:38,billowAmount:1,dissolveEdge:.4,bloomEnabled:!0,bloomStrength:1};case"fireball":return{puffDensity:28,billowAmount:.78,dissolveEdge:.32,bloomEnabled:!0,bloomStrength:.95};case"slash_blow":case"slash_rift":return{puffDensity:10,billowAmount:.35,dissolveEdge:.2,bloomEnabled:!0,bloomStrength:1};case"smoke_trail":return{puffDensity:28,billowAmount:.85,dissolveEdge:.38,bloomEnabled:!1,bloomStrength:.45};case"acid_hazard":case"acid_pool":case"acid_puddle":case"acid_splash":case"acid_tornado":case"aura_sphere":case"blade_vortex":case"bullet_row_directional":case"bullet_sparkle":case"burst":case"circuit_break":case"claw_slash":case"consecutive_punches":case"disc_vortex":case"disc_vortex_directional":case"fire_column_single":case"fire_columns_directional":case"glass_floor":case"ice_shard":case"impact":case"impact_punch_directional":case"lava_droplet":case"mega_dash":case"portal":case"rain_ice_shard":case"rain_lava_droplets":case"rain_water":case"ring":case"shift_sphere":case"signal_flare":case"slash":case"sparkle_fuzz":case"sparkles":case"sparkles_directional":case"spatial_shift":case"star_glow":case"teleport":case"tesla_circuit_directional":case"warp":case"water_run_directional":case"whirlwind":case"laser_sweep":case"lighting_sword":case"pulsar_wave":case"saber_slash":case"thunder_blast":case"thunder_dome":case"whoosh":case"whoosh_multi":case"cylinder_glow":case"debris_rock":case"frozen_tornado":case"ice_shard_shot":case"lighting_bolt":case"magma_ring":case"magma_sphere":case"shift_ring":case"shift_spikes":case"tornado_pole":case"warp_wave":case"white_star":case"wind_blow":return{puffDensity:0,billowAmount:0,dissolveEdge:.14,bloomEnabled:!0,bloomStrength:.95};default:return{puffDensity:12,billowAmount:.32,dissolveEdge:.18,bloomEnabled:!0,bloomStrength:.75}}}function Ye(u){return Math.round(Da(u*.25,.05,10)*100)/100}function Tt(u,c){let m=Math.max(.05,u),g=Math.max(.05,c);return Math.max(1,Math.min(999,Math.floor((m+1e-6)/g)))}function He(){let u=Ge["Hexagon Shield"],c=za(u.archetype);return{identifier:"blockstorm:vfx_hexagon_shield",isIdentifierCustom:!1,activeTab:"presets",preset:u.name,archetype:u.archetype,shape:{scale:u.scale,length:u.length,height:u.height??(u.archetype==="geyser"||u.archetype==="geyser_flames"?u.length:2.2),thickness:u.thickness,duration:u.duration,fadeInTime:.15,fadeOutTime:.35,fadeStyle:"root_tail",animSpeed:u.animSpeed,swirl:u.swirl,turbulence:u.turbulence,debrisCount:u.debrisCount,debrisStyle:"pixel_cubes",puffDensity:c.puffDensity,puffStyle:"cel_billow",puffLifetime:Ye(u.duration),isPuffLifetimeCustom:!1,playCount:1,billowAmount:c.billowAmount},shader:{pixelMode:"pixelated",pixelResolution:u.pixelResolution,colorSteps:u.colorSteps,primaryColor:u.primaryColor,secondaryColor:u.secondaryColor,accentColor:u.accentColor,blendMode:u.blendMode,fresnelPower:u.fresnelPower,scrollSpeed:u.scrollSpeed,alphaCutout:u.alphaCutout,distortion:u.distortion,emissiveBoost:u.emissiveBoost,doubleSided:!0,noGlow:!1,glowRange:2,dissolveEdge:c.dissolveEdge,bloomEnabled:c.bloomEnabled,bloomStrength:c.bloomStrength},directional:{aimMode:"forward",yaw:0,pitch:0,roll:0,spreadAngle:18,orbitRadius:1.6,orbitSpeed:3.5,orbitStyle:"circular_horizontal",orbitWave:!1,followGizmo:!0,offsetX:0,offsetY:1.5,offsetZ:0},collision:{stopOnCollision:u.stopOnCollision,hitBehavior:u.hitBehavior,collideWith:"both",snapToGround:u.snapToGround,shieldImpactRipple:u.shieldImpactRipple,debrisGravity:-6.5,debrisBounce:.55,debrisDrag:.4,spawnImpactFlare:!1},events:{atStart:{playSfx:{enabled:!1,presetId:u.defaultSfx,name:"Crystal Spark",dataUrl:null},spawnParticle:{enabled:!1,presetName:"Sparkles",sourceType:"builtin"},spawnVfx:{enabled:!1,presetName:"Charge Blast",sourceType:"builtin"}},atImpact:{playSfx:{enabled:!1,presetId:"thud",name:"Block Thud",dataUrl:null},spawnParticle:{enabled:!1,presetName:u.defaultImpactParticle,sourceType:"builtin"},spawnVfx:{enabled:!1,presetName:"Water Splash",sourceType:"builtin"}},atPeak:{playSfx:{enabled:!1,presetId:"explosion",name:"Blast Wave",dataUrl:null},spawnParticle:{enabled:!1,presetName:"Explosion",sourceType:"builtin"},spawnVfx:{enabled:!1,presetName:"Blast",sourceType:"builtin"},peakProgress:.65,cameraShake:.25},atEnd:{playSfx:{enabled:!1,presetId:"pop",name:"Soft Pop",dataUrl:null},spawnParticle:{enabled:!1,presetName:"Smoke",sourceType:"builtin"},spawnVfx:{enabled:!1,presetName:"Laser Beam",sourceType:"builtin"}}},muted:!0}}function Be(u,c){let m=Ge[c];if(!m)return u;let g=za(m.archetype),o=c.toLowerCase().replace(/[^a-z0-9]+/g,"_").replace(/^_|_$/g,"");return{...u,identifier:u.isIdentifierCustom?u.identifier:`blockstorm:vfx_${o}`,preset:c,archetype:m.archetype,shape:{scale:m.scale,length:m.length,height:m.height??(m.archetype==="geyser"||m.archetype==="geyser_flames"?m.length:u.shape.height??2.2),thickness:m.thickness,duration:m.duration,fadeInTime:u.shape.fadeInTime??.15,fadeOutTime:u.shape.fadeOutTime??.35,fadeStyle:u.shape.fadeStyle??"root_tail",animSpeed:m.animSpeed,swirl:m.swirl,turbulence:m.turbulence,debrisCount:m.debrisCount,debrisStyle:u.shape.debrisStyle??"pixel_cubes",puffDensity:g.puffDensity,puffStyle:u.shape.puffStyle??"cel_billow",puffLifetime:u.shape.isPuffLifetimeCustom?u.shape.puffLifetime:Ye(m.duration),isPuffLifetimeCustom:u.shape.isPuffLifetimeCustom??!1,playCount:Math.max(1,Math.min(u.shape.playCount??1,Tt(m.duration,u.shape.isPuffLifetimeCustom?u.shape.puffLifetime:Ye(m.duration)))),billowAmount:g.billowAmount},shader:{...u.shader,pixelResolution:m.pixelResolution,colorSteps:m.colorSteps,primaryColor:m.primaryColor,secondaryColor:m.secondaryColor,accentColor:m.accentColor,blendMode:m.blendMode,fresnelPower:m.fresnelPower,scrollSpeed:m.scrollSpeed,alphaCutout:m.alphaCutout,distortion:m.distortion,emissiveBoost:m.emissiveBoost,noGlow:u.shader.noGlow??!1,glowRange:u.shader.glowRange??2,dissolveEdge:g.dissolveEdge,bloomEnabled:g.bloomEnabled,bloomStrength:g.bloomStrength},directional:{...u.directional,...m.defaultDirectional||{}},collision:{...u.collision,stopOnCollision:m.stopOnCollision,hitBehavior:m.hitBehavior,snapToGround:m.snapToGround,shieldImpactRipple:m.shieldImpactRipple},events:{...u.events,atStart:{...u.events.atStart,playSfx:{...u.events.atStart.playSfx,presetId:m.defaultSfx}},atImpact:{...u.events.atImpact,spawnParticle:{...u.events.atImpact.spawnParticle,presetName:m.defaultImpactParticle}}}}}var Fa={"Hexagon Shield (Sphere)":"Hexagon Shield","Hexagon Shield (Panel)":"Panel Shield","Laster Blast":"Laser Blast","Dust (Directional)":"Side Dust","Straigth Nuke":"Straight Nuke","Kamehameha Charge And Blast":"Charge Blast","Kamehameha Charge":"Charge Blast","Fireplace Smoke (Upwards)":"Smoke Trail","Fireplace Smoke":"Smoke Trail","Aura Shadow":"Liquid Aura","Earth Bending":"Earth Columns","Multi Geyse":"Geyser (Directional)","Multi Geyser":"Geyser (Directional)","Geyser (Multi)":"Geyser (Directional)","Rain (Ice Shard)":"Ice Shards (Multi)","Rain (Ice Shards)":"Ice Shards (Multi)","Water Bending":"Water Splash"},Oa={kamehameha_charge_and_blast:"charge_blast",fireplace_smoke_upwards:"smoke_trail",aura_shadow:"liquid_aura",earth_bending:"earth_columns",water_bending:"water_splash"},ia=4;function it(u){if(typeof u!="string")return;let c=Fa[u]||u;return Ua.includes(c)?c:void 0}function uo(u){if(!u)return;let c=u.replace(/\.(vfx\.json|particle\.json|json)$/i,"").trim().toLowerCase().replace(/[^a-z0-9_:-]+/g,"_").replace(/^_+|_+$/g,"");if(c)return c.includes(":")?c:`blockstorm:${c}`}function je(u,c,m,g,o){let t=u?{...u}:{enabled:!1,presetName:"Water Splash",sourceType:"builtin"};if(m?.spawnVfx&&typeof m.spawnVfx=="object"){let r=m.spawnVfx,l=r.importedConfig;return l&&o<ia?l=mo(l,g,o+1):!l&&c?.vfx_definition&&o<ia?l=ra(c.vfx_definition,g,o+1):!l&&r.importedIdentifier&&g?.library?.[r.importedIdentifier]&&(l=g.library[r.importedIdentifier]),{...t,...r,presetName:it(r.presetName)||t.presetName,...l?{importedConfig:l}:{}}}let e=c?.vfx,s=c?.vfx_definition;if(s&&typeof s=="object"&&o<ia){let r=ra(s,g,o+1);return{enabled:!0,presetName:r.preset,sourceType:"imported",importedIdentifier:typeof e=="string"&&e?e:r.identifier,importedConfig:r}}if(typeof e=="string"&&e.trim().length>0){let r=e.trim(),l=g?.library?.[r];if(l)return{enabled:!0,presetName:l.preset,sourceType:"imported",importedIdentifier:l.identifier,importedConfig:l};let a=it(r);return a?{enabled:!0,presetName:a,sourceType:"builtin"}:{enabled:!0,presetName:t.presetName,sourceType:"imported",importedIdentifier:r}}return t}function mo(u,c,m){let g=He(),o=["atStart","atImpact","atPeak","atEnd"],t={...u.events};for(let e of o){let s=u.events?.[e],r=g.events[e],l=je(r.spawnVfx,void 0,s,c,m);e==="atPeak"?t.atPeak={...g.events.atPeak,...s||{},playSfx:{...g.events.atPeak.playSfx,...s?.playSfx||{}},spawnParticle:{...g.events.atPeak.spawnParticle,...s?.spawnParticle||{}},spawnVfx:l}:t[e]={...r,...s||{},playSfx:{...r.playSfx,...s?.playSfx||{}},spawnParticle:{...r.spawnParticle,...s?.spawnParticle||{}},spawnVfx:l}}return{...u,events:t}}function Pt(u,c,m,g){let o=typeof c?.sfx=="string"&&c.sfx.trim()?c.sfx.trim():null,t=typeof c?.particle=="string"&&c.particle.trim()?c.particle.trim():null;return{playSfx:o?{...u.playSfx,enabled:!0,presetId:o,name:o}:{...u.playSfx},spawnParticle:t?{...u.spawnParticle,enabled:!0,presetName:t,...t.includes(":")?{sourceType:"imported",importedIdentifier:t}:{sourceType:"builtin"}}:{...u.spawnParticle},spawnVfx:je(u.spawnVfx,c,void 0,m,g)}}function ra(u,c,m){let o=(typeof u=="string"?JSON.parse(u):u)?.blockstorm_vfx;if(!o||typeof o!="object")throw new Error('Invalid Blockstorm VFX JSON: missing "blockstorm_vfx" root.');let t=o["x-blockstorm-vfx-state"],e=He(),s=it(o.preset);if(s)e=Be(e,s);else if(o.archetype){let I=Oa[String(o.archetype)]||o.archetype,z=Object.values(Ge).find(B=>B.archetype===I);z&&(e=Be(e,z.name))}let r=uo(c?.fallbackFilename),l=o.events||{};if(t&&typeof t=="object"){let I=it(t.preset)||e.preset,z=t.preset&&Fa[t.preset]?Ge[I]?.archetype||e.archetype:Oa[String(t.archetype||"")]||t.archetype||e.archetype,B={...e.shape,...t.shape||{}};t.shape?.puffLifetime===void 0?(B.puffLifetime=Ye(B.duration),B.isPuffLifetimeCustom=!1):t.shape?.isPuffLifetimeCustom===void 0&&(B.isPuffLifetimeCustom=!1);let T=Tt(B.duration,B.puffLifetime);B.playCount=Math.max(1,Math.min(T,Math.round(Number(B.playCount??1)||1)));let Y=t.events?.atPeak;return{...e,...t,identifier:typeof t.identifier=="string"&&t.identifier.trim()?t.identifier:typeof o.identifier=="string"&&o.identifier.trim()?o.identifier:r||e.identifier,preset:I,archetype:z,shape:B,shader:{...e.shader,...t.shader||{}},directional:{...e.directional,...t.directional||{}},collision:{...e.collision,...t.collision||{}},events:{atStart:{...e.events.atStart,...t.events?.atStart||{},playSfx:{...e.events.atStart.playSfx,...t.events?.atStart?.playSfx||{}},spawnParticle:{...e.events.atStart.spawnParticle,...t.events?.atStart?.spawnParticle||{}},spawnVfx:je(e.events.atStart.spawnVfx,l.at_start,t.events?.atStart,c,m)},atImpact:{...e.events.atImpact,...t.events?.atImpact||{},playSfx:{...e.events.atImpact.playSfx,...t.events?.atImpact?.playSfx||{}},spawnParticle:{...e.events.atImpact.spawnParticle,...t.events?.atImpact?.spawnParticle||{}},spawnVfx:je(e.events.atImpact.spawnVfx,l.at_impact,t.events?.atImpact,c,m)},atPeak:{...e.events.atPeak,...Y||{},playSfx:{...e.events.atPeak.playSfx,...Y?.playSfx||{}},spawnParticle:{...e.events.atPeak.spawnParticle,...Y?.spawnParticle||{}},spawnVfx:je(e.events.atPeak.spawnVfx,l.at_peak,Y,c,m)},atEnd:{...e.events.atEnd,...t.events?.atEnd||{},playSfx:{...e.events.atEnd.playSfx,...t.events?.atEnd?.playSfx||{}},spawnParticle:{...e.events.atEnd.spawnParticle,...t.events?.atEnd?.spawnParticle||{}},spawnVfx:je(e.events.atEnd.spawnVfx,l.at_end,t.events?.atEnd,c,m)}}}}let a=o.shape||{},p=o.shader||{},d=o.directional||{},b=o.collision_and_physics||{},f=Array.isArray(d.offset)?d.offset:[0,1.5,0],y=["pass","stop","hollow","skip","bounce"].includes(b.hit_behavior)?b.hit_behavior:b.stop_on_collision===!1?"pass":e.collision.hitBehavior,M=l.at_peak||{},E=Pt(e.events.atPeak,M,c,m),R=Number(a.duration??e.shape.duration),P=a.puff_lifetime!==void 0?Math.max(.05,Math.min(999,Number(a.puff_lifetime))):Ye(R),q=Tt(R,P);return{...e,identifier:typeof o.identifier=="string"&&o.identifier.trim()?o.identifier:r||e.identifier,isIdentifierCustom:!0,shape:{scale:Number(a.scale??e.shape.scale),length:Number(a.length??e.shape.length),height:Number(a.height??(o.archetype==="geyser"||o.archetype==="geyser_flames"?a.length??e.shape.height:e.shape.height)),thickness:Number(a.thickness??e.shape.thickness),duration:R,playCount:Math.max(1,Math.min(q,Math.round(Number(a.play_count??e.shape.playCount??1)||1))),fadeInTime:Number(a.fade_in_time??e.shape.fadeInTime),fadeOutTime:Number(a.fade_out_time??e.shape.fadeOutTime),fadeStyle:["default","tail_root","root_tail","inside_out","none"].includes(a.fade_style)?a.fade_style:e.shape.fadeStyle,animSpeed:Number(a.animation_speed??e.shape.animSpeed),swirl:Number(a.swirl??e.shape.swirl),turbulence:Number(a.turbulence??e.shape.turbulence),debrisCount:Number(a.debris_count??e.shape.debrisCount),debrisStyle:["pixel_cubes","shard_crystals","ember_motes","stone_chunks"].includes(a.debris_style)?a.debris_style:e.shape.debrisStyle,puffDensity:Number(a.puff_density??e.shape.puffDensity),puffLifetime:P,isPuffLifetimeCustom:typeof a.is_puff_lifetime_custom=="boolean"?a.is_puff_lifetime_custom:a.puff_lifetime!==void 0,puffStyle:["cel_billow","voxel_blocks","wispy_rings","soft_clouds"].includes(a.puff_style)?a.puff_style:e.shape.puffStyle,billowAmount:Number(a.billow_amount??e.shape.billowAmount)},shader:{...e.shader,pixelMode:p.pixel_mode||e.shader.pixelMode,pixelResolution:Number(p.pixel_resolution??e.shader.pixelResolution),colorSteps:Number(p.color_steps??e.shader.colorSteps),primaryColor:p.primary_color||e.shader.primaryColor,secondaryColor:p.secondary_color||e.shader.secondaryColor,accentColor:p.accent_color||e.shader.accentColor,blendMode:p.blend_mode||e.shader.blendMode,fresnelPower:Number(p.fresnel_power??e.shader.fresnelPower),scrollSpeed:Number(p.scroll_speed??e.shader.scrollSpeed),alphaCutout:Number(p.alpha_cutout??e.shader.alphaCutout),distortion:Number(p.distortion??e.shader.distortion),emissiveBoost:Number(p.emissive_boost??e.shader.emissiveBoost),doubleSided:p.double_sided??e.shader.doubleSided,noGlow:p.no_glow??e.shader.noGlow,glowRange:Number(p.glow_range??e.shader.glowRange),dissolveEdge:Number(p.dissolve_edge??e.shader.dissolveEdge),bloomEnabled:p.bloom_enabled??e.shader.bloomEnabled,bloomStrength:Number(p.bloom_strength??e.shader.bloomStrength)},directional:{...e.directional,aimMode:d.aim_mode||e.directional.aimMode,yaw:Number(d.yaw??e.directional.yaw),pitch:Number(d.pitch??e.directional.pitch),roll:Number(d.roll??e.directional.roll),spreadAngle:Number(d.spread_angle??e.directional.spreadAngle),orbitRadius:Number(d.orbit_radius??e.directional.orbitRadius),orbitSpeed:Number(d.orbit_speed??e.directional.orbitSpeed),orbitStyle:typeof d.orbit_style=="string"&&ma.includes(d.orbit_style)?d.orbit_style:e.directional.orbitStyle,orbitWave:!!(d.orbit_wave??e.directional.orbitWave),followGizmo:d.follow_gizmo??e.directional.followGizmo,offsetX:Number(f[0]??0),offsetY:Number(f[1]??1.5),offsetZ:Number(f[2]??0)},collision:{...e.collision,stopOnCollision:b.stop_on_collision??e.collision.stopOnCollision,hitBehavior:y,collideWith:b.collide_with||e.collision.collideWith,snapToGround:b.snap_to_ground??e.collision.snapToGround,shieldImpactRipple:b.shield_impact_ripple??e.collision.shieldImpactRipple,debrisGravity:Number(b.debris_gravity??e.collision.debrisGravity),debrisBounce:Number(b.debris_bounce??e.collision.debrisBounce),debrisDrag:Number(b.debris_drag??e.collision.debrisDrag),spawnImpactFlare:b.spawn_impact_flare??e.collision.spawnImpactFlare},events:{atStart:Pt(e.events.atStart,l.at_start,c,m),atImpact:Pt(e.events.atImpact,l.at_impact,c,m),atPeak:{...E,peakProgress:Number(M.progress??e.events.atPeak.peakProgress),cameraShake:Number(M.camera_shake??e.events.atPeak.cameraShake)},atEnd:Pt(e.events.atEnd,l.at_end,c,m)}}}function na(u,c){return ra(u,c,0)}function qa(u,c){if(!u||!u.enabled)return null;if(u.importedConfig)return u.importedConfig;if(u.importedIdentifier&&c?.[u.importedIdentifier])return c[u.importedIdentifier];let m=it(u.presetName);return m?Be(He(),m):null}var La=.65,fo=[{id:"lightblue",label:"Lightblue",color1:"#38bdf8",color2:"#0284c7",color3:"#e0f2fe"},{id:"hydro_blue",label:"Hydro Blue",color1:"#0ea5e9",color2:"#1d4ed8",color3:"#bae6fd"},{id:"navy_blue",label:"Navy Blue",color1:"#1e3a8a",color2:"#0b1437",color3:"#60a5fa"},{id:"black",label:"Black",color1:"#18181b",color2:"#050507",color3:"#52525b"},{id:"black_red",label:"Black Red",color1:"#991b1b",color2:"#090507",color3:"#ef4444"},{id:"black_purple",label:"Black Purple",color1:"#4c1d95",color2:"#09050f",color3:"#a855f7"},{id:"purple",label:"Purple",color1:"#a855f7",color2:"#581c87",color3:"#f3e8ff"},{id:"pink",label:"Pink",color1:"#ec4899",color2:"#9d174d",color3:"#fbcfe8"},{id:"orange",label:"Orange",color1:"#f97316",color2:"#c2410c",color3:"#fed7aa"},{id:"yellow",label:"Yellow",color1:"#eab308",color2:"#a16207",color3:"#fef08a"},{id:"white",label:"White",color1:"#f8fafc",color2:"#cbd5e1",color3:"#ffffff"},{id:"green",label:"Green",color1:"#22c55e",color2:"#15803d",color3:"#bbf7d0"},{id:"dark_green",label:"Dark Green",color1:"#166534",color2:"#052e16",color3:"#4ade80"},{id:"forest_green",label:"Forest Green",color1:"#15803d",color2:"#052e16",color3:"#86efac"},{id:"red",label:"Red",color1:"#ef4444",color2:"#7f1d1d",color3:"#fecaca"},{id:"brown",label:"Brown",color1:"#92400e",color2:"#3b1a07",color3:"#f59e0b"}];function Na(u){return JSON.parse(JSON.stringify(u))}function ca(u,c,m,g,o=!0){if(c&&(u.shader.primaryColor=c),m&&(u.shader.secondaryColor=m),g&&(u.shader.accentColor=g),o&&u.events){let t=["atStart","atImpact","atPeak","atEnd"];for(let e of t){let s=u.events[e]?.spawnVfx?.importedConfig;s&&ca(s,c,m,g,!0)}}return u}var la=class{constructor(c,m,g={}){H(this,"controller");H(this,"rootGroup");H(this,"state");H(this,"envState");H(this,"direction",1);H(this,"mcToWomScale",La);H(this,"scaleX",1);H(this,"scaleY",1);H(this,"anchorMode","world");H(this,"baseOffsetY");this.controller=new st(c),this.rootGroup=this.controller.rootGroup,typeof m=="object"&&m!==null&&"shape"in m&&"shader"in m&&!("blockstorm_vfx"in m)?this.state=Na(m):this.state=na(m),this.baseOffsetY=this.state.directional.offsetY,this.envState=Ot(),this.envState.blockEnvironment="ground",this.envState.mobEntity="none",this.envState.location.followGizmo=!1,this.envState.location.rotX=0,this.envState.location.rotY=0,this.envState.location.rotZ=0,this.applyOverrides(g)}applyOverrides(c={}){(c.color1||c.color2||c.color3)&&ca(this.state,c.color1,c.color2,c.color3,!0),typeof c.scaleX=="number"&&Number.isFinite(c.scaleX)&&(this.scaleX=Math.max(.1,c.scaleX)),typeof c.scaleY=="number"&&Number.isFinite(c.scaleY)&&(this.scaleY=Math.max(.1,c.scaleY)),typeof c.direction=="number"&&(this.direction=c.direction<0?-1:1),typeof c.mcToWomScale=="number"&&Number.isFinite(c.mcToWomScale)&&(this.mcToWomScale=c.mcToWomScale),c.anchorMode&&(this.anchorMode=c.anchorMode),c.customColliders?this.envState.customColliders=c.customColliders:this.anchorMode==="world"&&!this.envState.customColliders&&(this.envState.customColliders={blocks:[],entities:[]});let m=this.state.collision.snapToGround||this.state.directional.aimMode==="ground_projected";this.anchorMode==="world"&&!m?this.state.directional.offsetY=this.baseOffsetY-1.5:this.state.directional.offsetY=this.baseOffsetY;let g=this.mcToWomScale*this.scaleX,o=this.mcToWomScale*this.scaleY;this.rootGroup.scale.set(g,o,g),this.rootGroup.rotation.y=this.direction===1?Math.PI/2:-Math.PI/2}setWorldPosition(c,m,g){this.rootGroup.position.set(c,m,g)}setDirection(c){this.direction=c<0?-1:1,this.rootGroup.rotation.y=this.direction===1?Math.PI/2:-Math.PI/2}setColliders(c,m){this.envState.customColliders={blocks:c,entities:m}}resetCycle(){this.controller.resetCycle()}step(c,m,g,o={}){return this.controller.step(c,m,g,this.state,this.envState,o)}dispose(c){let m=c||this.rootGroup.parent;m&&m.remove(this.rootGroup),this.controller.dispose()}};function bo(u,c){return qa(u,c)}function yo(){return Object.keys(Ge)}function go(u){return Be(He(),u)}var vo={MC_TO_WOM_SCALE:La,COLOR_RAMP_PRESETS:fo,cloneVfxState:Na,applyColorRampToVfxState:ca,WomVfxInstance:la,resolveChainedTarget:bo,getBuiltinPresetList:yo,createPresetState:go,parseVfxJson:na,createInitialVfxState:He,applyVfxPreset:Be,VfxViewportController:st};typeof globalThis<"u"&&(globalThis.BlockstormRuntime=vo);})();
