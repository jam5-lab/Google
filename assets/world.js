/* Sakura Al Arab — Cinematic 3D Restaurant World (Three.js)
Saudi-Japanese architectural fusion set in a vibrant Downtown Cityscape:
• Deep emerald twilight sky, paved city avenues, crosswalks, sidewalks & streetlamps
• Urban plaza & approach leading to the multi-tiered dark-timber Japanese pavilion with hanging logo noren
• Interlocking Najdi/Diriyah sand-colored mud-brick fortress towers with stepped merlons & triangular vents
• Left fused Japanese pagoda tower + urban terraces + Riyadh skyline (Kingdom Centre & Al Faisaliah)
• Physical animated Japanese sliding entrance doors
• Grand wide interior hall with timber trusses, emerald walls, Najdi accents, panoramic sakura windows,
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
55,188,108,0.14)');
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
add(box(0.55, 0.16, 0.28), M.paperSoft, 0, 5.8, 0,g);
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
add(new THREE.SphereGeometry(0.095, 10, 8), M.gold,px, py + 1.38, pz, EXT);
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
g.fillStyle = rgba(145,205,222,latex
{0.08 + r() * 0.1}); g.fillRect(x + 2, y + 5, 28, 10); if (r() &lt; floorLitProb) { const warm = r() &lt; 0.62; const alpha = 0.35 + r() * 0.55; g.fillStyle = warm ?rgba(255,216,158,

{alpha}) : rgba(195,236,245, {alpha * 0.5});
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
g.fillStyle = r() < 0.55 ? rgba(255,228,178, {alpha});
g.fillRect(x + 3, y + 5, 30, 8);
}
}
}
for (let x = 0; x < w; x += 36.5) {
g.fillStyle = 'rgba(245,252,255,0.26)';
g.fi
