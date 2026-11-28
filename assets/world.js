/* Sakura Al Arab — Cinematic 3D Restaurant World (Three.js)
   Saudi-Japanese architectural fusion set in a vibrant Downtown Cityscape:
   - Deep emerald twilight sky, paved city avenues, crosswalks, sidewalks & streetlamps
   - Urban plaza & approach leading to the multi-tiered dark-timber Japanese pavilion with hanging logo noren
   - Interlocking Najdi/Diriyah sand-colored mud-brick fortress towers with stepped merlons & triangular vents
   - Left fused Japanese pagoda tower + urban terraces + Riyadh skyline (Kingdom Centre & Al Faisaliah)
   - Physical animated Japanese sliding entrance doors
   - Grand wide interior hall with timber trusses, emerald walls, Najdi accents, panoramic sakura windows,
     indoor sakura tree, 6 interactive raycast-selectable luxury round tables, photo-textured 3D plates,
     and full vertical 3D exploded ingredient stage for every dish, appetizer, dessert, and drink. */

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
      for (let i = 0; i < 650; i++) {
        const shade = (r() * 30 - 15) | 0;
        g.fillStyle = `rgba(${198 + shade},${150 + shade},${104 + shade},${0.12 + r() * 0.16})`;
        g.beginPath();
        g.arc(r() * w, r() * h, 4 + r() * 24, 0, 7);
        g.fill();
      }
      g.strokeStyle = 'rgba(110,72,42,0.18)';
      g.lineWidth = 2;
      for (let y = 0; y < h; y += 26) {
        g.beginPath();
        g.moveTo(0, y + r() * 2);
        g.lineTo(w, y + r() * 2);
        g.stroke();
      }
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
      for (let i = 0; i < 65; i++) {
        const cx = r() * w, cy = r() * h, rad = 25 + r() * 70;
        const gr = g.createRadialGradient(cx, cy, 2, cx, cy, rad);
        gr.addColorStop(0, i % 2 ? 'rgba(32,96,76,0.12)' : 'rgba(4,18,14,0.16)');
        gr.addColorStop(1, 'rgba(0,0,0,0)');
        g.fillStyle = gr;
        g.fillRect(cx - rad, cy - rad, rad * 2, rad * 2);
      }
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

  const paving = tex('assets/tex/paving.jpg', [12, 9]);

  const cityRoadTex = ctex(
    512,
    512,
    (g, w, h) => {
      g.fillStyle = '#1b2226';
      g.fillRect(0, 0, w, h);
      const r = rng(77);
      for (let i = 0; i < 3200; i++) {
        const v = (r() * 18 - 9) | 0;
        g.fillStyle = `rgba(${34 + v},${42 + v},${47 + v},0.35)`;
        g.fillRect(r() * w, r() * h, 2, 2);
      }
      const rg = g.createLinearGradient(0, 0, w, 0);
      rg.addColorStop(0.0, 'rgba(255,188,108,0.06)');
      rg.addColorStop(0.25, 'rgba(255,188,108,0.14)');
      rg.addColorStop(0.5, 'rgba(255,205,135,0.2)');
      rg.addColorStop(0.75, 'rgba(255,188,108,0.14)');
      rg.addColorStop(1.0, 'rgba(255,188,108,0.06)');
      g.fillStyle = rg;
      g.fillRect(0, 0, w, h);
    },
    [18, 22]
  );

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
    sidewalkStone: S({map: stoneDeckTex, color: 0x9b9084, roughness: 0.48, metalness: 0.08}),
    asphalt: S({map: cityRoadTex, color: 0x2a3338, roughness: 0.42, metalness: 0.24}),
    rock: S({color: 0x2b3230, roughness: 0.92, metalness: 0.05}),
    emeraldWall: S({color: 0x0d362b, roughness: 0.65, metalness: 0.08}),
    emeraldDark: S({color: 0x07231c, roughness: 0.72, metalness: 0.1}),
    emeraldVelvet: S({color: 0x104032, roughness: 0.92}),
    emeraldVelvet2: S({color: 0x154d3c, roughness: 0.9}),
    marbleG: S({map: emeraldMarbleTex, roughness: 0.18, metalness: 0.12}),
    floorInt: S({map: paving, color: 0x6b5c4d, roughness: 0.22, metalness: 0.18}),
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

    const sunGlow = g.createRadialGradient(w * 0.62, h * 0.515, 10, w * 0.62, h * 0.515, w * 0.32);
    sunGlow.addColorStop(0, 'rgba(255,196,136,0.48)');
    sunGlow.addColorStop(0.45, 'rgba(232,144,116,0.2)');
    sunGlow.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = sunGlow;
    g.fillRect(0, 0, w, h);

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

  /* ===================== DOWNTOWN CITY GROUND, PAVED BOULEVARD, SIDEWALKS & STREETLAMPS ===================== */
  const GROUND_Y = -0.75;
  const CITY = new THREE.Group();
  scene.add(CITY);

  const roadMesh = add(new THREE.PlaneGeometry(1100, 1100), M.asphalt, 0, GROUND_Y, -40, CITY, -Math.PI / 2);
  roadMesh.receiveShadow = !mobile;

  const laneMarkMat = new THREE.MeshBasicMaterial({color: 0xd8c398, transparent: true, opacity: 0.72});
  const whiteStripeMat = new THREE.MeshBasicMaterial({color: 0xe6dfd0, transparent: true, opacity: 0.78});

  for (let lx = -140; lx <= 140; lx += 8.5) {
    if (Math.abs(lx) < 8) continue;
    add(box(4.2, 0.02, 0.24), laneMarkMat, lx, GROUND_Y + 0.015, 37.5, CITY);
  }
  for (let i = -5; i <= 5; i++) {
    add(box(0.65, 0.02, 4.2), whiteStripeMat, i * 1.45, GROUND_Y + 0.015, 31.2, CITY);
  }

  function streetLamp(x, y, z, parent = CITY) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    parent.add(g);
    add(cyl(0.14, 0.22, 0.55, 10), M.ink, 0, 0.275, 0, g);
    add(cyl(0.065, 0.11, 5.4, 10), M.ink, 0, 3.2, 0, g);
    add(box(0.95, 0.08, 0.16), M.ink, 0, 5.9, 0, g);
    add(box(0.55, 0.16, 0.28), M.paperSoft, 0, 5.8, 0, g);
    glow(0, 5.72, 0, 2.6, g);
    return g;
  }

  /* ===================== ARCHITECTURAL HELPERS ===================== */
  function buildJapaneseRoof(w, d, h, overhang = 2.2, curveUp = 0.55) {
    const g = new THREE.Group();
    const W2 = w / 2 + overhang;
    const D2 = d / 2 + overhang;
    const ridgeW = Math.max(0.6, w * 0.48);

    const segX = 18,
      segZ = 14;
    const pos = [],
      uvs = [],
      idx = [];

    for (let iz = 0; iz <= segZ; iz++) {
      const vz = iz / segZ;
      const zNorm = vz * 2 - 1;
      for (let ix = 0; ix <= segX; ix++) {
        const vx = ix / segX;
        const xNorm = vx * 2 - 1;
        const x = xNorm * W2;
        const z = zNorm * D2;

        const dxRidge = Math.max(0, Math.abs(x) - ridgeW * 0.5);
        const tX = dxRidge / Math.max(0.001, W2 - ridgeW * 0.5);
        const tZ = Math.abs(z) / D2;
        const t = Math.max(tX, tZ);

        let y = h * Math.pow(1 - t, 1.48);
        const corner = Math.pow(Math.abs(xNorm) * Math.abs(zNorm), 2.1);
        y += corner * curveUp;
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

    add(box(w + overhang * 1.45, 0.24, d + overhang * 1.45), M.woodDark, 0, 0.05, 0, g);
    add(box(ridgeW + 0.8, 0.34, 0.42), M.woodDeep, 0, h + 0.14, 0, g);
    add(box(ridgeW + 1.1, 0.12, 0.5), M.gold, 0, h + 0.32, 0, g);
    [-1, 1].forEach(sd => {
      add(box(0.45, 0.65, 0.42), M.gold, sd * (ridgeW * 0.5 + 0.55), h + 0.42, 0, g, 0, 0, sd * -0.25);
    });

    const rCount = Math.min(24, Math.max(8, Math.round(w * 0.9)));
    for (let i = 0; i <= rCount; i++) {
      const rx = -W2 * 0.92 + (i / rCount) * (W2 * 1.84);
      add(box(0.14, 0.16, 0.85), M.wood, rx, -0.02, D2 * 0.88, g, 0.12);
      add(box(0.14, 0.16, 0.85), M.wood, rx, -0.02, -D2 * 0.88, g, -0.12);
    }

    return g;
  }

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
    add(box(0.34 * s, 0.56 * s, 0.34 * s), M.paper, 0, baseY + 0.3 * s, 0, g);
    [-0.18, 0.18].forEach(ox =>
      [-0.18, 0.18].forEach(oz =>
        add(box(0.045 * s, 0.62 * s, 0.045 * s), M.woodDeep, ox * s, baseY + 0.3 * s, oz * s, g)
      )
    );
    add(box(0.42 * s, 0.05 * s, 0.42 * s), M.woodDeep, 0, baseY + 0.02 * s, 0, g);
    add(box(0.46 * s, 0.06 * s, 0.46 * s), M.woodDeep, 0, baseY + 0.61 * s, 0, g);
    add(new THREE.ConeGeometry(0.38 * s, 0.22 * s, 4), M.roofTile, 0, baseY + 0.74 * s, 0, g, 0, Math.PI / 4);
    add(new THREE.SphereGeometry(0.045 * s, 8, 8), M.gold, 0, baseY + 0.87 * s, 0, g);
    glow(0, baseY + 0.32 * s, 0, 2.0 * s, g);
    return g;
  }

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

  function buildNajdiTower(x, z, radius, height, parent, square = false) {
    const g = new THREE.Group();
    g.position.set(x, GROUND_Y, z);
    (parent || scene).add(g);

    const hTotal = height - GROUND_Y;
    if (square) {
      add(box(radius * 2, hTotal, radius * 2), M.mudLit, 0, hTotal / 2, 0, g);
      add(box(radius * 2.12, 0.35, radius * 2.12), M.mudDark, 0, hTotal - 0.15, 0, g);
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
      for (let row = 0; row < 2; row++) {
        for (let k = -2; k <= 2; k++) {
          const fy = hTotal - 2.6 - row * 2.8;
          add(new THREE.ConeGeometry(0.28, 0.48, 3), M.paperSoft, k * (radius * 0.34), fy, radius + 0.04, g, 0, 0, Math.PI);
        }
      }
      [-radius * 0.55, radius * 0.55].forEach(sx =>
        add(box(0.18, 0.16, 1.3), M.woodDeep, sx, hTotal - 0.7, radius + 0.55, g)
      );
    } else {
      const body = add(cyl(radius * 0.86, radius * 1.12, hTotal, 24), M.mudLit, 0, hTotal / 2, 0, g);
      body.castShadow = !mobile;
      body.receiveShadow = !mobile;
      add(cyl(radius * 0.94, radius * 0.94, 0.38, 24), M.mudDark, 0, hTotal - 0.15, 0, g);
      const merCount = 14;
      for (let k = 0; k < merCount; k++) {
        const a = (k / merCount) * Math.PI * 2;
        const cx = Math.cos(a) * radius * 0.84;
        const cz = Math.sin(a) * radius * 0.84;
        add(box(0.68, 0.62, 0.46), M.mudLit, cx, hTotal + 0.32, cz, g, 0, -a);
        add(box(0.38, 0.52, 0.42), M.mudLit, cx, hTotal + 0.82, cz, g, 0, -a);
      }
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

  /* ===================== DOWNTOWN STONE PLAZA, PROMENADE WALKWAY & CRIMSON RAILINGS ===================== */
  const EXT = new THREE.Group();
  scene.add(EXT);

  add(box(44, 1.5, 34), M.stoneDark, 0, -0.76, -9.5, EXT);
  add(new THREE.PlaneGeometry(43.6, 33.6), M.stoneDark, 0, -0.005, -9.5, EXT, -Math.PI / 2);
  add(box(44.6, 0.28, 0.65), M.woodDeep, 0, 0.08, 7.35, EXT);
  [-22.1, 22.1].forEach(sx => add(box(0.65, 0.28, 34.4), M.woodDeep, sx, 0.08, -9.5, EXT));

  const promenadeY = z => {
    const t = clamp((z - 7.1) / (29.0 - 7.1), 0, 1);
    return -t * 0.15;
  };
  {
    const segs = 22;
    const z0 = 7.1,
      z1 = 29.0;
    for (let i = 0; i < segs; i++) {
      const za = lerp(z0, z1, i / segs);
      const zb = lerp(z0, z1, (i + 1) / segs);
      const zm = (za + zb) * 0.5;
      const ya = promenadeY(za);
      const yb = promenadeY(zb);
      const ym = (ya + yb) * 0.5;
      const dz = zb - za;
      const slope = Math.atan2(yb - ya, dz);
      const tMid = (i + 0.5) / segs;
      const wWalk = lerp(6.6, 9.2, tMid);

      const walkDeck = add(box(wWalk, 0.28, dz + 0.08), M.sidewalkStone, 0, ym - 0.14, zm, EXT, -slope);
      walkDeck.receiveShadow = !mobile;
      add(box(0.12, 0.02, dz + 0.08), M.gold, 0, ym + 0.005, zm, EXT, -slope);

      [-1, 1].forEach(sd => {
        add(box(0.32, 0.46, dz + 0.12), M.woodDeep, sd * (wWalk / 2 + 0.05), ym - 0.18, zm, EXT, -slope);
        add(box(0.14, 0.12, dz + 0.14), M.lacquerRed, sd * (wWalk / 2 - 0.06), ym + 0.98, zm, EXT, -slope);
        add(box(0.11, 0.09, dz + 0.14), M.lacquerRed, sd * (wWalk / 2 - 0.06), ym + 0.52, zm, EXT, -slope);
      });
    }
    const postCount = 9;
    for (let i = 0; i <= postCount; i++) {
      const t = i / postCount;
      const pz = lerp(z0, z1, t);
      const py = promenadeY(pz);
      const wWalk = lerp(6.6, 9.2, t);
      [-1, 1].forEach(sd => {
        const px = sd * (wWalk / 2 - 0.06);
        add(box(0.2, 1.24, 0.2), M.lacquerRed, px, py + 0.56, pz, EXT);
        add(cyl(0.08, 0.11, 0.18, 12), M.gold, px, py + 1.25, pz, EXT);
        add(new THREE.SphereGeometry(0.095, 10, 8), M.gold, px, py + 1.38, pz, EXT);
      });
    }

    add(box(96, 1.4, 17), M.sidewalkStone, 0, promenadeY(29) - 0.72, 37.5, EXT);
    add(box(120, 0.22, 0.55), M.stoneDark, 0, GROUND_Y + 0.11, 45.8, EXT);

    [8.2, 14.2, 20.6, 26.8].forEach((lz, idx) => {
      const ly = promenadeY(lz);
      const wW = lerp(6.6, 9.2, (lz - z0) / (z1 - z0));
      [-1, 1].forEach(sd => {
        japaneseLantern(sd * (wW / 2 + 0.52), ly - 0.18, lz, idx === 3 ? 1.15 : 0.92, EXT, true);
      });
    });
    [-19.5, -13.5, -7.8, 7.8, 13.5, 19.5].forEach(lx => {
      japaneseLantern(lx, 0.02, 6.7, 0.95, EXT, true);
    });
    [-16.5, 16.5, -34.0, 34.0].forEach(sx => {
      streetLamp(sx, promenadeY(29) - 0.02, 33.5, EXT);
    });
  }

  /* ===================== MAIN BUILDING SHELL (SAUDI-JAPANESE FUSION) ===================== */
  const W = 34;
  const D = 24;
  const H = 8.6;
  const DW = 5.4;
  const DH = 4.65;

  const BUILDING = new THREE.Group();
  scene.add(BUILDING);

  const sideW = (W - DW) / 2;
  add(box(sideW, H, 0.7), M.emeraldDark, -(DW / 2 + sideW / 2), H / 2, 0, BUILDING);
  add(box(sideW, H, 0.7), M.emeraldDark, DW / 2 + sideW / 2, H / 2, 0, BUILDING);
  add(box(DW + 0.4, H - DH, 0.7), M.emeraldDark, 0, DH + (H - DH) / 2, 0, BUILDING);

  add(box(W + 0.8, H, 0.7), M.emeraldDark, 0, H / 2, -D, BUILDING);

  [-1, 1].forEach(sd => {
    const wx = sd * (W / 2);
    add(box(0.65, 1.35, D), M.emeraldDark, wx, 0.675, -D / 2, BUILDING);
    add(box(0.65, H - 5.9, D), M.emeraldDark, wx, 5.9 + (H - 5.9) / 2, -D / 2, BUILDING);
    for (let i = 0; i <= 4; i++) {
      const cz = -i * (D / 4);
      add(box(0.75, H, 0.75), M.woodDeep, wx, H / 2, cz, BUILDING);
    }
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

  [-1, 1].forEach(sd => {
    for (let k = 0; k < 3; k++) {
      const bx = sd * (5.2 + k * 3.85);
      add(new THREE.PlaneGeometry(3.3, 4.6), M.shoji, bx, 2.65, 0.42, BUILDING);
      add(box(0.28, 5.6, 0.45), M.woodDeep, bx - 1.75, 2.8, 0.45, BUILDING);
      add(box(0.28, 5.6, 0.45), M.woodDeep, bx + 1.75, 2.8, 0.45, BUILDING);
      add(box(3.6, 0.24, 0.45), M.woodDeep, bx, 5.05, 0.45, BUILDING);
      add(box(3.6, 0.1, 0.48), M.gold, bx, 4.92, 0.48, BUILDING);
    }
    for (let k = 0; k < 4; k++) {
      const px = sd * (4.1 + k * 3.7);
      add(cyl(0.22, 0.25, 6.2, 12), M.woodDeep, px, 3.1, 2.4, BUILDING);
      add(box(0.54, 0.35, 0.54), M.stoneDark, px, 0.175, 2.4, BUILDING);
    }
    add(box(12.2, 0.38, 0.42), M.woodDeep, sd * 9.8, 6.1, 2.4, BUILDING);
  });

  [-3.25, 3.25].forEach(px => {
    add(box(0.42, 6.6, 0.42), M.woodDeep, px, 3.3, 3.15, BUILDING);
    add(box(0.68, 0.45, 0.68), M.stoneDark, px, 0.225, 3.15, BUILDING);
    add(box(0.5, 0.14, 0.5), M.gold, px, 5.95, 3.15, BUILDING);
    add(box(0.95, 0.22, 0.95), M.woodDark, px, 6.45, 3.15, BUILDING);
  });
  add(box(7.8, 0.42, 0.48), M.woodDeep, 0, 6.55, 3.15, BUILDING);
  add(box(7.2, 0.24, 0.3), M.woodDark, 0, 5.9, 3.15, BUILDING);
  add(box(6.8, 0.08, 0.34), M.gold, 0, 6.08, 3.16, BUILDING);

  const porchRoof = buildJapaneseRoof(8.8, 4.4, 2.45, 1.55, 0.58);
  porchRoof.position.set(0, 6.65, 2.55);
  BUILDING.add(porchRoof);

  {
    const norenCanvas = document.createElement('canvas');
    norenCanvas.width = 512;
    norenCanvas.height = 512;
    const ng = norenCanvas.getContext('2d');
    const drawNoren = logoImg => {
      const gr = ng.createLinearGradient(0, 0, 0, 512);
      gr.addColorStop(0, '#f3e5cf');
      gr.addColorStop(0.5, '#fbf1e1');
      gr.addColorStop(1, '#e6d3b6');
      ng.fillStyle = gr;
      ng.fillRect(0, 0, 512, 512);
      ng.strokeStyle = 'rgba(130,96,64,0.08)';
      ng.lineWidth = 2;
      for (let x = 0; x < 512; x += 8) {
        ng.beginPath();
        ng.moveTo(x, 0);
        ng.lineTo(x, 512);
        ng.stroke();
      }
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
    add(cyl(0.055, 0.055, 4.1, 12), M.gold, 0, 5.95, 3.36, BUILDING, 0, 0, Math.PI / 2);
    const banner = add(new THREE.PlaneGeometry(3.45, 2.55), norenMat, 0, 4.65, 3.36, BUILDING);
    banner.name = 'norenBanner';
  }

  hangingLantern(-3.95, 4.35, 3.35, 1.05, BUILDING);
  hangingLantern(3.95, 4.35, 3.35, 1.05, BUILDING);

  const mainRoof = buildJapaneseRoof(W - 1.5, D + 1.5, 4.8, 3.6, 1.15);
  mainRoof.position.set(0, H + 0.15, -D / 2 + 0.4);
  BUILDING.add(mainRoof);

  {
    const UP = new THREE.Group();
    UP.position.set(0, H + 3.4, -7.2);
    BUILDING.add(UP);
    add(box(15.2, 3.2, 10.6), M.woodDeep, 0, 1.6, 0, UP);
    for (let i = -2; i <= 2; i++) {
      add(new THREE.PlaneGeometry(2.3, 2.1), M.shoji, i * 2.8, 1.65, 5.34, UP);
    }
    [-1, 1].forEach(sd => {
      for (let i = -1; i <= 1; i++) {
        add(new THREE.PlaneGeometry(2.4, 2.1), M.shoji, sd * 7.64, 1.65, i * 3.0, UP, 0, sd * (Math.PI / 2));
      }
    });
    add(box(16.4, 0.25, 11.8), M.woodDark, 0, 0.12, 0, UP);
    add(box(16.4, 0.12, 0.12), M.lacquerRed, 0, 0.85, 5.85, UP);
    const upperRoof = buildJapaneseRoof(15.6, 11.0, 3.6, 2.75, 0.95);
    upperRoof.position.set(0, 3.2, 0);
    UP.add(upperRoof);
  }

  // ---- FUSED LEFT-REAR NAJDI BASE + TRADITIONAL 3-TIER JAPANESE PAGODA TOWER ----
  {
    const LP = new THREE.Group();
    LP.position.set(-22.2, 0, -14.5);
    BUILDING.add(LP);

    buildNajdiTower(0, 0, 4.3, 9.6, LP, true);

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
    add(cyl(0.08, 0.16, 4.4, 10), M.gold, 0, py + 2.1, 0, LP);
    for (let r = 0; r < 5; r++) {
      add(cyl(0.46 - r * 0.06, 0.46 - r * 0.06, 0.08, 12), M.gold, 0, py + 0.55 + r * 0.55, 0, LP);
    }
    glow(0, py + 3.8, 0, 2.2, LP);
  }

  // ---- FUSED RIGHT-REAR MONUMENTAL DIRIYAH / NAJDI MUD-BRICK FORTRESS & WATCHTOWERS ----
  {
    const RF = new THREE.Group();
    BUILDING.add(RF);

    buildNajdiTower(9.5, -29.2, 4.4, 23.6, RF, false);
    buildNajdiTower(17.8, -28.0, 3.9, 20.6, RF, false);
    buildNajdiTower(22.6, -16.5, 3.4, 15.8, RF, true);
    buildNajdiTower(1.0, -30.5, 3.8, 18.8, RF, true);

    const wallConnect = (x, z, w, h, d, ry = 0) => {
      const wg = new THREE.Group();
      wg.position.set(x, GROUND_Y, z);
      wg.rotation.y = ry;
      RF.add(wg);
      const ht = h - GROUND_Y;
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

  // ---- DOWNTOWN OUTDOOR PATIO TERRACES ----
  {
    const LT = new THREE.Group();
    EXT.add(LT);
    add(box(12, 1.4, 11.5), M.sidewalkStone, -25.5, -0.74, 0.5, LT);
    add(box(12, 0.12, 0.14), M.lacquerRed, -25.5, 0.85, 6.1, LT);
    for (let i = 0; i <= 5; i++) {
      add(box(0.14, 0.9, 0.14), M.woodDeep, -31.2 + i * 2.28, 0.45, 6.1, LT);
    }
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

  {
    const RP = new THREE.Group();
    RP.position.set(23.5, 0, 1.2);
    EXT.add(RP);
    add(box(10.5, 1.4, 8.6), M.sidewalkStone, 0, -0.74, 0, RP);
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
  const DOORS = new THREE.Group();
  DOORS.position.set(0, 0, 0.22);
  BUILDING.add(DOORS);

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
    add(box(wD - 0.24, hD - 0.9, 0.06), doorGlassMat, 0, hD / 2 + 0.22, 0, dg);
    add(box(wD, 0.85, 0.14), M.woodDeep, 0, 0.425, 0, dg);
    add(box(0.18, hD, 0.15), M.woodDeep, -wD / 2 + 0.09, hD / 2, 0, dg);
    add(box(0.18, hD, 0.15), M.woodDeep, wD / 2 - 0.09, hD / 2, 0, dg);
    add(box(wD, 0.2, 0.15), M.woodDeep, 0, hD - 0.1, 0, dg);
    for (let i = 1; i <= 3; i++) {
      const gx = -wD / 2 + (i * wD) / 4;
      add(box(0.055, hD - 0.95, 0.11), M.woodDark, gx, hD / 2 + 0.22, 0, dg);
    }
    for (let j = 1; j <= 5; j++) {
      const gy = 0.85 + (j * (hD - 1.05)) / 6;
      add(box(wD - 0.2, 0.055, 0.11), M.woodDark, 0, gy, 0, dg);
    }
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
  let doorOpen = 0;
  let doorTarget = 0;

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

  const blossomTex = ctex(512, 512, g => {
    const r = rng(42);
    g.strokeStyle = '#331c14';
    g.lineCap = 'round';
    for (let i = 0; i < 11; i++) {
      g.lineWidth = 2 + r() * 2.5;
      g.beginPath();
      g.moveTo(256 + (r() - 0.5) * 90, 495);
      g.quadraticCurveTo(256 + (r() - 0.5) * 240, 270, 256 + (r() - 0.5) * 410, 60 + r() * 190);
      g.stroke();
    }
    const deepCols = ['#9c4764', '#b45a78', '#c8708e'];
    for (let i = 0; i < 95; i++) {
      const ang = r() * 6.28, rad = Math.sqrt(r()) * 195;
      drawFlower(g, 256 + Math.cos(ang) * rad, 256 + Math.sin(ang) * rad * 0.92, 13 + r() * 14, deepCols[(r() * 3) | 0], r() * 6.28);
    }
    const midCols = ['#e69ab5', '#f0b2c8', '#dfa0b8', '#f5c4d6'];
    for (let i = 0; i < 115; i++) {
      const ang = r() * 6.28, rad = Math.sqrt(r()) * 215;
      drawFlower(g, 256 + Math.cos(ang) * rad, 248 + Math.sin(ang) * rad * 0.9, 11 + r() * 13, midCols[(r() * 4) | 0], r() * 6.28);
    }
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
    [-10.8, 30.2, 1.05, 11.2, -0.15],
    [11.2, 30.2, 1.05, 12.6, -0.15],
  ].forEach(([x, z, s, sd, y]) => sakura(EXT, x, z, s, sd, y));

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
    [35.5, -24.5, 11.5, 46, GROUND_Y + 0.1],
  ].forEach(([x, z, h, sd, y]) => palm(x, z, h, sd, y));

  /* ===================== HIGH-REALISM ARCHITECTURAL RIYADH SKYLINE, DOWNTOWN BUILDINGS & JAPANESE PAGODA ===================== */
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
      for (let row = 0; row < 64; row++) {
        const y = row * 16;
        const isMech = row % 14 === 6;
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
          g.fillStyle = `rgba(145,205,222,${0.08 + r() * 0.1})`;
          g.fillRect(x + 2, y + 5, 28, 10);
          if (r() < floorLitProb) {
            const warm = r() < 0.62;
            const alpha = 0.35 + r() * 0.55;
            g.fillStyle = warm ? `rgba(255,216,158,${alpha})` : `rgba(195,236,245,${alpha * 0.85})`;
            g.fillRect(x + 3, y + 6, 26, 8);
            g.fillStyle = `rgba(255,248,230,${alpha * 0.5})`;
            g.fillRect(x + 5, y + 6, 22, 2);
          }
        }
      }
      for (let x = 0; x < w; x += 32) {
        g.fillStyle = 'rgba(205,232,242,0.28)';
        g.fillRect(x, 0, 2, h);
        g.fillStyle = 'rgba(6,14,18,0.45)';
        g.fillRect(x + 2, 0, 1.5, h);
      }
    },
    [1, 2]
  );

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

  {
    const midBlockMat = S({
      map: winTex,
      emissiveMap: winTex,
      emissive: 0xffd69e,
      emissiveIntensity: 0.48,
      color: 0x455a64,
      roughness: 0.36,
      metalness: 0.45,
    });
    const downtownBlocks = [
      [-48, 22, 16, 17, 14],
      [-52, 2, 18, 21, 16],
      [48, 20, 16, 18, 14],
      [54, -2, 18, 23, 16],
      [-34, -44, 15, 16, 14],
      [34, 54, 15, 15, 12],
      [-36, 54, 16, 14, 12],
    ];
    downtownBlocks.forEach(([bx, bz, bw, bh, bd]) => {
      const bg = new THREE.Group();
      bg.position.set(bx, GROUND_Y, bz);
      EXT.add(bg);
      add(box(bw, bh, bd), midBlockMat, 0, bh / 2, 0, bg);
      add(box(bw + 0.5, 0.45, bd + 0.5), silverFrameMat, 0, bh + 0.2, 0, bg);
      add(box(bw * 0.78, 2.2, bd + 0.16), M.paperSoft, 0, 1.3, 0, bg);
    });
  }

  // 1) KINGDOM CENTRE TOWER
  {
    const KG = new THREE.Group();
    KG.position.set(44, GROUND_Y, -84);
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

  // 2) AL FAISALIAH TOWER
  {
    const FG = new THREE.Group();
    FG.position.set(27, GROUND_Y, -80);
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

  // 3) KAFD & MODERN RIYADH SKYLINE TOWERS
  {
    const modernTower = (tx, tz, w, h, style) => {
      const tg = new THREE.Group();
      tg.position.set(tx, GROUND_Y, tz);
      EXT.add(tg);
      if (style === 'kafd') {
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

  {
    const DP = new THREE.Group();
    DP.position.set(-50, GROUND_Y, -74);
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

  warmLight(0, 4.4, 5.2, 58, 22, 0xffb159, false);
  warmLight(-9.5, 4.0, 5.5, 34, 18, 0xffa850, false);
  warmLight(9.5, 4.0, 5.5, 34, 18, 0xffa850, false);
  warmLight(0, 2.8, 16.5, 30, 20, 0xffab52, false);
  warmLight(0, 4.5, 34.0, 36, 24, 0xffb462, false);
  warmLight(12.0, 15.0, -22.0, 95, 44, 0xffad52, false);
  warmLight(21.0, 12.0, -14.0, 65, 32, 0xffa84c, false);
  warmLight(-21.0, 13.5, -10.5, 58, 30, 0xffa850, false);

  /* ===================== GRAND LUXURIOUS 3D RESTAURANT INTERIOR ===================== */
  const IN = new THREE.Group();
  scene.add(IN);

  const intFloor = add(new THREE.PlaneGeometry(W - 0.6, D - 0.6), M.floorInt, 0, 0.004, -D / 2, IN, -Math.PI / 2);
  intFloor.receiveShadow = !mobile;
  add(new THREE.RingGeometry(5.6, 5.82, 64), M.gold, 0, 0.008, -11.5, IN, -Math.PI / 2);
  add(new THREE.RingGeometry(8.8, 8.95, 64), M.roseGold, 0, 0.008, -11.5, IN, -Math.PI / 2);

  add(new THREE.PlaneGeometry(W, D), M.emeraldDark, 0, H - 0.05, -D / 2, IN, Math.PI / 2);
  for (let i = 0; i <= 6; i++) {
    const bz = -1.2 - i * ((D - 2.4) / 6);
    add(box(W - 0.8, 0.42, 0.36), M.woodDeep, 0, H - 0.25, bz, IN);
    add(box(W - 1.2, 0.06, 0.08), M.gold, 0, H - 0.47, bz, IN);
  }
  [-11.5, -5.8, 0, 5.8, 11.5].forEach(bx => {
    add(box(0.32, 0.36, D - 0.8), M.woodDeep, bx, H - 0.28, -D / 2, IN);
  });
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

  add(new THREE.PlaneGeometry(W - 0.6, H), M.emeraldWall, 0, H / 2, -D + 0.38, IN);
  add(new THREE.PlaneGeometry(sideW, H), M.emeraldWall, -(DW / 2 + sideW / 2), H / 2, -0.38, IN, 0, Math.PI);
  add(new THREE.PlaneGeometry(sideW, H), M.emeraldWall, DW / 2 + sideW / 2, H / 2, -0.38, IN, 0, Math.PI);

  {
    const slat = new THREE.InstancedMesh(box(0.085, H - 0.5, 0.14), M.wood, 180);
    const m4 = new THREE.Matrix4();
    let sk = 0;
    for (let i = 0; i < 120; i++) {
      const sx = -W / 2 + 0.8 + (i * (W - 1.6)) / 120;
      if (Math.abs(sx) < 5.6) continue;
      m4.makeTranslation(sx, H / 2, -D + 0.48);
      slat.setMatrixAt(sk++, m4);
    }
    slat.count = sk;
    IN.add(slat);
  }

  /* ===================== SAUDI HERITAGE TEXTURES, FOCAL PAINTING & CURATED 3D ARTIFACTS ===================== */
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

  const najdiDoorTex = ctex(
    256,
    512,
    (g, w, h) => {
      g.fillStyle = '#4a2b17';
      g.fillRect(0, 0, w, h);
      g.strokeStyle = '#241208';
      g.lineWidth = 4;
      for (let x = 32; x < w; x += 32) {
        g.beginPath();
        g.moveTo(x, 0);
        g.lineTo(x, h);
        g.stroke();
      }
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
        g.fillStyle = '#f2d490';
        for (let x = 28; x < w - 20; x += 44) {
          g.beginPath();
          g.arc(x, by + 23, 5, 0, 7);
          g.fill();
        }
      });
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

  const incenseWisps = [];
  function buildMabkhara(x, y, z, scale = 1, parent = IN) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.scale.setScalar(scale);
    parent.add(g);
    add(box(0.46, 0.1, 0.46), M.woodDeep, 0, 0.05, 0, g);
    add(box(0.36, 0.12, 0.36), M.woodDark, 0, 0.16, 0, g);
    add(cyl(0.11, 0.15, 0.26, 4), M.woodDeep, 0, 0.34, 0, g, 0, Math.PI / 4);
    add(cyl(0.34, 0.13, 0.34, 4), M.woodDark, 0, 0.62, 0, g, 0, Math.PI / 4);
    add(box(0.5, 0.045, 0.5), M.gold, 0, 0.79, 0, g);
    [-0.23, 0.23].forEach(ox =>
      [-0.23, 0.23].forEach(oz => {
        add(new THREE.ConeGeometry(0.055, 0.14, 4), M.gold, ox, 0.88, oz, g, 0, Math.PI / 4);
      })
    );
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

  {
    const saudiMural = tex('assets/tex/saudi-mural.jpg');
    const MG = new THREE.Group();
    MG.position.set(0, 4.15, -D + 0.56);
    IN.add(MG);

    add(box(12.2, 6.9, 0.22), M.woodDeep, 0, 0, -0.08, MG);
    add(box(11.7, 6.45, 0.24), M.gold, 0, 0, -0.05, MG);
    add(box(11.4, 6.18, 0.26), M.emeraldDark, 0, 0, -0.02, MG);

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

    for (let k = -7; k <= 7; k++) {
      add(new THREE.ConeGeometry(0.24, 0.44, 3), gypsumMat, k * 0.78, 3.68, 0.08, MG);
    }
    [-3.4, 0, 3.4].forEach(lx => {
      add(cyl(0.04, 0.04, 0.6, 8), M.gold, lx, 3.25, 0.42, MG, Math.PI / 2);
      add(box(0.75, 0.1, 0.18), M.gold, lx, 3.25, 0.7, MG);
      glow(lx, 3.1, 0.65, 1.4, MG);
    });
  }

  buildSaudiFloorLantern(-6.8, 0, -D + 1.45, 1.05, IN);
  buildSaudiFloorLantern(6.8, 0, -D + 1.45, 1.05, IN);

  [-12.2, 12.2].forEach((nx, sideIdx) => {
    const ng = new THREE.Group();
    ng.position.set(nx, 0, -D + 0.55);
    IN.add(ng);
    add(box(5.2, 7.2, 0.42), M.mudLit, 0, 3.6, 0, ng);
    add(box(3.8, 5.2, 0.46), M.emeraldDark, 0, 3.0, 0.04, ng);
    add(box(4.0, 0.14, 0.52), M.gold, 0, 5.65, 0.05, ng);
    for (let k = -2; k <= 2; k++) {
      add(new THREE.ConeGeometry(0.3, 0.52, 3), M.paperSoft, k * 0.78, 6.35, 0.24, ng, 0, 0, Math.PI);
    }
    add(box(3.6, 0.95, 0.95), M.mudLit, 0, 0.48, 0.42, ng);
    add(box(3.7, 0.08, 1.0), M.gold, 0, 0.98, 0.42, ng);
    if (sideIdx === 0) {
      buildHeritageUrn(-1.0, 1.02, 0.45, 1.05, terracottaMat, ng);
      buildRosewaterSprinkler(0.0, 1.02, 0.45, 1.15, ng);
      buildHeritageUrn(1.05, 1.02, 0.45, 0.92, copperMat, ng);
    } else {
      buildHeritageUrn(-1.05, 1.02, 0.45, 0.95, copperMat, ng);
      buildMabkhara(0.0, 1.02, 0.45, 1.12, ng);
      buildRosewaterSprinkler(1.05, 1.02, 0.45, 1.08, ng);
    }
    add(new THREE.PlaneGeometry(2.3, 2.7), najdiDoorMat, 0, 3.8, 0.28, ng);
    hangingLantern(0, 4.95, 0.55, 0.62, ng);
  });

  add(box(3.56, 0.012, 7.72), M.gold, 0, 0.006, -4.1, IN);
  const runnerMat = S({map: saduTex, roughness: 0.9, metalness: 0.02, side: THREE.DoubleSide});
  add(new THREE.PlaneGeometry(3.26, 7.42), runnerMat, 0, 0.024, -4.1, IN, -Math.PI / 2, 0, 0);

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
    add(cyl(0.48, 0.44, 0.035, 28), M.gold, 0, 1.2, 0, pg);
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
    [
      [0.24, 0.14], [0.16, 0.26], [0.3, -0.04], [0.22, -0.18],
    ].forEach(([fx, fz]) => {
      add(cyl(0.055, 0.038, 0.095, 14), M.ceramic, fx, 1.27, fz, pg);
      add(new THREE.TorusGeometry(0.055, 0.006, 6, 14), M.gold, fx, 1.315, fz, pg, Math.PI / 2);
    });
    glow(0, 1.8, 0, 1.6, pg);
  }

  [-9.5, 9.5].forEach(dx => {
    add(new THREE.PlaneGeometry(2.4, 4.4), najdiDoorMat, dx, 2.3, -0.42, IN, 0, Math.PI);
  });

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

  hangingLantern(-14.2, 5.2, -5.0, 0.85, IN);
  hangingLantern(14.2, 5.2, -5.0, 0.85, IN);
  hangingLantern(-14.2, 5.2, -14.0, 0.85, IN);
  hangingLantern(14.2, 5.2, -14.0, 0.85, IN);

  warmLight(0, 5.6, -11.5, 58, 22, 0xffbd72, true);
  warmLight(-8.5, 5.2, -9.5, 36, 16, 0xffb86b, true);
  warmLight(8.5, 5.2, -9.5, 36, 16, 0xffb86b, true);
  warmLight(-9.5, 5.2, -17.5, 32, 16, 0xffb86b, true);
  warmLight(9.5, 5.2, -17.5, 32, 16, 0xffb86b, true);
  warmLight(0, 5.2, -19.2, 40, 16, 0xffbd72, true);
  warmLight(0, 4.5, -3.5, 32, 14, 0xffbd72, true);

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

  {
    const BG = new THREE.Group();
    BG.position.set(0, 0, -19.2);
    IN.add(BG);
    const segs = 14;
    const rOut = 3.8, rIn = 3.15;
    for (let i = 0; i < segs; i++) {
      const a = lerp(Math.PI * 0.68, Math.PI * 1.32, (i + 0.5) / segs);
      const segW = 0.58;
      add(box(segW, 1.18, 0.24), M.emeraldVelvet, Math.sin(a) * rOut, 0.72, Math.cos(a) * rOut, BG, 0, a);
      add(box(segW * 0.94, 0.44, 0.05), saduMat, Math.sin(a) * (rOut - 0.13), 0.76, Math.cos(a) * (rOut - 0.13), BG, 0, a);
      add(box(segW, 0.06, 0.26), M.gold, Math.sin(a) * rOut, 1.33, Math.cos(a) * rOut, BG, 0, a);
      add(box(segW * 0.95, 0.44, 0.68), M.emeraldVelvet2, Math.sin(a) * rIn, 0.24, Math.cos(a) * rIn, BG, 0, a);
    }
  }

  /* ===================== 6 LUXURIOUS INTERACTIVE ROUND DINING TABLES ===================== */
  const TABLES = [];
  const tableHitMeshes = [];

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
    const spout = new THREE.Mesh(
      tube([V(0.055, 0.16, 0), V(0.11, 0.22, 0), V(0.16, 0.27, 0)], 0.018, 0.006, 6, 6),
      M.gold
    );
    g.add(spout);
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
    add(
      cyl(0.32, 0.32, 0.52, 20, true, -1.1, 2.2),
      S({color: 0x0e3a2d, roughness: 0.92, side: THREE.DoubleSide}),
      0,
      0.79,
      0,
      g
    );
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
      add(cyl(0.005, 0.004, 0.22, 6), M.gold, r + 0.06, 0.018, 0, pl, Math.PI / 2);
      add(cyl(0.005, 0.004, 0.22, 6), M.gold, r + 0.085, 0.018, 0, pl, Math.PI / 2);
      add(cyl(0.036, 0.028, 0.16, 12, true), M.glassCup, r + 0.06, 0.08, -0.13, pl);
    }
    return pl;
  }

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
    add(cyl(0.17, 0.24, 0.76, 18), M.woodDeep, 0, 0.38, 0, g);
    add(cyl(0.62, 0.68, 0.06, 28), M.woodDeep, 0, 0.03, 0, g);
    add(new THREE.TorusGeometry(0.64, 0.022, 8, 32), M.gold, 0, 0.06, 0, g, Math.PI / 2);

    add(cyl(R + 0.04, R + 0.04, 0.055, 48), M.woodDark, 0, 0.75, 0, g);
    const topMesh = add(cyl(R, R, 0.048, 48), M.marbleG, 0, 0.785, 0, g);
    topMesh.receiveShadow = !mobile;
    add(new THREE.TorusGeometry(R + 0.02, 0.028, 8, 56), M.gold, 0, 0.802, 0, g, Math.PI / 2);
    shadowDisc(0, 0, 2.25, g);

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

    for (let i = 0; i < chairCount; i++) {
      const a = (i / chairCount) * Math.PI * 2 + Math.PI / 4;
      const cx = Math.sin(a) * 1.72;
      const cz = Math.cos(a) * 1.72;
      chair(cx, cz, a, g);
      const px = Math.sin(a) * 0.76;
      const pz = Math.cos(a) * 0.76;
      if (pz < 0.15) {
        plateSetting(px, pz, 0.808, 0.18, g, true, a);
      }
    }

    add(cyl(0.068, 0.095, 0.27, 16), M.ceramic, -0.14, 0.94, -0.26, g);
    for (let i = 0; i < 5; i++) {
      const tw = add(cyl(0.006, 0.01, 0.48, 5), M.bark, -0.14 + Math.sin(i) * 0.04, 1.2, -0.26 + Math.cos(i) * 0.04, g);
      tw.rotation.set(Math.cos(i * 2) * 0.38, 0, Math.sin(i * 2) * 0.38);
      add(new THREE.PlaneGeometry(0.24, 0.24), blossomMat, -0.14 + Math.sin(i * 2) * 0.16, 1.36 + Math.cos(i * 2) * 0.06, -0.26 + Math.cos(i * 2) * 0.16, g, 0.2, i);
    }
    add(cyl(0.075, 0.075, 0.16, 10), M.paper, 0.08, 0.89, -0.18, g);
    add(cyl(0.082, 0.082, 0.02, 10), M.gold, 0.08, 0.97, -0.18, g);
    add(cyl(0.082, 0.082, 0.02, 10), M.gold, 0.08, 0.815, -0.18, g);
    glow(0.08, 0.92, -0.18, 0.65, g);
    buildDallah(0.28, 0.81, -0.28, g);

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

  function buildPhotoDish(kind, imgUrl, slotRadius) {
    const g = new THREE.Group();
    const R = slotRadius;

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

    const dishPhotoMat = new THREE.MeshStandardMaterial({
      map: getDishTex(imgUrl),
      roughness: 0.32,
      metalness: 0.04,
      emissive: 0x261810,
      emissiveIntensity: 0.2,
    });
    const foodDisc = add(new THREE.CircleGeometry(R * 0.86, 36), dishPhotoMat, 0, 0.038, 0, g, -Math.PI / 2);
    foodDisc.receiveShadow = !mobile;

    if (kind === 'drink') {
      const cup = new THREE.Group();
      cup.position.set(R * 0.56, 0.03, -R * 0.42);
      add(cyl(0.068, 0.052, 0.16, 18, true), M.glassCup, 0, 0.08, 0, cup);
      add(cyl(0.062, 0.048, 0.115, 18), S({color: 0xf0a6b8, roughness: 0.22, transparent: true, opacity: 0.85}), 0, 0.062, 0, cup);
      add(new THREE.TorusGeometry(0.068, 0.004, 6, 18), M.gold, 0, 0.16, 0, cup, Math.PI / 2);
      g.add(cup);
    }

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
  const plateLanternsGrp = new THREE.Group();
  plateLanternsGrp.visible = false;
  IN.add(plateLanternsGrp);

  const plateLanterns = SLOT.map((s, si) => {
    const g = new THREE.Group();
    g.position.set(s.x, 1.82, s.z);
    plateLanternsGrp.add(g);
    add(cyl(0.005, 0.005, 1.1, 6), M.gold, 0, 0.68, 0, g);
    add(cyl(0.062, 0.062, 0.032, 16), M.woodDeep, 0, 0.135, 0, g);
    add(cyl(0.062, 0.062, 0.032, 16), M.woodDeep, 0, -0.135, 0, g);
    const pMat = S({
      color: 0xffdf9e,
      emissive: 0xffb347,
      emissiveIntensity: 1.65,
      roughness: 0.85,
    });
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.115, 20, 14), pMat);
    body.scale.set(0.88, 1.15, 0.88);
    g.add(body);
    [-0.055, 0, 0.055].forEach(ry => {
      const rr = Math.sqrt(Math.max(0.001, 1 - (ry / 0.13) ** 2)) * 0.102;
      add(new THREE.TorusGeometry(rr, 0.004, 6, 20), M.woodDeep, 0, ry, 0, g, Math.PI / 2);
    });
    [-0.02, 0, 0.02].forEach(ox => add(cyl(0.004, 0.003, 0.08, 4), M.burg, ox, -0.19, 0, g));
    const hMat = haloMat.clone();
    const sp = new THREE.Sprite(hMat);
    sp.scale.set(0.68, 0.68, 0.68);
    g.add(sp);
    return {g, pMat, hMat, sp, state: 'on', val: 1, target: 1, phase: si * 1.9};
  });

  /* ===================== FLOATING PINK SAKURA PETALS ===================== */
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
    approach: () => ({
      pos: V(0, 6.2, 26.5),
      look: V(0, 3.6, -2.5),
      fov: portrait() ? 56 : 48,
      off: 0,
      offX: 0,
    }),
    door: () => ({
      pos: V(0, 2.45, 7.8),
      look: V(0, 2.8, -1.5),
      fov: portrait() ? 58 : 50,
      off: 0,
      offX: 0,
    }),
    threshold: () => ({
      pos: V(0, 2.35, -0.4),
      look: V(0, 2.4, -14.5),
      fov: portrait() ? 64 : 56,
      off: 0,
      offX: 0,
    }),
    hall: () => ({
      pos: V(0, 3.85, -1.8),
      look: V(0, 1.8, -15.2),
      fov: portrait() ? 70 : 60,
      off: 0,
      offX: 0,
    }),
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
    async approachDoor() {
      cam.pos.copy(camera.position);
      cam.look.copy(extTarget);
      await fly('approach', 1.9);
      await fly('door', 1.6);
    },
    async backToExterior() {
      await fly('hero', 1.6);
    },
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

      if (tw) tw.step();

      const slideDist = doorOpen * (DW * 0.49);
      doorL.position.x = -DW / 4 - slideDist;
      doorR.position.x = DW / 4 + slideDist;

      const insideMix = clamp((-camera.position.z + 1.2) / 6.5, 0, 1);
      scene.fog.color.lerpColors(extFogColor, intFogColor, insideMix);
      scene.fog.density = lerp(0.00145, 0.0085, insideMix);
      warmKey.intensity = lerp(0.96, 0.25, insideMix);
      moonKey.intensity = lerp(0.75, 0.2, insideMix);
      hemi.intensity = lerp(0.84, 0.64, insideMix);

      yaw += (yawT - yaw) * 0.08;
      pitch += (pitchT - pitch) * 0.08;

      camera.position.copy(cam.pos);
      const lk = cam.look.clone();

      if (view === 'hero' && !tw) {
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

      incenseWisps.forEach(w => {
        const cyc = (t * 0.42 + w.phase) % 1;
        w.sp.position.y = 0.92 + cyc * 1.15;
        w.sp.position.x = Math.sin(t * 1.4 + w.phase * 4) * 0.14 * cyc;
        w.sp.material.opacity = Math.sin(cyc * Math.PI) * 0.24;
        const sc = 0.24 + cyc * 0.46;
        w.sp.scale.set(sc, sc, 1);
      });

      PT.forEach((p, i) => {
        p.y -= p.vy * dt;
        p.ph += dt * 1.75;
        p.x += Math.sin(p.ph) * 0.65 * dt + p.vx * dt;
        p.z += Math.cos(p.ph * 0.8) * 0.42 * dt;
        p.r += dt * 1.35;
        if (p.y < GROUND_Y + 0.15) spawnPetal(p, false, i);
        pe.set(p.r, p.r * 0.75, p.ph);
        pq.setFromEuler(pe);
        pm.compose(V(p.x, p.y, p.z), pq, V(p.sc, p.sc, p.sc));
        pet.setMatrixAt(i, pm);
      });
      pet.instanceMatrix.needsUpdate = true;

      renderer.render(scene, camera);
    },
  };

  api.frame();
  return api;
}

/* =====================================================================================
   REAL-TIME 3D VERTICAL EXPLODED DISH & DRINK DECONSTRUCTION STAGE (FOR ALL MENU ITEMS)
   ===================================================================================== */
export function createDish3D(canvas, dish) {
  if (!canvas || !dish) return null;

  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.24;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 40);
  camera.position.set(0, 2.45, 7.0);
  camera.lookAt(0, 1.45, 0);

  scene.add(new THREE.HemisphereLight(0xfff4e0, 0x0b3026, 1.15));
  const keyL = new THREE.DirectionalLight(0xffdfb8, 2.4);
  keyL.position.set(3.2, 5.8, 4.0);
  scene.add(keyL);
  const rimL = new THREE.DirectionalLight(0xf6b8cc, 1.4);
  rimL.position.set(-3.8, 3.2, -2.5);
  scene.add(rimL);
  const warmUp = new THREE.PointLight(0xffaa48, 2.6, 12, 1.5);
  warmUp.position.set(0, 1.2, 2.8);
  scene.add(warmUp);

  const S = o => new THREE.MeshStandardMaterial(o);
  const root = new THREE.Group();
  scene.add(root);

  const imgSrc = dish.img ? (window.__A ? window.__A(dish.img) : dish.img) : '';
  const dishTex = imgSrc ? new THREE.TextureLoader().load(imgSrc) : null;
  if (dishTex) dishTex.colorSpace = THREE.SRGBColorSpace;

  const id = (dish.id || '').toLowerCase();
  const fullName = ((dish.nameAr || '') + ' ' + (dish.name || '') + ' ' + id).toLowerCase();
  const isDrink =
    dish.course === 'drink' ||
    /سموذي|عصير|ماتشا|مشروب|شاي|قهوة|كركديه|موهيتو|لاتيه|اسبريسو|يوزو|هوجيتشا|سينشا|smoothie|drink|tea|coffee|matcha|juice/.test(fullName);
  const isBowl =
    !isDrink &&
    (/رامن|سوبا|شوربة|فول|جريش|سليق|مرقوق|قرصان|كاري|ramen|soba|soup|bowl/.test(fullName) ||
      ['kabsa-ramen', 'miso-foul', 'balaleet-soba', 'cucumber-miso', 'tamarind-soba'].includes(id));

  /* ---------- 1. القاعدة السفلية (كأس للتقديم أو وعاء عميق أو طبق مسطح بحافة ذهبية) ---------- */
  const baseGrp = new THREE.Group();
  root.add(baseGrp);
  const darkCer = S({color: 0x1a1715, roughness: 0.28, metalness: 0.14});
  const goldMat = S({color: 0xd8b26a, roughness: 0.25, metalness: 0.88});

  if (isDrink) {
    const saucer = new THREE.Mesh(
      new THREE.LatheGeometry(
        [[0, 0], [0.78, 0], [0.98, 0.08], [0.92, 0.1], [0.72, 0.04], [0, 0.04]].map(
          ([a, b]) => new THREE.Vector2(a, b)
        ),
        36
      ),
      darkCer
    );
    baseGrp.add(saucer);
    const glassM = S({
      color: 0xffffff,
      transparent: true,
      opacity: 0.26,
      roughness: 0.05,
      metalness: 0.15,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const glassWall = new THREE.Mesh(new THREE.CylinderGeometry(0.64, 0.5, 1.18, 32, 1, true), glassM);
    glassWall.position.y = 0.65;
    baseGrp.add(glassWall);

    const liqCol = /ماتشا|matcha/.test(fullName)
      ? 0x6b9838
      : /ورد|ساكورا|rose|sakura/.test(fullName)
      ? 0xf09bb6
      : /كركديه|hibiscus|رمان|فراولة/.test(fullName)
      ? 0xb81d3a
      : /مانجو|mango|برتقال|يوزو|yuzu/.test(fullName)
      ? 0xf5a623
      : /قهوة|هوجيتشا|تمر|شوكولاتة|coffee|hojicha|date/.test(fullName)
      ? 0x7a4826
      : 0xd8941c;

    const liq = new THREE.Mesh(
      new THREE.CylinderGeometry(0.58, 0.45, 0.82, 32),
      S({color: liqCol, roughness: 0.16, transparent: true, opacity: 0.9})
    );
    liq.position.y = 0.5;
    baseGrp.add(liq);

    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.64, 0.016, 8, 36), goldMat);
    rim.rotation.x = Math.PI / 2;
    rim.position.y = 1.24;
    baseGrp.add(rim);
  } else if (isBowl) {
    const pts = [
      [0, 0], [0.48, 0], [0.54, 0.14], [0.88, 0.34], [1.14, 0.64], [1.22, 0.82],
      [1.16, 0.84], [1.06, 0.62], [0.78, 0.34], [0.44, 0.16], [0, 0.16],
    ].map(([a, b]) => new THREE.Vector2(a, b));
    baseGrp.add(new THREE.Mesh(new THREE.LatheGeometry(pts, 44), darkCer));
    const goldRim = new THREE.Mesh(new THREE.TorusGeometry(1.19, 0.015, 8, 44), goldMat);
    goldRim.rotation.x = Math.PI / 2;
    goldRim.position.y = 0.83;
    baseGrp.add(goldRim);
    const surface = new THREE.Mesh(
      new THREE.CircleGeometry(1.1, 36),
      S(dishTex ? {map: dishTex, roughness: 0.35} : {color: 0x3b2a1e, roughness: 0.4})
    );
    surface.rotation.x = -Math.PI / 2;
    surface.position.y = 0.72;
    baseGrp.add(surface);
  } else {
    const pts = [
      [0, 0], [0.78, 0], [1.18, 0.08], [1.28, 0.17], [1.22, 0.19], [1.1, 0.1], [0.72, 0.05], [0, 0.05],
    ].map(([a, b]) => new THREE.Vector2(a, b));
    baseGrp.add(new THREE.Mesh(new THREE.LatheGeometry(pts, 44), darkCer));
    const rim = new THREE.Mesh(new THREE.TorusGeometry(1.25, 0.015, 8, 44), goldMat);
    rim.rotation.x = Math.PI / 2;
    rim.position.y = 0.175;
    baseGrp.add(rim);
    const surface = new THREE.Mesh(
      new THREE.CircleGeometry(1.06, 36),
      S(dishTex ? {map: dishTex, roughness: 0.32} : {color: 0x3b2a1e, roughness: 0.4})
    );
    surface.rotation.x = -Math.PI / 2;
    surface.position.y = 0.065;
    baseGrp.add(surface);
  }

  /* ---------- 2. مُولِّد الطبقات ثلاثية الأبعاد لجميع مكونات الأطباق والمشروبات ---------- */
  function makeLayerMesh(textRaw) {
    const t = (textRaw || '').toLowerCase();
    const g = new THREE.Group();

    const guideRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.84, 0.006, 6, 36),
      S({color: 0xd8b26a, transparent: true, opacity: 0.25, roughness: 0.3})
    );
    guideRing.rotation.x = Math.PI / 2;
    g.add(guideRing);

    // أ) بهارات وتوابل وأعشاب وزعفران وسمسم ومكسرات
    if (/هيل|قرفة|لومي|زعفران|قرنفل|فلفل|كمون|كزبرة|بقدونس|نعناع|زعتر|سمسم|مكسرات|فستق|لوز|بصل أخضر|ورق|ورد|ساكورا|cardamom|cinnamon|saffron|sesame|mint|herbs|spices/.test(t)) {
      if (/نعناع|كزبرة|بقدونس|زعتر|ورق|mint|herbs/.test(t)) {
        const leafMat = S({color: 0x2f8a3e, roughness: 0.55, side: THREE.DoubleSide});
        for (let i = 0; i < 7; i++) {
          const a = (i / 7) * Math.PI * 2;
          const lf = new THREE.Mesh(new THREE.CircleGeometry(0.14, 10), leafMat);
          lf.scale.set(1.45, 0.72, 1);
          lf.position.set(Math.cos(a) * 0.36, (i % 2) * 0.07, Math.sin(a) * 0.36);
          lf.rotation.set(-0.9 + (i % 3) * 0.2, a, 0.3);
          g.add(lf);
        }
        return g;
      }

      if (/ورد|ساكورا|كرز|rose|sakura/.test(t)) {
        const roseMat = S({color: 0xf498b8, emissive: 0xb83868, emissiveIntensity: 0.25, roughness: 0.45, side: THREE.DoubleSide});
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * Math.PI * 2;
          const pt = new THREE.Mesh(new THREE.CircleGeometry(0.12, 10), roseMat);
          pt.scale.set(1.3, 0.85, 1);
          pt.position.set(Math.cos(a) * 0.38, (i % 3) * 0.05, Math.sin(a) * 0.38);
          pt.rotation.set(0.5, a, 0.4);
          g.add(pt);
        }
        return g;
      }

      // توابل مشكلة / هيل / قرفة / لومي / زعفران / سمسم / مكسرات
      const hasCardamom = /هيل|cardamom/.test(t);
      const hasCinnamon = /قرفة|cinnamon/.test(t);
      const hasLoomi = /لومي/.test(t);
      const hasSaffron = /زعفران|saffron/.test(t);

      if (hasCinnamon) {
        const cinMat = S({color: 0x6b3218, roughness: 0.82});
        const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.95, 12), cinMat);
        stick.rotation.set(0.15, 0.2, Math.PI / 2 - 0.18);
        g.add(stick);
      }
      if (hasLoomi) {
        const loomiMat = S({color: 0x261d17, roughness: 0.88});
        const loomi = new THREE.Mesh(new THREE.SphereGeometry(0.16, 18, 14), loomiMat);
        loomi.position.set(0.32, 0.08, 0.06);
        g.add(loomi);
      }
      if (hasSaffron) {
        const safMat = S({color: 0xd93018, emissive: 0x8c1808, emissiveIntensity: 0.35});
        for (let k = 0; k < 6; k++) {
          const th = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.26, 4), safMat);
          th.position.set(-0.2 + (k - 2.5) * 0.07, 0.08, 0.14);
          th.rotation.set(0.5, k * 0.7, 0.8);
          g.add(th);
        }
      }

      const podMat = S({
        color: hasCardamom ? 0x6b9e42 : /فستق/.test(t) ? 0x7cb342 : /سمسم/.test(t) ? 0xf5e6c8 : 0x8a5a32,
        roughness: 0.62,
      });
      const seedMat = S({color: 0x2b1810, roughness: 0.5});
      const count = hasCardamom || !hasCinnamon ? 6 : 4;
      for (let i = 0; i < count; i++) {
        const a = (i / count) * Math.PI * 2;
        const podGrp = new THREE.Group();
        const pod = new THREE.Mesh(new THREE.SphereGeometry(0.1, 14, 10), podMat);
        pod.scale.set(0.75, 1.35, 0.75);
        podGrp.add(pod);
        if (hasCardamom) {
          const core = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), seedMat);
          core.position.y = 0.02;
          podGrp.add(core);
        }
        podGrp.position.set(Math.cos(a) * 0.28, (i % 2) * 0.06, Math.sin(a) * 0.28);
        podGrp.rotation.set(0.35 + (i % 3) * 0.2, a, 0.25);
        g.add(podGrp);
      }
      return g;
    }

    // ب) زبادي / كريمة / لبنة / قشطة / رغوة / آيس كريم
    if (/زبادي|كريمة|لبنة|قشطة|فوم|رغوة|آيس|ماتشا كريمة|yogurt|cream|labneh|foam|ice cream/.test(t)) {
      const creamCol = /ماتشا/.test(t) ? 0x88b850 : /ورد|ساكورا/.test(t) ? 0xf8c4d4 : 0xfffaf0;
      const creamMat = S({color: creamCol, roughness: 0.28, metalness: 0.04});
      const swirlPts = [
        [0.0, 0.0],
        [0.25, 0.08],
        [0.45, 0.22],
        [0.34, 0.36],
        [0.12, 0.44],
        [0.0, 0.48],
      ].map(([r, y]) => new THREE.Vector2(r, y));
      const swirl = new THREE.Mesh(new THREE.LatheGeometry(swirlPts, 28), creamMat);
      swirl.rotation.z = 0.22;
      g.add(swirl);
      for (let k = 0; k < 5; k++) {
        const a = (k / 5) * Math.PI * 2;
        const puff = new THREE.Mesh(new THREE.SphereGeometry(0.08, 12, 10), creamMat);
        puff.position.set(Math.cos(a) * 0.42, 0.1 + (k % 2) * 0.08, Math.sin(a) * 0.42);
        g.add(puff);
      }
      return g;
    }

    // ج) بيض متبل / بيض رامن / تاماغوياكي
    if (/بيض|تاماغوياكي|egg|tamago/.test(t)) {
      const whiteM = S({color: 0xfaf4e6, roughness: 0.22});
      const yolkM = S({color: 0xf48c14, emissive: 0xc45808, emissiveIntensity: 0.22, roughness: 0.18});
      [-0.36, 0.36].forEach((ox, i) => {
        const eg = new THREE.Group();
        const w = new THREE.Mesh(new THREE.SphereGeometry(0.24, 20, 14), whiteM);
        w.scale.set(1.25, 0.52, 0.95);
        const y = new THREE.Mesh(new THREE.SphereGeometry(0.14, 16, 12), yolkM);
        y.scale.set(1.1, 0.55, 1.0);
        y.position.y = 0.065;
        eg.add(w, y);
        eg.position.set(ox, i * 0.07, i ? -0.1 : 0.1);
        eg.rotation.set(0.32, i ? -0.35 : 0.35, i ? -0.2 : 0.2);
        g.add(eg);
      });
      return g;
    }

    // د) نودلز / رامن / سوبا / شعيرية / بلاليط / أرز / جريش / سليق
    if (/نودلز|رامن|سوبا|شعيرية|بلاليط|أرز|رز|جريش|سليق|noodles|ramen|soba|rice/.test(t)) {
      const isRice = /أرز|رز|جريش|سليق|rice/.test(t);
      if (isRice) {
        const rCol = /صيادية|بني/.test(t) ? 0x8c5a32 : /كبسة|مضغوط|زعفران/.test(t) ? 0xe5be78 : 0xf7f1e3;
        const rMat = S({color: rCol, roughness: 0.72});
        for (let k = 0; k < 28; k++) {
          const a = k * 2.399,
            r = Math.sqrt(k / 28) * 0.58;
          const grn = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 8), rMat);
          grn.scale.set(1.25, 0.7, 0.9);
          grn.position.set(Math.cos(a) * r, (1 - r) * 0.16, Math.sin(a) * r);
          g.add(grn);
        }
      } else {
        const nCol = /سوبا|soba/.test(t) ? 0x8b7560 : 0xf4cf76;
        const nMat = S({color: nCol, roughness: 0.45});
        for (let s = 0; s < 8; s++) {
          const pts = [];
          for (let j = 0; j <= 12; j++) {
            const u = (j / 12) * 2 - 1;
            pts.push(
              new THREE.Vector3(u * 0.76, Math.sin(j * 1.4 + s) * 0.08 + (s - 3.5) * 0.02, Math.cos(j * 1.1 + s * 1.5) * 0.36)
            );
          }
          g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 20, 0.028, 6, false), nMat));
        }
      }
      return g;
    }

    // هـ) لحوم / حاشي / واغيو / دجاج / كاتسو / سلمون / روبيان
    if (/لحم|حاشي|واغيو|دجاج|كاتسو|سلمون|سمك|روبيان|beef|wagyu|chicken|katsu|salmon|shrimp/.test(t)) {
      const isSalmon = /سلمون|سمك|salmon/.test(t);
      const isChick = /دجاج|كاتسو|chicken|katsu/.test(t);
      const outer = S({color: isSalmon ? 0xc85828 : isChick ? 0xc87c2a : 0x4c2418, roughness: 0.42});
      const inner = S({color: isSalmon ? 0xf28c5c : isChick ? 0xf5ead6 : 0x9e4844, roughness: 0.38});
      const count = isSalmon ? 2 : 4;
      for (let i = 0; i < count; i++) {
        const sl = new THREE.Group();
        const slab = new THREE.Mesh(new THREE.BoxGeometry(isSalmon ? 0.84 : 0.42, 0.12, isSalmon ? 0.44 : 0.32), outer);
        const core = new THREE.Mesh(new THREE.BoxGeometry(isSalmon ? 0.76 : 0.34, 0.126, isSalmon ? 0.36 : 0.24), inner);
        sl.add(slab, core);
        sl.position.set((i - (count - 1) / 2) * (isSalmon ? 0.1 : 0.31), (i % 2) * 0.05, (i - (count - 1) / 2) * 0.09);
        sl.rotation.set(0.22, -0.3 + i * 0.18, -0.18);
        g.add(sl);
      }
      return g;
    }

    // و) مكعبات (مانجو، فواكه، جبن، ثلج، خضار مقطعة)
    if (/مانجو|مكعبات|جبن|ثلج|فواكه|خيار|طماطم|قرع|باذنجان|بطاطس|mango|cubes|cheese|ice|cucumber|tomato/.test(t)) {
      const cubeCol = /مانجو|mango/.test(t)
        ? 0xf59f16
        : /ثلج|ice/.test(t)
        ? 0xdff6ff
        : /جبن|cheese/.test(t)
        ? 0xfff6e0
        : /طماطم|tomato/.test(t)
        ? 0xd93829
        : /خيار|cucumber/.test(t)
        ? 0x56a844
        : /باذنجان/.test(t)
        ? 0x5a2858
        : 0xe68a2e;
      const isIce = /ثلج|ice/.test(t);
      const cubeMat = S({
        color: cubeCol,
        roughness: isIce ? 0.08 : 0.26,
        metalness: isIce ? 0.12 : 0.04,
        transparent: isIce,
        opacity: isIce ? 0.62 : 0.98,
      });
      const offsets = [
        [-0.36, 0.08, 0.18],
        [0.34, -0.05, 0.22],
        [-0.22, -0.08, -0.32],
        [0.28, 0.12, -0.26],
        [0.0, 0.16, 0.02],
        [-0.48, 0.0, -0.06],
        [0.46, 0.04, 0.04],
      ];
      offsets.forEach(([ox, oy, oz], idx) => {
        const sz = 0.18 + (idx % 3) * 0.04;
        const cb = new THREE.Mesh(new THREE.BoxGeometry(sz, sz, sz), cubeMat);
        cb.position.set(ox, oy, oz);
        cb.rotation.set(0.35 + idx * 0.4, idx * 0.7, 0.25 - idx * 0.2);
        g.add(cb);
      });
      return g;
    }

    // ز) معجنات، مقبلات، حلويات، تمر، فول، سوشي، تمبورا
    if (/جيوزا|سمبوسة|تاكوياكي|موتشي|أونيجيري|سوشي|بان كيك|تميس|ساندو|تمر|فول|كرات|لفائف|تمبورا|خبز|توست|gyoza|samosa|takoyaki|mochi|onigiri|sushi|pancake|dates|tempura/.test(t)) {
      const col = /تمر|dates/.test(t)
        ? 0x5c2b12
        : /موتشي|mochi/.test(t)
        ? 0xf8d8e4
        : /فول/.test(t)
        ? 0x9c7448
        : /سوشي|sushi/.test(t)
        ? 0x26322c
        : 0xdca04c;
      const mat = S({color: col, roughness: 0.55});
      const isTri = /سمبوسة|أونيجيري|samosa|onigiri/.test(t);
      const isFlat = /بان كيك|تميس|خبز|توست|pancake/.test(t);
      for (let i = 0; i < 3; i++) {
        const a = (i / 3) * Math.PI * 2 + 0.4;
        const geo = isTri
          ? new THREE.ConeGeometry(0.28, 0.22, 3)
          : isFlat
          ? new THREE.CylinderGeometry(0.45, 0.45, 0.13, 24)
          : new THREE.SphereGeometry(0.22, 18, 14);
        const m = new THREE.Mesh(geo, mat);
        if (isFlat) {
          m.position.set(0, i * 0.15 - 0.1, 0);
        } else {
          m.position.set(Math.cos(a) * 0.36, (i - 1) * 0.04, Math.sin(a) * 0.36);
        }
        m.rotation.set(0.15, a, 0.1);
        g.add(m);
      }
      return g;
    }

    // ح) سوائل، مرق، صلصات، صويا، حليب، عصير، عسل، دبس، كراميل
    if (/صويا|حليب|عصير|مرق|صلصة|صوص|عسل|كراميل|زيت|دبس|طحينة|تتبيلة|فوار|ماء|شاي|سموذي|ماتشا|كركديه|قهوة|soy|milk|juice|broth|sauce|honey|caramel|oil|tahini/.test(t)) {
      const col = /صويا|حليب|milk|soy/.test(t)
        ? 0xf7efe0
        : /كركديه|دقوس|طماطم|رمان/.test(t)
        ? 0xc42828
        : /ماتشا|زيت|matcha|oil/.test(t)
        ? 0x6ea034
        : /ورد|ساكورا|rose/.test(t)
        ? 0xf29ab6
        : /عسل|كراميل|مرق|دبس|تيرياكي|broth|honey|teriyaki/.test(t)
        ? 0xd98422
        : /طحينة|tahini/.test(t)
        ? 0xe8d8b8
        : 0xe8a428;
      const mat = S({
        color: col,
        emissive: col,
        emissiveIntensity: 0.18,
        roughness: 0.16,
        metalness: 0.08,
        transparent: true,
        opacity: 0.88,
        side: THREE.DoubleSide,
      });
      const splashPts = [
        [0.22, 0.0],
        [0.58, 0.06],
        [0.84, 0.22],
        [0.96, 0.42],
        [0.86, 0.3],
        [0.64, 0.12],
        [0.28, 0.04],
      ].map(([r, y]) => new THREE.Vector2(r, y));
      const splashGeo = new THREE.LatheGeometry(splashPts, 32);
      const posAttr = splashGeo.attributes.position;
      for (let i = 0; i < posAttr.count; i++) {
        const vx = posAttr.getX(i),
          vy = posAttr.getY(i),
          vz = posAttr.getZ(i);
        const ang = Math.atan2(vz, vx);
        posAttr.setY(i, vy + Math.sin(ang * 5) * 0.1 * Math.hypot(vx, vz));
      }
      splashGeo.computeVertexNormals();
      g.add(new THREE.Mesh(splashGeo, mat));
      for (let k = 0; k < 8; k++) {
        const a = (k / 8) * Math.PI * 2;
        const drop = new THREE.Mesh(new THREE.SphereGeometry(0.032 + (k % 2) * 0.012, 8, 8), mat);
        drop.position.set(Math.cos(a) * 0.88, 0.24 + (k % 3) * 0.09, Math.sin(a) * 0.88);
        g.add(drop);
      }
      return g;
    }

    // ط) شكل افتراضي أنيق لأي مكون إضافي غير مصنف
    const gemMat = S({color: 0xd8b26a, roughness: 0.35, metalness: 0.4});
    for (let k = 0; k < 5; k++) {
      const a = (k / 5) * Math.PI * 2;
      const m = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), gemMat);
      m.position.set(Math.cos(a) * 0.32, (k % 2) * 0.06, Math.sin(a) * 0.32);
      g.add(m);
    }
    return g;
  }

  /* ---------- 3. ترتيب وفصل مكونات أي طبق أو مشروب عمودياً ---------- */
  const rawIngs =
    dish.ingAr && dish.ingAr.length
      ? dish.ingAr
      : dish.ingredients && dish.ingredients.length
      ? dish.ingredients
      : ['مرق وتتبيلة خاصة', 'قاعدة الطبق', 'المكون الرئيسي', 'بهارات وزينة'];

  // عكس الترتيب ليكون العنصر الأخير/العلوي في الأعلى والمكونات الأساسية في الأسفل فوق الطبق/الكأس
  const stackedIngs = [...rawIngs].reverse();
  const baseY = isDrink ? 0.95 : isBowl ? 0.88 : 0.36;
  const stepY = stackedIngs.length > 5 ? 0.5 : 0.62;

  const layers = stackedIngs.map((txt, i) => {
    const mesh = makeLayerMesh(txt);
    const targetY = baseY + i * stepY;
    mesh.position.y = baseY;
    root.add(mesh);
    return {mesh, baseY, targetY, phase: i * 1.15};
  });

  // بتلات ساكورا طايرة حول المشهد
  const petMat = S({
    color: 0xf8b6cc,
    emissive: 0xc24874,
    emissiveIntensity: 0.35,
    side: THREE.DoubleSide,
    roughness: 0.6,
  });
  const floatPets = Array.from({length: 7}, (_, i) => {
    const p = new THREE.Mesh(new THREE.CircleGeometry(0.095, 8), petMat);
    p.scale.set(1.3, 0.82, 1);
    const a = (i / 7) * Math.PI * 2;
    p.position.set(Math.cos(a) * 1.65, 0.8 + (i % 4) * 0.65, Math.sin(a) * 1.35);
    scene.add(p);
    return {p, a, y0: p.position.y, spd: 0.5 + (i % 3) * 0.25};
  });

  let explode = 0,
    explodeTarget = 1;
  let rotY = 0,
    rotYT = 0.2,
    rotX = 0.06,
    rotXT = 0.06;
  let drag = null,
    t = 0,
    dead = false,
    rafId = 0;
  let lastW = 0,
    lastH = 0;

  const onDown = e => {
    drag = {x: e.clientX, y: e.clientY, ry: rotYT, rx: rotXT};
  };
  const onMove = e => {
    if (!drag) return;
    rotYT = drag.ry + (e.clientX - drag.x) * 0.012;
    rotXT = clamp(drag.rx + (e.clientY - drag.y) * 0.008, -0.35, 0.55);
  };
  const onUp = () => {
    drag = null;
  };
  canvas.addEventListener('pointerdown', onDown);
  addEventListener('pointermove', onMove);
  addEventListener('pointerup', onUp);

  function size() {
    const rect = canvas.getBoundingClientRect();
    const w = Math.round(rect.width || canvas.clientWidth || 340);
    const h = Math.round(rect.height || canvas.clientHeight || 280);
    if (w > 10 && h > 10 && (w !== lastW || h !== lastH)) {
      lastW = w;
      lastH = h;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    }
  }
  size();

  function tick() {
    if (dead) return;
    size();
    t += 0.016;
    explode += (explodeTarget - explode) * 0.08;
    if (!drag) rotYT += 0.004;
    rotY += (rotYT - rotY) * 0.1;
    rotX += (rotXT - rotX) * 0.1;
    root.rotation.y = rotY;
    root.rotation.x = rotX;

    layers.forEach((L, idx) => {
      const bob = Math.sin(t * 2.0 + L.phase) * 0.045 * explode;
      L.mesh.position.y = lerp(L.baseY, L.targetY, explode) + bob;
      L.mesh.rotation.y = Math.sin(t * 0.65 + idx) * 0.2 * explode;
      const sc = lerp(0.68, 1.05, Math.min(1, explode * 1.15));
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
    setExplode(v) {
      explodeTarget = clamp(v, 0, 1);
    },
    toggle() {
      explodeTarget = explodeTarget > 0.5 ? 0 : 1;
      return explodeTarget > 0.5;
    },
    get exploded() {
      return explodeTarget > 0.5;
    },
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
