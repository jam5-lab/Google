/* Sakura Al Arab — Cinematic 3D Restaurant World (Three.js)
   Saudi-Japanese architectural fusion inspired by the client's reference artwork:
   - Deep emerald twilight sky, shimmering reflective dark water & floating lotus flowers
   - Curved crimson-railed Japanese bridge lined with warm glowing lanterns
   - Multi-tiered dark-timber Japanese pavilion with sweeping upturned tiled roofs & hanging logo noren
   - Interlocking Najdi/Diriyah sand-colored mud-brick fortress towers with stepped merlons & triangular vents
   - Left fused Japanese pagoda tower + waterside terraces + Riyadh skyline (Kingdom Centre & Al Faisaliah)
   - Physical animated Japanese sliding entrance doors
   - Grand wide interior hall with timber trusses, emerald walls, Najdi accents, panoramic sakura windows,
     indoor sakura tree, 6 interactive raycast-selectable luxury round tables, and photo-textured 3D plates. */

import * as THREE from 'three';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const ease = t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const easeOut = t => 1 - Math.pow(1 - t, 3);

function rng(seed) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function ctex(w, h, draw, rep) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  if (rep) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(rep[0], rep[1]);
  }
  return t;
}

export async function createWorld(canvas, opts = {}) {
  const mobile =
    matchMedia('(max-width:700px)').matches ||
    /Android|iPhone|iPad/i.test(navigator.userAgent);

  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: !mobile,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, mobile ? 1.5 : 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = !mobile;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(46, 1, 0.12, 950);

  try {
    const pm = new THREE.PMREMGenerator(renderer);
    scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environmentIntensity = 0.28;
    pm.dispose();
  } catch (e) {}

  const extFogColor = new THREE.Color(0x163842);
  const intFogColor = new THREE.Color(0x0b1f19);
  scene.fog = new THREE.FogExp2(extFogColor.getHex(), 0.00145);
  scene.background = new THREE.Color(0x0b222c);

  const TL = new THREE.TextureLoader();
  const tex = (u, rep, srgb = true) => {
    const t = TL.load(u);
    if (srgb) t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = mobile ? 4 : 8;
    if (rep) {
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      t.repeat.set(rep[0], rep[1]);
    }
    return t;
  };

  const S = o => new THREE.MeshStandardMaterial(o);
  const add = (g, m, x = 0, y = 0, z = 0, p, rx = 0, ry = 0, rz = 0) => {
    const o = new THREE.Mesh(g, m);
    o.position.set(x, y, z);
    if (rx) o.rotation.x = rx;
    if (ry) o.rotation.y = ry;
    if (rz) o.rotation.z = rz;
    (p || scene).add(o);
    return o;
  };
  const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
  const cyl = (a, b, h, n = 20, o = false, ts = 0, tl = Math.PI * 2) =>
    new THREE.CylinderGeometry(a, b, h, n, 1, o, ts, tl);

  /* ===================== PROCEDURAL PBR TEXTURES & MATERIALS ===================== */
  const woodTex = ctex(
    256,
    256,
    (g, w, h) => {
      g.fillStyle = '#3a2215';
      g.fillRect(0, 0, w, h);
      const r = rng(11);
      for (let i = 0; i < 120; i++) {
        g.strokeStyle = `rgba(${18 + (r() * 34) | 0},${10 + (r() * 18) | 0},${6 + (r() * 10) | 0},${0.16 + r() * 0.34})`;
        g.lineWidth = 1 + r() * 2.4;
        g.beginPath();
        const y = r() * h;
        g.moveTo(0, y);
        g.bezierCurveTo(w * 0.3, y + r() * 8 - 4, w * 0.65, y + r() * 8 - 4, w, y + r() * 6 - 3);
        g.stroke();
      }
    },
    [2, 2]
  );

  const roofTileTex = ctex(
    256,
    256,
    (g, w, h) => {
      g.fillStyle = '#182223';
      g.fillRect(0, 0, w, h);
      const cols = 12,
        rows = 10,
        cw = w / cols,
        rh = h / rows;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const x = c * cw,
            y = r * rh;
          const gr = g.createLinearGradient(x, y, x + cw, y);
          gr.addColorStop(0, '#0e1516');
          gr.addColorStop(0.45, '#253335');
          gr.addColorStop(1, '#111819');
          g.fillStyle = gr;
          g.fillRect(x + 1, y + 1, cw - 2, rh - 2);
          g.fillStyle = 'rgba(201,166,107,0.08)';
          g.fillRect(x + 1, y + rh - 3, cw - 2, 2);
        }
      }
    },
    [8, 5]
  );

  const mudBrickTex = ctex(
    512,
    512,
    (g, w, h) => {
      g.fillStyle = '#c89b6e';
      g.fillRect(0, 0, w, h);
      const r = rng(37);
      // subtle mud plaster mottling
      for (let i = 0; i < 650; i++) {
        const shade = (r() * 30 - 15) | 0;
        g.fillStyle = `rgba(${198 + shade},${150 + shade},${104 + shade},${0.12 + r() * 0.16})`;
        g.beginPath();
        g.arc(r() * w, r() * h, 4 + r() * 24, 0, 7);
        g.fill();
      }
      // horizontal adobe courses
      g.strokeStyle = 'rgba(110,72,42,0.18)';
      g.lineWidth = 2;
      for (let y = 0; y < h; y += 26) {
        g.beginPath();
        g.moveTo(0, y + r() * 2);
        g.lineTo(w, y + r() * 2);
        g.stroke();
      }
      // fine sand grain
      for (let i = 0; i < 2000; i++) {
        g.fillStyle = r() > 0.5 ? 'rgba(255,234,204,0.12)' : 'rgba(90,56,30,0.12)';
        g.fillRect(r() * w, r() * h, 2, 2);
      }
    },
    [2, 2]
  );

  const emeraldMarbleTex = ctex(
    512,
    512,
    (g, w, h) => {
      const bg = g.createRadialGradient(w * 0.5, h * 0.5, 20, w * 0.5, h * 0.5, w * 0.72);
      bg.addColorStop(0, '#134234');
      bg.addColorStop(0.55, '#0c2f25');
      bg.addColorStop(1, '#08211a');
      g.fillStyle = bg;
      g.fillRect(0, 0, w, h);
      const r = rng(53);
      // Soft organic clouding
      for (let i = 0; i < 65; i++) {
        const cx = r() * w, cy = r() * h, rad = 25 + r() * 70;
        const gr = g.createRadialGradient(cx, cy, 2, cx, cy, rad);
        gr.addColorStop(0, i % 2 ? 'rgba(32,96,76,0.12)' : 'rgba(4,18,14,0.16)');
        gr.addColorStop(1, 'rgba(0,0,0,0)');
        g.fillStyle = gr;
        g.fillRect(cx - rad, cy - rad, rad * 2, rad * 2);
      }
      // Delicate organic curved marble veins (emerald + subtle warm gold)
      for (let i = 0; i < 24; i++) {
        g.strokeStyle =
          i % 4 === 0 ? 'rgba(214,178,112,0.16)' : 'rgba(72,148,120,0.16)';
        g.lineWidth = 0.7 + r() * 1.6;
        g.beginPath();
        let x = r() * w, y = r() * h;
        g.moveTo(x, y);
        for (let s = 0; s < 5; s++) {
          const cx = x + (r() - 0.5) * 90, cy = y + (r() - 0.5) * 90;
          x += (r() - 0.5) * 110;
          y += (r() - 0.5) * 110;
          g.quadraticCurveTo(cx, cy, x, y);
        }
        g.stroke();
      }
    },
    [1, 1]
  );

  const shojiTex = ctex(
    256,
    512,
    (g, w, h) => {
      const gr = g.createLinearGradient(0, 0, 0, h);
      gr.addColorStop(0, '#ffe4b0');
      gr.addColorStop(0.55, '#f4b86a');
      gr.addColorStop(1, '#c97b38');
      g.fillStyle = gr;
      g.fillRect(0, 0, w, h);
      g.strokeStyle = '#24140d';
      g.lineWidth = 8;
      g.strokeRect(4, 4, w - 8, h - 8);
      g.lineWidth = 4;
      for (let i = 1; i < 4; i++) {
        g.beginPath();
        g.moveTo((i * w) / 4, 0);
        g.lineTo((i * w) / 4, h);
        g.stroke();
      }
      for (let j = 1; j < 8; j++) {
        g.beginPath();
        g.moveTo(0, (j * h) / 8);
        g.lineTo(w, (j * h) / 8);
        g.stroke();
      }
    },
    [1, 1]
  );

  const stoneDeckTex = ctex(
    256,
    256,
    (g, w, h) => {
      g.fillStyle = '#3f362f';
      g.fillRect(0, 0, w, h);
      const r = rng(19);
      for (let y = 0; y < 4; y++) {
        for (let x = 0; x < 4; x++) {
          const v = (r() * 24 - 12) | 0;
          g.fillStyle = `rgb(${78 + v},${68 + v},${58 + v})`;
          g.fillRect(x * 64 + 2, y * 64 + 2, 60, 60);
        }
      }
      g.strokeStyle = 'rgba(20,14,10,0.65)';
      g.lineWidth = 3;
      for (let i = 0; i <= 4; i++) {
        g.beginPath();
        g.moveTo(i * 64, 0);
        g.lineTo(i * 64, h);
        g.moveTo(0, i * 64);
        g.lineTo(w, i * 64);
        g.stroke();
      }
    },
    [10, 10]
  );

  const bridgePlankTex = ctex(
    256,
    256,
    (g, w, h) => {
      g.fillStyle = '#4f3322';
      g.fillRect(0, 0, w, h);
      const r = rng(29);
      for (let y = 0; y < 16; y++) {
        const d = (r() * 20 - 10) | 0;
        g.fillStyle = `rgb(${84 + d},${54 + d},${36 + d})`;
        g.fillRect(0, y * 16 + 1, w, 14);
        g.fillStyle = 'rgba(20,10,5,0.5)';
        g.fillRect(0, y * 16, w, 1.5);
      }
    },
    [2, 8]
  );

  const paving = tex('assets/tex/paving.jpg', [12, 9]);

  const M = {
    wood: S({map: woodTex, color: 0xb6865c, roughness: 0.48, metalness: 0.04}),
    woodDark: S({map: woodTex, color: 0x5c3924, roughness: 0.52, metalness: 0.06}),
    woodDeep: S({map: woodTex, color: 0x382115, roughness: 0.58, metalness: 0.08}),
    lacquerRed: S({color: 0x8f1a24, roughness: 0.32, metalness: 0.14}),
    roofTile: S({map: roofTileTex, color: 0x2c3b3d, roughness: 0.45, metalness: 0.18}),
    mud: S({map: mudBrickTex, color: 0xd9b086, roughness: 0.9, metalness: 0.02}),
    mudDark: S({map: mudBrickTex, color: 0xa67952, roughness: 0.92, metalness: 0.02}),
    mudLit: S({
      map: mudBrickTex,
      color: 0xe6be94,
      emissive: 0x6b3a14,
      emissiveIntensity: 0.22,
      roughness: 0.88,
    }),
    stoneDark: S({map: stoneDeckTex, color: 0x887d72, roughness: 0.34, metalness: 0.12}),
    rock: S({color: 0x2b3230, roughness: 0.92, metalness: 0.05}),
    emeraldWall: S({color: 0x0d362b, roughness: 0.65, metalness: 0.08}),
    emeraldDark: S({color: 0x07231c, roughness: 0.72, metalness: 0.1}),
    emeraldVelvet: S({color: 0x104032, roughness: 0.92}),
    emeraldVelvet2: S({color: 0x154d3c, roughness: 0.9}),
    marbleG: S({map: emeraldMarbleTex, roughness: 0.18, metalness: 0.12}),
    floorInt: S({map: paving, color: 0x6b5c4d, roughness: 0.22, metalness: 0.18}),
    bridgeDeck: S({map: bridgePlankTex, color: 0x9b7252, roughness: 0.34, metalness: 0.1}),
    gold: S({color: 0xd4ae6a, roughness: 0.24, metalness: 0.88}),
    roseGold: S({color: 0xd89f86, roughness: 0.28, metalness: 0.82}),
    paper: S({
      color: 0xffecd0,
      emissive: 0xffa642,
      emissiveIntensity: 1.9,
      roughness: 0.85,
    }),
    paperSoft: S({
      color: 0xfff0d6,
      emissive: 0xffb85c,
      emissiveIntensity: 1.25,
      roughness: 0.88,
    }),
    shoji: S({
      map: shojiTex,
      emissiveMap: shojiTex,
      emissive: 0xffa448,
      emissiveIntensity: 0.92,
      roughness: 0.5,
    }),
    glassWin: new THREE.MeshStandardMaterial({
      color: 0x18382f,
      transparent: true,
      opacity: 0.22,
      roughness: 0.06,
      metalness: 0.2,
      depthWrite: false,
    }),
    glassCup: new THREE.MeshStandardMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.32,
      roughness: 0.05,
      metalness: 0.12,
      depthWrite: false,
    }),
    ceramic: S({color: 0xf5efe3, roughness: 0.18, metalness: 0.04}),
    napkin: S({color: 0x113d30, roughness: 0.92}),
    bark: S({color: 0x352218, roughness: 0.95}),
    ink: S({color: 0x16110e, roughness: 0.55}),
    burg: S({color: 0x6d1b31, roughness: 0.85}),
  };

  /* ===================== LIGHTING & GLOW HELPERS ===================== */
  const hemi = new THREE.HemisphereLight(0x1f6452, 0x261a14, 0.72);
  scene.add(hemi);

  const moonKey = new THREE.DirectionalLight(0x88c9b5, 0.55);
  moonKey.position.set(-28, 42, 36);
  scene.add(moonKey);

  const warmKey = new THREE.DirectionalLight(0xffb46e, 0.85);
  warmKey.position.set(16, 26, 28);
  if (!mobile) {
    warmKey.castShadow = true;
    warmKey.shadow.mapSize.set(1024, 1024);
    warmKey.shadow.camera.near = 5;
    warmKey.shadow.camera.far = 110;
    const d = 34;
    warmKey.shadow.camera.left = -d;
    warmKey.shadow.camera.right = d;
    warmKey.shadow.camera.top = d;
    warmKey.shadow.camera.bottom = -d;
    warmKey.shadow.bias = -0.0005;
  }
  scene.add(warmKey);

  const extLights = [];
  const intLights = [];
  const warmLight = (x, y, z, intensity, dist = 18, color = 0xffad55, isInt = false) => {
    const l = new THREE.PointLight(color, intensity, dist, 1.8);
    l.position.set(x, y, z);
    scene.add(l);
    (isInt ? intLights : extLights).push({l, base: intensity});
    return l;
  };

  const haloMat = (() => {
    const t = ctex(128, 128, g => {
      const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
      gr.addColorStop(0, 'rgba(255,226,165,0.95)');
      gr.addColorStop(0.28, 'rgba(255,168,78,0.45)');
      gr.addColorStop(0.65, 'rgba(255,130,45,0.12)');
      gr.addColorStop(1, 'rgba(255,120,40,0)');
      g.fillStyle = gr;
      g.fillRect(0, 0, 128, 128);
    });
    return new THREE.SpriteMaterial({
      map: t,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      transparent: true,
    });
  })();

  const glow = (x, y, z, s = 1.6, p) => {
    const sp = new THREE.Sprite(haloMat);
    sp.position.set(x, y, z);
    sp.scale.set(s, s, s);
    (p || scene).add(sp);
    return sp;
  };

  const blobMat = (() => {
    const t = ctex(128, 128, g => {
      const gr = g.createRadialGradient(64, 64, 6, 64, 64, 64);
      gr.addColorStop(0, 'rgba(0,0,0,0.58)');
      gr.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = gr;
      g.fillRect(0, 0, 128, 128);
    });
    return new THREE.MeshBasicMaterial({map: t, transparent: true, depthWrite: false});
  })();

  const shadowDisc = (x, z, r, p, y = 0.012) =>
    add(new THREE.CircleGeometry(r, 20), blobMat, x, y, z, p, -Math.PI / 2);

  /* ===================== REALISTIC CLEAR TWILIGHT SKY DOME, WISPY CLOUDS & STARS ===================== */
  const skyTex = ctex(1024, 512, (g, w, h) => {
    // Authentic multi-stop twilight blue-hour & warm Arabian sunset horizon gradient
    const gr = g.createLinearGradient(0, 0, 0, h);
    [
      [0.0, '#051521'],
      [0.14, '#092436'],
      [0.27, '#113c4f'],
      [0.37, '#1d5664'],
      [0.44, '#3d6e73'],
      [0.485, '#8a7a6e'],
      [0.515, '#cf9472'],
      [0.54, '#b87b64'],
      [0.58, '#294852'],
      [0.72, '#0d2630'],
      [1.0, '#041218'],
    ].forEach(([o, c]) => gr.addColorStop(o, c));
    g.fillStyle = gr;
    g.fillRect(0, 0, w, h);

    // Subtle warm sunset glow behind the Riyadh skyline direction
    const sunGlow = g.createRadialGradient(w * 0.62, h * 0.515, 10, w * 0.62, h * 0.515, w * 0.32);
    sunGlow.addColorStop(0, 'rgba(255,196,136,0.48)');
    sunGlow.addColorStop(0.45, 'rgba(232,144,116,0.2)');
    sunGlow.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = sunGlow;
    g.fillRect(0, 0, w, h);

    // Soft realistic high-altitude wispy twilight clouds catching rose-gold light
    const cr = rng(209);
    for (let i = 0; i < 48; i++) {
      const cx = cr() * w;
      const cy = h * (0.28 + cr() * 0.21);
      const rx = 50 + cr() * 140;
      const ry = 6 + cr() * 16;
      const warmBand = cy > h * 0.42;
      const cg = g.createRadialGradient(cx, cy, 2, cx, cy, rx);
      cg.addColorStop(0, warmBand ? 'rgba(255,204,174,0.22)' : 'rgba(185,224,234,0.12)');
      cg.addColorStop(0.55, warmBand ? 'rgba(220,152,138,0.09)' : 'rgba(120,175,190,0.05)');
      cg.addColorStop(1, 'rgba(0,0,0,0)');
      g.save();
      g.translate(cx, cy);
      g.scale(1, ry / rx);
      g.fillStyle = cg;
      g.beginPath();
      g.arc(0, 0, rx, 0, 7);
      g.fill();
      g.restore();
    }
  });
  add(
    new THREE.SphereGeometry(540, 44, 24),
    new THREE.MeshBasicMaterial({
      map: skyTex,
      side: THREE.BackSide,
      fog: false,
      toneMapped: false,
    })
  );

  // Subtle twilight stars high in the clear upper sky
  {
    const sr = rng(101);
    const starCount = mobile ? 70 : 160;
    const sp = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      const th = sr() * Math.PI * 2;
      const ph = 0.1 + sr() * 0.72;
      const rad = 480;
      sp[i * 3] = Math.sin(ph) * Math.cos(th) * rad;
      sp[i * 3 + 1] = Math.cos(ph) * rad;
      sp[i * 3 + 2] = Math.sin(ph) * Math.sin(th) * rad;
    }
    const sg = new THREE.BufferGeometry();
    sg.setAttribute('position', new THREE.BufferAttribute(sp, 3));
    scene.add(
      new THREE.Points(
        sg,
        new THREE.PointsMaterial({
          color: 0xfff0d4,
          size: 1.5,
          transparent: true,
          opacity: 0.48,
          fog: false,
          sizeAttenuation: true,
        })
      )
    );
  }

  /* ===================== SHIMMERING REFLECTIVE DARK EMERALD WATER ===================== */
  const WATER_Y = -1.35;
  const waterUniforms = {uTime: {value: 0}};
  const waterMat = new THREE.ShaderMaterial({
    uniforms: waterUniforms,
    vertexShader: `
      varying vec3 vWorld;
      varying vec2 vUv;
      void main() {
        vUv = uv;
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorld = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      varying vec3 vWorld;
      varying vec2 vUv;
      float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
      float noise(vec2 p){
        vec2 i=floor(p),f=fract(p);
        f=f*f*(3.0-2.0*f);
        return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);
      }
      void main() {
        vec2 p = vWorld.xz;
        // Organic horizontal water ripples (no grid pattern)
        float n1 = noise(vec2(p.x * 0.28 + uTime * 0.14, p.y * 1.15 - uTime * 0.35));
        float n2 = noise(vec2(p.x * 0.55 - uTime * 0.1, p.y * 2.3 + uTime * 0.48));
        float ripple = n1 * 0.65 + n2 * 0.35;
        float distort = (ripple - 0.5) * 2.8;

        // Realistic twilight blue-emerald mirror water base reflecting the clear sky
        vec3 base = mix(vec3(0.024, 0.088, 0.105), vec3(0.058, 0.165, 0.188), ripple);

        // Soft warm twilight horizon reflection band across distant water
        float horizonGlow = smoothstep(10.0, -90.0, p.y) * 0.24;
        base += vec3(0.45, 0.30, 0.24) * horizonGlow;

        // Soft vertical golden reflection columns from pavilion facade, bridge lanterns & side terraces
        float px = p.x + distort * 0.65;
        float frontBand = smoothstep(54.0, 5.0, p.y) * smoothstep(-26.0, 5.5, p.y);
        float pavilionCol = exp(-pow(px * 0.075, 2.0)) * frontBand;
        float leftWinCol = exp(-pow((px + 9.0) * 0.16, 2.0)) * frontBand * 0.85;
        float rightWinCol = exp(-pow((px - 9.0) * 0.16, 2.0)) * frontBand * 0.85;
        float leftTerrace = exp(-pow((px + 23.0) * 0.14, 2.0)) * smoothstep(32.0, 4.0, p.y) * 0.72;
        float rightTerrace = exp(-pow((px - 22.0) * 0.14, 2.0)) * smoothstep(32.0, 4.0, p.y) * 0.72;

        // Lantern reflection streaks flanking the curved red bridge
        float bridgeBand = smoothstep(31.0, 7.0, p.y) * smoothstep(4.5, 9.0, p.y);
        float bridgeLan = (exp(-pow((px + 4.3) * 0.42, 2.0)) + exp(-pow((px - 4.3) * 0.42, 2.0))) * bridgeBand;

        float shimmer = 0.52 + 0.48 * smoothstep(0.28, 0.82, n2);
        float spark = pow(smoothstep(0.62, 0.96, n2), 3.0);

        float warmMask = pavilionCol * 0.78 + leftWinCol * 0.55 + rightWinCol * 0.55 + leftTerrace * 0.6 + rightTerrace * 0.6 + bridgeLan * 0.75;
        vec3 goldRefl = vec3(1.0, 0.65, 0.26) * warmMask * shimmer;
        goldRefl += vec3(1.0, 0.88, 0.62) * spark * warmMask * 0.55;

        // Soft pink sakura reflection wash near left & right shores
        float pinkSide = (exp(-pow((px + 17.5) * 0.095, 2.0)) + exp(-pow((px - 18.0) * 0.095, 2.0))) * smoothstep(40.0, 4.0, p.y);
        vec3 pinkRefl = vec3(0.92, 0.45, 0.62) * pinkSide * 0.24 * (0.6 + 0.4 * n1);

        vec3 col = base + goldRefl + pinkRefl;

        // Clear twilight horizon blend
        float dist = length(vWorld - cameraPosition);
        float fogF = 1.0 - exp(-pow(dist * 0.00145, 2.0));
        col = mix(col, vec3(0.086, 0.22, 0.258), clamp(fogF, 0.0, 0.85));

        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  add(new THREE.PlaneGeometry(1100, 1100), waterMat, 0, WATER_Y, -40, null, -Math.PI / 2);

  /* ===================== ARCHITECTURAL HELPERS ===================== */
  // Authentic curved Japanese Irimoya (sweeping hipped-and-curved) tiled roof generator
  function buildJapaneseRoof(w, d, h, overhang = 2.2, curveUp = 0.55) {
    const g = new THREE.Group();
    const W2 = w / 2 + overhang;
    const D2 = d / 2 + overhang;
    const ridgeW = Math.max(0.6, w * 0.48);

    // Parametric curved 4-slope roof mesh
    const segX = 18,
      segZ = 14;
    const pos = [],
      uvs = [],
      idx = [];

    for (let iz = 0; iz <= segZ; iz++) {
      const vz = iz / segZ; // 0..1
      const zNorm = vz * 2 - 1; // -1..1
      for (let ix = 0; ix <= segX; ix++) {
        const vx = ix / segX;
        const xNorm = vx * 2 - 1;
        const x = xNorm * W2;
        const z = zNorm * D2;

        // Distance from central ridge segment [-ridgeW/2, ridgeW/2] at z=0
        const dxRidge = Math.max(0, Math.abs(x) - ridgeW * 0.5);
        const tX = dxRidge / Math.max(0.001, W2 - ridgeW * 0.5);
        const tZ = Math.abs(z) / D2;
        const t = Math.max(tX, tZ); // 0 at ridge, 1 at outer eave

        // Concave Japanese roof curve (steep near ridge, flaring flat then curving up at eaves)
        let y = h * Math.pow(1 - t, 1.48);
        // Upturned corners (*sori*)
        const corner = Math.pow(Math.abs(xNorm) * Math.abs(zNorm), 2.1);
        y += corner * curveUp;
        // Slight upturned eave lip all around
        y += Math.pow(t, 4.0) * (curveUp * 0.28);

        pos.push(x, y, z);
        uvs.push(vx * 4, vz * 3);
      }
    }
    for (let iz = 0; iz < segZ; iz++) {
      for (let ix = 0; ix < segX; ix++) {
        const a = iz * (segX + 1) + ix;
        const b = a + 1;
        const c = a + (segX + 1);
        const dIdx = c + 1;
        idx.push(a, c, b, b, c, dIdx);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(idx);
    geo.computeVertexNormals();

    const topMat = M.roofTile.clone();
    topMat.side = THREE.DoubleSide;
    const roofMesh = new THREE.Mesh(geo, topMat);
    roofMesh.castShadow = !mobile;
    roofMesh.receiveShadow = !mobile;
    g.add(roofMesh);

    // Warm dark timber underside soffit panel slightly below roof eaves
    add(box(w + overhang * 1.45, 0.24, d + overhang * 1.45), M.woodDark, 0, 0.05, 0, g);

    // Ornate ridge beam (mune) with upturned golden finials
    add(box(ridgeW + 0.8, 0.34, 0.42), M.woodDeep, 0, h + 0.14, 0, g);
    add(box(ridgeW + 1.1, 0.12, 0.5), M.gold, 0, h + 0.32, 0, g);
    [-1, 1].forEach(sd => {
      add(box(0.45, 0.65, 0.42), M.gold, sd * (ridgeW * 0.5 + 0.55), h + 0.42, 0, g, 0, 0, sd * -0.25);
    });

    // Exposed wooden rafter tails along front & back eaves
    const rCount = Math.min(24, Math.max(8, Math.round(w * 0.9)));
    for (let i = 0; i <= rCount; i++) {
      const rx = -W2 * 0.92 + (i / rCount) * (W2 * 1.84);
      add(box(0.14, 0.16, 0.85), M.wood, rx, -0.02, D2 * 0.88, g, 0.12);
      add(box(0.14, 0.16, 0.85), M.wood, rx, -0.02, -D2 * 0.88, g, -0.12);
    }

    return g;
  }

  // Authentic glowing Japanese lantern (Andon / Tōrō)
  function japaneseLantern(x, y, z, scale = 1, parent, withPost = true) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    (parent || scene).add(g);
    const s = scale;
    if (withPost) {
      add(box(0.36 * s, 0.35 * s, 0.36 * s), M.stoneDark, 0, 0.175 * s, 0, g);
      add(box(0.24 * s, 0.45 * s, 0.24 * s), M.woodDeep, 0, 0.55 * s, 0, g);
    }
    const baseY = withPost ? 0.78 * s : 0;
    // Glowing paper core
    add(box(0.34 * s, 0.56 * s, 0.34 * s), M.paper, 0, baseY + 0.3 * s, 0, g);
    // Corner wooden lattice posts
    [-0.18, 0.18].forEach(ox =>
      [-0.18, 0.18].forEach(oz =>
        add(box(0.045 * s, 0.62 * s, 0.045 * s), M.woodDeep, ox * s, baseY + 0.3 * s, oz * s, g)
      )
    );
    // Mid frame bar & cap roof
    add(box(0.42 * s, 0.05 * s, 0.42 * s), M.woodDeep, 0, baseY + 0.02 * s, 0, g);
    add(box(0.46 * s, 0.06 * s, 0.46 * s), M.woodDeep, 0, baseY + 0.61 * s, 0, g);
    add(new THREE.ConeGeometry(0.38 * s, 0.22 * s, 4), M.roofTile, 0, baseY + 0.74 * s, 0, g, 0, Math.PI / 4);
    add(new THREE.SphereGeometry(0.045 * s, 8, 8), M.gold, 0, baseY + 0.87 * s, 0, g);
    glow(0, baseY + 0.32 * s, 0, 2.0 * s, g);
    return g;
  }

  // Hanging vertical wooden lantern (flanking the entrance noren)
  function hangingLantern(x, y, z, s = 1, parent) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    (parent || scene).add(g);
    add(cyl(0.025 * s, 0.025 * s, 0.9 * s, 8), M.ink, 0, 0.95 * s, 0, g);
    add(box(0.46 * s, 0.92 * s, 0.46 * s), M.paper, 0, 0, 0, g);
    [-0.24, 0.24].forEach(ox =>
      [-0.24, 0.24].forEach(oz =>
        add(box(0.05 * s, 0.98 * s, 0.05 * s), M.woodDeep, ox * s, 0, oz * s, g)
      )
    );
    add(box(0.56 * s, 0.09 * s, 0.56 * s), M.woodDeep, 0, 0.5 * s, 0, g);
    add(box(0.56 * s, 0.09 * s, 0.56 * s), M.woodDeep, 0, -0.5 * s, 0, g);
    add(new THREE.ConeGeometry(0.42 * s, 0.22 * s, 4), M.roofTile, 0, 0.64 * s, 0, g, 0, Math.PI / 4);
    add(cyl(0.02 * s, 0.015 * s, 0.25 * s, 6), M.gold, 0, -0.66 * s, 0, g);
    glow(0, 0, 0, 3.0 * s, g);
    return g;
  }

  // Authentic Najdi stepped triangular crenellations & triangular ventilation openings
  function buildNajdiTower(x, z, radius, height, parent, square = false) {
    const g = new THREE.Group();
    g.position.set(x, WATER_Y, z);
    (parent || scene).add(g);

    const hTotal = height - WATER_Y;
    if (square) {
      add(box(radius * 2, hTotal, radius * 2), M.mudLit, 0, hTotal / 2, 0, g);
      // cornice band
      add(box(radius * 2.12, 0.35, radius * 2.12), M.mudDark, 0, hTotal - 0.15, 0, g);
      // stepped Najdi merlons along top edges
      const n = Math.max(4, Math.round(radius * 1.4));
      for (let i = 0; i <= n; i++) {
        const off = -radius + (i / n) * (radius * 2);
        [
          [off, radius],
          [off, -radius],
          [radius, off],
          [-radius, off],
        ].forEach(([mx, mz]) => {
          add(box(0.75, 0.65, 0.45), M.mudLit, mx, hTotal + 0.32, mz, g);
          add(box(0.45, 0.55, 0.42), M.mudLit, mx, hTotal + 0.85, mz, g);
        });
      }
      // iconic Najdi triangular furjat cutouts (warm lit inside)
      for (let row = 0; row < 2; row++) {
        for (let k = -2; k <= 2; k++) {
          const fy = hTotal - 2.6 - row * 2.8;
          add(new THREE.ConeGeometry(0.28, 0.48, 3), M.paperSoft, k * (radius * 0.34), fy, radius + 0.04, g, 0, 0, Math.PI);
        }
      }
      // projecting wooden drainage spouts (marazim)
      [-radius * 0.55, radius * 0.55].forEach(sx =>
        add(box(0.18, 0.16, 1.3), M.woodDeep, sx, hTotal - 0.7, radius + 0.55, g)
      );
    } else {
      // Tapered circular Diriyah watchtower
      const body = add(cyl(radius * 0.86, radius * 1.12, hTotal, 24), M.mudLit, 0, hTotal / 2, 0, g);
      body.castShadow = !mobile;
      body.receiveShadow = !mobile;
      add(cyl(radius * 0.94, radius * 0.94, 0.38, 24), M.mudDark, 0, hTotal - 0.15, 0, g);
      // crown of stepped Najdi crenellations
      const merCount = 14;
      for (let k = 0; k < merCount; k++) {
        const a = (k / merCount) * Math.PI * 2;
        const cx = Math.cos(a) * radius * 0.84;
        const cz = Math.sin(a) * radius * 0.84;
        add(box(0.68, 0.62, 0.46), M.mudLit, cx, hTotal + 0.32, cz, g, 0, -a);
        add(box(0.38, 0.52, 0.42), M.mudLit, cx, hTotal + 0.82, cz, g, 0, -a);
      }
      // vertical warm slit & triangular furjat pattern on front half
      for (let k = -3; k <= 3; k++) {
        const a = Math.PI * 0.5 + k * 0.32;
        const rMid = radius * 0.96;
        add(
          new THREE.ConeGeometry(0.26, 0.46, 3),
          M.paperSoft,
          Math.cos(a) * rMid,
          hTotal - 2.3,
          Math.sin(a) * rMid,
          g,
          0,
          -a + Math.PI / 2,
          Math.PI
        );
      }
      // vertical illuminated narrow window slits
      [-0.45, 0, 0.45].forEach(angOff => {
        const a = Math.PI * 0.5 + angOff;
        const rSlit = radius * 1.01;
        add(
          box(0.32, 1.35, 0.12),
          M.paperSoft,
          Math.cos(a) * rSlit,
          hTotal * 0.62,
          Math.sin(a) * rSlit,
          g,
          0,
          -a + Math.PI / 2
        );
      });
    }
    return g;
  }

  /* ===================== STONE ISLAND TERRACE & CURVED RED-RAILED BRIDGE ===================== */
  const EXT = new THREE.Group();
  scene.add(EXT);

  // Main restaurant stone island platform (surrounded by water!)
  add(box(44, 1.5, 34), M.stoneDark, 0, -0.76, -9.5, EXT);
  add(new THREE.PlaneGeometry(43.6, 33.6), M.stoneDark, 0, -0.005, -9.5, EXT, -Math.PI / 2);
  // Stone coping trim around the island front edge
  add(box(44.6, 0.28, 0.65), M.woodDeep, 0, 0.08, 7.35, EXT);
  [-22.1, 22.1].forEach(sx => add(box(0.65, 0.28, 34.4), M.woodDeep, sx, 0.08, -9.5, EXT));

  // Natural dark wet-basalt shoreline rockery along the island edge & foreground banks
  {
    const rr = rng(73);
    const rockGeo = new THREE.DodecahedronGeometry(1, 0);
    const wetRockMat = S({color: 0x1e2624, roughness: 0.78, metalness: 0.14, flatShading: true});
    const shoreSpots = [
      [-8.5, 7.6], [-12.5, 7.9], [-17.5, 8.1], [-22.6, 5.5], [-23.4, -2.5],
      [8.5, 7.6], [12.5, 7.9], [17.8, 8.1], [22.6, 5.0], [23.5, -3.0],
      [-6.8, 9.8], [6.8, 10.0], [-14.0, 24.5], [14.5, 24.0],
      [-18.5, 29.0], [18.8, 28.5],
    ];
    shoreSpots.forEach(([rx, rz]) => {
      for (let k = 0; k < 2; k++) {
        const sc = 0.55 + rr() * 0.95;
        const m = add(
          rockGeo,
          wetRockMat,
          rx + (rr() - 0.5) * 2.0,
          WATER_Y + sc * 0.28,
          rz + (rr() - 0.5) * 1.8,
          EXT,
          rr() * 3,
          rr() * 3,
          rr() * 3
        );
        m.scale.set(sc * 1.45, sc * 0.52, sc * 1.18);
      }
    });
  }

  // Iconic Wide Arched Wooden/Stone Bridge with Crimson Japanese Railings (z = 29 down to z = 7.1)
  const bridgeY = z => {
    const t = clamp((z - 7.1) / (29.0 - 7.1), 0, 1);
    return Math.sin(t * Math.PI) * 0.78 - t * 0.15;
  };
  {
    const segs = 22;
    const z0 = 7.1,
      z1 = 29.0;
    for (let i = 0; i < segs; i++) {
      const za = lerp(z0, z1, i / segs);
      const zb = lerp(z0, z1, (i + 1) / segs);
      const zm = (za + zb) * 0.5;
      const ya = bridgeY(za);
      const yb = bridgeY(zb);
      const ym = (ya + yb) * 0.5;
      const dz = zb - za;
      const slope = Math.atan2(yb - ya, dz);
      // Gently flared bridge width like Image 2 (6.6m at entrance, 8.8m in foreground)
      const tMid = (i + 0.5) / segs;
      const wBridge = lerp(6.6, 8.8, tMid);

      const plank = add(box(wBridge, 0.24, dz + 0.08), M.bridgeDeck, 0, ym - 0.12, zm, EXT, -slope);
      plank.receiveShadow = !mobile;
      // Dark side fascia beams
      [-1, 1].forEach(sd => {
        add(box(0.28, 0.44, dz + 0.12), M.woodDeep, sd * (wBridge / 2 + 0.05), ym - 0.18, zm, EXT, -slope);
        // Crimson lacquered double horizontal rails
        add(box(0.14, 0.12, dz + 0.14), M.lacquerRed, sd * (wBridge / 2 - 0.06), ym + 0.98, zm, EXT, -slope);
        add(box(0.11, 0.09, dz + 0.14), M.lacquerRed, sd * (wBridge / 2 - 0.06), ym + 0.52, zm, EXT, -slope);
      });
    }
    // Bridge vertical crimson posts with golden giboshi finial caps + stone support piers
    const postCount = 9;
    for (let i = 0; i <= postCount; i++) {
      const t = i / postCount;
      const pz = lerp(z0, z1, t);
      const py = bridgeY(pz);
      const wBridge = lerp(6.6, 8.8, t);
      [-1, 1].forEach(sd => {
        const px = sd * (wBridge / 2 - 0.06);
        add(box(0.2, 1.24, 0.2), M.lacquerRed, px, py + 0.56, pz, EXT);
        add(cyl(0.08, 0.11, 0.18, 12), M.gold, px, py + 1.25, pz, EXT);
        add(new THREE.SphereGeometry(0.095, 10, 8), M.gold, px, py + 1.38, pz, EXT);
        // Wooden bridge piers extending down into the reflective water
        if (i === 2 || i === 5 || i === 7) {
          const pierH = py - WATER_Y + 0.4;
          add(cyl(0.26, 0.3, pierH, 12), M.woodDeep, px * 0.92, WATER_Y + pierH / 2 - 0.2, pz, EXT);
        }
      });
    }
    // Foreground landing stone plaza beyond bridge (z = 29..42)
    add(box(13.5, 1.4, 15), M.stoneDark, 0, bridgeY(29) - 0.72, 36.2, EXT);

    // Warm Japanese lanterns lining both sides of the curved bridge & island shoreline
    [8.2, 14.2, 20.6, 26.8].forEach((lz, idx) => {
      const ly = bridgeY(lz);
      const wB = lerp(6.6, 8.8, (lz - z0) / (z1 - z0));
      [-1, 1].forEach(sd => {
        japaneseLantern(sd * (wB / 2 + 0.52), ly - 0.18, lz, idx === 3 ? 1.15 : 0.92, EXT, true);
      });
    });
    // Island waterside perimeter lanterns
    [-19.5, -13.5, -7.8, 7.8, 13.5, 19.5].forEach(lx => {
      japaneseLantern(lx, 0.02, 6.7, 0.95, EXT, true);
    });
  }

  // Floating Pink Lotus Flowers & Lily Pads in the foreground reflective water (directly from Image 2!)
  {
    const lotusPadMat = S({color: 0x164a35, roughness: 0.7});
    const lotusPetalMat = S({
      color: 0xf9b4c8,
      emissive: 0x8f2d4c,
      emissiveIntensity: 0.35,
      roughness: 0.5,
      side: THREE.DoubleSide,
    });
    const lotusSpots = [
      [-6.8, 24.5], [-9.2, 21.8], [-5.6, 19.2], [-11.4, 17.0], [-8.0, 14.5],
      [6.5, 25.2], [9.4, 22.0], [5.8, 18.8], [11.2, 16.5], [8.5, 13.8],
      [-14.2, 12.2], [14.8, 12.5], [-4.8, 27.4], [5.2, 27.6],
    ];
    const lr = rng(88);
    lotusSpots.forEach(([lx, lz]) => {
      const lg = new THREE.Group();
      lg.position.set(lx, WATER_Y + 0.03, lz);
      EXT.add(lg);
      add(new THREE.CircleGeometry(0.45 + lr() * 0.25, 16), lotusPadMat, 0, 0, 0, lg, -Math.PI / 2);
      // 8 angled lotus petals
      for (let p = 0; p < 8; p++) {
        const a = (p / 8) * Math.PI * 2;
        const pet = add(
          new THREE.ConeGeometry(0.12, 0.34, 4),
          lotusPetalMat,
          Math.cos(a) * 0.14,
          0.11,
          Math.sin(a) * 0.14,
          lg
        );
        pet.rotation.set(Math.sin(a) * 0.55, 0, -Math.cos(a) * 0.55);
      }
      add(new THREE.SphereGeometry(0.08, 8, 8), M.gold, 0, 0.1, 0, lg);
    });
  }

  /* ===================== MAIN BUILDING SHELL (SAUDI-JAPANESE FUSION) ===================== */
  const W = 34; // interior grand hall width
  const D = 24; // interior grand hall depth (z = 0 to z = -24)
  const H = 8.6; // grand ceiling height
  const DW = 5.4; // grand entrance doorway clear width
  const DH = 4.65; // entrance doorway height

  const BUILDING = new THREE.Group();
  scene.add(BUILDING);

  // ---- Front Facade Wall (z = 0) with Grand Central Doorway Opening ----
  const sideW = (W - DW) / 2;
  add(box(sideW, H, 0.7), M.emeraldDark, -(DW / 2 + sideW / 2), H / 2, 0, BUILDING);
  add(box(sideW, H, 0.7), M.emeraldDark, DW / 2 + sideW / 2, H / 2, 0, BUILDING);
  add(box(DW + 0.4, H - DH, 0.7), M.emeraldDark, 0, DH + (H - DH) / 2, 0, BUILDING);

  // Rear Wall (z = -D)
  add(box(W + 0.8, H, 0.7), M.emeraldDark, 0, H / 2, -D, BUILDING);

  // Side Walls (x = ±W/2) with LARGE PANORAMIC WINDOWS overlooking the illuminated Sakura gardens!
  [-1, 1].forEach(sd => {
    const wx = sd * (W / 2);
    // Low dado wall below windows & upper header wall above windows
    add(box(0.65, 1.35, D), M.emeraldDark, wx, 0.675, -D / 2, BUILDING);
    add(box(0.65, H - 5.9, D), M.emeraldDark, wx, 5.9 + (H - 5.9) / 2, -D / 2, BUILDING);
    // Structural dark timber columns dividing 4 panoramic window bays
    for (let i = 0; i <= 4; i++) {
      const cz = -i * (D / 4);
      add(box(0.75, H, 0.75), M.woodDeep, wx, H / 2, cz, BUILDING);
    }
    // Delicate wooden mullions & clear glass inside each window bay
    for (let b = 0; b < 4; b++) {
      const bz = -(b + 0.5) * (D / 4);
      add(new THREE.PlaneGeometry(D / 4 - 0.6, 4.5), M.glassWin, wx, 3.6, bz, BUILDING, 0, sd > 0 ? -Math.PI / 2 : Math.PI / 2);
      for (let m = -1; m <= 1; m++) {
        add(box(0.12, 4.55, 0.1), M.woodDark, wx, 3.6, bz + m * 1.4, BUILDING);
      }
      add(box(0.12, 0.1, D / 4 - 0.6), M.woodDark, wx, 4.6, bz, BUILDING);
      add(box(0.12, 0.1, D / 4 - 0.6), M.woodDark, wx, 2.5, bz, BUILDING);
    }
  });

  // ---- Front Japanese Timber-and-Shoji Illuminated Facade Wings (Left & Right of Entrance) ----
  [-1, 1].forEach(sd => {
    for (let k = 0; k < 3; k++) {
      const bx = sd * (5.2 + k * 3.85);
      // Warm illuminated shoji/glass facade bay
      add(new THREE.PlaneGeometry(3.3, 4.6), M.shoji, bx, 2.65, 0.42, BUILDING);
      // Dark cedar structural frame & brass trim around each bay
      add(box(0.28, 5.6, 0.45), M.woodDeep, bx - 1.75, 2.8, 0.45, BUILDING);
      add(box(0.28, 5.6, 0.45), M.woodDeep, bx + 1.75, 2.8, 0.45, BUILDING);
      add(box(3.6, 0.24, 0.45), M.woodDeep, bx, 5.05, 0.45, BUILDING);
      add(box(3.6, 0.1, 0.48), M.gold, bx, 4.92, 0.48, BUILDING);
    }
    // Front wooden veranda columns & red Japanese balcony balustrade
    for (let k = 0; k < 4; k++) {
      const px = sd * (4.1 + k * 3.7);
      add(cyl(0.22, 0.25, 6.2, 12), M.woodDeep, px, 3.1, 2.4, BUILDING);
      add(box(0.54, 0.35, 0.54), M.stoneDark, px, 0.175, 2.4, BUILDING);
    }
    // Upper veranda eaves beam
    add(box(12.2, 0.38, 0.42), M.woodDeep, sd * 9.8, 6.1, 2.4, BUILDING);
  });

  // ---- Grand Central Japanese Entrance Porch & SIGNATURE HANGING LOGO BANNER (NOREN) ----
  // Heavy dark cedar entrance columns
  [-3.25, 3.25].forEach(px => {
    add(box(0.42, 6.6, 0.42), M.woodDeep, px, 3.3, 3.15, BUILDING);
    add(box(0.68, 0.45, 0.68), M.stoneDark, px, 0.225, 3.15, BUILDING);
    add(box(0.5, 0.14, 0.5), M.gold, px, 5.95, 3.15, BUILDING);
    // Decorative Japanese tokyō roof brackets
    add(box(0.95, 0.22, 0.95), M.woodDark, px, 6.45, 3.15, BUILDING);
  });
  // Porch header beams
  add(box(7.8, 0.42, 0.48), M.woodDeep, 0, 6.55, 3.15, BUILDING);
  add(box(7.2, 0.24, 0.3), M.woodDark, 0, 5.9, 3.15, BUILDING);
  add(box(6.8, 0.08, 0.34), M.gold, 0, 6.08, 3.16, BUILDING);

  // Entrance gabled canopy roof projecting forward over the bridge landing
  const porchRoof = buildJapaneseRoof(8.8, 4.4, 2.45, 1.55, 0.58);
  porchRoof.position.set(0, 6.65, 2.55);
  BUILDING.add(porchRoof);

  // SIGNATURE HANGING FABRIC BANNER (NOREN) with actual Sakura Al Arab circular logo (from BOTH reference images!)
  {
    const norenCanvas = document.createElement('canvas');
    norenCanvas.width = 512;
    norenCanvas.height = 512;
    const ng = norenCanvas.getContext('2d');
    const drawNoren = logoImg => {
      // Rich woven ivory/cream Japanese linen backdrop
      const gr = ng.createLinearGradient(0, 0, 0, 512);
      gr.addColorStop(0, '#f3e5cf');
      gr.addColorStop(0.5, '#fbf1e1');
      gr.addColorStop(1, '#e6d3b6');
      ng.fillStyle = gr;
      ng.fillRect(0, 0, 512, 512);
      // Subtle vertical fabric weave
      ng.strokeStyle = 'rgba(130,96,64,0.08)';
      ng.lineWidth = 2;
      for (let x = 0; x < 512; x += 8) {
        ng.beginPath();
        ng.moveTo(x, 0);
        ng.lineTo(x, 512);
        ng.stroke();
      }
      // Refined double gold-emerald frame border
      ng.strokeStyle = '#c9a66b';
      ng.lineWidth = 10;
      ng.strokeRect(20, 20, 472, 472);
      ng.strokeStyle = '#123d32';
      ng.lineWidth = 4;
      ng.strokeRect(34, 34, 444, 444);

      if (logoImg) {
        ng.save();
        ng.beginPath();
        ng.arc(256, 256, 178, 0, Math.PI * 2);
        ng.closePath();
        ng.clip();
        ng.drawImage(logoImg, 78, 78, 356, 356);
        ng.restore();
        ng.strokeStyle = '#c9a66b';
        ng.lineWidth = 8;
        ng.beginPath();
        ng.arc(256, 256, 178, 0, Math.PI * 2);
        ng.stroke();
      }
    };
    drawNoren(null);
    const norenTex = new THREE.CanvasTexture(norenCanvas);
    norenTex.colorSpace = THREE.SRGBColorSpace;
    norenTex.anisotropy = 8;

    const logoImg = new Image();
    logoImg.crossOrigin = 'anonymous';
    logoImg.onload = () => {
      drawNoren(logoImg);
      norenTex.needsUpdate = true;
    };
    logoImg.src = 'assets/logo.png';

    const norenMat = new THREE.MeshStandardMaterial({
      map: norenTex,
      emissiveMap: norenTex,
      emissive: 0xffd5a0,
      emissiveIntensity: 0.42,
      roughness: 0.78,
      side: THREE.DoubleSide,
    });
    // Hanging brass rod + ceremonial fabric banner centered over the entrance
    add(cyl(0.055, 0.055, 4.1, 12), M.gold, 0, 5.95, 3.36, BUILDING, 0, 0, Math.PI / 2);
    const banner = add(new THREE.PlaneGeometry(3.45, 2.55), norenMat, 0, 4.65, 3.36, BUILDING);
    banner.name = 'norenBanner';
  }

  // Two signature vertical glowing lanterns flanking the noren banner
  hangingLantern(-3.95, 4.35, 3.35, 1.05, BUILDING);
  hangingLantern(3.95, 4.35, 3.35, 1.05, BUILDING);

  // ---- GRAND MULTI-TIERED SWEEPING JAPANESE PAVILION ROOFS ----
  // Lower main wide sweeping curved roof over the entire pavilion
  const mainRoof = buildJapaneseRoof(W - 1.5, D + 1.5, 4.8, 3.6, 1.15);
  mainRoof.position.set(0, H + 0.15, -D / 2 + 0.4);
  BUILDING.add(mainRoof);

  // Upper 2nd-story Japanese clerestory pavilion rising centrally above the main roof (exact silhouette of Image 2!)
  {
    const UP = new THREE.Group();
    UP.position.set(0, H + 3.4, -7.2);
    BUILDING.add(UP);
    // Clerestory dark wood box with warm glowing shoji windows all around
    add(box(15.2, 3.2, 10.6), M.woodDeep, 0, 1.6, 0, UP);
    // Illuminated upper shoji window bands (front, left, right)
    for (let i = -2; i <= 2; i++) {
      add(new THREE.PlaneGeometry(2.3, 2.1), M.shoji, i * 2.8, 1.65, 5.34, UP);
    }
    [-1, 1].forEach(sd => {
      for (let i = -1; i <= 1; i++) {
        add(new THREE.PlaneGeometry(2.4, 2.1), M.shoji, sd * 7.64, 1.65, i * 3.0, UP, 0, sd * (Math.PI / 2));
      }
    });
    // Balcony wraparound railing
    add(box(16.4, 0.25, 11.8), M.woodDark, 0, 0.12, 0, UP);
    add(box(16.4, 0.12, 0.12), M.lacquerRed, 0, 0.85, 5.85, UP);
    // Upper sweeping upturned Japanese roof
    const upperRoof = buildJapaneseRoof(15.6, 11.0, 3.6, 2.75, 0.95);
    upperRoof.position.set(0, 3.2, 0);
    UP.add(upperRoof);
  }

  // ---- FUSED LEFT-REAR NAJDI BASE + TRADITIONAL 3-TIER JAPANESE PAGODA TOWER (clear outside x=-17.5 wall!) ----
  {
    const LP = new THREE.Group();
    LP.position.set(-22.2, 0, -14.5);
    BUILDING.add(LP);

    // Najdi sand-colored mud-brick fortress base rising from the water outside the left dining hall wall
    buildNajdiTower(0, 0, 4.3, 9.6, LP, true);

    // 3-Tier traditional Japanese wooden pagoda rising directly above the Najdi fortress base!
    let py = 9.8;
    for (let tier = 0; tier < 3; tier++) {
      const tw = 6.8 - tier * 1.15;
      const th = 2.65 - tier * 0.22;
      add(box(tw, th, tw), M.woodDeep, 0, py + th / 2, 0, LP);
      [
        [0, tw / 2 + 0.04, 0],
        [0, -tw / 2 - 0.04, Math.PI],
        [tw / 2 + 0.04, 0, Math.PI / 2],
        [-tw / 2 - 0.04, 0, -Math.PI / 2],
      ].forEach(([ox, oz, ry]) => {
        add(new THREE.PlaneGeometry(tw * 0.68, th * 0.64), M.shoji, ox, py + th / 2, oz, LP, 0, ry);
      });
      add(box(tw + 0.9, 0.12, tw + 0.9), M.lacquerRed, 0, py + 0.25, 0, LP);
      const tRoof = buildJapaneseRoof(tw, tw, 1.55 - tier * 0.15, 1.65 - tier * 0.18, 0.55);
      tRoof.position.set(0, py + th, 0);
      LP.add(tRoof);
      py += th + (1.3 - tier * 0.12);
    }
    // Golden Sōrin spire crowning the pagoda
    add(cyl(0.08, 0.16, 4.4, 10), M.gold, 0, py + 2.1, 0, LP);
    for (let r = 0; r < 5; r++) {
      add(cyl(0.46 - r * 0.06, 0.46 - r * 0.06, 0.08, 12), M.gold, 0, py + 0.55 + r * 0.55, 0, LP);
    }
    glow(0, py + 3.8, 0, 2.2, LP);
  }

  // ---- FUSED RIGHT-REAR MONUMENTAL DIRIYAH / NAJDI MUD-BRICK FORTRESS & WATCHTOWERS (positioned strictly BEHIND z=-24.5 and outside x=+17.5 so the interior hall stays 100% open!) ----
  {
    const RF = new THREE.Group();
    BUILDING.add(RF);

    // Monumental Diriyah citadel rising majestically directly behind the Japanese pavilion roofs
    buildNajdiTower(9.5, -29.2, 4.4, 23.6, RF, false);
    buildNajdiTower(17.8, -28.0, 3.9, 20.6, RF, false);
    buildNajdiTower(22.6, -16.5, 3.4, 15.8, RF, true);
    buildNajdiTower(1.0, -30.5, 3.8, 18.8, RF, true);

    // Connecting mud-brick curtain walls with stepped triangular Najdi crenellations & furjat vents
    const wallConnect = (x, z, w, h, d, ry = 0) => {
      const wg = new THREE.Group();
      wg.position.set(x, WATER_Y, z);
      wg.rotation.y = ry;
      RF.add(wg);
      const ht = h - WATER_Y;
      add(box(w, ht, d), M.mudLit, 0, ht / 2, 0, wg);
      add(box(w + 0.2, 0.35, d + 0.2), M.mudDark, 0, ht - 0.15, 0, wg);
      const count = Math.max(4, Math.floor(w / 1.15));
      for (let i = 0; i <= count; i++) {
        const mx = -w / 2 + (i / count) * w;
        add(box(0.68, 0.62, 0.45), M.mudLit, mx, ht + 0.32, d / 2 - 0.15, wg);
        add(box(0.38, 0.52, 0.42), M.mudLit, mx, ht + 0.8, d / 2 - 0.15, wg);
      }
      for (let i = 1; i < count; i += 2) {
        const mx = -w / 2 + (i / count) * w;
        add(new THREE.ConeGeometry(0.26, 0.46, 3), M.paperSoft, mx, ht - 2.2, d / 2 + 0.04, wg, 0, 0, Math.PI);
      }
    };
    wallConnect(13.8, -28.8, 12.5, 15.6, 4.2, 0.05);
    wallConnect(21.2, -22.8, 10.5, 13.8, 3.8, -0.82);
    wallConnect(5.2, -29.8, 9.5, 14.8, 4.0, 0.0);
  }

  // ---- WATERSIDE OUTDOOR TERRACES (Directly matching Reference Image 2!) ----
  // Left lakeside dining terrace with warm glowing parasols (x = -19..-29, z = 5..-4)
  {
    const LT = new THREE.Group();
    EXT.add(LT);
    add(box(12, 1.4, 11.5), M.stoneDark, -25.5, -0.74, 0.5, LT);
    // Low crimson-and-timber waterside railing
    add(box(12, 0.12, 0.14), M.lacquerRed, -25.5, 0.85, 6.1, LT);
    for (let i = 0; i <= 5; i++) {
      add(box(0.14, 0.9, 0.14), M.woodDeep, -31.2 + i * 2.28, 0.45, 6.1, LT);
    }
    // 2 elegant warm-lit outdoor parasols + bistro tables
    [
      [-23.5, 2.2],
      [-27.8, 1.4],
    ].forEach(([ux, uz]) => {
      add(cyl(0.06, 0.06, 3.0, 8), M.woodDark, ux, 1.5, uz, LT);
      add(new THREE.ConeGeometry(2.15, 0.85, 8), S({color: 0xeadbc4, emissive: 0x8a5828, emissiveIntensity: 0.35, roughness: 0.85}), ux, 3.1, uz, LT);
      add(cyl(0.75, 0.75, 0.06, 16), M.woodDark, ux, 0.78, uz, LT);
      add(cyl(0.08, 0.12, 0.76, 10), M.woodDeep, ux, 0.38, uz, LT);
      glow(ux, 2.45, uz, 2.4, LT);
    });
  }

  // Right waterside covered wooden Japanese lounge pavilion (x = 18..29, z = 4.5..-3.5)
  {
    const RP = new THREE.Group();
    RP.position.set(23.5, 0, 1.2);
    EXT.add(RP);
    add(box(10.5, 1.4, 8.6), M.stoneDark, 0, -0.74, 0, RP);
    // 4 timber posts + curved Japanese pavilion roof
    [-4.3, 4.3].forEach(px =>
      [-3.3, 3.3].forEach(pz => add(cyl(0.16, 0.18, 3.4, 10), M.woodDeep, px, 1.7, pz, RP))
    );
    add(box(9.6, 0.12, 0.12), M.lacquerRed, 0, 0.85, 4.15, RP);
    const sideRoof = buildJapaneseRoof(9.4, 7.4, 1.9, 1.4, 0.42);
    sideRoof.position.set(0, 3.45, 0);
    RP.add(sideRoof);
    japaneseLantern(-3.6, 0.02, 3.6, 0.82, RP, true);
    japaneseLantern(3.6, 0.02, 3.6, 0.82, RP, true);
    glow(0, 2.5, 0, 3.6, RP);
  }

  /* ===================== PHYSICAL ANIMATED JAPANESE SLIDING DOORS ===================== */
  // Two richly detailed Kumiko/Shoji dark-wood & frosted glass sliding doors at z = 0.25
  const DOORS = new THREE.Group();
  DOORS.position.set(0, 0, 0.22);
  BUILDING.add(DOORS);

  // Doorway frame & brass sliding track
  add(box(DW + 0.6, 0.24, 0.62), M.woodDeep, 0, DH + 0.12, 0, DOORS);
  add(box(DW + 0.4, 0.06, 0.55), M.gold, 0, 0.03, 0, DOORS);
  [-DW / 2 - 0.18, DW / 2 + 0.18].forEach(sx => add(box(0.36, DH + 0.2, 0.62), M.woodDeep, sx, DH / 2, 0, DOORS));

  const doorGlassMat = new THREE.MeshStandardMaterial({
    color: 0xffe4be,
    emissive: 0xffa64d,
    emissiveIntensity: 0.55,
    transparent: true,
    opacity: 0.62,
    roughness: 0.28,
    metalness: 0.08,
  });

  function makeSlidingDoor(side) {
    const dg = new THREE.Group();
    const wD = DW / 2 + 0.08;
    const hD = DH - 0.06;
    // Translucent warm shoji/frosted glass panel
    add(box(wD - 0.24, hD - 0.9, 0.06), doorGlassMat, 0, hD / 2 + 0.22, 0, dg);
    // Solid dark cedar kickplate base
    add(box(wD, 0.85, 0.14), M.woodDeep, 0, 0.425, 0, dg);
    // Outer stiles & top rail
    add(box(0.18, hD, 0.15), M.woodDeep, -wD / 2 + 0.09, hD / 2, 0, dg);
    add(box(0.18, hD, 0.15), M.woodDeep, wD / 2 - 0.09, hD / 2, 0, dg);
    add(box(wD, 0.2, 0.15), M.woodDeep, 0, hD - 0.1, 0, dg);
    // Delicate Japanese kumiko wooden lattice grid
    for (let i = 1; i <= 3; i++) {
      const gx = -wD / 2 + (i * wD) / 4;
      add(box(0.055, hD - 0.95, 0.11), M.woodDark, gx, hD / 2 + 0.22, 0, dg);
    }
    for (let j = 1; j <= 5; j++) {
      const gy = 0.85 + (j * (hD - 1.05)) / 6;
      add(box(wD - 0.2, 0.055, 0.11), M.woodDark, 0, gy, 0, dg);
    }
    // Brushed gold vertical pull handle on the meeting edge
    const hx = side * (-wD / 2 + 0.26);
    add(cyl(0.032, 0.032, 0.88, 10), M.gold, hx, 1.55, 0.12, dg);
    add(cyl(0.032, 0.032, 0.88, 10), M.gold, hx, 1.55, -0.12, dg);
    add(box(0.06, 0.06, 0.26), M.gold, hx, 1.9, 0, dg);
    add(box(0.06, 0.06, 0.26), M.gold, hx, 1.2, 0, dg);

    dg.position.x = side * (DW / 4);
    DOORS.add(dg);
    return dg;
  }
  const doorL = makeSlidingDoor(-1);
  const doorR = makeSlidingDoor(1);
  let doorOpen = 0; // 0 = closed, 1 = wide open
  let doorTarget = 0;

  // Generous clickable 3D hit-box covering the grand entrance doors & Noren porch (for user-triggered door approach!)
  const doorHitMesh = add(
    box(DW + 3.2, DH + 2.8, 4.2),
    new THREE.MeshBasicMaterial({visible: false}),
    0,
    (DH + 2.0) / 2,
    1.8,
    DOORS
  );
  doorHitMesh.name = 'entranceDoorHit';

  /* ===================== LUSH BLOOMING PINK SAKURA TREES & SAUDI DATE PALMS ===================== */
  function drawFlower(g, x, y, sz, col, rot) {
    g.save();
    g.translate(x, y);
    g.rotate(rot);
    for (let i = 0; i < 5; i++) {
      g.save();
      g.rotate((i * Math.PI * 2) / 5);
      g.fillStyle = col;
      g.beginPath();
      g.moveTo(0, 0);
      g.bezierCurveTo(-sz * 0.62, -sz * 0.25, -sz * 0.5, -sz * 1.02, -sz * 0.1, -sz);
      g.lineTo(0, -sz * 0.84);
      g.lineTo(sz * 0.1, -sz);
      g.bezierCurveTo(sz * 0.5, -sz * 1.02, sz * 0.62, -sz * 0.25, 0, 0);
      g.fill();
      g.restore();
    }
    g.fillStyle = '#cf3d74';
    g.beginPath();
    g.arc(0, 0, sz * 0.17, 0, 7);
    g.fill();
    g.restore();
  }

  // Realistic botanical layered Sakura blossom cluster texture (natural light & shadow depth, never flat neon!)
  const blossomTex = ctex(512, 512, g => {
    const r = rng(42);
    // Fine natural dark-brown cherry twigs inside cluster
    g.strokeStyle = '#331c14';
    g.lineCap = 'round';
    for (let i = 0; i < 11; i++) {
      g.lineWidth = 2 + r() * 2.5;
      g.beginPath();
      g.moveTo(256 + (r() - 0.5) * 90, 495);
      g.quadraticCurveTo(256 + (r() - 0.5) * 240, 270, 256 + (r() - 0.5) * 410, 60 + r() * 190);
      g.stroke();
    }
    // Deep shaded inner blossoms (creates realistic 3D botanical volume!)
    const deepCols = ['#9c4764', '#b45a78', '#c8708e'];
    for (let i = 0; i < 95; i++) {
      const ang = r() * 6.28, rad = Math.sqrt(r()) * 195;
      drawFlower(g, 256 + Math.cos(ang) * rad, 256 + Math.sin(ang) * rad * 0.92, 13 + r() * 14, deepCols[(r() * 3) | 0], r() * 6.28);
    }
    // Mid-tone natural blush-pink blossoms
    const midCols = ['#e69ab5', '#f0b2c8', '#dfa0b8', '#f5c4d6'];
    for (let i = 0; i < 115; i++) {
      const ang = r() * 6.28, rad = Math.sqrt(r()) * 215;
      drawFlower(g, 256 + Math.cos(ang) * rad, 248 + Math.sin(ang) * rad * 0.9, 11 + r() * 13, midCols[(r() * 4) | 0], r() * 6.28);
    }
    // Sunlit pale-blush & ivory upper highlights
    const hiCols = ['#fce2ec', '#fff3f7', '#fad0df'];
    for (let i = 0; i < 65; i++) {
      const ang = r() * 6.28, rad = Math.sqrt(r()) * 185;
      drawFlower(g, 256 + Math.cos(ang) * rad, 224 + Math.sin(ang) * rad * 0.78, 9 + r() * 11, hiCols[(r() * 3) | 0], r() * 6.28);
    }
  });

  const blossomMat = new THREE.MeshStandardMaterial({
    map: blossomTex,
    alphaTest: 0.34,
    side: THREE.DoubleSide,
    roughness: 0.92,
    metalness: 0.0,
    emissive: 0x6e2a42,
    emissiveMap: blossomTex,
    emissiveIntensity: 0.18,
  });

  function tube(pts, r0, r1, seg = 6, rad = 6) {
    const cv = new THREE.CatmullRomCurve3(pts);
    const P = cv.getPoints(seg);
    const fr = cv.computeFrenetFrames(seg, false);
    const pos = [],
      idx = [];
    for (let i = 0; i <= seg; i++) {
      const rr = lerp(r0, r1, i / seg);
      const n = fr.normals[i],
        b = fr.binormals[i];
      for (let j = 0; j <= rad; j++) {
        const a = (j / rad) * Math.PI * 2;
        const c = Math.cos(a),
          s = Math.sin(a);
        pos.push(
          P[i].x + (n.x * c + b.x * s) * rr,
          P[i].y + (n.y * c + b.y * s) * rr,
          P[i].z + (n.z * c + b.z * s) * rr
        );
      }
    }
    for (let i = 0; i < seg; i++) {
      for (let j = 0; j < rad; j++) {
        const a = i * (rad + 1) + j;
        const b = a + rad + 1;
        idx.push(a, b, a + 1, b, b + 1, a + 1);
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  }

  const CAN = [];
  function sakura(parent, x, z, s, seed, y = 0) {
    const r = rng((seed * 977) | 0);
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.scale.setScalar(s);
    g.rotation.y = seed;
    parent.add(g);

    const geos = [],
      tips = [];
    geos.push(tube([V(0, 0, 0), V(0.18, 1.15, 0.06), V(-0.14, 2.35, 0.14), V(0.08, 3.25, 0)], 0.52, 0.27, 9, 7));

    const limb = (a, dir, len, rad, dep) => {
      const pts = [a.clone()];
      let p = a.clone(),
        d = dir.clone();
      for (let i = 1; i <= 4; i++) {
        d.add(V(r() * 0.72 - 0.36, r() * 0.18 - 0.02, r() * 0.72 - 0.36)).normalize();
        p = p.clone().add(d.clone().multiplyScalar(len / 4));
        pts.push(p);
      }
      geos.push(tube(pts, rad, rad * 0.48, 5, 5));
      tips.push(pts[3].clone());
      if (dep < 2) {
        const n = dep ? 3 : 4;
        for (let i = 0; i < n; i++) {
          const an = r() * 6.283;
          const out = V(Math.cos(an), 0.32 + r() * 0.65, Math.sin(an)).add(d).normalize();
          limb(pts[2 + (i & 1)].clone(), out, len * 0.74, rad * 0.55, dep + 1);
        }
      } else {
        tips.push(pts[4].clone());
      }
    };

    for (let i = 0; i < 5; i++) {
      const an = (i / 5) * 6.283 + r() * 0.6;
      limb(V(0, 2.25 + r() * 0.9, 0), V(Math.cos(an), 0.65 + r() * 0.5, Math.sin(an)).normalize(), 2.2 + r() * 0.85, 0.21, 0);
    }

    const merged = geos.map(gg => gg.toNonIndexed());
    let total = 0;
    merged.forEach(m => (total += m.attributes.position.count));
    const pos = new Float32Array(total * 3);
    let o = 0;
    merged.forEach(m => {
      pos.set(m.attributes.position.array, o);
      o += m.attributes.position.array.length;
    });
    const bg = new THREE.BufferGeometry();
    bg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    bg.computeVertexNormals();
    g.add(new THREE.Mesh(bg, M.bark));

    const per = mobile ? 3 : 5;
    const inst = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), blossomMat, tips.length * per);
    const m4 = new THREE.Matrix4(),
      q = new THREE.Quaternion(),
      e = new THREE.Euler();
    let k = 0;
    tips.forEach(t => {
      for (let i = 0; i < per; i++) {
        const sc = 1.6 + r() * 1.45;
        e.set(r() * 3.14, r() * 6.28, r() * 3.14);
        q.setFromEuler(e);
        m4.compose(
          V(t.x + (r() - 0.5) * 1.85, t.y + (r() - 0.35) * 1.45, t.z + (r() - 0.5) * 1.85),
          q,
          V(sc, sc, sc)
        );
        inst.setMatrixAt(k++, m4);
      }
    });
    inst.frustumCulled = false;
    g.add(inst);
    CAN.push({g, s, x, z, y});
    return g;
  }

  // Balanced, natural botanical placement of Sakura trees — framing the pavilion, bridge banks & terraces WITHOUT blocking the pagoda, Diriyah towers, or skyline!
  [
    [-12.6, 5.8, 0.92, 1.3, 0],
    [13.2, 5.9, 0.98, 2.7, 0],
    [-20.8, 6.4, 1.15, 3.8, -0.08],
    [20.6, 6.8, 1.12, 4.9, -0.08],
    [-28.5, 4.2, 1.18, 5.4, -0.25],
    [28.8, 4.5, 1.16, 6.2, -0.25],
    [-21.4, -10.5, 1.35, 6.1, 0],
    [21.8, -10.2, 1.32, 7.2, 0],
    [-22.2, -19.2, 1.28, 8.4, 0],
    [22.5, -18.8, 1.25, 9.6, 0],
    // Graceful outer shoreline accents far to the sides so the bridge & reflection remain wide open
    [-23.5, 19.5, 1.18, 11.2, WATER_Y + 0.55],
    [24.2, 19.0, 1.18, 12.6, WATER_Y + 0.55],
  ].forEach(([x, z, s, sd, y]) => sakura(EXT, x, z, s, sd, y));

  // Graceful Saudi Date Palms rising beside the Najdi fortress towers and terraces
  const palmTrunkMat = S({color: 0x5d442d, roughness: 0.95});
  const palmFrondMat = S({color: 0x1c5932, roughness: 0.78, side: THREE.DoubleSide});
  function palm(x, z, h, seed, y = 0) {
    const r = rng(seed);
    const g = new THREE.Group();
    g.position.set(x, y, z);
    EXT.add(g);
    const bend = V((r() - 0.5) * 1.4, 0, (r() - 0.5) * 1.4);
    g.add(
      new THREE.Mesh(
        tube(
          [V(0, 0, 0), V(bend.x * 0.3, h * 0.35, bend.z * 0.3), V(bend.x * 0.7, h * 0.7, bend.z * 0.7), V(bend.x, h, bend.z)],
          0.32,
          0.18,
          8,
          7
        ),
        palmTrunkMat
      )
    );
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const len = 3.2 + r() * 0.9;
      g.add(
        new THREE.Mesh(
          tube(
            [
              V(bend.x, h, bend.z),
              V(bend.x + Math.cos(a) * len * 0.5, h + 1.05, bend.z + Math.sin(a) * len * 0.5),
              V(bend.x + Math.cos(a) * len, h - 0.35, bend.z + Math.sin(a) * len),
            ],
            0.075,
            0.015,
            5,
            4
          ),
          palmFrondMat
        )
      );
      const leaf = new THREE.Mesh(new THREE.PlaneGeometry(0.62, len), palmFrondMat);
      leaf.position.set(bend.x + Math.cos(a) * len * 0.5, h + 0.42, bend.z + Math.sin(a) * len * 0.5);
      leaf.rotation.set(-Math.PI / 2 + 0.34, 0, -a + Math.PI / 2);
      g.add(leaf);
    }
  }
  [
    [-23.5, -14.5, 11.5, 41, 0],
    [-27.0, -7.0, 9.8, 42, -0.3],
    [16.5, -24.0, 13.5, 43, 0],
    [25.5, -15.5, 12.0, 44, 0],
    [29.5, -9.5, 10.5, 45, -0.3],
    [35.5, -24.5, 11.5, 46, WATER_Y + 0.6],
  ].forEach(([x, z, h, sd, y]) => palm(x, z, h, sd, y));

  /* ===================== HIGH-REALISM ARCHITECTURAL RIYADH SKYLINE (RIGHT) & JAPANESE PAGODA (LEFT) ===================== */
  // Photorealistic high-res architectural glass curtain wall texture (sky reflection gradient + mechanical floors + varied office illumination)
  const winTex = ctex(
    512,
    1024,
    (g, w, h) => {
      const bg = g.createLinearGradient(0, 0, w, h);
      bg.addColorStop(0, '#0f2734');
      bg.addColorStop(0.45, '#1d4456');
      bg.addColorStop(0.8, '#2f5460');
      bg.addColorStop(1, '#1a2f3a');
      g.fillStyle = bg;
      g.fillRect(0, 0, w, h);
      const r = rng(21);
      // Realistic architectural spandrels, mechanical bands & varied warm/cool office floors
      for (let row = 0; row < 64; row++) {
        const y = row * 16;
        const isMech = row % 14 === 6;
        // Dark horizontal spandrel panel
        g.fillStyle = isMech ? 'rgba(6,16,22,0.85)' : 'rgba(8,22,30,0.62)';
        g.fillRect(0, y, w, isMech ? 12 : 5);
        if (isMech) {
          g.fillStyle = 'rgba(180,220,235,0.12)';
          g.fillRect(0, y + 12, w, 2);
          continue;
        }
        const floorLitProb = 0.18 + r() * 0.52;
        for (let col = 0; col < 16; col++) {
          const x = col * 32;
          // Glass pane reflection tint
          g.fillStyle = `rgba(145,205,222,${0.08 + r() * 0.1})`;
          g.fillRect(x + 2, y + 5, 28, 10);
          if (r() < floorLitProb) {
            const warm = r() < 0.62;
            const alpha = 0.35 + r() * 0.55;
            g.fillStyle = warm ? `rgba(255,216,158,${alpha})` : `rgba(195,236,245,${alpha * 0.85})`;
            g.fillRect(x + 3, y + 6, 26, 8);
            // Subtle ceiling light strip inside office
            g.fillStyle = `rgba(255,248,230,${alpha * 0.5})`;
            g.fillRect(x + 5, y + 6, 22, 2);
          }
        }
      }
      // Crisp brushed-aluminum vertical curtain wall mullions
      for (let x = 0; x < w; x += 32) {
        g.fillStyle = 'rgba(205,232,242,0.28)';
        g.fillRect(x, 0, 2, h);
        g.fillStyle = 'rgba(6,14,18,0.45)';
        g.fillRect(x + 2, 0, 1.5, h);
      }
    },
    [1, 2]
  );

  // Photorealistic Kingdom Centre champagne-silver reflective aluminum & glass curtain-wall facade
  const kingdomGlassTex = ctex(
    512,
    1024,
    (g, w, h) => {
      const bg = g.createLinearGradient(0, 0, w, h);
      bg.addColorStop(0, '#46687a');
      bg.addColorStop(0.28, '#7ca2b4');
      bg.addColorStop(0.5, '#b6ced8');
      bg.addColorStop(0.75, '#7c8f98');
      bg.addColorStop(1, '#394c56');
      g.fillStyle = bg;
      g.fillRect(0, 0, w, h);
      const r = rng(63);
      for (let row = 0; row < 72; row++) {
        const y = row * 14.2;
        g.fillStyle = 'rgba(22,38,48,0.34)';
        g.fillRect(0, y, w, 3.2);
        // Subtle architectural horizontal aluminum band
        g.fillStyle = 'rgba(240,250,255,0.22)';
        g.fillRect(0, y + 3.2, w, 1.2);
        for (let col = 0; col < 14; col++) {
          const x = col * 36.5;
          if (r() < 0.36) {
            const alpha = 0.28 + r() * 0.45;
            g.fillStyle = r() < 0.55 ? `rgba(255,228,178,${alpha})` : `rgba(218,244,255,${alpha})`;
            g.fillRect(x + 3, y + 5, 30, 8);
          }
        }
      }
      for (let x = 0; x < w; x += 36.5) {
        g.fillStyle = 'rgba(245,252,255,0.26)';
        g.fillRect(x, 0, 2, h);
      }
    },
    [1, 1]
  );

  const skyMatA = S({
    map: winTex,
    emissiveMap: winTex,
    emissive: 0xdff2f6,
    emissiveIntensity: 0.62,
    color: 0x7ca2b0,
    roughness: 0.18,
    metalness: 0.68,
  });
  const skyMatB = S({
    map: winTex,
    emissiveMap: winTex,
    emissive: 0xffe4be,
    emissiveIntensity: 0.55,
    color: 0x628492,
    roughness: 0.22,
    metalness: 0.58,
  });
  const silverFrameMat = S({
    color: 0xcfe2e8,
    emissive: 0x35505a,
    emissiveIntensity: 0.32,
    roughness: 0.18,
    metalness: 0.9,
  });
  const beaconMat = new THREE.MeshBasicMaterial({color: 0xffd58a, toneMapped: false});

  // 1) HIGH-DETAIL KINGDOM CENTRE TOWER (برج المملكة) — Sculpted parabolic silver-glass facade, illuminated arch soffit & glazed truss Sky Bridge!
  {
    const KG = new THREE.Group();
    KG.position.set(44, WATER_Y, -84);
    KG.scale.setScalar(0.76);
    EXT.add(KG);

    const sh = new THREE.Shape();
    sh.moveTo(-8.2, 0);
    sh.bezierCurveTo(-8.0, 25, -7.2, 52, -5.8, 76);
    sh.lineTo(-3.4, 76);
    sh.bezierCurveTo(-3.9, 59, -2.5, 47, 0, 47);
    sh.bezierCurveTo(2.5, 47, 3.9, 59, 3.4, 76);
    sh.lineTo(5.8, 76);
    sh.bezierCurveTo(7.2, 52, 8.0, 25, 8.2, 0);
    sh.closePath();

    const kgGeo = new THREE.ExtrudeGeometry(sh, {depth: 7.4, bevelEnabled: true, bevelThickness: 0.4, bevelSize: 0.3, bevelSegments: 3});
    kgGeo.translate(0, 0, -3.7);
    const kingdomMat = S({
      map: kingdomGlassTex,
      emissiveMap: kingdomGlassTex,
      emissive: 0xcbe8f0,
      emissiveIntensity: 0.45,
      color: 0xaec8d2,
      roughness: 0.16,
      metalness: 0.72,
    });
    add(kgGeo, kingdomMat, 0, 0, 0, KG);

    // Architectural glowing parabolic arch inner lining (front & back edges)
    [-3.9, 3.9].forEach(az => {
      const archPts = [];
      for (let i = 0; i <= 24; i++) {
        const u = i / 24;
        const ax = lerp(-3.55, 3.55, u);
        const ay = 47.4 + Math.pow((u - 0.5) * 2, 2) * 28.4;
        archPts.push(V(ax, ay, az));
      }
      KG.add(new THREE.Mesh(tube(archPts, 0.22, 0.22, 24, 8), new THREE.MeshBasicMaterial({color: 0xeaf8ff, toneMapped: false})));
    });

    // Detailed Sky Bridge (enclosed glazed steel truss walkway with top & bottom structural decks)
    add(box(10.6, 0.55, 4.6), silverFrameMat, 0, 75.8, 0, KG);
    add(box(10.6, 0.55, 4.6), silverFrameMat, 0, 73.6, 0, KG);
    add(box(10.2, 1.55, 4.1), new THREE.MeshStandardMaterial({color: 0xfff0d4, emissive: 0xffd59c, emissiveIntensity: 1.1, roughness: 0.1, metalness: 0.4}), 0, 74.7, 0, KG);
    for (let sx = -4.5; sx <= 4.5; sx += 1.5) {
      add(box(0.18, 2.2, 4.65), silverFrameMat, sx, 74.7, 0, KG);
    }
    [-1, 1].forEach(sd => {
      const edgePts = [V(sd * 8.25, 2, 3.9), V(sd * 7.6, 30, 3.9), V(sd * 6.6, 56, 3.9), V(sd * 5.8, 76, 3.9)];
      KG.add(new THREE.Mesh(tube(edgePts, 0.2, 0.14, 18, 8), silverFrameMat));
      add(new THREE.SphereGeometry(0.4, 10, 8), beaconMat, sd * 4.7, 76.6, 0, KG);
    });
    glow(0, 62, 5, 16, KG);
  }

  // 2) HIGH-DETAIL AL FAISALIAH TOWER (برج الفيصلية) — Glass pyramid with crisp diagonal ribs, faceted golden geodesic globe & illuminated spire!
  {
    const FG = new THREE.Group();
    FG.position.set(27, WATER_Y, -80);
    FG.scale.setScalar(0.84);
    EXT.add(FG);

    add(cyl(0.55, 4.5, 58, 4), skyMatB, 0, 29, 0, FG, 0, Math.PI / 4);
    for (let c = 0; c < 4; c++) {
      const a = (c / 4) * Math.PI * 2 + Math.PI / 4;
      const ribPts = [
        V(Math.cos(a) * 4.65, 0, Math.sin(a) * 4.65),
        V(Math.cos(a) * 3.3, 22, Math.sin(a) * 3.3),
        V(Math.cos(a) * 1.98, 42, Math.sin(a) * 1.98),
        V(Math.cos(a) * 0.72, 58.6, Math.sin(a) * 0.72),
      ];
      FG.add(new THREE.Mesh(tube(ribPts, 0.26, 0.14, 16, 8), silverFrameMat));
    }
    for (let y = 6; y <= 43; y += 5.2) {
      const rw = lerp(4.35, 1.38, y / 56);
      add(box(rw * 1.46, 0.22, rw * 1.46), silverFrameMat, 0, y, 0, FG);
    }
    // Faceted illuminated geodesic golden sphere ("The Globe") with fine gold wireframe
    add(
      new THREE.IcosahedronGeometry(3.45, 2),
      S({color: 0xffe0a0, emissive: 0xffab3d, emissiveIntensity: 1.25, roughness: 0.12, metalness: 0.45, flatShading: true}),
      0,
      46.5,
      0,
      FG
    );
    add(
      new THREE.IcosahedronGeometry(3.54, 2),
      new THREE.MeshBasicMaterial({color: 0xd4ae6a, wireframe: true, transparent: true, opacity: 0.75}),
      0,
      46.5,
      0,
      FG
    );
    add(cyl(0.08, 0.4, 16.5, 8), M.gold, 0, 66.2, 0, FG);
    add(new THREE.SphereGeometry(0.42, 10, 8), beaconMat, 0, 74.6, 0, FG);
    glow(0, 47, 4, 11, FG);
  }

  // 3) REALISTIC KAFD & MODERN RIYADH SKYLINE TOWERS
  {
    const modernTower = (tx, tz, w, h, style) => {
      const tg = new THREE.Group();
      tg.position.set(tx, WATER_Y, tz);
      EXT.add(tg);
      if (style === 'kafd') {
        // Crystalline KAFD faceted skyscraper with chamfered glass facets, rooftop crown & architectural light lines
        add(cyl(w * 0.56, w * 0.64, h, 8), skyMatA, 0, h / 2, 0, tg);
        add(cyl(w * 0.24, w * 0.56, h * 0.15, 8), silverFrameMat, 0, h + h * 0.075, 0, tg);
        add(cyl(w * 0.66, w * 0.66, 0.35, 8), silverFrameMat, 0, h * 0.45, 0, tg);
        add(cyl(w * 0.62, w * 0.62, 0.35, 8), silverFrameMat, 0, h * 0.78, 0, tg);
        for (let k = 0; k < 4; k++) {
          const a = (k / 4) * Math.PI * 2;
          add(box(0.18, h, 0.18), new THREE.MeshBasicMaterial({color: 0xc2f2f6, toneMapped: false}), Math.cos(a) * w * 0.61, h / 2, Math.sin(a) * w * 0.61, tg);
        }
        add(new THREE.SphereGeometry(0.35, 8, 8), beaconMat, 0, h + h * 0.16, 0, tg);
      } else if (style === 'stepped') {
        add(box(w, h * 0.68, w * 0.9), skyMatB, 0, h * 0.34, 0, tg);
        add(box(w * 0.78, h * 0.32, w * 0.74), skyMatA, 0, h * 0.84, 0, tg);
        add(box(w * 0.82, 0.45, w * 0.78), silverFrameMat, 0, h, 0, tg);
        add(box(w * 0.45, 2.2, w * 0.45), silverFrameMat, 0, h + 1.1, 0, tg);
        add(box(0.26, h * 0.96, 0.26), new THREE.MeshBasicMaterial({color: 0xffd99e, toneMapped: false}), 0, h * 0.48, w * 0.46, tg);
      } else {
        add(box(w, h, w * 0.85), skyMatA, 0, h / 2, 0, tg);
        add(box(w * 1.04, 0.45, w * 0.89), silverFrameMat, 0, h * 0.52, 0, tg);
        add(box(w * 1.04, 0.45, w * 0.89), silverFrameMat, 0, h * 0.8, 0, tg);
        add(box(w * 0.96, 1.4, w * 0.82), silverFrameMat, 0, h + 0.7, 0, tg);
        add(cyl(0.1, 0.2, 8.5, 6), silverFrameMat, 0, h + 5.2, 0, tg);
        add(new THREE.SphereGeometry(0.34, 8, 8), beaconMat, 0, h + 9.5, 0, tg);
      }
    };
    modernTower(59, -86, 8.4, 56, 'kafd');
    modernTower(37, -92, 7.2, 48, 'stepped');
    modernTower(70, -92, 7.6, 46, 'olaya');
    modernTower(16, -90, 6.8, 42, 'kafd');
    modernTower(52, -96, 6.6, 39, 'stepped');
    modernTower(79, -98, 6.4, 36, 'olaya');

    buildNajdiTower(34, -40, 3.8, 15.2, EXT, true);
    buildNajdiTower(43, -46, 3.5, 13.4, EXT, false);
  }

  // Far-left misty traditional Japanese Pagoda on a sakura headland (matching Image 1 top-left!)
  {
    const DP = new THREE.Group();
    DP.position.set(-50, WATER_Y, -74);
    EXT.add(DP);
    const hill = add(new THREE.SphereGeometry(22, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2), S({color: 0x0c2e25, roughness: 1}), 0, 0, 0, DP);
    hill.scale.y = 0.36;
    let py = 6.5;
    for (let i = 0; i < 4; i++) {
      const tw = 9.2 - i * 1.45;
      add(box(tw, 3.0, tw), M.woodDeep, 0, py + 1.5, 0, DP);
      add(box(tw * 0.72, 1.35, tw + 0.1), M.paperSoft, 0, py + 1.6, 0, DP);
      add(new THREE.ConeGeometry(tw * 1.02, 1.65, 4), M.roofTile, 0, py + 3.6, 0, DP, 0, Math.PI / 4);
      py += 3.9;
    }
    add(cyl(0.14, 0.2, 6.2, 8), M.gold, 0, py + 2.4, 0, DP);
  }

  // Exterior Warm Architectural Lights (lighting the bridge, facade, noren, terraces, Diriyah fortress & Riyadh skyline!)
  warmLight(0, 4.4, 5.2, 58, 22, 0xffb159, false);
  warmLight(-9.5, 4.0, 5.5, 34, 18, 0xffa850, false);
  warmLight(9.5, 4.0, 5.5, 34, 18, 0xffa850, false);
  warmLight(0, 2.8, 16.5, 30, 20, 0xffab52, false);
  warmLight(12.0, 15.0, -22.0, 95, 44, 0xffad52, false); // bright warm uplight on the Diriyah mud-brick towers!
  warmLight(21.0, 12.0, -14.0, 65, 32, 0xffa84c, false);
  warmLight(-21.0, 13.5, -10.5, 58, 30, 0xffa850, false); // lights the fused left pagoda & Najdi base!

  /* ===================== GRAND LUXURIOUS 3D RESTAURANT INTERIOR ===================== */
  const IN = new THREE.Group();
  scene.add(IN);

  // Polished reflective dark stone/wood floor + central grand golden inlaid circle
  const intFloor = add(new THREE.PlaneGeometry(W - 0.6, D - 0.6), M.floorInt, 0, 0.004, -D / 2, IN, -Math.PI / 2);
  intFloor.receiveShadow = !mobile;
  add(new THREE.RingGeometry(5.6, 5.82, 64), M.gold, 0, 0.008, -11.5, IN, -Math.PI / 2);
  add(new THREE.RingGeometry(8.8, 8.95, 64), M.roseGold, 0, 0.008, -11.5, IN, -Math.PI / 2);

  // Deep emerald ceiling soffit + grand traditional Japanese dark-timber exposed beam structure!
  add(new THREE.PlaneGeometry(W, D), M.emeraldDark, 0, H - 0.05, -D / 2, IN, Math.PI / 2);
  // Heavy transverse timber roof beams + longitudinal ridge purlins + glowing warm cove strips
  for (let i = 0; i <= 6; i++) {
    const bz = -1.2 - i * ((D - 2.4) / 6);
    add(box(W - 0.8, 0.42, 0.36), M.woodDeep, 0, H - 0.25, bz, IN);
    add(box(W - 1.2, 0.06, 0.08), M.gold, 0, H - 0.47, bz, IN);
  }
  [-11.5, -5.8, 0, 5.8, 11.5].forEach(bx => {
    add(box(0.32, 0.36, D - 0.8), M.woodDeep, bx, H - 0.28, -D / 2, IN);
  });
  // Coffered golden ceiling rings above the grand central dining hall
  [4.8, 3.1].forEach((r, idx) =>
    add(
      new THREE.TorusGeometry(r, 0.065, 8, 64),
      new THREE.MeshBasicMaterial({color: 0xffc882, toneMapped: false}),
      0,
      H - 0.42 - idx * 0.06,
      -11.5,
      IN,
      Math.PI / 2
    )
  );

  // Deep Emerald Interior Walls + Japanese Vertical Timber Kōshi Slats + Saudi Najdi Arch Niches!
  add(new THREE.PlaneGeometry(W - 0.6, H), M.emeraldWall, 0, H / 2, -D + 0.38, IN);
  // Inner front wall surface (flanking the doorway)
  add(new THREE.PlaneGeometry(sideW, H), M.emeraldWall, -(DW / 2 + sideW / 2), H / 2, -0.38, IN, 0, Math.PI);
  add(new THREE.PlaneGeometry(sideW, H), M.emeraldWall, DW / 2 + sideW / 2, H / 2, -0.38, IN, 0, Math.PI);

  // Vertical dark-timber Japanese slat screens (kōshi) on back wall & between side windows
  {
    const slat = new THREE.InstancedMesh(box(0.085, H - 0.5, 0.14), M.wood, 180);
    const m4 = new THREE.Matrix4();
    let sk = 0;
    for (let i = 0; i < 120; i++) {
      const sx = -W / 2 + 0.8 + (i * (W - 1.6)) / 120;
      if (Math.abs(sx) < 5.6) continue; // leave central Fuji mural clear
      m4.makeTranslation(sx, H / 2, -D + 0.48);
      slat.setMatrixAt(sk++, m4);
    }
    slat.count = sk;
    IN.add(slat);
  }

  /* ===================== SAUDI HERITAGE TEXTURES, FOCAL PAINTING & CURATED 3D ARTIFACTS ===================== */
  // Authentic Saudi Al-Sadu geometric woven textile texture
  const saduTex = ctex(
    512,
    256,
    (g, w, h) => {
      g.fillStyle = '#7d1c27';
      g.fillRect(0, 0, w, h);
      const bands = [
        [0, 24, '#1b1411'],
        [24, 14, '#efe2ca'],
        [38, 18, '#c89648'],
        [56, 36, '#7d1c27'],
        [92, 12, '#efe2ca'],
        [104, 48, '#1b1411'],
        [152, 12, '#efe2ca'],
        [164, 36, '#7d1c27'],
        [200, 18, '#c89648'],
        [218, 14, '#efe2ca'],
        [232, 24, '#1b1411'],
      ];
      bands.forEach(([y, bh, col]) => {
        g.fillStyle = col;
        g.fillRect(0, y, w, bh);
      });
      // Geometric Sadu diamond & triangular shajara motifs along central band
      for (let x = 0; x < w; x += 32) {
        g.fillStyle = '#efe2ca';
        g.beginPath();
        g.moveTo(x + 16, 108);
        g.lineTo(x + 30, 128);
        g.lineTo(x + 16, 148);
        g.lineTo(x + 2, 128);
        g.closePath();
        g.fill();
        g.fillStyle = '#8e1f2d';
        g.beginPath();
        g.moveTo(x + 16, 117);
        g.lineTo(x + 23, 128);
        g.lineTo(x + 16, 139);
        g.lineTo(x + 9, 128);
        g.closePath();
        g.fill();
        // Sawtooth triangles along top/bottom crimson bands
        g.fillStyle = '#d4a65a';
        g.beginPath();
        g.moveTo(x, 74);
        g.lineTo(x + 16, 58);
        g.lineTo(x + 32, 74);
        g.fill();
        g.beginPath();
        g.moveTo(x, 182);
        g.lineTo(x + 16, 198);
        g.lineTo(x + 32, 182);
        g.fill();
      }
    },
    [3, 1]
  );
  const saduMat = S({map: saduTex, roughness: 0.92, metalness: 0.02});

  // Authentic Carved & Painted Najdi Wooden Door Motif (نقش باب نجدي تقليدي)
  const najdiDoorTex = ctex(
    256,
    512,
    (g, w, h) => {
      g.fillStyle = '#4a2b17';
      g.fillRect(0, 0, w, h);
      // Vertical planks & dark framing
      g.strokeStyle = '#241208';
      g.lineWidth = 4;
      for (let x = 32; x < w; x += 32) {
        g.beginPath();
        g.moveTo(x, 0);
        g.lineTo(x, h);
        g.stroke();
      }
      // Painted Najdi crossbeams with red, turquoise, ochre & white geometric zigzags & medallions
      [70, 210, 350, 445].forEach(by => {
        g.fillStyle = '#8b212a';
        g.fillRect(10, by, w - 20, 46);
        g.fillStyle = '#1b6d66';
        g.fillRect(14, by + 6, w - 28, 34);
        g.fillStyle = '#e8c47a';
        for (let x = 22; x < w - 26; x += 24) {
          g.beginPath();
          g.moveTo(x, by + 36);
          g.lineTo(x + 12, by + 10);
          g.lineTo(x + 24, by + 36);
          g.fill();
        }
        // Brass decorative studs
        g.fillStyle = '#f2d490';
        for (let x = 28; x < w - 20; x += 44) {
          g.beginPath();
          g.arc(x, by + 23, 5, 0, 7);
          g.fill();
        }
      });
      // Central painted Najdi rosette medallion
      g.save();
      g.translate(w / 2, 140);
      for (let i = 0; i < 12; i++) {
        g.rotate((Math.PI * 2) / 12);
        g.fillStyle = i % 2 ? '#e5b864' : '#b8323e';
        g.beginPath();
        g.moveTo(0, 0);
        g.lineTo(10, -44);
        g.lineTo(-10, -44);
        g.closePath();
        g.fill();
      }
      g.fillStyle = '#144c44';
      g.beginPath();
      g.arc(0, 0, 16, 0, 7);
      g.fill();
      g.restore();
      g.strokeStyle = '#d4ae6a';
      g.lineWidth = 8;
      g.strokeRect(4, 4, w - 8, h - 8);
    },
    [1, 1]
  );
  const najdiDoorMat = S({map: najdiDoorTex, roughness: 0.65, metalness: 0.08});

  const terracottaMat = S({color: 0xb66a42, roughness: 0.78, metalness: 0.05});
  const copperMat = S({color: 0xc97b42, roughness: 0.28, metalness: 0.82});
  const gypsumMat = S({color: 0xe8dac2, emissive: 0x3b2a16, emissiveIntensity: 0.15, roughness: 0.88});

  // Helper: Sculpted Traditional Saudi Mabkhara (مبخرة نجدية تقليدية مع جمر وبخور)
  const incenseWisps = [];
  function buildMabkhara(x, y, z, scale = 1, parent = IN) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.scale.setScalar(scale);
    parent.add(g);
    // Stepped Najdi wood & brass base
    add(box(0.46, 0.1, 0.46), M.woodDeep, 0, 0.05, 0, g);
    add(box(0.36, 0.12, 0.36), M.woodDark, 0, 0.16, 0, g);
    // Tapered stem + upper inverted-pyramid incense bowl with brass stud trim
    add(cyl(0.11, 0.15, 0.26, 4), M.woodDeep, 0, 0.34, 0, g, 0, Math.PI / 4);
    add(cyl(0.34, 0.13, 0.34, 4), M.woodDark, 0, 0.62, 0, g, 0, Math.PI / 4);
    // Golden brass filigree rim & 4 corner finials
    add(box(0.5, 0.045, 0.5), M.gold, 0, 0.79, 0, g);
    [-0.23, 0.23].forEach(ox =>
      [-0.23, 0.23].forEach(oz => {
        add(new THREE.ConeGeometry(0.055, 0.14, 4), M.gold, ox, 0.88, oz, g, 0, Math.PI / 4);
      })
    );
    // Brass incense tray & glowing amber oud embers
    add(box(0.36, 0.04, 0.36), M.gold, 0, 0.81, 0, g);
    add(
      new THREE.SphereGeometry(0.11, 10, 8),
      S({color: 0xff7b2e, emissive: 0xff5a12, emissiveIntensity: 2.2, roughness: 0.9}),
      0,
      0.83,
      0,
      g
    );
    glow(0, 0.92, 0, 0.9, g);
    // Animated translucent rising oud smoke sprites
    for (let i = 0; i < 4; i++) {
      const sp = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: haloMat.map,
          color: 0xffe8cc,
          transparent: true,
          opacity: 0.26,
          depthWrite: false,
        })
      );
      sp.position.set(0, 1.0 + i * 0.28, 0);
      sp.scale.set(0.32 + i * 0.12, 0.32 + i * 0.12, 1);
      g.add(sp);
      incenseWisps.push({sp, phase: i * 1.55 + x});
    }
    return g;
  }

  // Helper: Sculpted Saudi Brass Rosewater Sprinkler (مرش ماء الورد) & Heritage Pottery Amphorae
  function buildRosewaterSprinkler(x, y, z, scale = 1, parent = IN) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.scale.setScalar(scale);
    parent.add(g);
    const pts = [
      [0, 0], [0.14, 0], [0.16, 0.04], [0.1, 0.1], [0.2, 0.24], [0.19, 0.34],
      [0.06, 0.48], [0.035, 0.72], [0.028, 0.95], [0.055, 1.02], [0.02, 1.08], [0, 1.09],
    ].map(([a, b]) => new THREE.Vector2(a, b));
    g.add(new THREE.Mesh(new THREE.LatheGeometry(pts, 20), M.gold));
    return g;
  }

  function buildHeritageUrn(x, y, z, scale = 1, mat = terracottaMat, parent = IN) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.scale.setScalar(scale);
    parent.add(g);
    const pts = [
      [0, 0], [0.16, 0], [0.22, 0.14], [0.3, 0.42], [0.26, 0.66],
      [0.14, 0.82], [0.17, 0.94], [0.14, 0.96], [0, 0.9],
    ].map(([a, b]) => new THREE.Vector2(a, b));
    g.add(new THREE.Mesh(new THREE.LatheGeometry(pts, 20), mat));
    add(new THREE.TorusGeometry(0.28, 0.015, 6, 24), M.gold, 0, 0.48, 0, g, Math.PI / 2);
    return g;
  }

  // Helper: Sculpted Saudi Pierced-Brass Floor Lantern (فانوس نحاسي نجدي مخرّم)
  function buildSaudiFloorLantern(x, y, z, scale = 1, parent = IN) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.scale.setScalar(scale);
    parent.add(g);
    add(cyl(0.32, 0.38, 0.18, 6), M.gold, 0, 0.09, 0, g);
    add(cyl(0.24, 0.24, 0.88, 6), M.paper, 0, 0.62, 0, g);
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * Math.PI * 2;
      add(box(0.04, 0.92, 0.04), M.gold, Math.cos(a) * 0.26, 0.62, Math.sin(a) * 0.26, g, 0, -a);
    }
    add(cyl(0.06, 0.3, 0.32, 6), M.gold, 0, 1.22, 0, g);
    add(new THREE.SphereGeometry(0.075, 10, 8), M.gold, 0, 1.43, 0, g);
    glow(0, 0.65, 0, 2.2 * scale, g);
    return g;
  }

  // ---- GRAND SAUDI DIRIYAH HERITAGE FOCAL PAINTING (replaces Fuji mural!) ----
  {
    const saudiMural = tex('assets/tex/saudi-mural.jpg');
    const MG = new THREE.Group();
    MG.position.set(0, 4.15, -D + 0.56);
    IN.add(MG);

    // Sculpted Najdi gypsum & gilded gallery backdrop border
    add(box(12.2, 6.9, 0.22), M.woodDeep, 0, 0, -0.08, MG);
    add(box(11.7, 6.45, 0.24), M.gold, 0, 0, -0.05, MG);
    add(box(11.4, 6.18, 0.26), M.emeraldDark, 0, 0, -0.02, MG);

    // Museum-grade Saudi Diriyah painting (At-Turaif oasis & desert dunes at golden twilight)
    add(
      new THREE.PlaneGeometry(11.0, 5.85),
      new THREE.MeshStandardMaterial({
        map: saudiMural,
        emissive: 0xffe8c8,
        emissiveMap: saudiMural,
        emissiveIntensity: 0.42,
        roughness: 0.55,
      }),
      0,
      0,
      0.13,
      MG
    );

    // Top Najdi gypsum triangular crest (جص نجدي) & warm museum picture-lamps illuminating the Saudi painting
    for (let k = -7; k <= 7; k++) {
      add(new THREE.ConeGeometry(0.24, 0.44, 3), gypsumMat, k * 0.78, 3.68, 0.08, MG);
    }
    [-3.4, 0, 3.4].forEach(lx => {
      add(cyl(0.04, 0.04, 0.6, 8), M.gold, lx, 3.25, 0.42, MG, Math.PI / 2);
      add(box(0.75, 0.1, 0.18), M.gold, lx, 3.25, 0.7, MG);
      glow(lx, 3.1, 0.65, 1.4, MG);
    });
  }

  // Two Ornate Pierced-Brass Saudi Floor Lanterns flanking the Saudi Heritage Painting
  buildSaudiFloorLantern(-6.8, 0, -D + 1.45, 1.05, IN);
  buildSaudiFloorLantern(6.8, 0, -D + 1.45, 1.05, IN);

  // Saudi Najdi architectural recessed warm-lit sandstone niches (*كمار / كوات نجدية*) displaying curated Saudi artifacts!
  [-12.2, 12.2].forEach((nx, sideIdx) => {
    const ng = new THREE.Group();
    ng.position.set(nx, 0, -D + 0.55);
    IN.add(ng);
    add(box(5.2, 7.2, 0.42), M.mudLit, 0, 3.6, 0, ng);
    add(box(3.8, 5.2, 0.46), M.emeraldDark, 0, 3.0, 0.04, ng);
    add(box(4.0, 0.14, 0.52), M.gold, 0, 5.65, 0.05, ng);
    // Backlit Najdi gypsum triangular geometric crest above each niche
    for (let k = -2; k <= 2; k++) {
      add(new THREE.ConeGeometry(0.3, 0.52, 3), M.paperSoft, k * 0.78, 6.35, 0.24, ng, 0, 0, Math.PI);
    }
    // Lower Najdi mud-plaster display shelf + curated Saudi heritage artifacts inside each niche!
    add(box(3.6, 0.95, 0.95), M.mudLit, 0, 0.48, 0.42, ng);
    add(box(3.7, 0.08, 1.0), M.gold, 0, 0.98, 0.42, ng);
    if (sideIdx === 0) {
      // Left Niche: Terracotta & copper Saudi heritage amphorae + golden rosewater sprinkler
      buildHeritageUrn(-1.0, 1.02, 0.45, 1.05, terracottaMat, ng);
      buildRosewaterSprinkler(0.0, 1.02, 0.45, 1.15, ng);
      buildHeritageUrn(1.05, 1.02, 0.45, 0.92, copperMat, ng);
    } else {
      // Right Niche: Carved Najdi Mabkhara + heritage urn + brass sprinkler
      buildHeritageUrn(-1.05, 1.02, 0.45, 0.95, copperMat, ng);
      buildMabkhara(0.0, 1.02, 0.45, 1.12, ng);
      buildRosewaterSprinkler(1.05, 1.02, 0.45, 1.08, ng);
    }
    // Traditional painted Najdi wood art panel accent mounted inside upper back of niche
    add(new THREE.PlaneGeometry(2.3, 2.7), najdiDoorMat, 0, 3.8, 0.28, ng);
    hangingLantern(0, 4.95, 0.55, 0.62, ng);
  });

  // ---- CURATED SAUDI ARTIFACT MUSEUM PEDESTALS FLANKING THE GRAND ENTRANCE WALKWAY ----
  // Ceremonial Woven Al-Sadu Carpet Runner welcoming guests from the doorway into the central dining medallion!
  add(box(3.56, 0.012, 7.72), M.gold, 0, 0.006, -4.1, IN);
  const runnerMat = S({map: saduTex, roughness: 0.9, metalness: 0.02, side: THREE.DoubleSide});
  add(new THREE.PlaneGeometry(3.26, 7.42), runnerMat, 0, 0.024, -4.1, IN, -Math.PI / 2, 0, 0);

  // Left Entrance Pedestal: Sculpted Najdi Mabkhara (مبخرة نجدية) with glowing embers & rising oud smoke!
  {
    const pg = new THREE.Group();
    pg.position.set(-4.6, 0, -5.8);
    IN.add(pg);
    add(box(1.15, 1.08, 1.15), M.mudLit, 0, 0.54, 0, pg);
    add(box(1.22, 0.08, 1.22), M.marbleG, 0, 1.12, 0, pg);
    add(box(1.26, 0.04, 1.26), M.gold, 0, 1.16, 0, pg);
    for (let k = -1; k <= 1; k++) {
      add(new THREE.ConeGeometry(0.14, 0.24, 3), M.paperSoft, k * 0.32, 0.72, 0.59, pg, 0, 0, Math.PI);
    }
    buildMabkhara(0, 1.18, 0, 1.38, pg);
  }

  // Right Entrance Pedestal: Monumental Ceremonial Golden Saudi Dallah & Finjan Coffee Tray (دلة وفناجيل سعودية)!
  {
    const pg = new THREE.Group();
    pg.position.set(4.6, 0, -5.8);
    IN.add(pg);
    add(box(1.15, 1.08, 1.15), M.mudLit, 0, 0.54, 0, pg);
    add(box(1.22, 0.08, 1.22), M.marbleG, 0, 1.12, 0, pg);
    add(box(1.26, 0.04, 1.26), M.gold, 0, 1.16, 0, pg);
    for (let k = -1; k <= 1; k++) {
      add(new THREE.ConeGeometry(0.14, 0.24, 3), M.paperSoft, k * 0.32, 0.72, 0.59, pg, 0, 0, Math.PI);
    }
    // Engraved circular brass tray (صينية نحاسية)
    add(cyl(0.48, 0.44, 0.035, 28), M.gold, 0, 1.2, 0, pg);
    // Monumental ceremonial brass Dallah (2.4x tabletop size)
    const bigDallah = new THREE.Group();
    bigDallah.position.set(-0.08, 1.22, -0.04);
    bigDallah.scale.setScalar(2.35);
    pg.add(bigDallah);
    const dpts = [
      [0, 0], [0.068, 0], [0.082, 0.04], [0.085, 0.11], [0.048, 0.17],
      [0.065, 0.23], [0.055, 0.26], [0.02, 0.32], [0.008, 0.37], [0, 0.38],
    ].map(([a, b]) => new THREE.Vector2(a, b));
    bigDallah.add(new THREE.Mesh(new THREE.LatheGeometry(dpts, 20), M.gold));
    bigDallah.add(new THREE.Mesh(tube([V(0.055, 0.16, 0), V(0.11, 0.22, 0), V(0.16, 0.27, 0)], 0.018, 0.006, 6, 6), M.gold));
    bigDallah.add(new THREE.Mesh(tube([V(-0.055, 0.23, 0), V(-0.115, 0.18, 0), V(-0.105, 0.09, 0), V(-0.072, 0.06, 0)], 0.009, 0.009, 8, 6), M.gold));
    // 4 Ceramic & gold Saudi coffee finjans arranged beside the Dallah
    [
      [0.24, 0.14], [0.16, 0.26], [0.3, -0.04], [0.22, -0.18],
    ].forEach(([fx, fz]) => {
      add(cyl(0.055, 0.038, 0.095, 14), M.ceramic, fx, 1.27, fz, pg);
      add(new THREE.TorusGeometry(0.055, 0.006, 6, 14), M.gold, fx, 1.315, fz, pg, Math.PI / 2);
    });
    glow(0, 1.8, 0, 1.6, pg);
  }

  // Painted Traditional Najdi Decorative Wooden Doors mounted on the inner front flanking walls
  [-9.5, 9.5].forEach(dx => {
    add(new THREE.PlaneGeometry(2.4, 4.4), najdiDoorMat, dx, 2.3, -0.42, IN, 0, Math.PI);
  });

  // Grand Hanging Drum Chandeliers & Traditional Japanese Silk Lanterns inside the hall
  function pendantDrum(x, y, z, r, h) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    IN.add(g);
    add(
      cyl(r, r, h, 36, true),
      S({
        color: 0xfff0d4,
        emissive: 0xffc67c,
        emissiveIntensity: 1.55,
        side: THREE.DoubleSide,
        roughness: 0.88,
      }),
      0,
      0,
      0,
      g
    );
    add(cyl(r + 0.02, r + 0.02, 0.07, 36), M.gold, 0, h / 2, 0, g);
    add(cyl(r + 0.02, r + 0.02, 0.07, 36), M.gold, 0, -h / 2, 0, g);
    // Vertical dark timber ribs around drum
    for (let k = 0; k < 12; k++) {
      const a = (k / 12) * Math.PI * 2;
      add(box(0.035, h, 0.04), M.woodDeep, Math.cos(a) * r, 0, Math.sin(a) * r, g, 0, -a);
    }
    const rodH = H - y - h / 2;
    add(cyl(0.022, 0.022, rodH, 6), M.ink, 0, h / 2 + rodH / 2, 0, g);
    add(
      new THREE.CircleGeometry(r * 0.96, 32),
      new THREE.MeshBasicMaterial({color: 0xffe4b6, toneMapped: false, side: THREE.DoubleSide}),
      0,
      -h / 2 - 0.038,
      0,
      g,
      Math.PI / 2
    );
    glow(0, -h / 2 - 0.25, 0, r * 3.1, g);
    return g;
  }
  pendantDrum(0, 5.9, -11.5, 1.85, 1.35);
  pendantDrum(-8.2, 6.2, -9.2, 1.05, 0.85);
  pendantDrum(8.2, 6.2, -9.2, 1.05, 0.85);
  pendantDrum(-9.5, 6.2, -17.2, 0.98, 0.82);
  pendantDrum(9.5, 6.2, -17.2, 0.98, 0.82);
  pendantDrum(0, 6.2, -19.2, 1.15, 0.9);

  // Hanging corner Japanese lanterns inside
  hangingLantern(-14.2, 5.2, -5.0, 0.85, IN);
  hangingLantern(14.2, 5.2, -5.0, 0.85, IN);
  hangingLantern(-14.2, 5.2, -14.0, 0.85, IN);
  hangingLantern(14.2, 5.2, -14.0, 0.85, IN);

  // Warm Interior Lighting Pools
  warmLight(0, 5.6, -11.5, 58, 22, 0xffbd72, true);
  warmLight(-8.5, 5.2, -9.5, 36, 16, 0xffb86b, true);
  warmLight(8.5, 5.2, -9.5, 36, 16, 0xffb86b, true);
  warmLight(-9.5, 5.2, -17.5, 32, 16, 0xffb86b, true);
  warmLight(9.5, 5.2, -17.5, 32, 16, 0xffb86b, true);
  warmLight(0, 5.2, -19.2, 40, 16, 0xffbd72, true);
  warmLight(0, 4.5, -3.5, 32, 14, 0xffbd72, true);

  // Grand Indoor Sakura Trees in Emerald-Marble & Brass Planters
  const indoorPlanter = (x, z, s) => {
    add(cyl(0.85 * s, 0.65 * s, 0.95 * s, 24), M.marbleG, x, 0.475 * s, z, IN);
    add(new THREE.TorusGeometry(0.85 * s, 0.04, 8, 32), M.gold, x, 0.94 * s, z, IN, Math.PI / 2);
    add(cyl(0.78 * s, 0.78 * s, 0.06 * s, 20), M.bark, x, 0.93 * s, z, IN);
  };
  indoorPlanter(-4.2, -5.8, 1.05);
  sakura(IN, -4.2, -5.8, 0.86, 5.5, 0.98);
  indoorPlanter(13.8, -11.5, 0.95);
  sakura(IN, 13.8, -11.5, 0.78, 8.9, 0.88);
  indoorPlanter(-13.8, -11.5, 0.95);
  sakura(IN, -13.8, -11.5, 0.78, 10.1, 0.88);

  // Curved Emerald-Velvet & Traditional Saudi Al-Sadu Royal Majlis Booth behind Rear Center Table!
  {
    const BG = new THREE.Group();
    BG.position.set(0, 0, -19.2);
    IN.add(BG);
    const segs = 14;
    const rOut = 3.8, rIn = 3.15;
    for (let i = 0; i < segs; i++) {
      const a = lerp(Math.PI * 0.68, Math.PI * 1.32, (i + 0.5) / segs);
      const segW = 0.58;
      // Emerald velvet backrest + authentic Saudi Al-Sadu woven back accent strip
      add(box(segW, 1.18, 0.24), M.emeraldVelvet, Math.sin(a) * rOut, 0.72, Math.cos(a) * rOut, BG, 0, a);
      add(box(segW * 0.94, 0.44, 0.05), saduMat, Math.sin(a) * (rOut - 0.13), 0.76, Math.cos(a) * (rOut - 0.13), BG, 0, a);
      add(box(segW, 0.06, 0.26), M.gold, Math.sin(a) * rOut, 1.33, Math.cos(a) * rOut, BG, 0, a);
      // Seat cushion segment
      add(box(segW * 0.95, 0.44, 0.68), M.emeraldVelvet2, Math.sin(a) * rIn, 0.24, Math.cos(a) * rIn, BG, 0, a);
    }
  }

  /* ===================== 6 LUXURIOUS INTERACTIVE ROUND DINING TABLES ===================== */
  const TABLES = [];
  const tableHitMeshes = [];

  // Miniature golden Saudi Dallah (coffee pot) for authentic Saudi-Japanese tabletop luxury (matching table.jpg!)
  function buildDallah(x, y, z, parent) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    parent.add(g);
    const pts = [
      [0, 0],
      [0.068, 0],
      [0.082, 0.04],
      [0.085, 0.11],
      [0.048, 0.17],
      [0.065, 0.23],
      [0.055, 0.26],
      [0.02, 0.32],
      [0.008, 0.37],
      [0, 0.38],
    ].map(([a, b]) => new THREE.Vector2(a, b));
    g.add(new THREE.Mesh(new THREE.LatheGeometry(pts, 18), M.gold));
    // Curved spout
    const spout = new THREE.Mesh(
      tube([V(0.055, 0.16, 0), V(0.11, 0.22, 0), V(0.16, 0.27, 0)], 0.018, 0.006, 6, 6),
      M.gold
    );
    g.add(spout);
    // Curved handle
    const handle = new THREE.Mesh(
      tube([V(-0.055, 0.23, 0), V(-0.115, 0.18, 0), V(-0.105, 0.09, 0), V(-0.072, 0.06, 0)], 0.009, 0.009, 8, 6),
      M.gold
    );
    g.add(handle);
    return g;
  }

  function chair(x, z, ang, parent) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    g.rotation.y = ang;
    parent.add(g);
    add(cyl(0.3, 0.28, 0.1, 20), M.emeraldVelvet2, 0, 0.48, 0, g);
    // Curved velvet backrest aligned cleanly on the outer side of the chair (+Z in chair local frame)
    add(
      cyl(0.32, 0.32, 0.52, 20, true, -1.1, 2.2),
      S({color: 0x0e3a2d, roughness: 0.92, side: THREE.DoubleSide}),
      0,
      0.79,
      0,
      g
    );
    // Matching top gold trim rail following the exact backrest arc
    add(cyl(0.33, 0.33, 0.032, 20, true, -1.1, 2.2), M.gold, 0, 1.055, 0, g);
    [
      [-0.18, -0.18],
      [0.18, -0.18],
      [-0.18, 0.18],
      [0.18, 0.18],
    ].forEach(([a, b]) => add(cyl(0.018, 0.013, 0.46, 6), M.gold, a, 0.23, b, g));
    shadowDisc(0, 0, 0.48, g);
    return g;
  }

  function plateSetting(x, z, y, r, parent, withNapkin = false, rotY = 0) {
    const pl = new THREE.Group();
    pl.position.set(x, y, z);
    pl.rotation.y = rotY;
    parent.add(pl);
    add(cyl(r, r * 0.64, 0.028, 28), M.ceramic, 0, 0.014, 0, pl);
    add(new THREE.TorusGeometry(r * 0.96, 0.008, 6, 32), M.gold, 0, 0.028, 0, pl, Math.PI / 2);
    add(cyl(r * 0.66, r * 0.66, 0.004, 24), S({color: 0xfffaf2, roughness: 0.14}), 0, 0.03, 0, pl);
    if (withNapkin) {
      add(box(0.15, 0.024, 0.095), M.napkin, 0, 0.044, 0, pl, 0, 0.2);
      add(new THREE.TorusGeometry(0.032, 0.007, 6, 14), M.gold, 0, 0.048, 0, pl, 0, Math.PI / 2 + 0.2);
      // Gold chopsticks on rest + crystal glass
      add(cyl(0.005, 0.004, 0.22, 6), M.gold, r + 0.06, 0.018, 0, pl, Math.PI / 2);
      add(cyl(0.005, 0.004, 0.22, 6), M.gold, r + 0.085, 0.018, 0, pl, Math.PI / 2);
      add(cyl(0.036, 0.028, 0.16, 12, true), M.glassCup, r + 0.06, 0.08, -0.13, pl);
    }
    return pl;
  }

  // Dish slot offsets on each round table (0: Main dish center-front, 1: Side dish left, 2: Drink right)
  const SLOT = [
    {x: 0.0, z: 0.46, r: 0.31, key: 'main'},
    {x: -0.62, z: -0.02, r: 0.23, key: 'side'},
    {x: 0.62, z: -0.02, r: 0.22, key: 'drink'},
  ];
  const slotPos = [];
  const plateHitMeshes = [];

  function createDiningTable(x, z, index, chairCount = 4) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    IN.add(g);

    const R = 1.24;
    // Fluted dark-wood pedestal base + brass collar
    add(cyl(0.17, 0.24, 0.76, 18), M.woodDeep, 0, 0.38, 0, g);
    add(cyl(0.62, 0.68, 0.06, 28), M.woodDeep, 0, 0.03, 0, g);
    add(new THREE.TorusGeometry(0.64, 0.022, 8, 32), M.gold, 0, 0.06, 0, g, Math.PI / 2);

    // Rich wooden apron + deep emerald-veined marble circular tabletop + gold bezel
    add(cyl(R + 0.04, R + 0.04, 0.055, 48), M.woodDark, 0, 0.75, 0, g);
    const topMesh = add(cyl(R, R, 0.048, 48), M.marbleG, 0, 0.785, 0, g);
    topMesh.receiveShadow = !mobile;
    add(new THREE.TorusGeometry(R + 0.02, 0.028, 8, 56), M.gold, 0, 0.802, 0, g, Math.PI / 2);
    shadowDisc(0, 0, 2.25, g);

    // Invisible generous hit-cylinder for smooth 3D raycast hover & click selection
    const hit = add(
      cyl(R + 0.45, R + 0.45, 1.25, 16),
      new THREE.MeshBasicMaterial({visible: false}),
      0,
      0.65,
      0,
      g
    );
    hit.userData.tableIndex = index;
    tableHitMeshes.push(hit);

    // Surrounding velvet dining chairs (keeping front-center view clean for the seated camera!)
    for (let i = 0; i < chairCount; i++) {
      const a = (i / chairCount) * Math.PI * 2 + Math.PI / 4;
      const cx = Math.sin(a) * 1.72;
      const cz = Math.cos(a) * 1.72;
      chair(cx, cz, a, g);
      // Decorative place settings on rear chairs
      const px = Math.sin(a) * 0.76;
      const pz = Math.cos(a) * 0.76;
      if (pz < 0.15) {
        plateSetting(px, pz, 0.808, 0.18, g, true, a);
      }
    }

    // Centerpiece: Sakura ceramic vase + pierced-brass candle lantern + Saudi golden Dallah!
    add(cyl(0.068, 0.095, 0.27, 16), M.ceramic, -0.14, 0.94, -0.26, g);
    for (let i = 0; i < 5; i++) {
      const tw = add(cyl(0.006, 0.01, 0.48, 5), M.bark, -0.14 + Math.sin(i) * 0.04, 1.2, -0.26 + Math.cos(i) * 0.04, g);
      tw.rotation.set(Math.cos(i * 2) * 0.38, 0, Math.sin(i * 2) * 0.38);
      add(new THREE.PlaneGeometry(0.24, 0.24), blossomMat, -0.14 + Math.sin(i * 2) * 0.16, 1.36 + Math.cos(i) * 0.06, -0.26 + Math.cos(i * 2) * 0.16, g, 0.2, i);
    }
    // Pierced-brass warm candle lantern
    add(cyl(0.075, 0.075, 0.16, 10), M.paper, 0.08, 0.89, -0.18, g);
    add(cyl(0.082, 0.082, 0.02, 10), M.gold, 0.08, 0.97, -0.18, g);
    add(cyl(0.082, 0.082, 0.02, 10), M.gold, 0.08, 0.815, -0.18, g);
    glow(0.08, 0.92, -0.18, 0.65, g);
    // Miniature Saudi brass dallah
    buildDallah(0.28, 0.81, -0.28, g);

    // 3 Interactive empty ceramic dish plates ready for guest orders (Main / Side / Drink)
    slotPos[index] = [];
    SLOT.forEach((s, si) => {
      plateSetting(s.x, s.z, 0.808, s.r, g, false, 0);
      slotPos[index][si] = V(x + s.x, 0.92, z + s.z);
      const phit = add(
        cyl(s.r + 0.08, s.r + 0.08, 0.22, 16),
        new THREE.MeshBasicMaterial({visible: false}),
        s.x,
        0.88,
        s.z,
        g
      );
      phit.userData = {tableIndex: index, slotIndex: si};
      plateHitMeshes.push(phit);
    });

    // Golden floor halo & subtle tabletop rim highlight for interactive table selection
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xffd58a,
      transparent: true,
      opacity: 0,
      toneMapped: false,
    });
    const ring = add(new THREE.TorusGeometry(2.05, 0.032, 8, 64), ringMat, x, 0.026, z, IN, Math.PI / 2);

    const haloTopMat = new THREE.MeshBasicMaterial({
      color: 0xffe4a8,
      transparent: true,
      opacity: 0,
      toneMapped: false,
    });
    const haloTop = add(new THREE.TorusGeometry(R + 0.08, 0.022, 8, 56), haloTopMat, x, 0.82, z, IN, Math.PI / 2);

    TABLES.push({g, x, z, ring, haloTop, hover: 0});
  }

  // 6 spacious, individually selectable tables across the grand hall!
  const TABLE_COORDS = [
    [-7.4, -9.2, 4],
    [0.0, -11.5, 6],
    [7.4, -9.2, 4],
    [-9.5, -17.2, 4],
    [0.0, -19.2, 4],
    [9.5, -17.2, 4],
  ];
  TABLE_COORDS.forEach(([tx, tz, chairs], i) => createDiningTable(tx, tz, i, chairs));

  /* ===================== PHOTO-INTEGRATED 3D DISHES ON PLATES ===================== */
  const dishTextures = {};
  const getDishTex = url => {
    if (!dishTextures[url]) {
      const t = TL.load(url);
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 8;
      dishTextures[url] = t;
    }
    return dishTextures[url];
  };

  // Sculpted glazed ceramic dish presentation showing the ACTUAL dish photograph seamlessly integrated in 3D + glass cloche dome!
  function buildPhotoDish(kind, imgUrl, slotRadius) {
    const g = new THREE.Group();
    const R = slotRadius;

    // Sculpted raised ceramic platter rim
    const rimPts = [
      [0, 0],
      [R * 0.62, 0],
      [R * 0.94, 0.028],
      [R * 1.02, 0.048],
      [R * 0.96, 0.052],
      [R * 0.84, 0.024],
      [0, 0.02],
    ].map(([a, b]) => new THREE.Vector2(a, b));
    g.add(new THREE.Mesh(new THREE.LatheGeometry(rimPts, 36), M.ceramic));
    add(new THREE.TorusGeometry(R * 0.99, 0.008, 6, 36), M.gold, 0, 0.05, 0, g, Math.PI / 2);

    // Subtle dome-shaped circular food medallion mapped with the real dish photograph so it sits physically inside the ceramic plate!
    const dishPhotoMat = new THREE.MeshStandardMaterial({
      map: getDishTex(imgUrl),
      roughness: 0.32,
      metalness: 0.04,
      emissive: 0x261810,
      emissiveIntensity: 0.2,
    });
    const foodDisc = add(new THREE.CircleGeometry(R * 0.86, 36), dishPhotoMat, 0, 0.038, 0, g, -Math.PI / 2);
    foodDisc.receiveShadow = !mobile;

    // For drinks slot, add a delicate translucent crystal glass ring rim resting beside the photo coaster for 3D depth!
    if (kind === 'drink') {
      const cup = new THREE.Group();
      cup.position.set(R * 0.56, 0.03, -R * 0.42);
      add(cyl(0.068, 0.052, 0.16, 18, true), M.glassCup, 0, 0.08, 0, cup);
      add(cyl(0.062, 0.048, 0.115, 18), S({color: 0xf0a6b8, roughness: 0.22, transparent: true, opacity: 0.85}), 0, 0.062, 0, cup);
      add(new THREE.TorusGeometry(0.068, 0.004, 6, 18), M.gold, 0, 0.16, 0, cup, Math.PI / 2);
      g.add(cup);
    }

    // Animated translucent glass cloche dome with gold knob (lifts smoothly on dish detail inspect!)
    const dm = new THREE.Group();
    g.add(dm);
    const dmat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0,
      roughness: 0.05,
      metalness: 0.16,
      emissive: 0x2a3836,
      emissiveIntensity: 0.22,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const shell = new THREE.Mesh(
      new THREE.SphereGeometry(R * 1.04, 28, 16, 0, Math.PI * 2, 0, Math.PI / 2),
      dmat
    );
    shell.scale.y = 0.92;
    dm.add(shell);
    const rg = new THREE.Mesh(new THREE.TorusGeometry(R * 1.04, 0.011, 8, 36), M.gold);
    rg.rotation.x = Math.PI / 2;
    dm.add(rg);
    const kn = new THREE.Mesh(new THREE.SphereGeometry(0.025, 10, 8), M.gold);
    kn.position.y = R * 0.97;
    dm.add(kn);

    g.userData = {dm, dmat, foodMat: dishPhotoMat, url: imgUrl, t: 0, lift: 0, liftT: 0};
    return g;
  }

  const discs = {};
  function dishFor(ti, si, url) {
    const T = TABLES[ti];
    const s = SLOT[si];
    const g = buildPhotoDish(s.key, url, s.r);
    g.position.set(T.x + s.x, 0.812, T.z + s.z);
    g.visible = false;
    IN.add(g);
    return g;
  }

  /* ===================== 3D HANGING ALLERGEN LANTERNS ABOVE TABLE PLATES ===================== */
  // Matches the user's "فانوس الحساسية" concept: 3 glowing Japanese oval paper lanterns floating above the
  // seated table's 3 plates that smoothly dim/extinguish with real light falloff when an avoided allergen is selected!
  const plateLanternsGrp = new THREE.Group();
  plateLanternsGrp.visible = false;
  IN.add(plateLanternsGrp);

  const plateLanterns = SLOT.map((s, si) => {
    const g = new THREE.Group();
    g.position.set(s.x, 1.82, s.z);
    plateLanternsGrp.add(g);
    // Thin golden cord rising upward
    add(cyl(0.005, 0.005, 1.1, 6), M.gold, 0, 0.68, 0, g);
    // Dark wooden top & bottom caps
    add(cyl(0.062, 0.062, 0.032, 16), M.woodDeep, 0, 0.135, 0, g);
    add(cyl(0.062, 0.062, 0.032, 16), M.woodDeep, 0, -0.135, 0, g);
    // Oval ribbed Japanese paper lantern body
    const pMat = S({
      color: 0xffdf9e,
      emissive: 0xffb347,
      emissiveIntensity: 1.65,
      roughness: 0.85,
    });
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.115, 20, 14), pMat);
    body.scale.set(0.88, 1.15, 0.88);
    g.add(body);
    // Horizontal delicate dark ribs
    [-0.055, 0, 0.055].forEach(ry => {
      const rr = Math.sqrt(Math.max(0.001, 1 - (ry / 0.13) ** 2)) * 0.102;
      add(new THREE.TorusGeometry(rr, 0.004, 6, 20), M.woodDeep, 0, ry, 0, g, Math.PI / 2);
    });
    // Burgundy tassels hanging below
    [-0.02, 0, 0.02].forEach(ox => add(cyl(0.004, 0.003, 0.08, 4), M.burg, ox, -0.19, 0, g));
    // Soft additive warm glow sprite
    const hMat = haloMat.clone();
    const sp = new THREE.Sprite(hMat);
    sp.scale.set(0.68, 0.68, 0.68);
    g.add(sp);
    return {g, pMat, hMat, sp, state: 'on', val: 1, target: 1, phase: si * 1.9};
  });

  /* ===================== ABUNDANT FLOATING PINK SAKURA PETALS OUTSIDE & INSIDE ===================== */
  const petalTex = ctex(64, 64, g => {
    const gr = g.createRadialGradient(32, 42, 2, 32, 32, 32);
    gr.addColorStop(0, '#fff0f6');
    gr.addColorStop(0.55, '#fbbad0');
    gr.addColorStop(1, '#e87ca4');
    g.fillStyle = gr;
    g.beginPath();
    g.moveTo(32, 60);
    g.bezierCurveTo(60, 40, 52, 10, 34, 4);
    g.lineTo(32, 14);
    g.lineTo(30, 4);
    g.bezierCurveTo(12, 10, 4, 40, 32, 60);
    g.fill();
  });

  const NP = mobile ? 55 : 110;
  const pet = new THREE.InstancedMesh(
    new THREE.PlaneGeometry(0.18, 0.18),
    new THREE.MeshBasicMaterial({
      map: petalTex,
      alphaTest: 0.26,
      side: THREE.DoubleSide,
      fog: false,
      toneMapped: false,
    }),
    NP
  );
  pet.frustumCulled = false;
  scene.add(pet);

  const PT = Array.from({length: NP}, () => ({}));
  const spawnPetal = (p, first, idx) => {
    // Gentle, sparse drifting cherry blossoms around trees and bridge
    if (idx % 3 !== 0) {
      p.x = (Math.random() - 0.5) * 64;
      p.z = -12 + Math.random() * 58;
      p.y = first ? Math.random() * 20 : 12 + Math.random() * 10;
      p.sc = 0.65 + Math.random() * 0.7;
    } else {
      const c = CAN[(Math.random() * CAN.length) | 0];
      p.x = c.x + (Math.random() - 0.5) * 10;
      p.z = c.z + (Math.random() - 0.5) * 10;
      p.y = first ? Math.random() * 10 : c.y + 3.5 + Math.random() * 5;
      p.sc = 0.5 + Math.random() * 0.55;
    }
    p.vy = 0.35 + Math.random() * 0.5;
    p.vx = 0.2 + Math.random() * 0.28;
    p.ph = Math.random() * 6.28;
    p.r = Math.random() * 6.28;
  };
  PT.forEach((p, i) => spawnPetal(p, true, i));
  const pq = new THREE.Quaternion(),
    pe = new THREE.Euler(),
    pm = new THREE.Matrix4();

  /* ===================== CINEMATIC CAMERA RIG & 4-PHASE ENTRANCE ===================== */
  const portrait = () => innerWidth / innerHeight < 0.82;

  const VIEWS = {
    // MUCH WIDER & HIGHER elevated aerial shot showing the ENTIRE compound, lake, red bridge, terraces, pagoda, Diriyah fortress & full crystal-clear Riyadh towers (including Kingdom Centre skybridge & Al Faisaliah spire)!
    hero: () => {
      const asp = innerWidth / innerHeight;
      const fov = asp < 0.85 ? 62 : asp < 1.2 ? 55 : 52;
      const distBoost = asp < 0.85 ? 18.0 : asp < 1.2 ? 9.0 : 0;
      return {
        pos: V(-4.0, 24.5 + distBoost * 0.38, 66.0 + distBoost),
        look: V(6.5, 11.5, -20.0),
        fov,
        off: 0,
        offX: 0,
      };
    },
    // Phase 1: Descending smoothly toward the curved bridge while keeping the whole architecture & towers framed
    approach: () => ({
      pos: V(0, 6.2, 26.5),
      look: V(0, 3.6, -2.5),
      fov: portrait() ? 56 : 48,
      off: 0,
      offX: 0,
    }),
    // Phase 2: Arriving directly in front of the Japanese sliding entrance doors & Sakura Al Arab noren banner — welcome prompt appears here!
    door: () => ({
      pos: V(0, 2.45, 7.8),
      look: V(0, 2.8, -1.5),
      fov: portrait() ? 58 : 50,
      off: 0,
      offX: 0,
    }),
    // Phase 3b: Gliding smoothly through the newly opened sliding doors straight toward the Saudi Diriyah painting & artifacts
    threshold: () => ({
      pos: V(0, 2.35, -0.4),
      look: V(0, 2.4, -14.5),
      fov: portrait() ? 64 : 56,
      off: 0,
      offX: 0,
    }),
    // Phase 4: Wide panoramic interior view revealing the grand hall, Saudi heritage mural, artifacts & all 6 selectable round tables
    hall: () => ({
      pos: V(0, 3.85, -1.8),
      look: V(0, 1.8, -15.2),
      fov: portrait() ? 70 : 60,
      off: 0,
      offX: 0,
    }),
    // Seated dining perspective — centered cleanly until user clicks a plate to slide open the side menu!
    table: i => {
      const T = TABLES[i] || TABLES[0];
      const p = portrait();
      const rtl = document.documentElement.dir === 'rtl';
      const deskShift = menuShiftActive && !p && innerWidth >= 900 ? (rtl ? -0.18 : 0.18) : 0;
      return {
        pos: V(T.x, 2.15 + (p ? 0.35 : 0), T.z + (p ? 3.2 : 2.8)),
        look: V(T.x, 0.85, T.z + 0.08),
        fov: p ? 56 : 46,
        off: menuShiftActive && p ? 0.22 : 0,
        offX: deskShift,
      };
    },
  };

  const cam = {pos: V(-3.5, 22.5, 62.0), look: V(5.5, 7.5, -18.0), fov: 50, off: 0, offX: 0};
  let view = 'hero';
  let tw = null;
  let hallRevealT = 0;
  let heroGlideT = 0;

  const initV = VIEWS.hero();
  Object.assign(cam, {
    pos: initV.pos.clone(),
    look: initV.look.clone(),
    fov: initV.fov,
    off: initV.off,
    offX: initV.offX || 0,
  });

  function fly(name, dur = 2.0, arg) {
    return new Promise(res => {
      const to = VIEWS[name](arg);
      const p0 = cam.pos.clone();
      const l0 = cam.look.clone();
      const f0 = cam.fov;
      const o0 = cam.off;
      const ox0 = cam.offX;
      const t0 = performance.now();
      view = name;
      if (name === 'hall') {
        yaw = 0;
        yawT = 0;
        pitch = 0;
        pitchT = 0;
        hallRevealT = 0;
      }
      tw = {
        step: () => {
          const k = clamp((performance.now() - t0) / (dur * 1000), 0, 1);
          const e = ease(k);
          cam.pos.lerpVectors(p0, to.pos, e);
          cam.look.lerpVectors(l0, to.look, e);
          cam.fov = lerp(f0, to.fov, e);
          cam.off = lerp(o0, to.off, e);
          cam.offX = lerp(ox0, to.offX || 0, e);
          if (k >= 1) {
            tw = null;
            res();
          }
        },
      };
    });
  }

  function setDoors(open, dur = 1.35) {
    return new Promise(res => {
      const start = doorOpen;
      const end = open ? 1 : 0;
      doorTarget = end;
      const t0 = performance.now();
      const stepDoor = () => {
        const k = clamp((performance.now() - t0) / (dur * 1000), 0, 1);
        doorOpen = lerp(start, end, ease(k));
        if (k < 1) requestAnimationFrame(stepDoor);
        else res();
      };
      requestAnimationFrame(stepDoor);
    });
  }

  /* ===================== INTERACTIVE EXTERIOR ORBIT, DOOR CLICK, INTERIOR PAN & PLATE CLICK ===================== */
  const raycaster = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  let drag = null;
  let dragged = false;
  let yaw = 0,
    yawT = 0,
    pitch = 0,
    pitchT = 0;
  // User-controlled exterior orbit state around the restaurant building
  const extTarget = V(2.0, 8.5, -10.0);
  let extAz = -0.06,
    extAzT = -0.06;
  let extEl = 0.24,
    extElT = 0.24;
  let extDist = portrait() ? 86 : 74,
    extDistT = portrait() ? 86 : 74;
  let px = 0,
    py = 0;
  let hoveredTable = -1;
  let hoveredDoor = false;
  let highlightOn = false;
  let menuShiftActive = false;

  function setRay(clientX, clientY) {
    ndc.set((clientX / innerWidth) * 2 - 1, -(clientY / innerHeight) * 2 + 1);
    raycaster.setFromCamera(ndc, camera);
  }

  function hitTableAt(clientX, clientY) {
    if (view !== 'hall' || !highlightOn) return -1;
    setRay(clientX, clientY);
    const hits = raycaster.intersectObjects(tableHitMeshes, false);
    if (hits.length) return hits[0].object.userData.tableIndex;
    return -1;
  }

  function hitDoorAt(clientX, clientY) {
    if (view !== 'hero' || tw) return false;
    setRay(clientX, clientY);
    return raycaster.intersectObject(doorHitMesh, false).length > 0;
  }

  function hitPlateAt(clientX, clientY) {
    if (view !== 'table' || tw) return -1;
    setRay(clientX, clientY);
    const hits = raycaster.intersectObjects(plateHitMeshes, false);
    for (const h of hits) {
      if (h.object.userData.tableIndex === activeTable) return h.object.userData.slotIndex;
    }
    return -1;
  }

  // Smooth mouse wheel zoom on exterior view
  canvas.addEventListener(
    'wheel',
    e => {
      if (view === 'hero' && !tw) {
        e.preventDefault();
        extDistT = clamp(extDistT + e.deltaY * 0.05, 22, 108);
      }
    },
    {passive: false}
  );

  // Two-finger pinch zoom on mobile exterior view
  let pinchDist0 = 0,
    pinchExt0 = 74;
  canvas.addEventListener(
    'touchstart',
    e => {
      if (view === 'hero' && e.touches.length === 2) {
        pinchDist0 = Math.hypot(
          e.touches[0].clientX - e.touches[1].clientX,
          e.touches[0].clientY - e.touches[1].clientY
        );
        pinchExt0 = extDistT;
      }
    },
    {passive: true}
  );
  canvas.addEventListener(
    'touchmove',
    e => {
      if (view === 'hero' && e.touches.length === 2 && pinchDist0 > 0) {
        const d = Math.hypot(
          e.touches[0].clientX - e.touches[1].clientX,
          e.touches[0].clientY - e.touches[1].clientY
        );
        extDistT = clamp(pinchExt0 * (pinchDist0 / Math.max(10, d)), 24, 112);
      }
    },
    {passive: true}
  );

  canvas.addEventListener('pointerdown', e => {
    if (view === 'hero' && !tw) {
      drag = {mode: 'ext', x: e.clientX, y: e.clientY, az0: extAzT, el0: extElT};
      dragged = false;
    } else if (view === 'hall') {
      drag = {mode: 'hall', x: e.clientX, y: e.clientY, yaw0: yawT, pitch0: pitchT};
      dragged = false;
    } else if (view === 'table' && !tw) {
      drag = {mode: 'table', x: e.clientX, y: e.clientY};
      dragged = false;
    }
  });

  addEventListener('pointerup', e => {
    if (drag && !dragged) {
      if (drag.mode === 'ext' && hitDoorAt(e.clientX, e.clientY)) {
        if (typeof opts.onClickDoor === 'function') opts.onClickDoor();
      } else if (drag.mode === 'hall' && highlightOn) {
        const hit = hitTableAt(e.clientX, e.clientY);
        if (hit >= 0 && typeof opts.onSelectTable === 'function') {
          opts.onSelectTable(hit);
        }
      } else if (drag.mode === 'table') {
        const pHit = hitPlateAt(e.clientX, e.clientY);
        if (pHit >= 0 && typeof opts.onClickPlate === 'function') {
          opts.onClickPlate(pHit);
        }
      }
    }
    drag = null;
  });

  addEventListener('pointermove', e => {
    px = (e.clientX / innerWidth) * 2 - 1;
    py = (e.clientY / innerHeight) * 2 - 1;
    if (drag) {
      const dx = e.clientX - drag.x;
      const dy = e.clientY - drag.y;
      if (Math.hypot(dx, dy) > 7) dragged = true;
      if (drag.mode === 'ext') {
        extAzT = clamp(drag.az0 - (dx / innerWidth) * 2.5, -1.25, 1.25);
        extElT = clamp(drag.el0 + (dy / innerHeight) * 1.1, 0.06, 0.68);
      } else if (drag.mode === 'hall') {
        yawT = clamp(drag.yaw0 + (dx / innerWidth) * 1.9, -0.78, 0.78);
        pitchT = clamp(drag.pitch0 + (dy / innerHeight) * 0.45, -0.18, 0.22);
      }
    }
    if (view === 'hero' && !tw) {
      const hd = hitDoorAt(e.clientX, e.clientY);
      hoveredDoor = hd;
      canvas.style.cursor = hd ? 'pointer' : drag ? 'grabbing' : 'grab';
    } else if (view === 'hall' && highlightOn) {
      const h = hitTableAt(e.clientX, e.clientY);
      if (h !== hoveredTable) {
        hoveredTable = h;
        canvas.style.cursor = h >= 0 ? 'pointer' : 'grab';
        if (typeof opts.onHoverTable === 'function') opts.onHoverTable(h);
      }
    } else if (view === 'table' && !tw) {
      const ph = hitPlateAt(e.clientX, e.clientY);
      canvas.style.cursor = ph >= 0 ? 'pointer' : '';
    } else if (hoveredTable !== -1 || hoveredDoor) {
      hoveredTable = -1;
      hoveredDoor = false;
      canvas.style.cursor = '';
      if (typeof opts.onHoverTable === 'function') opts.onHoverTable(-1);
    }
  });

  function resize() {
    const w = innerWidth,
      h = innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    if (view === 'hero' && !tw) {
      const hv = VIEWS.hero();
      cam.pos.copy(hv.pos);
      cam.look.copy(hv.look);
      cam.fov = hv.fov;
    }
  }
  resize();
  addEventListener('resize', resize);

  /* ===================== PUBLIC API ===================== */
  const tmp = V(0, 0, 0);
  let t = 0,
    last = performance.now(),
    activeTable = 0;

  const api = {
    fly,
    setDoors,
    get view() {
      return view;
    },
    get doorOpen() {
      return doorOpen;
    },
    get hoveredTable() {
      return hoveredTable;
    },
    tables: TABLES,
    // Triggered ONLY when user clicks the entrance door: smoothly glide from current exterior camera angle to the door!
    async approachDoor() {
      // Sync cam.pos to current live user-orbited camera position so there's ZERO jump!
      cam.pos.copy(camera.position);
      cam.look.copy(extTarget);
      await fly('approach', 1.9);
      await fly('door', 1.6);
    },
    // Allow returning from the door back to free exterior exploration
    async backToExterior() {
      await fly('hero', 1.6);
    },
    // Step 2 (When user clicks "ادخل" at the door): Physically slide open the doors & glide inside to panoramic hall!
    async openAndEnter() {
      const doorPromise = setDoors(true, 1.35);
      await new Promise(r => setTimeout(r, 480));
      const threshPromise = fly('threshold', 1.45);
      await Promise.all([doorPromise, threshPromise]);
      await fly('hall', 2.0);
    },
    async enterSequence() {
      await api.openAndEnter();
    },
    doorPoint() {
      return V(0, 2.55, 1.5);
    },
    setMenuOpen(open) {
      menuShiftActive = !!open;
      if (view === 'table' && !tw) {
        const p = portrait();
        const rtl = document.documentElement.dir === 'rtl';
        const targetOffX = menuShiftActive && !p && innerWidth >= 900 ? (rtl ? -0.18 : 0.18) : 0;
        const targetOffY = menuShiftActive && p ? 0.22 : 0;
        cam.off = targetOffY;
        cam.offX = targetOffX;
      }
    },
    project(v) {
      tmp.copy(v).project(camera);
      return {
        x: (tmp.x * 0.5 + 0.5) * innerWidth,
        y: (-tmp.y * 0.5 + 0.5) * innerHeight,
        vis: tmp.z < 1 && tmp.z > -1,
      };
    },
    tablePoint(i) {
      const T = TABLES[i];
      return V(T.x, 1.32, T.z);
    },
    slotPoint(ti, si) {
      return slotPos[ti][si];
    },
    highlight(on) {
      highlightOn = on;
      if (!on) {
        hoveredTable = -1;
        canvas.style.cursor = '';
      }
    },
    setDish(ti, si, url, qty) {
      const k = ti + '_' + si;
      let d = discs[k];
      if (!d && qty > 0 && url) d = discs[k] = dishFor(ti, si, url);
      if (!d) return;
      if (qty > 0 && url && d.userData.url !== url) {
        d.userData.foodMat.map = getDishTex(url);
        d.userData.foodMat.needsUpdate = true;
        d.userData.url = url;
        d.userData.t = 0;
      }
      if (qty > 0 && !d.visible) {
        d.visible = true;
        d.userData.t = 0;
        d.scale.setScalar(0.01);
      }
      if (qty <= 0) d.visible = false;
    },
    liftDome(ti, si, up) {
      const d = discs[ti + '_' + si];
      if (d) d.userData.liftT = up ? 1 : 0;
    },
    sit(i) {
      activeTable = i;
      highlightOn = false;
      hoveredTable = -1;
      canvas.style.cursor = '';
      const T = TABLES[i] || TABLES[0];
      plateLanternsGrp.position.set(T.x, 0, T.z);
      plateLanternsGrp.visible = true;
      return fly('table', 2.0, i);
    },
    // Real-time 3D allergen lantern dimming above the 3 table plates ('on' | 'warn' | 'off')
    setLanternStates(states = ['on', 'on', 'on']) {
      plateLanterns.forEach((L, i) => {
        const st = states[i] || 'on';
        L.state = st;
        L.target = st === 'off' ? 0.0 : st === 'warn' ? 0.45 : 1.0;
      });
    },
    syncLayout() {
      if (view === 'table' && !tw) {
        const tv = VIEWS.table(activeTable);
        cam.off = tv.off;
        cam.offX = tv.offX || 0;
      }
    },
    backToHall() {
      plateLanternsGrp.visible = false;
      return fly('hall', 1.8).then(() => {
        highlightOn = true;
      });
    },
    frame() {
      const now = performance.now();
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      t += dt;
      waterUniforms.uTime.value = t;

      if (tw) tw.step();

      // Animate physical sliding doors into their wall pockets
      const slideDist = doorOpen * (DW * 0.49);
      doorL.position.x = -DW / 4 - slideDist;
      doorR.position.x = DW / 4 + slideDist;

      // Smooth exterior <-> interior lighting & fog transition based on camera Z
      const insideMix = clamp((-camera.position.z + 1.2) / 6.5, 0, 1);
      scene.fog.color.lerpColors(extFogColor, intFogColor, insideMix);
      scene.fog.density = lerp(0.00145, 0.0085, insideMix);
      warmKey.intensity = lerp(0.96, 0.25, insideMix);
      moonKey.intensity = lerp(0.75, 0.2, insideMix);
      hemi.intensity = lerp(0.84, 0.64, insideMix);

      // Gentle camera life: slow forward establishing glide on hero, panoramic sweep on hall
      yaw += (yawT - yaw) * 0.08;
      pitch += (pitchT - pitch) * 0.08;

      camera.position.copy(cam.pos);
      const lk = cam.look.clone();

      if (view === 'hero' && !tw) {
        // Free user-controlled smooth exterior orbit + zoom around the building!
        extAz += (extAzT - extAz) * 0.09;
        extEl += (extElT - extEl) * 0.09;
        extDist += (extDistT - extDist) * 0.09;
        const cosE = Math.cos(extEl);
        camera.position.set(
          extTarget.x + Math.sin(extAz) * cosE * extDist,
          Math.max(2.2, extTarget.y + Math.sin(extEl) * extDist),
          extTarget.z + Math.cos(extAz) * cosE * extDist
        );
        lk.copy(extTarget);
      } else if (view === 'hall' && !tw) {
        hallRevealT = Math.min(1, hallRevealT + dt * 0.24);
        // Gentle initial panoramic reveal sweep (eases to subtle idle breathing)
        const introSweep = Math.sin(hallRevealT * Math.PI) * 0.22;
        const idleSway = Math.sin(t * 0.28) * 0.045;
        const totalYaw = yaw + introSweep + idleSway;
        const dx = lk.x - cam.pos.x;
        const dz = lk.z - cam.pos.z;
        const c = Math.cos(totalYaw),
          s = Math.sin(totalYaw);
        lk.x = cam.pos.x + dx * c - dz * s;
        lk.z = cam.pos.z + dx * s + dz * c;
        lk.y += pitch * 6.0;
      }

      camera.fov = cam.fov;
      camera.updateProjectionMatrix();
      camera.lookAt(lk);

      if (cam.off || cam.offX) {
        camera.setViewOffset(
          innerWidth,
          innerHeight,
          (cam.offX || 0) * innerWidth,
          (cam.off || 0) * innerHeight,
          innerWidth,
          innerHeight
        );
      } else {
        camera.clearViewOffset();
      }

      // Interactive table golden highlight & hover glow
      const pulse = 0.55 + 0.2 * Math.sin(t * 2.6);
      TABLES.forEach((T, i) => {
        const isHover = hoveredTable === i;
        const targetFloor = highlightOn ? (isHover ? 0.95 : pulse * 0.58) : 0;
        const targetTop = highlightOn ? (isHover ? 0.92 : pulse * 0.35) : 0;
        T.ring.material.opacity += (targetFloor - T.ring.material.opacity) * Math.min(1, dt * 8);
        T.haloTop.material.opacity += (targetTop - T.haloTop.material.opacity) * Math.min(1, dt * 8);
        const sc = isHover ? 1.04 : 1.0;
        T.ring.scale.lerp(V(sc, sc, 1), Math.min(1, dt * 8));
      });

      // Smooth 3D Allergen Lantern glow/dimming & gentle sway above the seated table's 3 plates
      if (plateLanternsGrp.visible) {
        plateLanterns.forEach(L => {
          L.val += (L.target - L.val) * Math.min(1, dt * 6);
          L.pMat.emissiveIntensity = 0.03 + L.val * 1.65;
          L.pMat.color.setRGB(lerp(0.32, 1.0, L.val), lerp(0.28, 0.87, L.val), lerp(0.24, 0.62, L.val));
          L.hMat.opacity = L.val * 0.92;
          L.sp.visible = L.val > 0.04;
          L.g.rotation.z = Math.sin(t * 1.3 + L.phase) * 0.045;
        });
      }

      // Dish appear animation & glass cloche lift
      Object.values(discs).forEach(d => {
        if (!d.visible) return;
        const u = d.userData;
        u.t = Math.min(1, u.t + dt * 1.15);
        u.lift += (u.liftT - u.lift) * Math.min(1, dt * 4.5);
        const e = easeOut(u.t);
        d.scale.setScalar(0.15 + 0.85 * e);
        const dropY = (1 - e) * 1.45 + u.lift * 1.15;
        u.dm.position.y = dropY;
        u.dmat.opacity = Math.max(0, 0.24 * Math.min(1, e * 1.4) * (1 - u.lift));
      });

      // Gentle animated oud incense wisps rising above the Saudi Mabkharas
      incenseWisps.forEach(w => {
        const cyc = (t * 0.42 + w.phase) % 1;
        w.sp.position.y = 0.92 + cyc * 1.15;
        w.sp.position.x = Math.sin(t * 1.4 + w.phase * 4) * 0.14 * cyc;
        w.sp.material.opacity = Math.sin(cyc * Math.PI) * 0.24;
        const sc = 0.24 + cyc * 0.46;
        w.sp.scale.set(sc, sc, 1);
      });

      // Drifting Sakura petals (abundant exterior cherry blossoms + soft interior drift)
      PT.forEach((p, i) => {
        p.y -= p.vy * dt;
        p.ph += dt * 1.75;
        p.x += Math.sin(p.ph) * 0.65 * dt + p.vx * dt;
        p.z += Math.cos(p.ph * 0.8) * 0.42 * dt;
        p.r += dt * 1.35;
        if (p.y < WATER_Y + 0.15) spawnPetal(p, false, i);
        pe.set(p.r, p.r * 0.75, p.ph);
        pq.setFromEuler(pe);
        pm.compose(V(p.x, p.y, p.z), pq, V(p.sc, p.sc, p.sc));
        pet.setMatrixAt(i, pm);
      });
      pet.instanceMatrix.needsUpdate = true;

      renderer.render(scene, camera);
    },
  };

  // Paint the exterior building synchronously on frame 0 so no blank/blue screen ever appears
  api.frame();
  return api;
}

/* =====================================================================================
   REAL-TIME 3D VERTICAL EXPLODED DISH DECONSTRUCTION STAGE (matches Reference Image 1)
   Interactive Three.js WebGL stage rendered inside the emerald & gold-framed menu card!
   ===================================================================================== */
export function createDish3D(canvas, dish) {
  const renderer = new THREE.WebGLRenderer({canvas, antialias: true, alpha: true, powerPreference: 'high-performance'});
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.18;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 40);
  camera.position.set(0, 1.85, 5.4);
  camera.lookAt(0, 0.95, 0);

  // Studio 3-point culinary lighting
  scene.add(new THREE.HemisphereLight(0xfff4e0, 0x0b3026, 0.95));
  const keyL = new THREE.DirectionalLight(0xffdfb8, 2.2);
  keyL.position.set(3.2, 5.5, 4.0);
  scene.add(keyL);
  const rimL = new THREE.DirectionalLight(0xf6b8cc, 1.25);
  rimL.position.set(-3.8, 3.0, -2.5);
  scene.add(rimL);
  const warmUp = new THREE.PointLight(0xffaa48, 2.4, 12, 1.5);
  warmUp.position.set(0, 0.9, 2.4);
  scene.add(warmUp);

  const S = o => new THREE.MeshStandardMaterial(o);
  const root = new THREE.Group();
  scene.add(root);

  const dishTex = new THREE.TextureLoader().load(window.__A ? window.__A(dish.img) : dish.img);
  dishTex.colorSpace = THREE.SRGBColorSpace;

  const id = dish.id || '';
  const isDrink = dish.course === 'drink';
  const isBowl = ['kabsa-ramen', 'miso-foul', 'balaleet-soba', 'cucumber-miso', 'tamarind-soba'].includes(id);

  // ---- BASE VESSEL (Dark glazed stoneware bowl / plate / crystal glass) ----
  const baseGrp = new THREE.Group();
  root.add(baseGrp);
  const darkCer = S({color: 0x1a1715, roughness: 0.28, metalness: 0.14});
  const goldMat = S({color: 0xd8b26a, roughness: 0.25, metalness: 0.88});

  if (isDrink) {
    // Tall crystal cocktail/tea glass base with saucer & liquid
    const saucer = new THREE.Mesh(
      new THREE.LatheGeometry([[0,0],[0.75,0],[0.96,0.08],[0.9,0.1],[0.7,0.04],[0,0.04]].map(([a,b])=>new THREE.Vector2(a,b)), 36),
      darkCer
    );
    baseGrp.add(saucer);
    const glassM = S({color: 0xffffff, transparent: true, opacity: 0.28, roughness: 0.05, metalness: 0.15, side: THREE.DoubleSide, depthWrite: false});
    const glassWall = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.48, 1.15, 32, 1, true), glassM);
    glassWall.position.y = 0.64;
    baseGrp.add(glassWall);
    const liqCol = id === 'matcha' ? 0x6b9838 : id === 'rose' ? 0xf09bb6 : id === 'hibiscus-sencha' ? 0xb81d3a : id === 'date-hojicha' ? 0x8c5630 : id === 'orange-yuzu' ? 0xf59b14 : id === 'mango-soy' ? 0xf5b828 : 0xd8941c;
    const liq = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.44, 0.78, 32), S({color: liqCol, roughness: 0.15, transparent: true, opacity: 0.88}));
    liq.position.y = 0.48;
    baseGrp.add(liq);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.016, 8, 36), goldMat);
    rim.rotation.x = Math.PI / 2;
    rim.position.y = 1.21;
    baseGrp.add(rim);
  } else if (isBowl) {
    // Authentic dark glazed Japanese ceramic bowl (exact silhouette of Reference Image 1!)
    const pts = [[0,0],[0.48,0],[0.54,0.14],[0.88,0.34],[1.14,0.64],[1.22,0.82],[1.16,0.84],[1.06,0.62],[0.78,0.34],[0.44,0.16],[0,0.16]].map(([a,b])=>new THREE.Vector2(a,b));
    baseGrp.add(new THREE.Mesh(new THREE.LatheGeometry(pts, 44), darkCer));
    const surface = new THREE.Mesh(new THREE.CircleGeometry(1.1, 36), S({map: dishTex, roughness: 0.35}));
    surface.rotation.x = -Math.PI / 2;
    surface.position.y = 0.72;
    baseGrp.add(surface);
  } else {
    // Sleek dark artisan stoneware dinner plate with gold rim
    const pts = [[0,0],[0.78,0],[1.18,0.08],[1.28,0.17],[1.22,0.19],[1.1,0.1],[0.72,0.05],[0,0.05]].map(([a,b])=>new THREE.Vector2(a,b));
    baseGrp.add(new THREE.Mesh(new THREE.LatheGeometry(pts, 44), darkCer));
    const rim = new THREE.Mesh(new THREE.TorusGeometry(1.25, 0.015, 8, 44), goldMat);
    rim.rotation.x = Math.PI / 2;
    rim.position.y = 0.175;
    baseGrp.add(rim);
    const surface = new THREE.Mesh(new THREE.CircleGeometry(1.06, 36), S({map: dishTex, roughness: 0.32}));
    surface.rotation.x = -Math.PI / 2;
    surface.position.y = 0.065;
    baseGrp.add(surface);
  }

  // ---- SCULPTED 3D INGREDIENT LAYER BUILDERS ----
  function makeLayerMesh(textAr, idx) {
    const t = (textAr || '').toLowerCase();
    const g = new THREE.Group();

    // 1. Broth / sauce / honey / caramel / oil splash crown!
    if (/مرق|صلصة|صوص|عسل|كراميل|زيت|دبس|طحينة|تتبيلة|فوار|ماء|حليب|عصير|شاي|سموذي|ماتشا|كركديه|قهوة/.test(t)) {
      const col = /كركديه|دقوس|طماطم/.test(t) ? 0xc42828 : /ماتشا|زيت|نعناع/.test(t) ? 0x6ea034 : /حليب|زبادي/.test(t) ? 0xf6eedf : /ورد|ساكورا/.test(t) ? 0xf29ab6 : /عسل|كراميل|مرق|سمن|دبس|تيرياكي/.test(t) ? 0xd98422 : 0xe8a428;
      const mat = S({color: col, emissive: col, emissiveIntensity: 0.18, roughness: 0.14, metalness: 0.12, transparent: true, opacity: 0.86, side: THREE.DoubleSide});
      // Dramatic wavy liquid splash arc (like Reference Image 1's golden broth splash!)
      const splashPts = [[0.25, 0], [0.68, 0.06], [0.98, 0.24], [1.12, 0.48], [1.02, 0.34], [0.76, 0.14], [0.3, 0.05]].map(([a,b])=>new THREE.Vector2(a,b));
      const splashGeo = new THREE.LatheGeometry(splashPts, 36);
      const posAttr = splashGeo.attributes.position;
      for (let i = 0; i < posAttr.count; i++) {
        const vx = posAttr.getX(i), vy = posAttr.getY(i), vz = posAttr.getZ(i);
        const ang = Math.atan2(vz, vx);
        posAttr.setY(i, vy + Math.sin(ang * 5) * 0.12 * Math.hypot(vx, vz));
      }
      splashGeo.computeVertexNormals();
      g.add(new THREE.Mesh(splashGeo, mat));
      // Floating glossy splash droplets
      for (let k = 0; k < 10; k++) {
        const a = (k / 10) * Math.PI * 2;
        const drop = new THREE.Mesh(new THREE.SphereGeometry(0.032 + (k % 3) * 0.012, 8, 8), mat);
        drop.position.set(Math.cos(a) * (1.05 + (k % 2) * 0.18), 0.32 + (k % 3) * 0.12, Math.sin(a) * (1.05 + (k % 2) * 0.18));
        g.add(drop);
      }
      return g;
    }

    // 2. Wavy Noodles / Vermicelli / Rice Mound
    if (/نودلز|رامن|سوبا|شعيرية|بلاليط|أرز|جريش|سليق/.test(t)) {
      const isRice = /أرز|جريش|سليق/.test(t);
      if (isRice) {
        const rMat = S({color: /صيادية/.test(t) ? 0x8c5a32 : /مضغوط/.test(t) ? 0xe5be78 : 0xf7f1e3, roughness: 0.72});
        for (let k = 0; k < 28; k++) {
          const a = k * 2.399, r = Math.sqrt(k / 28) * 0.62;
          const grn = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), rMat);
          grn.scale.set(1.2, 0.7, 0.9);
          grn.position.set(Math.cos(a) * r, (1 - r) * 0.18, Math.sin(a) * r);
          g.add(grn);
        }
      } else {
        const nMat = S({color: /سوبا/.test(t) ? 0x8b7560 : 0xf4cf76, roughness: 0.45});
        for (let s = 0; s < 9; s++) {
          const pts = [];
          for (let j = 0; j <= 14; j++) {
            const u = (j / 14) * 2 - 1;
            pts.push(new THREE.Vector3(u * 0.85, Math.sin(j * 1.4 + s) * 0.09 + (s - 4) * 0.025, Math.cos(j * 1.1 + s * 1.5) * 0.42));
          }
          g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 22, 0.032, 6, false), nMat));
        }
      }
      return g;
    }

    // 3. Sliced Seared Beef / Chicken / Salmon Fillet
    if (/لحم|حاشي|دجاج|كاتسو|سلمون/.test(t)) {
      const isSalmon = /سلمون/.test(t);
      const isChick = /دجاج|كاتسو/.test(t);
      const outer = S({color: isSalmon ? 0xc85828 : isChick ? 0xc87c2a : 0x4c2418, roughness: 0.42});
      const inner = S({color: isSalmon ? 0xf28c5c : isChick ? 0xf5ead6 : 0x9e4844, roughness: 0.38});
      const count = isSalmon ? 2 : 4;
      for (let i = 0; i < count; i++) {
        const sl = new THREE.Group();
        const slab = new THREE.Mesh(new THREE.BoxGeometry(isSalmon ? 0.92 : 0.44, 0.13, isSalmon ? 0.48 : 0.34), outer);
        const core = new THREE.Mesh(new THREE.BoxGeometry(isSalmon ? 0.84 : 0.36, 0.136, isSalmon ? 0.4 : 0.26), inner);
        sl.add(slab, core);
        sl.position.set((i - (count - 1) / 2) * (isSalmon ? 0.1 : 0.34), (i % 2) * 0.05, (i - (count - 1) / 2) * 0.1);
        sl.rotation.set(0.22, -0.3 + i * 0.18, -0.18);
        g.add(sl);
      }
      return g;
    }

    // 4. Eggs (Halved soft-boiled ramen egg / Tamagoyaki / Fried egg)
    if (/بيض|تاماغوياكي/.test(t)) {
      const whiteM = S({color: 0xfaf4e6, roughness: 0.22});
      const yolkM = S({color: 0xf48c14, emissive: 0xc45808, emissiveIntensity: 0.22, roughness: 0.18});
      [-0.38, 0.38].forEach((ox, i) => {
        const eg = new THREE.Group();
        const w = new THREE.Mesh(new THREE.SphereGeometry(0.26, 20, 14), whiteM);
        w.scale.set(1.25, 0.52, 0.95);
        const y = new THREE.Mesh(new THREE.SphereGeometry(0.15, 16, 12), yolkM);
        y.scale.set(1.1, 0.55, 1.0);
        y.position.y = 0.07;
        eg.add(w, y);
        eg.position.set(ox, i * 0.08, i ? -0.1 : 0.1);
        eg.rotation.set(0.32, i ? -0.35 : 0.35, i ? -0.2 : 0.2);
        g.add(eg);
      });
      return g;
    }

    // 5. Ice Cubes
    if (/ثلج/.test(t)) {
      const iceM = S({color: 0xe6f8ff, transparent: true, opacity: 0.55, roughness: 0.06, metalness: 0.15});
      [[-0.36, 0, 0.12], [0.32, 0.1, -0.14], [0, 0.2, 0.22]].forEach(([x, y, z], i) => {
        const c = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.28, 0.28), iceM);
        c.position.set(x, y, z);
        c.rotation.set(0.4 + i, 0.6 * i, 0.3);
        g.add(c);
      });
      return g;
    }

    // 6. Dumplings / Gyoza / Sambosa / Takoyaki / Mochi / Onigiri / Pancakes / Dates / Cheese / Bread
    if (/جيوزا|سمبوسة|تاكوياكي|موتشي|أونيجيري|سوشي|بان كيك|تميس|ساندو|تمر|جبن|لبنة|فول|كرات|لفائف|تمبورا|قرع|باذنجان/.test(t)) {
      const col = /تمر/.test(t) ? 0x5c2b12 : /جبن|لبنة|موتشي/.test(t) ? 0xf8f3e8 : /قرع/.test(t) ? 0xe58d24 : /باذنجان/.test(t) ? 0x5a2858 : /فول/.test(t) ? 0x9c7448 : 0xdca04c;
      const mat = S({color: col, roughness: 0.55});
      for (let i = 0; i < 3; i++) {
        const a = (i / 3) * Math.PI * 2 + 0.4;
        const m = new THREE.Mesh(
          /سمبوسة|أونيجيري/.test(t) ? new THREE.ConeGeometry(0.28, 0.22, 3) : /بان كيك|تميس/.test(t) ? new THREE.CylinderGeometry(0.45, 0.45, 0.14, 24) : new THREE.SphereGeometry(0.22, 18, 14),
          mat
        );
        if (/بان كيك|تميس/.test(t)) m.position.set(0, i * 0.16 - 0.1, 0);
        else m.position.set(Math.cos(a) * 0.36, (i - 1) * 0.04, Math.sin(a) * 0.36);
        m.rotation.set(0.15, a, 0.1);
        g.add(m);
      }
      return g;
    }

    // 7. Aromatic Spices, Black Lime (Loomi), Cinnamon Sticks, Cardamom, Citrus, Mint, Herbs, Sakura Petals!
    const cinMat = S({color: 0x6b3218, roughness: 0.82});
    const loomiMat = S({color: 0x2b2019, roughness: 0.88});
    const cardMat = S({color: 0x8ea856, roughness: 0.65});
    const safMat = S({color: 0xd93018, emissive: 0x8c1808, emissiveIntensity: 0.35});
    const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 1.05, 12), cinMat);
    stick.rotation.set(0.15, 0.2, Math.PI / 2 - 0.18);
    g.add(stick);
    const loomi = new THREE.Mesh(new THREE.SphereGeometry(0.18, 18, 14), /ليمون|برتقال|يوزو/.test(t) ? S({color: 0xf4be24, roughness: 0.45}) : /طماطم/.test(t) ? S({color: 0xc82a1e, roughness: 0.35}) : /إدامامي|خيار|نعناع|زعتر|زيتون/.test(t) ? S({color: 0x489836, roughness: 0.55}) : /ورد|ساكورا|كرز/.test(t) ? S({color: 0xf4a2be, roughness: 0.45}) : loomiMat);
    loomi.position.set(0.32, 0.22, 0.06);
    g.add(loomi);
    for (let k = 0; k < 4; k++) {
      const pod = new THREE.Mesh(new THREE.SphereGeometry(0.065, 10, 8), cardMat);
      pod.scale.set(1.5, 0.78, 0.85);
      pod.position.set(-0.26 + k * 0.16, 0.28 + (k % 2) * 0.1, -0.08 + (k % 2) * 0.16);
      pod.rotation.set(0.4, k * 1.1, 0.5);
      g.add(pod);
    }
    for (let k = 0; k < 6; k++) {
      const th = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.28, 4), safMat);
      th.position.set(-0.2 + (k - 2.5) * 0.07, 0.14, 0.14);
      th.rotation.set(0.5, k * 0.7, 0.8);
      g.add(th);
    }
    return g;
  }

  // Order layers naturally from bottom to top: splash -> noodles/rice -> proteins -> eggs/dumplings -> top spice crown (matches Reference Image 1!)
  const layerPriority = txt => {
    const s = (txt || '').toLowerCase();
    if (/مرق|صلصة|صوص|عسل|كراميل|زيت|دبس|طحينة|تتبيلة|فوار|ماء|حليب|عصير|شاي|سموذي|ماتشا|كركديه|قهوة/.test(s)) return 0;
    if (/نودلز|رامن|سوبا|شعيرية|بلاليط|أرز|جريش|سليق/.test(s)) return 1;
    if (/لحم|حاشي|دجاج|كاتسو|سلمون|فول|جيوزا|سمبوسة|تاكوياكي|موتشي|أونيجيري|سوشي|بان كيك|تميس|ساندو|تمر|جبن|لبنة|كرات|لفائف|تمبورا|قرع|باذنجان/.test(s)) return 2;
    if (/بيض|تاماغوياكي|ثلج/.test(s)) return 3;
    return 4;
  };
  const orderedIngs = [...(dish.ingAr || [])].sort((a, b) => layerPriority(a) - layerPriority(b));
  // Always add an aromatic Saudi-Japanese spice/garnish crown layer at the very top if not already present
  if (!orderedIngs.some(x => layerPriority(x) === 4)) orderedIngs.push('بهارات لومي وهيل وقرفة وزعفران');
  const layers = orderedIngs.map((txt, i) => {
    const mesh = makeLayerMesh(txt, i);
    const baseY = isDrink ? 0.55 : isBowl ? 0.68 : 0.2;
    const targetY = baseY + 0.34 + i * (1.88 / Math.max(4, orderedIngs.length));
    mesh.position.y = baseY;
    root.add(mesh);
    return {mesh, baseY, targetY, phase: i * 1.15};
  });

  // Subtle floating 3D pink Sakura petals around the exploded dish
  const petMat = S({color: 0xf8b6cc, emissive: 0xc24874, emissiveIntensity: 0.35, side: THREE.DoubleSide, roughness: 0.6});
  const floatPets = Array.from({length: 7}, (_, i) => {
    const p = new THREE.Mesh(new THREE.CircleGeometry(0.095, 8), petMat);
    p.scale.set(1.3, 0.82, 1);
    const a = (i / 7) * Math.PI * 2;
    p.position.set(Math.cos(a) * 1.55, 0.6 + (i % 4) * 0.55, Math.sin(a) * 1.25);
    scene.add(p);
    return {p, a, y0: p.position.y, spd: 0.5 + (i % 3) * 0.25};
  });

  let explode = 0, explodeTarget = 1;
  let rotY = 0, rotYT = 0.25, rotX = 0.08, rotXT = 0.08;
  let drag = null, t = 0, dead = false, rafId = 0;

  const onDown = e => { drag = {x: e.clientX, y: e.clientY, ry: rotYT, rx: rotXT}; };
  const onMove = e => {
    if (!drag) return;
    rotYT = drag.ry + (e.clientX - drag.x) * 0.012;
    rotXT = clamp(drag.rx + (e.clientY - drag.y) * 0.008, -0.35, 0.55);
  };
  const onUp = () => { drag = null; };
  canvas.addEventListener('pointerdown', onDown);
  addEventListener('pointermove', onMove);
  addEventListener('pointerup', onUp);

  function size() {
    const w = Math.max(120, canvas.clientWidth), h = Math.max(120, canvas.clientHeight);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  size();

  function tick() {
    if (dead) return;
    t += 0.016;
    explode += (explodeTarget - explode) * 0.07;
    if (!drag) rotYT += 0.0045;
    rotY += (rotYT - rotY) * 0.1;
    rotX += (rotXT - rotX) * 0.1;
    root.rotation.y = rotY;
    root.rotation.x = rotX;

    layers.forEach((L, idx) => {
      const bob = Math.sin(t * 2.1 + L.phase) * 0.045 * explode;
      L.mesh.position.y = lerp(L.baseY, L.targetY, explode) + bob;
      L.mesh.rotation.y = Math.sin(t * 0.7 + idx) * 0.24 * explode;
      const sc = lerp(0.55, 1.0, Math.min(1, explode * 1.2));
      L.mesh.scale.setScalar(sc);
    });

    floatPets.forEach(fp => {
      fp.p.position.y = fp.y0 + Math.sin(t * fp.spd + fp.a) * 0.18;
      fp.p.rotation.set(t * fp.spd, fp.a + t * 0.5, Math.sin(t + fp.a) * 0.5);
    });

    renderer.render(scene, camera);
    rafId = requestAnimationFrame(tick);
  }
  tick();

  return {
    setExplode(v) { explodeTarget = clamp(v, 0, 1); },
    get exploded() { return explodeTarget > 0.5; },
    resize: size,
    dispose() {
      dead = true;
      cancelAnimationFrame(rafId);
      canvas.removeEventListener('pointerdown', onDown);
      removeEventListener('pointermove', onMove);
      removeEventListener('pointerup', onUp);
      renderer.dispose();
    },
  };
}

