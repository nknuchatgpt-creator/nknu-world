// 高師大紙模型世界: 國立高雄師範大學 和平校區 (with 師大附中) as a pop-up paper campus, laid out from OpenStreetMap
// (scene.js; harness.js is the kit's, unchanged; campus-data.js comes from refs/nknu/osm2campus.py).
/* ---- PAPER SPEC --------------------------------------------------------------------------------------------------
BRIEF   "建立一個高師大紙模型世界", then "要把整個高師大校區都做出來 參考MAP 跟3D影像" (all of 和平校區, 師大附中 included)
        and "人物可以在裡面走" (the student walks the whole campus). Kaohsiung in December: dry, sunny, mild.
        References (refs/nknu, never shipped): OpenStreetMap (ODbL) for every footprint, path, pitch, garden and the pond;
        Google Maps satellite for the blue-violet track and its red bleachers, the solar roofs and the courts; place photos
        and Wikimedia Commons for the looks: pale cream / beige concrete blocks with ribbon windows and window hoods (特教大樓),
        the 10-floor 行政大樓 with its fine grid, 活動中心's grey-white stripes and vertical sign, the cream portal gate with
        brown lettering, the round plaza with a red ixora ring, cloud-pruned pines and a royal palm. Must-nots: no logo,
        no flags, no real people.
SUBJECT the whole campus at toy scale, every building where it stands. Reads first: the gate, the plaza, 行政大樓.
STOCK   cream cardstock, quiet fibre; facades printed as cast concrete; roofs pale, many with solar panels.
PALETTE lawn #cdd0a2 (washes #bfc690 #d6d3a6, gardens #b2bf7e); paving #e8dcc4; asphalt #aaa59c; lead family concrete
        cream #efe5cf, beige #e3d4b4 / #d8c6a2, warm white #f2ece0, stripe grey #a9aba4; accents ixora red #cf3d2e,
        bougainvillea #c43f7a, track blue-violet #7f84b4, brick bleachers #b8614a, solar navy #3b5578; glass #56717a;
        greens #5e7d45 #7d9550; ink #3a2618; shadow leak #9a5e34; haze #d9d2ad.
LIGHT   warm key from the upper left (the template's), fill ~0.3, amber leak; dusk / night: lit windows, lamps.
LENS    fov 26, pitch 49, dist 72. The campus grid is turned 20 deg on the page, so every block shows two faces.
FORMAT  16:9 (1600x900 review); other shapes through the harness (?aspect=9:16).
GROUND  lawns, gardens, OSM's footways and service roads, building aprons, the plaza ring, the track, field and courts,
        the pool, the pond; outside the campus wall the city streets (和平一路 with its planted median, 同慶路, 凱旋二路).
LAYOUT  OSM at 0.21 units a metre, 1.25 units a floor. The gate -> the plaza -> 行政大樓 (under the skybridges) -> 維也納森林
        and the pond -> 附中; south: 特教大樓 -> the track -> 體育館 and the courts; north: 文學大樓, the dorms, 研究大樓.
        The hero starts inside the gate.
MOTION  harness hinge springs; F folds the campus flat and raises it again.
LIFE    egrets, butterflies at the flowers, falling leaves and golden-rain capsules, cats, squirrels, pigeons, runners on the
        track, a turtle in the pond.
TYPES   prismFold on real footprints (every building; rooftop stair houses and tanks; the gate's legs and beam; bleacher
        tiers); boxes hung between buildings (skybridges); platforms on posts (scooter sheds); crosses (trees, topiary
        pines); cards (bushes, props, people, animals); printed regions.
SOUND   the harness's flaps + footsteps.
BANNED  look.md section 12, plus school logos, flags, real people.
QA      overview, midrise, test, walks through every part of the campus, mood=dusk; measure.py on the overview.
------------------------------------------------------------------------------------------------------------------ */
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { makeCard, layeredCard, clusterLayout, prismFold, platform } from 'papercraft/lib/paperkit-3d.js';
import { createLife } from 'papercraft/lib/paper-life.js';
import { createHarness, MOODS } from './harness.js';
import { CAMPUS } from './campus-data.js';

const { shade, mix, rgba } = P2;
const D = P2.draw2;
const CJK = "'Microsoft JhengHei', 'PingFang TC', 'Noto Sans TC', 'Heiti TC', sans-serif";

// ---- 1. palette: this campus's own ---------------------------------------------------------------------------------
const C = {
  ground: '#a9bc86', lawnA: '#a0b880', lawnB: '#aec08b', lawnC: '#99b27a', garden: '#89a666', brickWalk: '#d6b9a0', city: '#d9d1c0',
  pave: '#e8dcc4', pave2: '#ded0b4', service: '#c4bdb0', asphalt: '#aaa59c', roadLine: '#f3e8cf', curb: '#ddd2bd', ring: '#d6c4a2', island: '#aebb7c',
  track: '#7f84b4', trackLine: '#f1ead8', field: '#a3b56c', water: '#6fa3a0', waterDeep: '#3f7774', koi: '#e8793a',
  cream: '#efe5cf', cream2: '#eadbbd', beige: '#e3d4b4', beige2: '#d8c6a2', white: '#f2ece0', greyBand: '#a9aba4', sand: '#e3c497', peach: '#e7b58c',
  brick: '#b8614a', terra: '#c97a55', plaque: '#6e3524', glass: '#56717a', roof: '#d3cfc4', solar: '#3b5578', tank: '#e8e4da',
  banyan: '#56743f', leaf: '#5e7d45', leafB: '#7d9550', leafPale: '#b9c46a', palm: '#5a8048', palmTrunk: '#cbc3b0', pine: '#4d6b45',
  crownshaft: '#86a45a', bark: '#6b4a32', rain: '#6e8a45', capsule: '#e3876b', capsule2: '#d9a08a',
  magenta: '#c43f7a', hibiscus: '#d8432f', ixora: '#cf3d2e', gold: '#e5ad35', stone: '#b9ab92', ink: '#3a2618', steel: '#4f6a5a', shed: '#9fb8a8',
};

// ---- 2. the campus from OpenStreetMap: the grid (x = campus south, z = campus west, toward 和平一路) turned on the page --
const DEG = Math.PI / 180, ROT = 20 * DEG, cR = Math.cos(ROT), sR = Math.sin(ROT), GYAW = -ROT;   // GYAW: a piece square to the grid
const W = ([x, z]) => [x * cR - z * sR, x * sR + z * cR];          // grid -> page
const U = (x, z) => [x * cR + z * sR, -x * sR + z * cR];           // page -> grid
const Wp = (pts) => pts.map(W);
const polyArea = (p) => { let a = 0; for (let i = 0; i < p.length; i++) { const [x0, z0] = p[i], [x1, z1] = p[(i + 1) % p.length]; a += x0 * z1 - x1 * z0; } return a / 2; };
const inPoly = (x, z, p) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const [xi, zi] = p[i], [xj, zj] = p[j]; if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) c = !c; } return c; };
const segDist = (x, z, [x0, z0], [x1, z1]) => { const dx = x1 - x0, dz = z1 - z0, l2 = dx * dx + dz * dz || 1, t = Math.max(0, Math.min(1, ((x - x0) * dx + (z - z0) * dz) / l2)); return Math.hypot(x - x0 - t * dx, z - z0 - t * dz); };
const polyDist = (x, z, p, closed = true) => { let d = Infinity; for (let i = 0; i < p.length - (closed ? 0 : 1); i++) d = Math.min(d, segDist(x, z, p[i], p[(i + 1) % p.length])); return d; };
const bboxOf = (p) => p.reduce((b, [x, z]) => ({ x0: Math.min(b.x0, x), x1: Math.max(b.x1, x), z0: Math.min(b.z0, z), z1: Math.max(b.z1, z) }), { x0: Infinity, x1: -Infinity, z0: Infinity, z1: -Infinity });
const avg = (p) => p.reduce(([a, b], [x, z]) => [a + x / p.length, b + z / p.length], [0, 0]);
const rectG = (x0, z0, x1, z1) => [[x0, z1], [x1, z1], [x1, z0], [x0, z0]];          // a grid rectangle, front (west) edge first
const circ = (cx, cz, r, n = 72) => Array.from({ length: n }, (_, i) => [cx + Math.cos(i / n * 6.2832) * r, cz + Math.sin(i / n * 6.2832) * r]);

// the campus wall (grid): 和平一路 on the west, 同慶路 north, 凱旋二路 east, the alleys south
const EDGE_G = [[-32.5, 10.6], [62, 10.6], [62, -23.4], [51.5, -23.4], [51.5, -39], [33.5, -39], [33.5, -56.8], [-32.5, -56.8]];
const EDGE = Wp(EDGE_G);
const FLOOR = 1.25;
const STYLES = {
  行政大樓: { floors: 10, wall: C.cream, look: 'grid', sign: '行政大樓', crown: '國立高雄師範大學', entrance: true },
  圖書館: { floors: 5, wall: C.beige, look: 'bands', sign: '圖書館', solar: true, entrance: true },
  教育大樓: { floors: 5, wall: C.cream, look: 'bands', sign: '教育大樓', solar: true, entrance: true },
  文學大樓: { floors: 5, wall: C.beige2, look: 'hoods', sign: '文學大樓', entrance: true },
  愛閱館: { floors: 3, wall: C.white, look: 'hoods', sign: '愛閱館', entrance: true },
  特教大樓: { floors: 4, wall: C.white, look: 'hoods', sign: '特教大樓', entrance: true },
  活動中心: { floors: 4, wall: C.white, look: 'stripes', sign: '活動中心', vsign: true, entrance: true, solar: true },
  芝心樓: { floors: 6, wall: C.beige, look: 'dorm', sign: '芝心樓' },
  蘭苑: { floors: 6, wall: C.cream, look: 'dorm', sign: '蘭苑' },
  涵泳樓: { floors: 5, wall: C.beige2, look: 'dorm', sign: '涵泳樓' },
  研究生宿舍: { floors: 5, wall: C.white, look: 'dorm', sign: '研究生宿舍' },
  研究大樓: { floors: 5, wall: C.cream, look: 'bands', sign: '研究大樓', solar: true, entrance: true },
  逸清樓: { floors: 5, wall: C.beige, look: 'hoods', sign: '逸清樓', entrance: true },
  綜合大樓: { floors: 6, wall: C.cream, look: 'bands', sign: '綜合大樓', solar: true, entrance: true },
  雋永樓: { floors: 4, wall: C.white, look: 'hoods', sign: '雋永樓', entrance: true },
  晨曦樓: { floors: 4, wall: C.beige, look: 'hoods', sign: '晨曦樓', entrance: true },
  國立高師大附中圖書館: { floors: 3, wall: C.cream, look: 'bands', sign: '附中圖書館', entrance: true },
  體育館: { floors: 3, wall: C.white, look: 'hall', sign: '體育館', solar: true, entrance: true },
  教職員宿舍: { floors: 4, wall: C.beige, look: 'dorm' },
  單身宿舍: { floors: 4, wall: C.cream, look: 'dorm' },
  1593948461: { floors: 4, wall: C.white, look: 'hoods' },            // 附中's south wing
  1562623205: { floors: 1, wall: C.cream2, look: 'hall', small: true }, // the track's equipment hut
};
const CITY_WALLS = [C.city, '#d6c7b0', '#cfc3b4', '#e0d6c2', '#c9c9bf'];
const BRIDGES = ['1593948465', '1593948466'];                        // 行政大樓's skybridges to 圖書館 and 教育大樓
const inCampusG = (gx, gz) => inPoly(gx, gz, EDGE_G);
const BLDGS = CAMPUS.buildings.filter((b) => !BRIDGES.includes(b.id) && b.kind !== 'roof').map((b, i) => {
  const [gx, gz] = avg(b.pts), campus = inCampusG(gx, gz);
  const style = STYLES[b.name] || STYLES[b.id] || (campus ? { floors: 4, wall: C.cream, look: 'hoods' }
    : { floors: b.kind === 'hospital' ? 7 : 3 + (i % 3), wall: CITY_WALLS[i % CITY_WALLS.length], look: 'dorm', city: true });
  return { ...b, campus, style, g: b.pts, pts: Wp(b.pts), seed: 1000 + i * 17 };
});
const B = Object.fromEntries(BLDGS.filter((b) => b.name && b.campus).map((b) => [b.name, b]));
const GARDENS = CAMPUS.gardens.map((g) => ({ ...g, w: Wp(g.pts) }));
const FOREST_G = CAMPUS.gardens.find((g) => g.name === '維也納森林').pts;
const POND_G = CAMPUS.water[0].pts, POND = Wp(POND_G);
const PITCH = (name) => CAMPUS.pitches.find((p) => p.name === name);
// the 400 m track round OSM's 足球場 (the field), along the grid's x: straights 17.7 units, inner radius 7.7, 2.05 of lanes
const FIELD_G = PITCH('足球場').pts, [fx0, fz0] = avg(FIELD_G);
const TR = { x: fx0, z: fz0, S: 8.85, r: 7.7, lane: 2.05 };
const stadPts = (r, n = 22) => { const out = [];
  for (let i = 0; i <= n; i++) { const a = -Math.PI / 2 + i / n * Math.PI; out.push([TR.x + TR.S + Math.cos(a) * r, TR.z + Math.sin(a) * r]); }
  for (let i = 0; i <= n; i++) { const a = Math.PI / 2 + i / n * Math.PI; out.push([TR.x - TR.S + Math.cos(a) * r, TR.z + Math.sin(a) * r]); }
  return out; };
const stadAt = (s, R) => { const L = 2 * TR.S, Pc = Math.PI * R, P = 2 * L + 2 * Pc; s = ((s % P) + P) % P;   // round the track, anticlockwise on the page
  if (s < L) return [TR.x - TR.S + s, TR.z - R]; s -= L;
  if (s < Pc) { const a = -Math.PI / 2 + s / R; return [TR.x + TR.S + Math.cos(a) * R, TR.z + Math.sin(a) * R]; } s -= Pc;
  if (s < L) return [TR.x + TR.S - s, TR.z + R]; s -= L;
  const a = Math.PI / 2 + s / R; return [TR.x - TR.S + Math.cos(a) * R, TR.z + Math.sin(a) * R]; };
const trackD = (gx, gz) => segDist(gx, gz, [TR.x - TR.S, TR.z], [TR.x + TR.S, TR.z]);
const PLAZA_G = { x: 0, z: 0, r: 5.4, island: 2.7 };                  // OSM's round garden, its drive ring widened a little
const GATE_G = { x: 0, z: 9.7, span: 4.8 };                           // the portal on 和平一路
const SHEDS_G = [{ x0: -21.6, x1: -4.3, z0: 7.7, z1: 9.9, seed: 970 }, { x0: 4.3, x1: 15.0, z0: 8.1, z1: 10.1, seed: 980 }];   // 北車棚 / 南車棚, their gate ends trimmed
const BLEACH_G = { x0: TR.x - TR.S + 0.6, x1: TR.x + TR.S - 0.6, z: TR.z - TR.r - TR.lane - 0.45, tiers: 3, step: 0.72, rise: 0.55 };
const HERO_AT = W([3.4, 3.9]);

const H = createHarness({
  ground: C.ground, play: true, subject: HERO_AT, focus: [HERO_AT[0], 1.5, HERO_AT[1]],
  bounds: { x0: -76, x1: 96, z0: -88, z1: 54 },
  view: { pitch: 49, dist: 76, target: [1.0, 1.5, -1.0] },
  testView: { dist: 40, target: [4, 1.5, -8] },
  walkArea: { x0: -37, x1: 68, z0: -66, z1: 31 },   // the camera follows him anywhere in it; the campus wall keeps him in
  autoOpen: false,   // a click never folds the world (a player clicks to focus, then walks): F folds and raises it
  light: { leak: '#9a5e34' }, lens: { haze: '#d9d2ad' },
  moods: { ...MOODS, dusk: { ...MOODS.dusk, post: { ...MOODS.dusk.post, haze: '#c69a92' } } },
});
const { walk, flags } = H;
let RES = 1;
const popup = (pts, paint, o = {}) => H.popup(pts, paint, { res: RES, ...o });

// ---- the campus mask: one byte a half unit. Buildings and water stop him, paving is walked but never planted, the city
// outside the wall is off limits; a distance field from all of it keeps the planting off the paths and walls ------------
const BLD = 1, HARD = 2, PAVED = 4, OUT = 8;
const GR = { x0: H.bounds.x0, z0: H.bounds.z0, s: 0.5 }; GR.nx = Math.ceil((H.bounds.x1 - GR.x0) / GR.s); GR.nz = Math.ceil((H.bounds.z1 - GR.z0) / GR.s);
const MASK = new Uint8Array(GR.nx * GR.nz), DIST = new Float32Array(GR.nx * GR.nz), DISTB = new Float32Array(GR.nx * GR.nz);
const cellOf = (x, z) => { const i = Math.floor((x - GR.x0) / GR.s), j = Math.floor((z - GR.z0) / GR.s); return i < 0 || j < 0 || i >= GR.nx || j >= GR.nz ? -1 : j * GR.nx + i; };
const maskAt = (x, z) => { const c = cellOf(x, z); return c < 0 ? OUT : MASK[c]; };
const distAt = (x, z) => { const c = cellOf(x, z); return c < 0 ? 0 : DIST[c]; };
const distB = (x, z) => { const c = cellOf(x, z); return c < 0 ? 0 : DISTB[c]; };
const eachCell = (b, m, fn) => { const i0 = Math.max(0, Math.floor((b.x0 - m - GR.x0) / GR.s)), i1 = Math.min(GR.nx - 1, Math.ceil((b.x1 + m - GR.x0) / GR.s)), j0 = Math.max(0, Math.floor((b.z0 - m - GR.z0) / GR.s)), j1 = Math.min(GR.nz - 1, Math.ceil((b.z1 + m - GR.z0) / GR.s));
  for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) fn(GR.x0 + (i + 0.5) * GR.s, GR.z0 + (j + 0.5) * GR.s, j * GR.nx + i); };
const markPoly = (pts, bit, m = 0) => eachCell(bboxOf(pts), m, (x, z, c) => { if (inPoly(x, z, pts) || (m > 0 && polyDist(x, z, pts) < m)) MASK[c] |= bit; });
const markLine = (pts, half, bit) => { for (let k = 0; k < pts.length - 1; k++) eachCell(bboxOf([pts[k], pts[k + 1]]), half, (x, z, c) => { if (segDist(x, z, pts[k], pts[k + 1]) <= half) MASK[c] |= bit; }); };
const markCircle = (x0, z0, r, bit) => eachCell({ x0: x0 - r, x1: x0 + r, z0: z0 - r, z1: z0 + r }, 0, (x, z, c) => { if (Math.hypot(x - x0, z - z0) < r) MASK[c] |= bit; });
const PATHW = { service: 1.0, footway: 0.62, cycleway: 0.62, steps: 0.55 };
{
  eachCell(H.bounds, 0, (x, z, c) => { if (!inPoly(x, z, EDGE)) MASK[c] |= OUT; });
  for (const b of BLDGS) markPoly(b.pts, BLD, 0.35);
  for (const id of BRIDGES) markPoly(Wp(CAMPUS.buildings.find((b) => b.id === id).pts), PAVED);   // walked under, never planted
  markPoly(POND, HARD, 0.2);
  for (const p of CAMPUS.paths) markLine(Wp(p.pts), PATHW[p.hw] ?? 0.75, PAVED);
  for (const p of CAMPUS.pitches) markPoly(Wp(p.pts), PAVED, 0.4);
  markPoly(Wp(stadPts(TR.r + TR.lane + 0.4)), PAVED);
  const [px, pz] = W([PLAZA_G.x, PLAZA_G.z]); markCircle(px, pz, PLAZA_G.r + 0.3, PAVED); markCircle(px, pz, PLAZA_G.island + 0.15, HARD);
  markLine(Wp([[GATE_G.x, 11.2], [GATE_G.x, 4.6]]), 2.3, PAVED);
  for (const s of SHEDS_G) markPoly(Wp(rectG(s.x0, s.z0, s.x1, s.z1)), HARD, 0.3);
  markPoly(Wp(rectG(BLEACH_G.x0, BLEACH_G.z - BLEACH_G.tiers * BLEACH_G.step, BLEACH_G.x1, BLEACH_G.z)), HARD, 0.3);
  for (const b of BLDGS) markLine([...b.pts, b.pts[0]], 0.9, PAVED);   // aprons
  // the distance (units) from anything paved, built or outside (DIST), and from blocks, water and the wall (DISTB): chamfer
  const s = GR.s, d2 = s * Math.SQRT2, nx = GR.nx;
  for (const [DF, bits] of [[DISTB, BLD | HARD | OUT], [DIST, 255]]) {
  for (let c = 0; c < MASK.length; c++) DF[c] = MASK[c] & bits ? 0 : 1e9;
  for (let j = 0; j < GR.nz; j++) for (let i = 0; i < nx; i++) { const c = j * nx + i; let d = DF[c];
    if (i > 0) d = Math.min(d, DF[c - 1] + s); if (j > 0) { d = Math.min(d, DF[c - nx] + s); if (i > 0) d = Math.min(d, DF[c - nx - 1] + d2); if (i < nx - 1) d = Math.min(d, DF[c - nx + 1] + d2); } DF[c] = d; }
  for (let j = GR.nz - 1; j >= 0; j--) for (let i = nx - 1; i >= 0; i--) { const c = j * nx + i; let d = DF[c];
    if (i < nx - 1) d = Math.min(d, DF[c + 1] + s); if (j < GR.nz - 1) { d = Math.min(d, DF[c + nx] + s); if (i < nx - 1) d = Math.min(d, DF[c + nx + 1] + d2); if (i > 0) d = Math.min(d, DF[c + nx - 1] + d2); } DF[c] = d; }
  }
}
walk.block((x, z) => (maskAt(x, z) & (BLD | HARD | OUT)) !== 0);
const keepCircles = [];
const mark = (x, z, r) => keepCircles.push([x, z, r]);
const free = (x, z, m = 0) => distAt(x, z) > 1.0 + m && keepCircles.every(([cx, cz, r]) => Math.hypot(x - cx, z - cz) > r + m);
const facadeAhead = (x, z) => [0.6, 1.4, 2.2, 3.0].some((d) => maskAt(x, z - d) & BLD);   // a tall tree here would hide a facade
const isPaved = (x, z) => (maskAt(x, z) & PAVED) !== 0;

// ---- 3. the printed ground ------------------------------------------------------------------------------------------
H.printGround(({ g, ppu, X, Z, rnd, washes, torn, bandOf, line, drifts, water }) => {
  washes([C.lawnA, C.lawnA, C.lawnB, C.lawnC]);
  const trace = (pts, close = true) => { g.beginPath(); pts.forEach(([x, z], i) => (i ? g.lineTo(X(x), Z(z)) : g.moveTo(X(x), Z(z)))); if (close) g.closePath(); };
  const grit = (pts, n, col = C.pave) => {   // fine grit inside a paved region: never a bare pale strip
    const b = bboxOf(pts); g.save(); trace(pts); g.clip();
    for (let k = 0; k < n; k++) { const x = b.x0 + rnd() * (b.x1 - b.x0), z = b.z0 + rnd() * (b.z1 - b.z0), rr = (0.05 + rnd() * 0.07) * ppu;
      g.fillStyle = rnd() < 0.6 ? rgba(shade(col, -0.28), 0.5) : rgba('#fff6e2', 0.7); g.beginPath(); g.ellipse(X(x), Z(z), rr * 1.3, rr, rnd() * 3, 0, 7); g.fill(); }
    g.restore();
  };
  const tiles = (pts, step, col, alpha = 0.14) => {   // paving courses square to the grid
    const gp = pts.map(([x, z]) => U(x, z)), b = bboxOf(gp); g.save(); trace(pts); g.clip(); g.strokeStyle = rgba(col, alpha); g.lineWidth = 0.07 * ppu;
    for (let gz = b.z0, row = 0; gz < b.z1; gz += step, row++) { trace([W([b.x0, gz]), W([b.x1, gz])], false); g.stroke();
      for (let gx = b.x0 + (row % 2) * step; gx < b.x1; gx += step * 2) { trace([W([gx, gz]), W([gx, gz + step])], false); g.stroke(); } }
    g.restore();
  };
  // the city outside the campus wall: pale paving, its streets (和平一路 with a planted median), the wall itself
  const B0 = H.bounds;
  g.save(); g.beginPath(); g.rect(X(B0.x0), Z(B0.z0), (B0.x1 - B0.x0) * ppu, (B0.z1 - B0.z0) * ppu); EDGE.forEach(([x, z], i) => (i ? g.lineTo(X(x), Z(z)) : g.moveTo(X(x), Z(z)))); g.closePath(); g.fillStyle = C.city; g.fill('evenodd'); g.restore();
  { const cols = ['#d8cbb4', '#cfc0aa', '#e0d5c0', '#c8bfb2', '#d9c2a8', '#c4c9bf'];   // the shophouse blocks round the campus, seen from above
    for (let gx = -96; gx < 112; gx += 2.7) for (let gz = -110; gz < 70; gz += 3.5) {
      const q = rectG(gx + 0.15, gz + 0.15, gx + 2.55, gz + 3.35), [cx, cz] = W([gx + 1.35, gz + 1.75]);
      if (cx < B0.x0 - 3 || cx > B0.x1 + 3 || cz < B0.z0 - 3 || cz > B0.z1 + 3 || inCampusG(gx + 1.35, gz + 1.75) || polyDist(gx + 1.35, gz + 1.75, EDGE_G) < 3) continue;
      const col = cols[Math.floor(rnd() * cols.length)]; g.fillStyle = col; trace(Wp(q)); g.fill(); g.strokeStyle = rgba(C.ink, 0.25); g.lineWidth = 0.06 * ppu; g.stroke();
      g.fillStyle = rgba(shade(col, -0.2), 0.8); g.fillRect(X(cx) - 0.5 * ppu, Z(cz) - 0.25 * ppu, 0.7 * ppu, 0.5 * ppu);
      g.fillStyle = '#eeeae2'; for (let k = 0; k < 2; k++) { const [tx, tz] = W([gx + 0.7 + rnd() * 1.4, gz + 0.6 + rnd() * 2.2]); g.beginPath(); g.arc(X(tx), Z(tz), 0.22 * ppu, 0, 7); g.fill(); } } }
  for (const gd of GARDENS) if (!inCampusG(...avg(gd.pts))) torn(gd.w, C.garden);
  for (const r of CAMPUS.roads) { const pts = Wp(r.pts), big = r.hw === 'tertiary';
    line(pts, big ? 4.0 : 3.1, C.curb); line(pts, big ? 2.6 : 1.9, C.asphalt);
    if (big) { g.setLineDash([0.9 * ppu, 1.1 * ppu]); line(pts, 0.12, rgba(C.roadLine, 0.85)); g.setLineDash([]); } }
  { const med = Wp([[-36, 13.7], [66, 13.7]]); line(med, 1.0, C.curb); line(med, 0.7, C.garden); }
  for (let k = 0; k < 6; k++) { const [x0, z0] = W([GATE_G.x - 1.6 + k * 0.62, 10.9]), [x1, z1] = W([GATE_G.x - 1.6 + k * 0.62, 13.2]); line([[x0, z0], [x1, z1]], 0.34, rgba(C.roadLine, 0.9)); }
  line([...EDGE, EDGE[0]], 0.55, '#cbbd9f'); line([...EDGE, EDGE[0]], 0.3, C.cream);
  // campus gardens, then the aprons round every block
  for (const gd of GARDENS) if (inCampusG(...avg(gd.pts))) torn(gd.w, gd.name ? shade(C.garden, -0.04) : C.garden);
  for (const b of BLDGS) line([...b.pts, b.pts[0]], b.campus ? 1.8 : 1.6, b.campus ? C.pave2 : C.curb);
  // OSM's footways and service roads
  for (const p of CAMPUS.paths) { const pts = Wp(p.pts), half = PATHW[p.hw] ?? 0.75;
    if (p.hw === 'service') { line(pts, half * 2 + 0.4, rgba(C.curb, 0.9)); line(pts, half * 2, C.service); }
    else { const band = bandOf(pts, half); torn(band, p.hw === 'steps' ? C.pave2 : C.brickWalk); if (pts.length > 1) grit(band, Math.min(60, Math.round(pts.length * 6)), C.brickWalk); } }
  // the gate drive and the round plaza: a paving disc, the dashed drive ring, the island lawn with its flower ring
  { const drive = Wp([[GATE_G.x, 11.3], [GATE_G.x, 4.4]]), band = bandOf(drive, 2.3); torn(band, C.pave); tiles(band, 0.9, shade(C.pave, -0.35)); grit(band, 120);
    const [px, pz] = W([PLAZA_G.x, PLAZA_G.z]);
    torn(circ(px, pz, PLAZA_G.r + 0.3, 80), C.curb); torn(circ(px, pz, PLAZA_G.r, 80), C.ring); grit(circ(px, pz, PLAZA_G.r, 40), 160, C.ring);
    g.setLineDash([0.7 * ppu, 0.6 * ppu]); g.strokeStyle = rgba(C.roadLine, 0.8); g.lineWidth = 0.12 * ppu; trace(circ(px, pz, (PLAZA_G.r + PLAZA_G.island) / 2 + 0.2, 80)); g.stroke(); g.setLineDash([]);
    torn(circ(px, pz, PLAZA_G.island + 0.25, 64), C.curb); torn(circ(px, pz, PLAZA_G.island, 64), C.island);
    for (let k = 0; k < 90; k++) { const a = rnd() * 6.283, rr = PLAZA_G.island * (0.3 + rnd() * 0.4), x = px + Math.cos(a) * rr, z = pz + Math.sin(a) * rr, s = (0.1 + rnd() * 0.07) * ppu;
      g.fillStyle = [C.gold, '#f6ecd6', '#e07a4a'][Math.floor(rnd() * 3)]; for (let q = 0; q < 5; q++) { const t = q / 5 * 6.283; g.beginPath(); g.arc(X(x) + Math.cos(t) * s, Z(z) + Math.sin(t) * s, s * 0.7, 0, 7); g.fill(); } } }
  // the courts and the pool (OSM's pitches)
  const inset = (pts, k) => { const [cx, cz] = avg(pts); return pts.map(([x, z]) => [cx + (x - cx) * k, cz + (z - cz) * k]); };
  for (const p of CAMPUS.pitches) {
    if (p.sport === 'soccer' || p.sport === 'athletics') continue;
    const pts = Wp(p.pts);
    if (p.leisure === 'swimming_pool') { water(pts, { colors: ['#79b0b8', '#5c98a2'], rim: C.curb, edge: 'cut', marks: 'none' });
      const gp = p.pts, b = bboxOf(gp); g.strokeStyle = rgba('#f4eedf', 0.7); g.lineWidth = 0.1 * ppu;
      for (let k = 1; k < 6; k++) { const gx = b.x0 + 0.5 + k * (b.x1 - b.x0 - 1) / 6; trace([W([gx, b.z0 + 0.5]), W([gx, b.z1 - 0.5])], false); g.stroke(); } continue; }
    const col = { tennis: p.name.includes('草地') ? '#7f9e62' : '#5f86a6', basketball: p.name ? '#b0704f' : '#5f86a6', volleyball: '#b0704f' }[p.sport] || '#7f9c74';
    torn(inset(pts, 1.1), '#7f9c74'); g.fillStyle = col; trace(pts); g.fill();
    g.strokeStyle = rgba('#f4eedf', 0.85); g.lineWidth = 0.08 * ppu; trace(inset(pts, 0.82)); g.stroke();
    const [a0, a1, a2, a3] = inset(pts, 0.82), mid = (u, v) => [(u[0] + v[0]) / 2, (u[1] + v[1]) / 2];
    const long = Math.hypot(a1[0] - a0[0], a1[1] - a0[1]) > Math.hypot(a2[0] - a1[0], a2[1] - a1[1]);
    trace(long ? [mid(a0, a1), mid(a2, a3)] : [mid(a1, a2), mid(a3, a0)], false); g.stroke();
    if (p.sport !== 'tennis') { const [cx, cz] = avg(pts); g.beginPath(); g.arc(X(cx), Z(cz), 0.7 * ppu, 0, 7); g.stroke(); }
  }
  // the track: a blue-violet stadium ring with lane lines round the field; the field's markings; jumps and throws
  torn(Wp(stadPts(TR.r + TR.lane + 0.45)), C.curb);
  torn(Wp(stadPts(TR.r + TR.lane)), C.track, 'rgba(241,234,216,0.55)');
  g.strokeStyle = rgba(C.trackLine, 0.7); g.lineWidth = 0.07 * ppu;
  for (let k = 1; k < 6; k++) { trace(Wp(stadPts(TR.r + k * TR.lane / 6, 30))); g.stroke(); }
  torn(Wp(stadPts(TR.r)), C.field);
  { const b = bboxOf(FIELD_G); g.save(); trace(Wp(stadPts(TR.r))); g.clip();
    for (let k = 0, gx = TR.x - TR.S - TR.r; gx < TR.x + TR.S + TR.r; gx += 2.2, k++) if (k % 2) { g.fillStyle = rgba('#c2cf86', 0.35); trace(Wp(rectG(gx, TR.z - TR.r, gx + 2.2, TR.z + TR.r))); g.fill(); }
    g.restore();
    g.strokeStyle = rgba(C.trackLine, 0.8); g.lineWidth = 0.1 * ppu; const ins = inset(FIELD_G, 0.92), bb = bboxOf(ins);
    trace(Wp(ins)); g.stroke(); trace(Wp([[TR.x, bb.z0], [TR.x, bb.z1]]), false); g.stroke(); trace(Wp(circ(TR.x, TR.z, 1.9, 40))); g.stroke();
    for (const s of [-1, 1]) { const ex = s > 0 ? bb.x1 : bb.x0; trace(Wp(rectG(Math.min(ex, ex - s * 3.4), TR.z - 4.2, Math.max(ex, ex - s * 3.4), TR.z + 4.2))); g.stroke();
      trace(Wp(rectG(Math.min(ex, ex - s * 1.2), TR.z - 1.9, Math.max(ex, ex - s * 1.2), TR.z + 1.9))); g.stroke(); }
    for (let k = 0; k < 220; k++) { const gx = b.x0 + rnd() * (b.x1 - b.x0), gz = b.z0 + rnd() * (b.z1 - b.z0), [x, z] = W([gx, gz]);
      g.strokeStyle = rgba(rnd() < 0.5 ? '#7f9450' : '#c2cf86', 0.6); g.lineWidth = 0.07 * ppu; g.beginPath(); g.moveTo(X(x), Z(z)); g.lineTo(X(x + (rnd() - 0.5) * 0.2), Z(z) - (0.18 + rnd() * 0.2) * ppu); g.stroke(); } }
  { const jg = PITCH('跳遠/三級跳').pts, jb = bboxOf(jg), jx = (jb.x0 + jb.x1) / 2; torn(Wp(jg), shade(C.track, 0.06)); torn(Wp(rectG(jx - 0.75, jb.z0 + 0.2, jx + 0.75, jb.z0 + 2.4)), '#e6cf9a');
    const [tx, tz] = avg(PITCH('擲部').pts), [wx, wz] = W([tx, tz]); torn(circ(wx, wz, 0.9, 28), '#d9cfbd'); g.strokeStyle = rgba(C.ink, 0.35); g.lineWidth = 0.06 * ppu; g.beginPath(); g.arc(X(wx), Z(wz), 0.6 * ppu, 0, 7); g.stroke(); }
  // the pond on the axis behind 行政大樓: a torn pale bank, green-teal water, koi and lily pads
  water(POND, { colors: [C.water, C.waterDeep], rim: '#e6dcc6', flow: 0.3 });
  { const [cx, cz] = avg(POND), b = bboxOf(POND), rx = (b.x1 - b.x0) / 2, rz = (b.z1 - b.z0) / 2;
    for (let k = 0; k < 7; k++) { const a = rnd() * 6.283, rr = 0.2 + rnd() * 0.45, x = cx + Math.cos(a) * rx * rr, z = cz + Math.sin(a) * rz * rr, ang = rnd() * 6.283;
      if (!inPoly(x, z, POND)) continue;
      g.save(); g.translate(X(x), Z(z)); g.rotate(ang); g.fillStyle = k % 3 === 0 ? '#f4ecdc' : C.koi; g.beginPath(); g.ellipse(0, 0, 0.26 * ppu, 0.11 * ppu, 0, 0, 7); g.fill();
      g.beginPath(); g.moveTo(-0.22 * ppu, 0); g.lineTo(-0.4 * ppu, -0.1 * ppu); g.lineTo(-0.4 * ppu, 0.1 * ppu); g.closePath(); g.fill(); g.restore(); }
    for (let k = 0; k < 6; k++) { const a = rnd() * 6.283, rr = 0.45 + rnd() * 0.35, x = cx + Math.cos(a) * rx * rr, z = cz + Math.sin(a) * rz * rr, s = (0.24 + rnd() * 0.12) * ppu;
      if (!inPoly(x, z, POND)) continue; g.fillStyle = '#6f9450'; g.beginPath(); g.moveTo(X(x), Z(z)); g.arc(X(x), Z(z), s, a, a + 5.7); g.closePath(); g.fill(); } }
  // lawn life printed in drifts (only on the campus lawns): grass ticks, small white and yellow flowers, fallen leaves
  const gx0 = -X(0) / ppu, gz0 = -Z(0) / ppu;
  drifts((x, y) => {
    if (maskAt(gx0 + x / ppu, gz0 + y / ppu)) return;
    const k = rnd();
    if (k < 0.7) { g.strokeStyle = rgba(rnd() < 0.5 ? '#7a8a4c' : '#98a45c', 0.7); g.lineWidth = 1.4; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (rnd() - 0.5) * 3, y - 4 - rnd() * 5); g.stroke(); }
    else if (k < 0.88) { g.fillStyle = rnd() < 0.6 ? '#f6eedb' : '#ecc64a'; for (let q = 0; q < 5; q++) { const t = q / 5 * 6.283; g.beginPath(); g.arc(x + Math.cos(t) * 2, y + Math.sin(t) * 2, 1.5, 0, 7); g.fill(); } }
    else { g.fillStyle = rgba(rnd() < 0.5 ? C.capsule : '#b48a4a', 0.8); g.beginPath(); g.ellipse(x, y, 3.2, 1.7, rnd() * 3, 0, 7); g.fill(); }
  });
});

// ---- 4. pieces: prints and outlines designed for this campus ----------------------------------------------------
let rnd = P2.rng(101);
const between = (a, b) => a + rnd() * (b - a);
const pickOf = (a) => a[Math.floor(rnd() * a.length)];
const bar = (g, x0, y0, x1, y1, w) => { const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy) || 1, nx = -dy / l * w / 2, ny = dx / l * w / 2; g.beginPath(); g.moveTo(x0 + nx, y0 + ny); g.lineTo(x1 + nx, y1 + ny); g.lineTo(x1 - nx, y1 - ny); g.lineTo(x0 - nx, y0 - ny); g.closePath(); g.fill(); };
const circles = (g, list) => { g.beginPath(); list.forEach(([x, y, rr]) => { g.moveTo(x + rr, y); g.arc(x, y, rr, 0, Math.PI * 2); }); g.fill(); };

// facades: cast concrete in the campus's window types, a plinth and a parapet, the name on the front wall.
// look: bands (ribbon windows under projecting ledges: 圖書館, 教育大樓), hoods (punched windows under hoods: 特教大樓),
// grid (fins and slabs round deep-set panes: 行政大樓), stripes (grey and white courses: 活動中心), dorm (windows with
// balcony rails and air-conditioners), hall (a tall plain wall under a clerestory: 體育館)
function facade(st, o = {}) {
  const { look = 'bands', wall = C.cream, floors = 4 } = st;
  const { sign = null, entrance = false, cheap = false, lit = 0.35, vsign = false, crown = null } = o;
  return (P) => {
    const { box, r } = P, x0 = box.x0, Wd = box.w, Hh = box.h, cx = x0 + Wd / 2;
    const par = crown ? 1.0 : Math.min(0.5, Hh * 0.08), fh = (Hh - par) / floors, lite = mix(wall, '#fffaf0', 0.5), deepC = shade(wall, -0.34);
    // a far or narrow wall prints in one flat pass (no cut layers: the lens blurs it and the build stays quick)
    const L = (fn, color, opts) => (cheap ? P.draw((g) => { g.fillStyle = color; fn(g); }) : P.layer(fn, color, opts));
    P.gradient(shade(wall, 0.06), shade(wall, -0.07), 0.5); P.felt(0.5);
    if (!cheap) P.marks('dab', { color: shade(wall, -0.25), alpha: 0.1, size: 0.35, units: true, density: 0.25 });   // cast concrete
    if (look === 'stripes') L((g) => { for (let f = 0; f < floors; f++) g.fillRect(x0 - 1, f * fh + fh * 0.04, Wd + 2, fh * 0.3); }, C.greyBand, { lip: 0.6, depth: 0.5 });
    L((g) => g.fillRect(x0 - 1, -1, Wd + 2, 1.12), shade(wall, -0.22), { lip: 0.6, depth: 0.6 });   // plinth
    const top = () => {
      L((g) => g.fillRect(x0 - 1, Hh - par, Wd + 2, par + 1), lite, { rim: 0.9, depth: 0.8 });   // parapet
      if (crown && Wd > crown.length * 0.62 + 0.8) P.text(crown, cx, Hh - par * 0.5, { size: 0.56, font: CJK, weight: 700, color: C.plaque, maxWidth: Wd - 0.6, layer: !cheap });
      if (!cheap) P.innerShade(shade(wall, -0.6), { alpha: 0.22, blurPx: 10 });
    };
    if (Wd < 1.3 || st.small) { if (st.small) L((g) => D.rect(g, cx - 0.45, 0, 0.9, Math.min(Hh * 0.7, 1.2), 0.04), C.steel, { lip: 0.6 }); top(); return; }
    const bay = look === 'grid' ? 0.86 : look === 'hall' ? 1.7 : 1.3, nb = Math.max(1, Math.round((Wd - 0.5) / bay)), bw = (Wd - 0.5) / nb, bx0 = x0 + 0.25;
    const doorW = Math.min(Wd * 0.42, 2.3), doorH = Math.min(fh * 0.84, 1.45);
    const plaque = sign && Wd > sign.length * 0.56 + 1.1 ? { w: sign.length * 0.5 + 0.6, h: 0.66 } : null;
    if (plaque) { plaque.x = cx - plaque.w / 2; plaque.y = entrance ? doorH + 0.36 : fh * 0.25; }
    const vs = vsign && Hh > 4 ? { x: x0 + Wd - 1.5, w: 0.86, y0: fh * 1.05, y1: Hh - par - 0.25 } : null;
    const clear = (x, y, w, h) => !(entrance && y < doorH + 0.3 && Math.abs(x + w / 2 - cx) < doorW / 2 + w / 2 + 0.1)
      && !(plaque && y < plaque.y + plaque.h + 0.12 && y + h > plaque.y - 0.12 && Math.abs(x + w / 2 - cx) < plaque.w / 2 + w / 2 + 0.06)
      && !(vs && x + w > vs.x - 0.1 && x < vs.x + vs.w + 0.1 && y + h > vs.y0 - 0.1);
    const panes = [], ledges = [], hoods = [], rails = [], acs = [];
    for (let f = 0; f < floors; f++) {
      const y = f * fh;
      if (look === 'bands' || look === 'stripes') {
        const wy = y + fh * (look === 'stripes' ? 0.4 : 0.26), wh = fh * (look === 'stripes' ? 0.4 : 0.5);
        for (let b = 0; b < nb; b++) { const x = bx0 + b * bw + 0.03; if (clear(x, wy, bw - 0.06, wh)) panes.push([x, wy, bw - 0.06, wh]); }
        if (look === 'bands' && f > 0) ledges.push(y + fh * 0.76);
      } else if (look === 'grid') {
        for (let b = 0; b < nb; b++) { const x = bx0 + b * bw + 0.09, wy = y + 0.16; if (f > 0 && clear(x, wy, bw - 0.18, fh - 0.3)) panes.push([x, wy, bw - 0.18, fh - 0.3]); }
      } else if (look === 'hall') {
        if (f === floors - 1) for (let b = 0; b < nb; b++) { const x = bx0 + b * bw + 0.08; panes.push([x, y + fh * 0.2, bw - 0.16, fh * 0.55]); }
      } else {   // hoods, dorm
        for (let b = 0; b < nb; b++) { const ww = bw * (look === 'dorm' ? 0.62 : 0.56), wh = fh * (look === 'dorm' ? 0.56 : 0.5), x = bx0 + (b + 0.5) * bw - ww / 2, wy = y + fh * 0.24;
          if (!clear(x, wy, ww, wh)) continue; panes.push([x, wy, ww, wh]);
          if (look === 'hoods') hoods.push([x - 0.12, wy + wh + 0.02, ww + 0.24]); else if (f > 0) rails.push([x - 0.1, wy - 0.04, ww + 0.2]);
          if (f > 0 && r() < (look === 'dorm' ? 0.45 : 0.25)) acs.push([x + ww + 0.06 < x0 + Wd - 0.5 ? x + ww + 0.06 : x - 0.5, wy + 0.02]); }
      }
    }
    if (look === 'hall') P.marks('stripe', { color: shade(wall, -0.25), alpha: 0.18, size: 0.32, units: true, region: { x0: box.x0, x1: box.x1, y0: fh * 0.4, y1: Hh - par - fh } });
    const glass = (x, y, w, h, g) => { const gr = g.createLinearGradient(x, y + h, x + w, y); gr.addColorStop(0, shade(C.glass, 0.18)); gr.addColorStop(1, shade(C.glass, -0.16)); return gr; };
    const litSet = panes.map(() => r() < lit);
    if (!cheap && look !== 'bands' && look !== 'stripes') L((g) => panes.forEach(([x, y, w, h]) => g.fillRect(x - 0.07, y - 0.08, w + 0.14, h + 0.15)), deepC, { lip: 0, depth: 0.3, shadow: 0.6 });   // the reveal
    P.draw((g) => panes.forEach(([x, y, w, h], i) => {
      g.fillStyle = litSet[i] ? mix(C.glass, '#e6dcc8', 0.38) : glass(x, y, w, h, g); g.fillRect(x, y, w, h);
      g.fillStyle = rgba('#f6f2e4', 0.26); g.fillRect(x + w * 0.08, y + h * 0.48, Math.min(0.16, w * 0.16), h * 0.42);
      g.fillStyle = shade(wall, -0.1); g.fillRect(x + w / 2 - 0.03, y, 0.06, h); if (look !== 'grid') g.fillRect(x, y + h * 0.64, w, 0.045);
    }));
    P.glow((g) => panes.forEach(([x, y, w, h], i) => { if (litSet[i]) g.fillRect(x + 0.05, y + 0.05, w - 0.1, h - 0.1); }));
    if (look === 'grid') L((g) => { for (let b = 0; b <= nb; b++) g.fillRect(bx0 + b * bw - 0.06, fh, 0.12, Hh - par - fh); for (let f = 1; f <= floors; f++) g.fillRect(x0 - 1, f * fh - 0.07, Wd + 2, 0.14); }, lite, { lip: 0.9, depth: 0.7 });
    if (ledges.length) L((g) => ledges.forEach((y) => g.fillRect(x0 - 1, y, Wd + 2, 0.13)), lite, { lip: 0.9, depth: 0.75 });
    if (!cheap && hoods.length) L((g) => hoods.forEach(([x, y, w]) => g.fillRect(x, y, w, 0.12)), lite, { lip: 0.9, depth: 0.8 });
    if (!cheap && rails.length) L((g) => rails.forEach(([x, y, w]) => { g.fillRect(x, y, w, 0.06); g.fillRect(x, y - 0.3, w, 0.05); for (let k = 0; k <= 4; k++) g.fillRect(x + k * (w - 0.04) / 4, y - 0.3, 0.04, 0.32); }), lite, { lip: 0.8, depth: 0.6 });
    if (!cheap && acs.length) { L((g) => acs.forEach(([x, y]) => D.rect(g, x, y, 0.44, 0.3, 0.03)), '#e9e5db', { lip: 0.9, depth: 0.8 });
      P.draw((g) => { g.fillStyle = '#8c8880'; acs.forEach(([x, y]) => { g.beginPath(); g.arc(x + 0.15, y + 0.15, 0.09, 0, 7); g.fill(); }); }); }
    if (entrance) {   // glass doors under a canopy slab
      L((g) => D.rect(g, cx - doorW / 2, 0, doorW, doorH, 0.04), shade(C.glass, -0.38), { lip: 0.4, depth: 0.6 });
      P.draw((g) => { g.fillStyle = rgba('#f2ead6', 0.5); for (let k = 1; k < 4; k++) g.fillRect(cx - doorW / 2 + k * doorW / 4 - 0.03, 0.05, 0.06, doorH - 0.1); g.fillStyle = rgba('#f6f2e4', 0.22); g.fillRect(cx - doorW / 2 + 0.1, doorH * 0.55, doorW * 0.18, doorH * 0.38); });
      P.glow((g) => g.fillRect(cx - doorW / 2 + 0.08, 0.06, doorW - 0.16, doorH - 0.12));
      L((g) => g.fillRect(cx - doorW / 2 - 0.5, doorH, doorW + 1.0, 0.22), lite, { rim: 0.8, depth: 0.9 });
    }
    if (plaque) {
      L((g) => D.rect(g, plaque.x, plaque.y, plaque.w, plaque.h, 0.06), shade(wall, -0.08), { lip: 0.6, depth: 0.5 });
      P.text(sign, cx, plaque.y + plaque.h * 0.5, { size: 0.42, font: CJK, weight: 700, color: C.plaque, maxWidth: plaque.w - 0.2, layer: !cheap });
    }
    if (vs) {   // 活動中心's vertical sign: a tall white panel, red characters down it
      L((g) => D.rect(g, vs.x, vs.y0, vs.w, vs.y1 - vs.y0, 0.05), '#f8f3ea', { lip: 0.8, depth: 0.8 });
      const chars = [...sign], step = Math.min(0.9, (vs.y1 - vs.y0 - 0.3) / chars.length);
      chars.forEach((ch, i) => P.text(ch, vs.x + vs.w / 2, vs.y1 - 0.25 - step * (i + 0.5), { size: Math.min(0.62, step * 0.82), font: CJK, weight: 700, color: C.ixora, layer: !cheap }));
    }
    top();
  };
}
// a flat roof seen from above: pale concrete, a parapet along the real outline, condensers, rows of solar panels
const roofPrint = (outline, st = {}) => (P) => {
  const { box, r } = P, base = st.city ? shade(st.wall || C.roof, -0.06) : C.roof;
  const inside = (x, y, m) => inPoly(x, y, outline) && polyDist(x, y, outline) > m;
  P.gradient(shade(base, 0.05), shade(base, -0.06), 0.8); P.felt(0.5);
  P.marks('panel', { color: shade(base, -0.2), alpha: 0.2, size: 1.2, units: true, light: 'rgba(255,248,232,0.3)' });
  if (st.solar) {
    const rows = []; for (let y = box.y0 + 0.9; y < box.y1 - 1.5; y += 1.3) for (let x = box.x0 + 0.9; x < box.x1 - 0.9; x += 0.72) {
      if (inside(x, y, 0.75) && inside(x + 0.62, y, 0.75) && inside(x, y + 1.0, 0.75) && inside(x + 0.62, y + 1.0, 0.75) && r() < 0.92) rows.push([x, y]); }
    P.layer((g) => rows.forEach(([x, y]) => g.fillRect(x, y, 0.62, 1.0)), C.solar, { lip: 0.7, depth: 0.7 });
    P.draw((g) => { g.fillStyle = rgba('#9fb4cf', 0.45); rows.forEach(([x, y]) => { g.fillRect(x + 0.3, y, 0.025, 1.0); g.fillRect(x, y + 0.33, 0.62, 0.02); g.fillRect(x, y + 0.66, 0.62, 0.02); }); });
  } else if (!st.city && (box.w > 3 && box.h > 3)) {
    const units = []; for (let guard = 0; units.length < Math.max(1, Math.round(box.w * box.h / 20)) && guard < 80; guard++) { const x = box.x0 + r() * box.w, y = box.y0 + r() * box.h; if (inside(x, y, 0.9) && inside(x + 0.9, y + 0.6, 0.9)) units.push([x, y]); }
    P.layer((g) => units.forEach(([x, y]) => D.rect(g, x, y, 0.9, 0.6, 0.06)), '#e4e0d6', { lip: 1, depth: 0.8 });
    P.draw((g) => { g.fillStyle = '#8f8a80'; units.forEach(([x, y]) => { g.beginPath(); g.arc(x + 0.45, y + 0.3, 0.2, 0, 7); g.fill(); }); });
  }
  P.layer((g) => { g.strokeStyle = g.fillStyle; g.lineWidth = 0.7; g.lineJoin = 'miter'; g.beginPath(); outline.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.stroke(); }, st.city ? shade(base, 0.1) : C.cream, { rim: 0.8, lip: 1 });
  P.innerShade(shade(base, -0.5), { alpha: 0.2, blurPx: 10 });
};
const rectFp = (w, d) => [[-w / 2, d / 2], [w / 2, d / 2], [w / 2, -d / 2], [-w / 2, -d / 2]];
// a rooftop water tank: an 8-sided stainless drum (Taiwan's rooftops)
const tankPaint = (P) => { P.gradient('#f1eee6', '#c9c5bb', 0.4); P.felt(0.4); P.marks('stripe', { color: '#9e9a90', alpha: 0.3, size: 0.18, units: true }); P.innerShade('#5a5248', { alpha: 0.25, blurPx: 6 }); };
const tankLid = (P) => { P.fill('#ece9e1'); P.layer((g) => { g.beginPath(); g.arc(0, 0, 0.2, 0, 7); g.fill(); }, '#b8b4aa', { lip: 0.8 }); };

// a footprint (page coords) -> the prism's own frame: its front the hull edge that faces the camera most, centred
function footFrame(ptsIn) {
  let pts = polyArea(ptsIn) > 0 ? [...ptsIn].reverse() : [...ptsIn];
  const n = pts.length; let best = 0, bestS = -Infinity;
  for (let i = 0; i < n; i++) {
    const [x0, z0] = pts[i], [x1, z1] = pts[(i + 1) % n], dx = x1 - x0, dz = z1 - z0, L = Math.hypot(dx, dz) || 1, nx = -dz / L, nz = dx / L;
    if (pts.some(([x, z]) => (x - x0) * nx + (z - z0) * nz > 0.05)) continue;   // not on the hull
    if (dx > bestS) { bestS = dx; best = i; }
  }
  pts = [...pts.slice(best), ...pts.slice(0, best)];
  const [p0, p1] = pts, ang = Math.atan2(p1[1] - p0[1], p1[0] - p0[0]), ca = Math.cos(-ang), sa = Math.sin(-ang);
  let fp = pts.map(([x, z]) => [(x - p0[0]) * ca - (z - p0[1]) * sa, (x - p0[0]) * sa + (z - p0[1]) * ca]);
  const L0 = fp[1][0]; fp = fp.map(([x, z]) => [x - L0 / 2, z]);
  const [cx, cz] = avg(fp), [wx, wz] = avg(pts);
  const lens = fp.map((p, i) => Math.hypot(fp[(i + 1) % n][0] - p[0], fp[(i + 1) % n][1] - p[1]));
  return { fp, cx, cz, wx, wz, yaw: -ang, lens, outline: fp.map(([x, z]) => [x, -z]) };
}

const BUILT = {};
function building(b) {
  const st = b.style, h = st.floors * FLOOR + (st.crown ? 1.0 : 0.45), F = footFrame(b.pts);
  const far = st.city || !H.sharpAt(F.wx, F.wz);
  const walls = F.lens.map((L, i) => facade(st, { sign: i === 0 ? st.sign : null, entrance: i === 0 && st.entrance, cheap: far || L < 1.3, vsign: i === 0 && st.vsign, crown: i === 0 ? st.crown : null, lit: st.city ? 0.25 : 0.35 }));
  const node = prismFold(F.fp, { h, roof: 'flat', paper: H.paper, seed: b.seed, center: true, print: H.cardOpts(F.wx, F.wz, 1, null, st.city ? 0.35 : far ? 0.55 : 1), paints: { wall: walls, roof: roofPrint(F.outline, st) } });
  node.name = b.name || b.id;
  const hd = popup(null, null, { node, height: h, x: F.wx, z: F.wz, yaw: F.yaw, level: true });
  H.glowing(hd.group);
  // the rooftop: a stair house and stainless water tanks, where the roof has room (not on the solar roofs' panels)
  if (!st.city && !st.small) {
    const topF = node.userData.top, o = hd.order + 0.6, spots = [];
    const bb = bboxOf(F.fp);
    for (let z = bb.z0 + 1.2; z < bb.z1 - 1.0; z += 0.9) for (let x = bb.x0 + 1.2; x < bb.x1 - 1.0; x += 0.9) if (inPoly(x, z, F.fp) && polyDist(x, z, F.fp) > 1.25) spots.push([x, z]);
    if (spots.length) {
      const back = spots.reduce((a, s2) => (s2[1] < a[1] ? s2 : a)), r2 = P2.rng(b.seed);
      const stair = st.solar ? spots[0] : back;
      if (polyDist(stair[0], stair[1], F.fp) > 1.5) popup(null, null, { node: prismFold(rectFp(1.8, 1.4), { h: 1.3, roof: 'flat', paper: H.paper, seed: b.seed + 600, center: true, print: { pxPerUnit: 32 },
        paints: { wall: facade({ ...st, floors: 1, look: 'hoods' }, { cheap: true, lit: 0 }), roof: roofPrint(rectFp(1.8, 1.4).map(([x, z]) => [x, -z]), {}) } }), parent: topF, x: stair[0] - F.cx, z: stair[1] - F.cz, height: 1.3, order: o });
      const nT = Math.min(2, Math.floor(spots.length / 6) + 1);
      for (let k = 0; k < nT; k++) { const s2 = spots[Math.floor(r2() * spots.length)]; if (Math.hypot(s2[0] - stair[0], s2[1] - stair[1]) < 1.8) continue;
        popup(null, null, { node: prismFold(P2.shape.ngon(8, 0.5), { h: 0.85, roof: 'flat', paper: H.paper, seed: b.seed + 700 + k, center: true, print: { pxPerUnit: 32 }, paints: { wall: tankPaint, roof: tankLid } }), parent: topF, x: s2[0] - F.cx, z: s2[1] - F.cz, height: 0.85, order: o }); }
    }
  }
  BUILT[b.name || b.id] = { h: hd, F, b };
  return hd;
}
// 行政大樓's skybridges: a box of ribbon windows hung between the blocks, high enough to walk under
function skybridge(pts) {
  const F = footFrame(pts), st = { floors: 2, wall: C.cream, look: 'bands' };
  const box = prismFold(F.fp, { h: 2.5, roof: 'flat', paper: H.paper, seed: 1900 + Math.round(F.wx * 7), center: true, print: H.cardOpts(F.wx, F.wz), paints: { wall: F.lens.map((L) => facade(st, { cheap: L < 1.3 })), roof: roofPrint(F.outline, {}) } });
  box.position.y = 4.0; const g = new H.THREE.Group(); g.add(box); g.name = 'skybridge';
  return popup(null, null, { node: g, height: 6.5, x: F.wx, z: F.wz, yaw: F.yaw, level: true, sight: true });
}

// ---- trees -------------------------------------------------------------------------------------------------------
// 榕樹 banyan: a wide dark crown of lobes on a thick trunk, aerial roots dropping to the ground; figs and pale new leaves
function banyanGeo(seed, s = 1) {
  const r = P2.rng(seed), w = (8.6 + r() * 1.6) * s, h = (7.4 + r() * 1.0) * s, cy = h * 0.64, lobes = [];
  for (let i = 0; i < 8; i++) { const t = i / 7; lobes.push([(t - 0.5) * w * 0.72 + (r() - 0.5) * 0.4 * s, cy + Math.sin(t * Math.PI) * h * 0.14 + (r() - 0.5) * 0.3 * s, h * (0.16 + r() * 0.04)]); }
  for (let i = 0; i < 4; i++) { const t = (i + 0.5) / 4; lobes.push([(t - 0.5) * w * 0.52, cy + h * 0.2 + (r() - 0.5) * 0.3 * s, h * (0.14 + r() * 0.03)]); }
  const tw = w * 0.11, roots = [];
  for (const f of [-0.27, 0.24, r() < 0.5 ? -0.14 : 0.13]) if (roots.length < 2 || r() < 0.6) roots.push([f * w + (r() - 0.5) * 0.3 * s, (0.42 + r() * 0.14) * s, cy - h * 0.06]);
  return { w, h, cy, lobes, tw, roots, s, seed };
}
const banyanSil = (q) => (g) => {
  circles(g, q.lobes);
  g.beginPath(); g.moveTo(-q.tw * 1.5, 0); g.lineTo(q.tw * 1.5, 0); g.lineTo(q.tw * 0.7, q.tw); g.lineTo(q.tw * 0.6, q.cy); g.lineTo(-q.tw * 0.6, q.cy); g.lineTo(-q.tw * 0.7, q.tw); g.closePath(); g.fill();
  q.roots.forEach(([x, rw, top]) => g.fillRect(x - rw / 2, 0, rw, top));
};
const paintBanyan = (q) => (P) => {
  const { r } = P, sl = q.lobes;
  P.fill(C.bark); P.marks('tick', { color: shade(C.bark, -0.4), alpha: 0.45, size: 0.035, angle: 0, density: 1.4 });
  P.layer((g) => circles(g, sl), C.banyan, { rim: 0.6 });
  P.felt(0.8);
  P.layer((g) => circles(g, sl.filter((_, i) => i % 2 === 0).map(([x, y, rr]) => [x - rr * 0.18, y + rr * 0.2, rr * 0.62])), shade(C.banyan, 0.13), { lip: 0.8, depth: 0.8 });
  const sy = q.cy - q.h * 0.02, tips = [];
  P.layer((g) => {   // the limbs spreading from the trunk top into the crown
    for (let i = 0; i < 6; i++) { const t = i / 5 - 0.5, ex = t * q.w * 0.7, ey = q.cy + q.h * (0.12 + (0.5 - Math.abs(t)) * 0.26); P2.fillLimb(g, 0, sy, ex * 0.35, (sy + ey) / 2 + 0.3, ex, ey, q.tw * 0.75, q.tw * 0.22); tips.push([ex, ey]); }
    for (const [x, , top] of q.roots) { g.beginPath(); g.ellipse(x, top, q.tw * 0.5, q.tw * 0.25, 0, 0, 7); g.fill(); }
  }, C.bark, { lip: 0.8 });
  const L = q.w * 0.13, placed = [];
  for (const [x, y] of tips) placed.push([x, y, Math.atan2(y - sy, x) + (r() - 0.5) * 0.6, L]);
  for (let guard = 0; placed.length < 24 && guard < 900; guard++) {
    const [lx, ly, lr] = sl[Math.floor(r() * sl.length)], a = r() * 6.283, rr = Math.sqrt(r()) * lr * 0.8, x = lx + Math.cos(a) * rr, y = ly + Math.sin(a) * rr;
    if (placed.some(([px, py]) => Math.hypot(px - x, py - y) < L * 0.8)) continue;
    placed.push([x, y, Math.atan2(y - sy, x) + (r() - 0.5) * 1.2, L * (0.85 + r() * 0.3)]);
  }
  const tones = [C.leafPale, '#8fa452', shade(C.banyan, -0.25)];
  P.layer((g) => placed.forEach(([x, y, a, l], i) => { g.fillStyle = tones[i % 10 < 5 ? 0 : i % 10 < 8 ? 1 : 2]; P2.fillLeaf(g, x - Math.cos(a) * l * 0.5, y - Math.sin(a) * l * 0.5, l, a, 0.36); }), C.leafPale, { lip: 0.7, depth: 0.8 });
  P.layer((g) => { for (let k = 0; k < 7; k++) { const [x, y] = placed[Math.floor(r() * placed.length)]; circles(g, [[x + 0.2, y - 0.25, 0.13], [x + 0.42, y - 0.1, 0.12], [x + 0.25, y + 0.05, 0.11]]); } }, '#c9573a', { lip: 0.8, depth: 0.6 });
  P.innerShade(shade(C.banyan, -0.6), { alpha: 0.3, blurPx: 12 });
};
const banyan = (seed, s = 1) => { const q = banyanGeo(seed, s); return [P2.fromDrawing(banyanSil(q), { w: q.w + 2.4, h: q.h * 1.14, name: 'banyan' }), paintBanyan(q)]; };

// 大王椰子 royal palm: a pale ringed trunk, a green crownshaft, nine fat fronds, a gold flower spray under the crown
function palmGeo(seed, s = 1) {
  const r = P2.rng(seed), h = (9.4 + r() * 1.6) * s, top = h * 0.78;
  const fronds = [-0.72, -0.28, 0.22, 0.78, 1.3, 1.84, 2.36, 2.92, 3.42, 3.86].map((a) => ({ a: a + (r() - 0.5) * 0.14, L: h * (0.24 + r() * 0.05) * (Math.abs(a - 1.57) < 0.6 ? 0.62 : 1) }));
  return { h, top, tw: 0.3 * s, fronds, s, L: h * 0.3 };
}
const palmSil = (q) => (g) => {
  g.beginPath(); g.moveTo(-q.tw * 1.35, 0); g.lineTo(q.tw * 1.35, 0); g.lineTo(q.tw, q.top - 1.4 * q.s); g.lineTo(-q.tw, q.top - 1.4 * q.s); g.closePath(); g.fill();
  g.fillRect(-q.tw * 0.95, q.top - 1.6 * q.s, q.tw * 1.9, 1.7 * q.s);
  q.fronds.forEach((f) => P2.fillLeaf(g, 0, q.top, f.L, f.a, 0.3));
};
const paintPalm = (q) => (P) => {
  P.fill(C.palmTrunk); P.felt(0.5);
  P.draw((g) => { g.fillStyle = rgba(shade(C.palmTrunk, -0.3), 0.5); for (let y = 0.3; y < q.top - 1.5 * q.s; y += 0.34 * q.s) g.fillRect(-q.tw * 1.4, y, q.tw * 2.8, 0.05 * q.s); });
  P.layer((g) => { g.fillRect(-q.tw * 0.95, q.top - 1.6 * q.s, q.tw * 1.9, 1.7 * q.s); }, C.crownshaft, { lip: 0.8 });
  P.layer((g) => { for (let k = 0; k < 5; k++) P2.fillLeaf(g, (k - 2) * 0.12 * q.s, q.top - 1.6 * q.s, 0.7 * q.s, -Math.PI / 2 + (k - 2) * 0.32, 0.35); }, C.gold, { lip: 0.8, depth: 0.7 });
  P.layer((g) => q.fronds.forEach((f, i) => { g.fillStyle = i % 2 ? C.palm : shade(C.palm, 0.16); P2.fillLeaf(g, 0, q.top, f.L, f.a, 0.3); }), C.palm, { lip: 0.8, depth: 0.8 });
  P.draw((g) => q.fronds.forEach((f) => {
    const c = Math.cos(f.a), s = Math.sin(f.a);
    g.strokeStyle = rgba('#efe6c0', 0.75); g.lineWidth = 0.07 * q.s; g.beginPath(); g.moveTo(c * 0.3, q.top + s * 0.3); g.lineTo(c * f.L * 0.92, q.top + s * f.L * 0.92); g.stroke();
    g.strokeStyle = rgba(shade(C.palm, -0.35), 0.55); g.lineWidth = 0.06 * q.s;
    for (let t = 0.2; t < 0.88; t += 0.1) for (const sd of [-1, 1]) { const bx = c * f.L * t, by = q.top + s * f.L * t, ln = f.L * 0.1 * (1 - t * 0.5); g.beginPath(); g.moveTo(bx, by); g.lineTo(bx + (c * 0.5 - s * sd) * ln, by + (s * 0.5 + c * sd) * ln); g.stroke(); }
  }));
  P.innerShade(shade(C.palm, -0.6), { alpha: 0.25, blurPx: 10 });
};
const palm = (seed, s = 1) => { const q = palmGeo(seed, s); return [P2.fromDrawing(palmSil(q), { w: q.L * 2 + 0.8, h: q.top + q.L + 0.5, name: 'palm' }), paintPalm(q)]; };

// 台灣欒樹 golden-rain tree in December: a round green crown hung with clusters of salmon-pink paper seed lanterns
function rainTree(seed, s = 1) {
  const r = P2.rng(seed), h = (7.0 + r() * 1.4) * s, w = h * (0.78 + r() * 0.1), ry = h * 0.36;
  const pts = P2.roughen(P2.shape.radial(r, { cx: 0, cy: h - ry, rx: w / 2, ry, lobes: 8 + Math.floor(r() * 3), depth: 0.13, wobble: 0.05, stalk: { w: w * 0.12, base: 0 } }), r);
  const paint = (P) => {
    const { box, r: pr } = P, cy = h - ry, cx = 0;
    P.gradient(shade(C.rain, 0.12), shade(C.rain, -0.1), 0.6); P.felt(0.9);
    const sy = cy - ry * 0.55, T = w * 0.12, tips = [];
    P.layer((g) => { P2.fillLimb(g, 0, -0.1, 0, sy * 0.6, 0, sy, T, T * 0.6); for (let i = 0; i < 6; i++) { const t = i / 5 - 0.5, ex = t * w * 0.66, ey = cy + ry * (0.15 + (0.5 - Math.abs(t)) * 0.9); P2.fillLimb(g, 0, sy, ex * 0.3, (sy + ey) / 2, ex, ey, T * 0.38, T * 0.1); tips.push([ex, ey]); } }, C.bark, { lip: 0.8 });
    const L = w * 0.14, placed = tips.map(([x, y]) => [x, y, Math.atan2(y - sy, x), L]);
    for (let guard = 0; placed.length < 20 && guard < 800; guard++) { const a = pr() * 6.283, rr = Math.sqrt(pr()) * 0.85, x = cx + Math.cos(a) * w / 2 * rr, y = cy + Math.sin(a) * ry * rr;
      if (Math.abs(x) < T * 0.6 && y < sy + 0.4) continue; if (placed.some(([px, py]) => Math.hypot(px - x, py - y) < L * 0.85)) continue; placed.push([x, y, Math.atan2(y - sy, x) + (pr() - 0.5) * 1.2, L * (0.85 + pr() * 0.3)]); }
    P.layer((g) => placed.forEach(([x, y, a, l], i) => { g.fillStyle = i % 3 === 2 ? shade(C.rain, -0.25) : (i % 3 ? '#93a85a' : shade(C.rain, 0.25)); P2.fillLeaf(g, x - Math.cos(a) * l * 0.5, y - Math.sin(a) * l * 0.5, l, a, 0.34); }), C.rain, { lip: 0.7, depth: 0.8 });
    const clusters = []; for (let guard = 0; clusters.length < 9 && guard < 400; guard++) { const a = pr() * 6.283, rr = 0.25 + Math.sqrt(pr()) * 0.62, x = Math.cos(a) * w / 2 * rr, y = cy + Math.sin(a) * ry * rr; if (clusters.some(([px, py]) => Math.hypot(px - x, py - y) < w * 0.17)) continue; clusters.push([x, y]); }
    P.layer((g) => clusters.forEach(([x, y], k) => { for (let q = 0; q < 4; q++) { const ax = x + (q - 1.5) * w * 0.045, ay = y - Math.abs(q - 1.5) * w * 0.03; g.fillStyle = q % 2 ? C.capsule : (k % 4 === 3 ? '#c9875a' : C.capsule2); g.beginPath(); g.moveTo(ax, ay + w * 0.06); g.quadraticCurveTo(ax + w * 0.05, ay, ax, ay - w * 0.065); g.quadraticCurveTo(ax - w * 0.05, ay, ax, ay + w * 0.06); g.fill(); } }), C.capsule, { lip: 0.9, depth: 0.7 });
    P.innerShade(shade(C.rain, -0.6), { alpha: 0.28, blurPx: 12 });
  };
  return [pts, paint];
}

// ---- shared prints: 4-6 seeded variants per kind, each printed once (H.printed) and stamped on many cards -----------
const POOLS = {};
const pooled = (kind, n, make, opts = {}) => {
  if (!POOLS[kind]) { const keep = rnd; rnd = P2.rng(9000 + [...kind].reduce((a, c) => a * 31 + c.charCodeAt(0), 7) % 997);
    POOLS[kind] = Array.from({ length: n }, () => { const [pts, paint] = make(); return { pts, paint, mat: H.printed(pts, paint, opts) }; }); rnd = keep; }
  return POOLS[kind][Math.floor(rnd() * n)];
};
const stamp = (v, o) => popup(v.pts, v.paint, { ...o, materials: v.mat });

// ---- bushes ------------------------------------------------------------------------------------------------------
const bractsPaint = (body, n, flowers = true) => (P) => {
  const { box, r } = P;
  P.gradient(shade(body, 0.1), shade(body, -0.12), 0.5); P.felt(0.8);
  P.layer((g) => { for (let k = 0; k < 14; k++) { const x = box.x0 + r() * box.w, y = box.y0 + r() * box.h * 0.9; g.fillStyle = k % 2 ? shade(body, 0.2) : shade(body, -0.18); P2.fillLeaf(g, x, y, box.w * 0.14, r() * 6.28, 0.4); } }, body, { lip: 0.6, depth: 0.7 });
  if (flowers) P.layer((g) => { for (let k = 0; k < n; k++) { const x = box.x0 + box.w * (0.1 + r() * 0.8), y = box.y0 + box.h * (0.3 + r() * 0.62), s = box.w * 0.06; g.fillStyle = [C.magenta, '#d9609a', '#a8305f'][k % 3]; for (let q = 0; q < 3; q++) { const a = q / 3 * 6.283 + r(); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a - 0.6) * s * 1.6, y + Math.sin(a - 0.6) * s * 1.6, x + Math.cos(a) * s * 1.7, y + Math.sin(a) * s * 1.7); g.quadraticCurveTo(x + Math.cos(a + 0.6) * s * 1.6, y + Math.sin(a + 0.6) * s * 1.6, x, y); g.fill(); } } }, C.magenta, { lip: 0.9, depth: 0.7 });
  if (flowers) P.draw((g) => { g.fillStyle = '#f6ecd6'; for (let k = 0; k < n; k++) { g.beginPath(); g.arc(box.x0 + box.w * (0.1 + r() * 0.8), box.y0 + box.h * (0.3 + r() * 0.62), box.w * 0.012, 0, 7); g.fill(); } });
  P.innerShade(shade(body, -0.6), { alpha: 0.3, blurPx: 8 });
};
const bougainLayers = () => { const w = between(3.8, 4.8); return [
    { pts: P2.roughen(P2.shape.mound(rnd, { w, h: w * 0.6, lobes: 6, depth: 0.2 }), rnd), paint: bractsPaint(shade(C.leaf, -0.06), 6) },
    { pts: P2.roughen(P2.shape.mound(rnd, { w: w * 0.76, h: w * 0.42, lobes: 5, depth: 0.16 }), rnd), paint: bractsPaint(C.leafB, 14), z: 0.4 }]; };
const BOUGAIN = [];
function bougain(x, z, { scale = 1, yaw = null } = {}) {   // 九重葛: a dark leafy back card and a magenta front card (6 shared prints)
  if (!BOUGAIN.length) { const keep = rnd; rnd = P2.rng(4242); for (let i = 0; i < 6; i++) BOUGAIN.push(bougainLayers().map((L) => ({ ...L, mat: H.printed(L.pts, L.paint) }))); rnd = keep; }
  const v = BOUGAIN[Math.floor(rnd() * BOUGAIN.length)], w = v[0].pts.reduce((m, [px]) => Math.max(m, px), 0) * 2, o = H.cardOpts(x, z, scale, null, RES);
  const node = new H.THREE.Group();
  v.forEach((L, i) => { const m = makeCard(L.pts, { ...o, paint: L.paint, seed: o.seed + i * 13, materials: L.mat }); m.position.z = L.z ?? i * 0.3; node.add(m); });
  return popup(null, null, { node, height: w * 0.6, x, z, yaw: yaw ?? undefined, scale, sway: 0.5, solid: w * 0.32 });
}
const hedgePaint = (P) => {   // 月橘 hedge: clipped green, a darker clip line, small white flowers, a few red berries
  const { box, r } = P;
  P.gradient(shade(C.leaf, 0.14), shade(C.leaf, -0.12), 0.3); P.felt(0.8);
  P.layer((g) => g.fillRect(box.x0 - 1, box.y0 - 1, box.w + 2, box.h * 0.32 + 1), shade(C.leaf, -0.2), { lip: 0.7, depth: 0.7 });
  P.layer((g) => { for (let k = 0; k < 18; k++) { const x = box.x0 + r() * box.w, y = box.y0 + box.h * (0.35 + r() * 0.6); g.fillStyle = k % 3 ? shade(C.leaf, 0.24) : shade(C.leaf, -0.1); P2.fillLeaf(g, x, y, box.h * 0.28, r() * 6.28, 0.42); } }, C.leaf, { lip: 0.6, depth: 0.7 });
  P.layer((g) => { for (let k = 0; k < 16; k++) { const x = box.x0 + box.w * (0.05 + r() * 0.9), y = box.y0 + box.h * (0.4 + r() * 0.52); for (let q = 0; q < 4; q++) { const t = q / 4 * 6.283; g.beginPath(); g.arc(x + Math.cos(t) * box.h * 0.04, y + Math.sin(t) * box.h * 0.04, box.h * 0.035, 0, 7); g.fill(); } } }, '#f7efdc', { lip: 0.5, depth: 0.5 });
  P.layer((g) => { for (let k = 0; k < 6; k++) { g.beginPath(); g.arc(box.x0 + box.w * (0.1 + r() * 0.8), box.y0 + box.h * (0.4 + r() * 0.5), box.h * 0.05, 0, 7); g.fill(); } }, '#c9452e', { lip: 0.8, depth: 0.5 });
  P.innerShade(shade(C.leaf, -0.6), { alpha: 0.3, blurPx: 8 });
};
const hedge = (w = 5) => [P2.roughen(P2.shape.mound(rnd, { w, h: 1.5, lobes: Math.round(w * 1.6), depth: 0.1 }), rnd), hedgePaint];
const hibiscus = () => {   // 朱槿: a leafy mound with big red five-petal flowers
  const w = between(2.8, 3.4), pts = P2.roughen(P2.shape.mound(rnd, { w, h: w * 0.78, lobes: 6, depth: 0.16 }), rnd);
  return [pts, (P) => {
    const { box, r } = P;
    P.gradient(shade(C.leafB, 0.06), shade(C.leaf, -0.12), 0.4); P.felt(0.8);
    P.layer((g) => { for (let k = 0; k < 14; k++) { const x = box.x0 + r() * box.w, y = box.y0 + r() * box.h * 0.92; g.fillStyle = k % 2 ? shade(C.leaf, 0.18) : shade(C.leaf, -0.14); P2.fillLeaf(g, x, y, box.w * 0.17, r() * 6.28, 0.42); } }, C.leaf, { lip: 0.6, depth: 0.7 });
    const fl = []; for (let guard = 0; fl.length < 6 && guard < 300; guard++) { const x = box.x0 + box.w * (0.15 + r() * 0.7), y = box.y0 + box.h * (0.3 + r() * 0.55); if (fl.some(([a, b]) => Math.hypot(a - x, b - y) < box.w * 0.2)) continue; fl.push([x, y]); }
    P.layer((g) => fl.forEach(([x, y]) => { const s = box.w * 0.075; for (let q = 0; q < 5; q++) { const a = q / 5 * 6.283; g.beginPath(); g.arc(x + Math.cos(a) * s, y + Math.sin(a) * s, s * 0.85, 0, 7); g.fill(); } }), C.hibiscus, { lip: 0.9, depth: 0.7 });
    P.layer((g) => fl.forEach(([x, y]) => { g.beginPath(); g.arc(x, y, box.w * 0.03, 0, 7); g.fill(); }), C.gold, { lip: 0.6, depth: 0.5 });
    P.innerShade(shade(C.leaf, -0.6), { alpha: 0.3, blurPx: 8 });
  }];
};
const tuft = () => [P2.shape.mound(rnd, { w: between(1.8, 2.4), h: between(1.1, 1.5), lobes: 7, depth: 0.42 }), (P) => { const { box, r } = P; P.gradient('#a6b066', '#7a8a48', 0.2); P.felt(0.6); P.layer((g) => { for (let k = 0; k < 6; k++) bar(g, box.x0 + box.w * (0.15 + k * 0.14), box.y0, box.x0 + box.w * (0.1 + k * 0.15) + (r() - 0.5) * 0.3, box.y0 + box.h * (0.6 + r() * 0.35), box.w * 0.07); }, '#c2c97e', { lip: 0.6, depth: 0.6 }); P.innerShade('#3e4a22', { alpha: 0.3, blurPx: 6 }); }];
const rock = () => { const w = between(2.2, 3.2); return [P2.roughen(P2.shape.mound(rnd, { w, h: w * 0.5, lobes: 4, depth: 0.1 }), rnd), (P) => { const { box } = P; P.gradient(shade(C.stone, 0.14), shade(C.stone, -0.1), 0.5); P.felt(0.6);
  P.layer((g) => D.poly(g, [[box.x0 + box.w * 0.55, box.y0], [box.x1 + 0.1, box.y0], [box.x1 + 0.1, box.y1], [box.x0 + box.w * 0.62, box.y1]]), shade(C.stone, -0.18), { lip: 0.6 });
  P.layer((g) => { for (let k = 0; k < 4; k++) D.ell(g, box.x0 + box.w * (0.2 + k * 0.2), box.y1 - box.h * 0.12, box.w * 0.12, box.h * 0.12); }, '#8f9c58', { lip: 0.7, depth: 0.6 }); P.marks('dot', { color: shade(C.stone, -0.4), alpha: 0.35, size: 0.04, density: 0.5 }); P.innerShade(shade(C.stone, -0.6), { alpha: 0.35, blurPx: 8 }); }]; };
const planter = () => {   // a brick planter box of flowers
  const w = between(2.2, 2.8), cols = pickOf([[C.magenta, '#f6ecd6'], [C.gold, '#e07a4a'], ['#f6ecd6', C.hibiscus]]);
  const lumps = Array.from({ length: 5 }, (_, i) => [-w / 2 + 0.3 + i * (w - 0.6) / 4, 1.0 + (i % 2) * 0.18, 0.42]);
  const pts = P2.fromDrawing((g) => { D.rect(g, -w / 2, 0, w, 1.0, 0.05); circles(g, lumps); }, { w: w + 0.2, h: 1.8, name: 'planter' });
  return [pts, (P) => {
    const { box, r } = P;
    P.fill(C.leaf); P.felt(0.6);
    P.layer((g) => circles(g, lumps.map(([x, y, rr]) => [x, y, rr * 0.95])), C.leafB, { lip: 0.7 });
    P.layer((g) => lumps.forEach(([x, y], i) => { for (let q = 0; q < 2; q++) { const fx = x + (r() - 0.5) * 0.5, fy = y + 0.1 + r() * 0.25; g.fillStyle = cols[(i + q) % 2]; for (let p = 0; p < 5; p++) { const a = p / 5 * 6.283; g.beginPath(); g.arc(fx + Math.cos(a) * 0.09, fy + Math.sin(a) * 0.09, 0.08, 0, 7); g.fill(); } } }), cols[0], { lip: 0.9, depth: 0.6 });
    P.layer((g) => D.rect(g, -w / 2 - 0.1, -0.1, w + 0.2, 1.06, 0.04), C.brick, { lip: 0.8 });
    P.marks('brick', { color: shade(C.brick, -0.4), alpha: 0.35, size: 0.2, units: true, region: { x0: box.x0, x1: box.x1, y0: box.y0, y1: 0.95 } });
    P.layer((g) => g.fillRect(-w / 2 - 0.1, 0.88, w + 0.2, 0.14), C.cream, { rim: 0.8, depth: 0.6 });
    P.innerShade(C.ink, { alpha: 0.3, blurPx: 6 });
  }];
};

// ---- props, people, animals ------------------------------------------------------------------------------------
const bench = () => P2.drawnPiece((g, ink) => {
  g.fillStyle = ink('#3f5a4c'); D.rect(g, -0.95, 0, 0.12, 0.62); D.rect(g, 0.83, 0, 0.12, 0.62); D.rect(g, -0.95, 0.5, 0.12, 0.62); D.rect(g, 0.83, 0.5, 0.12, 0.62);
  g.fillStyle = ink('#b5784a'); D.rect(g, -1.05, 0.48, 2.1, 0.17, 0.04); D.rect(g, -1.05, 0.78, 2.1, 0.15, 0.04); D.rect(g, -1.05, 0.98, 2.1, 0.15, 0.04);
  g.fillStyle = ink('#8a5634', 'print'); D.rect(g, -0.6, 0.55, 0.5, 0.03); D.rect(g, 0.2, 0.84, 0.6, 0.03); D.rect(g, -0.3, 1.04, 0.5, 0.03);
}, { w: 2.3, h: 1.2, name: 'bench' });
const lampPost = () => { const [pts, paint] = P2.drawnPiece((g, ink) => {
  g.fillStyle = ink('#46564e'); D.rect(g, -0.22, 0, 0.44, 0.24, 0.05); D.rect(g, -0.08, 0.1, 0.16, 2.95); D.rect(g, -0.3, 2.95, 0.6, 0.12, 0.04);
  g.fillStyle = ink('#f6e4b4'); D.ell(g, 0, 3.32, 0.3, 0.32);
  g.fillStyle = ink('#46564e'); D.rect(g, -0.13, 3.58, 0.26, 0.12, 0.04);
}, { w: 0.8, h: 3.8, name: 'lamp' }); return [pts, (P) => { paint(P); P.glow((g) => D.ell(g, 0, 3.32, 0.24, 0.26)); }]; };
const bins = () => P2.drawnPiece((g, ink) => {   // 垃圾分類: three bins on one base plate
  g.fillStyle = ink('#6b6a62'); D.rect(g, -1.3, 0, 2.6, 0.1, 0.03);
  [['#3f6f9a', -0.84], ['#e2b23a', 0], ['#7d9a7a', 0.84]].forEach(([c, x]) => {
    g.fillStyle = ink(c); D.rect(g, x - 0.38, 0.05, 0.76, 1.1, 0.06);
    g.fillStyle = ink(shade(c, -0.25)); D.rect(g, x - 0.43, 1.08, 0.86, 0.2, 0.06);
    g.fillStyle = ink('#f3ecdc', 'print'); D.rect(g, x - 0.2, 0.52, 0.4, 0.26, 0.04);
    g.fillStyle = ink(shade(c, -0.4), 'print'); D.rect(g, x - 0.12, 0.6, 0.24, 0.1, 0.02);
  });
}, { w: 2.7, h: 1.4, name: 'bins' });
const bicycle = (col) => P2.drawnPiece((g, ink) => {
  g.fillStyle = ink('#3a3430'); D.ell(g, -0.62, 0.36, 0.36, 0.36); D.ell(g, 0.62, 0.36, 0.36, 0.36);
  g.fillStyle = ink('#c9c2b0', 'print'); D.ell(g, -0.62, 0.36, 0.25, 0.25); D.ell(g, 0.62, 0.36, 0.25, 0.25);
  g.fillStyle = ink('#3a3430', 'print'); for (let k = 0; k < 4; k++) { const a = k / 4 * Math.PI; bar(g, -0.62 - Math.cos(a) * 0.24, 0.36 - Math.sin(a) * 0.24, -0.62 + Math.cos(a) * 0.24, 0.36 + Math.sin(a) * 0.24, 0.025); bar(g, 0.62 - Math.cos(a) * 0.24, 0.36 - Math.sin(a) * 0.24, 0.62 + Math.cos(a) * 0.24, 0.36 + Math.sin(a) * 0.24, 0.025); }
  g.fillStyle = ink(col); bar(g, -0.62, 0.36, -0.05, 0.4, 0.1); bar(g, -0.05, 0.4, 0.42, 0.84, 0.1); bar(g, -0.62, 0.36, -0.2, 0.86, 0.1); bar(g, -0.2, 0.86, 0.42, 0.84, 0.1); bar(g, -0.05, 0.4, -0.22, 0.92, 0.1); bar(g, 0.62, 0.36, 0.46, 1.0, 0.1);
  g.fillStyle = ink('#2e2a26'); D.rect(g, -0.4, 0.92, 0.36, 0.12, 0.05); D.rect(g, 0.32, 1.0, 0.36, 0.08, 0.04);
  g.fillStyle = ink('#b88a52'); D.rect(g, 0.52, 0.78, 0.4, 0.3, 0.05);
}, { w: 2.1, h: 1.25, name: 'bicycle' });
const scooter = (col) => P2.drawnPiece((g, ink) => {   // 機車: the island's commute
  g.fillStyle = ink('#3b3530'); D.ell(g, -0.78, 0.3, 0.3, 0.3); D.ell(g, 0.78, 0.3, 0.3, 0.3);
  g.fillStyle = ink(col); D.poly(g, [[-1.05, 0.42], [0.5, 0.42], [0.66, 0.6], [0.95, 1.22], [0.78, 1.32], [0.5, 0.86], [-0.2, 0.76], [-0.98, 0.9], [-1.12, 0.68]]);
  g.fillStyle = ink('#2c2622'); D.rect(g, -0.88, 0.84, 0.95, 0.2, 0.08);
  g.fillStyle = ink('#5a554e'); D.rect(g, 0.72, 1.2, 0.1, 0.3); D.rect(g, 0.56, 1.44, 0.44, 0.09, 0.04);
  g.fillStyle = ink(shade(col, -0.25), 'print'); D.rect(g, -0.9, 0.5, 1.2, 0.06);
  g.fillStyle = ink('#f6edd5', 'print'); D.ell(g, 0.9, 1.06, 0.08, 0.06);
  g.fillStyle = ink('#9a958c', 'print'); D.ell(g, -0.78, 0.3, 0.12, 0.12); D.ell(g, 0.78, 0.3, 0.12, 0.12);
}, { w: 2.5, h: 1.7, name: 'scooter' });
const signpost = () => { const [pts, paint] = P2.drawnPiece((g, ink) => {
  g.fillStyle = ink('#5a4a3a'); D.rect(g, -0.08, 0, 0.16, 2.9);
  g.fillStyle = ink(C.cream); D.poly(g, [[-0.15, 2.2], [1.25, 2.2], [1.55, 2.45], [1.25, 2.7], [-0.15, 2.7]]);
  g.fillStyle = ink(C.cream); D.poly(g, [[0.15, 1.45], [-1.25, 1.45], [-1.55, 1.7], [-1.25, 1.95], [0.15, 1.95]]);
}, { w: 3.3, h: 3.0, name: 'signpost' }); return [pts, (P) => { paint(P); P.text('操場 →', 0.65, 2.45, { size: 0.3, font: CJK, weight: 700, color: C.plaque }); P.text('← 圖書館', -0.65, 1.7, { size: 0.3, font: CJK, weight: 700, color: C.plaque }); }]; };
const board = () => P2.drawnPiece((g, ink) => {   // a bulletin board of club posters
  g.fillStyle = ink('#5a4a3a'); D.rect(g, -1.0, 0, 0.14, 1.4); D.rect(g, 0.86, 0, 0.14, 1.4);
  g.fillStyle = ink('#3f5a4c'); D.rect(g, -1.2, 0.9, 2.4, 1.5, 0.06);
  g.fillStyle = ink('#c8a676'); D.rect(g, -1.08, 1.0, 2.16, 1.28, 0.04);
  [[-0.92, 1.3, 0.5, 0.75, C.magenta], [-0.32, 1.12, 0.55, 0.6, C.gold], [0.32, 1.45, 0.62, 0.7, C.glass], [0.3, 1.1, 0.5, 0.3, '#f6ecd6'], [-0.3, 1.8, 0.45, 0.38, '#e07a4a']].forEach(([x, y, w, h, c]) => { g.fillStyle = ink(c); D.rect(g, x, y, w, h, 0.02); });
  g.fillStyle = ink('#f6ecd6', 'print'); D.rect(g, -0.84, 1.42, 0.34, 0.06); D.rect(g, -0.84, 1.6, 0.26, 0.06); D.rect(g, 0.4, 1.6, 0.4, 0.06);
}, { w: 2.5, h: 2.5, name: 'board' });
const mottoStone = () => {   // 誠敬宏遠: the motto carved into a garden stone, painted red
  const w = 3.8, pts = P2.roughen(P2.shape.mound(rnd, { w, h: 2.0, lobes: 3, depth: 0.08 }), rnd, { amp: 0.05 });
  return [pts, (P) => { const { box } = P; P.gradient(shade('#b3a68e', 0.12), shade('#a1927a', -0.1), 0.5); P.felt(0.8);
    P.layer((g) => D.poly(g, [[box.x0 + box.w * 0.62, box.y0], [box.x1 + 0.1, box.y0], [box.x1 + 0.1, box.y1], [box.x0 + box.w * 0.7, box.y1]]), shade('#a1927a', -0.12), { lip: 0.6 });
    P.marks('dot', { color: '#6a5c48', alpha: 0.35, size: 0.03, density: 0.6 });
    P.text('誠敬宏遠', 0, 1.0, { size: 0.62, font: "'DFKai-SB', 'BiauKai', 'KaiTi', " + CJK, weight: 700, color: '#a8322a', layer: true, lip: 0.2, shadow: 0.6 });
    P.innerShade('#4a3a28', { alpha: 0.35, blurPx: 10 }); }];
};
const pondSign = () => { const [pts, paint] = P2.drawnPiece((g, ink) => { g.fillStyle = ink('#6a4a30'); D.rect(g, -0.6, 0, 0.12, 1.3); D.rect(g, 0.48, 0, 0.12, 1.3); g.fillStyle = ink('#b5844f'); D.rect(g, -1.0, 1.0, 2.0, 0.6, 0.06); }, { w: 2.2, h: 1.7, name: 'pond sign' });
  return [pts, (P) => { paint(P); P.text('誠敬宏遠池', 0, 1.3, { size: 0.3, font: CJK, weight: 700, color: '#f6ecd6' }); }]; };

const SKINS = ['#f1d6b4', '#e8c39c', '#dcae86'], HAIRS = ['#2b211b', '#3a2a20', '#5a3a26', '#2b211b'];
const TOPS = ['#3f7f86', '#e3c45a', '#d9785a', '#8a6fae', '#f0e2c6', '#5a7a4a', '#c44f5e', '#4d6a94'], BOTTOMS = ['#3e5778', '#2f3b4a', '#6b5a48', '#d8cbb0', '#2f3b4a'];
function person(kind, seed) {   // extras: one drawn card each (the hero is the only 3D model)
  const r = P2.rng(seed), pk = (a) => a[Math.floor(r() * a.length)];
  const skin = pk(SKINS), hair = pk(HAIRS), top = kind === 'runner' ? pk(['#e3c45a', '#f0e2c6', '#3f7f86']) : pk(TOPS), bot = kind === 'runner' ? '#2f3b4a' : pk(BOTTOMS), bag = pk(['#2f6f72', '#c4673f', '#3a3a40', '#e5ad35']), long = r() < 0.5;
  return P2.drawnPiece((g, ink) => {
    g.fillStyle = ink(kind === 'runner' ? skin : bot);
    if (kind === 'runner') { bar(g, -0.08, 1.05, -0.42, 0.18, 0.18); bar(g, 0.08, 1.05, 0.32, 0.18, 0.18); } else { D.rect(g, -0.21, 0.16, 0.18, 0.95, 0.05); D.rect(g, 0.03, 0.16, 0.18, 0.95, 0.05); }
    g.fillStyle = ink('#f3ecdc'); if (kind === 'runner') { D.rect(g, -0.6, 0.02, 0.3, 0.17, 0.07); D.rect(g, 0.24, 0.02, 0.3, 0.17, 0.07); } else { D.rect(g, -0.25, 0, 0.24, 0.18, 0.06); D.rect(g, 0.03, 0, 0.24, 0.18, 0.06); }
    if (kind === 'runner') { g.fillStyle = ink('#2f3b4a'); D.rect(g, -0.28, 0.9, 0.56, 0.3, 0.06); }
    if (kind === 'backpack') { g.fillStyle = ink(bag); D.rect(g, -0.46, 1.08, 0.3, 0.72, 0.1); }
    if (long) { g.fillStyle = ink(hair); D.rect(g, -0.3, 1.82, 0.6, 0.66, 0.16); }
    g.fillStyle = ink(top); D.rect(g, -0.3, 1.02, 0.6, 0.98, 0.16);
    g.fillStyle = ink(skin); D.rect(g, -0.06, 1.95, 0.12, 0.14); D.ell(g, 0, 2.32, 0.26, 0.29);
    g.fillStyle = ink(hair); D.ell(g, 0, 2.55, 0.28, 0.13); D.ell(g, -0.2, 2.47, 0.09, 0.09); D.ell(g, 0.2, 2.47, 0.09, 0.09);
    g.fillStyle = ink(top);
    if (kind === 'reader') { D.rect(g, -0.42, 1.25, 0.14, 0.62, 0.06); D.rect(g, 0.28, 1.25, 0.14, 0.62, 0.06); g.fillStyle = ink('#f6ecd6'); D.rect(g, -0.34, 1.3, 0.68, 0.42, 0.03); g.fillStyle = ink(pk([C.glass, C.magenta, C.brick])); D.rect(g, -0.36, 1.27, 0.72, 0.06, 0.02); }
    else if (kind === 'runner') { bar(g, -0.28, 1.85, -0.5, 1.45, 0.15); bar(g, -0.5, 1.45, -0.3, 1.25, 0.14); bar(g, 0.28, 1.85, 0.48, 1.5, 0.15); bar(g, 0.48, 1.5, 0.66, 1.7, 0.14); g.fillStyle = ink('#f6ecd6'); D.rect(g, -0.16, 1.4, 0.32, 0.26, 0.03); }
    else if (kind === 'phone') { D.rect(g, -0.42, 1.12, 0.14, 0.78, 0.06); bar(g, 0.32, 1.85, 0.42, 1.55, 0.14); bar(g, 0.42, 1.55, 0.24, 2.12, 0.13); g.fillStyle = ink('#2c2a30'); D.rect(g, 0.16, 2.08, 0.1, 0.2, 0.02); }
    else { D.rect(g, -0.42, 1.12, 0.14, 0.78, 0.06); D.rect(g, 0.28, 1.12, 0.14, 0.78, 0.06); if (kind === 'tote') { g.fillStyle = ink(bag); D.rect(g, 0.3, 0.9, 0.38, 0.46, 0.05); } }
    g.fillStyle = ink(skin); if (kind !== 'reader' && kind !== 'runner') { D.ell(g, -0.35, 1.12, 0.07, 0.07); if (kind !== 'phone') D.ell(g, 0.35, 1.12, 0.07, 0.07); }
    g.fillStyle = ink('#2a1608', 'print'); D.ell(g, -0.09, 2.3, 0.032, 0.04); D.ell(g, 0.09, 2.3, 0.032, 0.04);
    g.fillStyle = ink('#e08a6a', 'print'); D.ell(g, -0.16, 2.2, 0.04, 0.025); D.ell(g, 0.16, 2.2, 0.04, 0.025);
    if (kind === 'runner') { g.fillStyle = ink(C.brick, 'print'); D.rect(g, -0.1, 1.48, 0.2, 0.1); }
  }, { w: 1.5, h: 2.75, name: `person ${kind}` });
}
const cat = (coat, belly) => P2.drawnPiece((g, ink) => {   // campus cats (art faces +x)
  g.fillStyle = ink(coat); bar(g, -0.5, 0.45, -0.8, 0.98, 0.13); D.ell(g, -0.05, 0.42, 0.5, 0.25);
  for (const lx of [-0.42, -0.24, 0.17, 0.33]) D.rect(g, lx, 0, 0.12, 0.36, 0.05);
  D.ell(g, 0.5, 0.7, 0.22, 0.2); D.poly(g, [[0.34, 0.8], [0.38, 1.02], [0.5, 0.84]]); D.poly(g, [[0.53, 0.85], [0.64, 1.02], [0.68, 0.78]]);
  g.fillStyle = ink(belly); D.ell(g, 0.1, 0.32, 0.32, 0.1); D.ell(g, 0.58, 0.62, 0.11, 0.08);
  g.fillStyle = ink(shade(coat, -0.3), 'print'); for (const sx of [-0.3, -0.12, 0.06]) D.rect(g, sx, 0.5, 0.06, 0.16);
  g.fillStyle = ink('#2a1a10', 'print'); D.ell(g, 0.6, 0.73, 0.03, 0.035); D.ell(g, 0.71, 0.66, 0.025, 0.02);
}, { w: 2.0, h: 1.15, name: 'cat' });
const squirrel = () => P2.drawnPiece((g, ink) => {   // 赤腹松鼠
  g.fillStyle = ink('#6e5038'); circles(g, [[-0.42, 0.55, 0.22], [-0.48, 0.8, 0.2], [-0.36, 0.98, 0.16]]); D.ell(g, 0, 0.3, 0.3, 0.22); D.ell(g, 0.28, 0.5, 0.15, 0.14); D.poly(g, [[0.24, 0.6], [0.26, 0.74], [0.33, 0.62]]);
  D.rect(g, -0.18, 0, 0.1, 0.18, 0.04); D.rect(g, 0.14, 0, 0.1, 0.2, 0.04);
  g.fillStyle = ink('#c8784a'); D.ell(g, 0.08, 0.22, 0.17, 0.1);
  g.fillStyle = ink('#1e140c', 'print'); D.ell(g, 0.32, 0.53, 0.025, 0.03);
}, { w: 1.5, h: 1.25, name: 'squirrel' });
const pigeon = () => P2.drawnPiece((g, ink) => {
  g.fillStyle = ink('#8f8f98'); D.poly(g, [[-0.52, 0.42], [-0.3, 0.3], [-0.2, 0.5]]); D.ell(g, 0, 0.36, 0.3, 0.2); D.ell(g, 0.24, 0.6, 0.12, 0.12);
  g.fillStyle = ink('#c27a7a'); D.rect(g, -0.04, 0, 0.05, 0.2); D.rect(g, 0.06, 0, 0.05, 0.2);
  g.fillStyle = ink('#6a8a7a', 'print'); D.ell(g, 0.16, 0.48, 0.1, 0.08);
  g.fillStyle = ink('#5e5e68', 'print'); D.rect(g, -0.2, 0.34, 0.26, 0.05); D.rect(g, -0.16, 0.26, 0.22, 0.05);
  g.fillStyle = ink('#3a2a20', 'print'); D.poly(g, [[0.34, 0.62], [0.42, 0.58], [0.34, 0.56]]); D.ell(g, 0.27, 0.63, 0.022, 0.022);
}, { w: 1.15, h: 0.8, name: 'pigeon' });
const egret = () => P2.drawnPiece((g, ink) => {   // 小白鷺 at the pond
  g.fillStyle = ink('#2e2a26'); D.rect(g, -0.08, 0, 0.05, 0.9); D.rect(g, 0.06, 0, 0.05, 0.9);
  g.fillStyle = ink('#f6f2e8'); D.ell(g, 0, 1.05, 0.36, 0.22); D.poly(g, [[-0.32, 1.0], [-0.62, 0.92], [-0.3, 1.15]]); bar(g, 0.2, 1.1, 0.34, 1.55, 0.11); bar(g, 0.34, 1.55, 0.24, 1.85, 0.1); D.ell(g, 0.3, 1.9, 0.11, 0.09);
  g.fillStyle = ink(C.gold); D.poly(g, [[0.38, 1.93], [0.72, 1.86], [0.38, 1.86]]);
  g.fillStyle = ink('#2a1a10', 'print'); D.ell(g, 0.33, 1.92, 0.02, 0.02); g.fillStyle = ink('#dcd6c8', 'print'); D.rect(g, -0.2, 1.02, 0.36, 0.04);
}, { w: 1.6, h: 2.1, name: 'egret' });
const turtle = () => P2.drawnPiece((g, ink) => { g.fillStyle = ink('#5f7a3e'); D.ell(g, 0.36, 0.14, 0.1, 0.08); g.fillStyle = ink('#6f6a3a'); D.ell(g, 0, 0.17, 0.32, 0.16); g.fillStyle = ink('#8a8448', 'print'); D.rect(g, -0.15, 0.17, 0.3, 0.03); D.rect(g, -0.02, 0.06, 0.03, 0.22); }, { w: 0.95, h: 0.4, name: 'turtle' });

// ---- the hero: a student, a small 3D paper model (frontal + profile T cards per part; limbs on pivots) ------------
const studentDoll = () => {
  const g = new H.THREE.Group(), body = new H.THREE.Group(); g.add(body);
  const PROFILE = -Math.PI / 2, T = 0.05, GAP = 0.03, SIDE = 0.01;
  const card = ([pts, paint], seed, { x = 0, y = 0, z = 0, ry = 0, parent = body, back = 'mirror', name = '', cut = null } = {}) => {
    const m = makeCard(pts, { paint, paper: H.paper, thickness: T, edgeWidth: 0.04, pxPerUnit: 64, seed, back, folds: [], geomPts: cut });
    m.position.set(x, y, z); m.rotation.y = ry; m.name = name; parent.add(m); return m;
  };
  const ext = ([pts]) => pts.reduce((e, [x, y]) => ({ x0: Math.min(e.x0, x), x1: Math.max(e.x1, x), y0: Math.min(e.y0, y), y1: Math.max(e.y1, y) }), { x0: Infinity, x1: -Infinity, y0: Infinity, y1: -Infinity });
  const behind = (piece, z0) => z0 - T / 2 - GAP - ext(piece).x1;
  const band = (pts, lo, hi, k = 1) => [[lo, 1], [hi, -1]].reduce((poly, [v, s]) => {
    const out = [], ok = (p) => s * (p[k] - v) >= 0;
    poly.forEach((a, i) => { const b = poly[(i + 1) % poly.length]; if (ok(a)) out.push(a); if (ok(a) !== ok(b)) { const t = (v - a[k]) / (b[k] - a[k]); out.push(k ? [a[0] + (b[0] - a[0]) * t, v] : [v, a[1] + (b[1] - a[1]) * t]); } });
    return out;
  }, pts);
  const plain = (c) => (P) => { P.gradient(shade(c, 0.08), shade(c, -0.1), 0.5); P.felt(); P.innerShade(shade(c, -0.5), { alpha: 0.25, blurPx: 8 }); };
  const hood = '#e5793a', hoodSide = '#cc6731', cuff = '#f2e5cb', jeans = '#3e5778', skin = '#f1d6b4', hair = '#2b211b', pack = '#2e7275', shoe = '#f3ecdc';
  const Z = { hair: 0.16, face: 0.08, top: 0, legs: -0.16 };
  const hoodieFront = P2.drawnPiece((gg, ink) => {   // an orange hoodie: hood rim, kangaroo pocket, drawstrings, a cream chest stripe
    gg.fillStyle = ink(hood); D.rect(gg, -0.38, 0, 0.76, 1.28, 0.22);
    gg.fillStyle = ink(shade(hood, -0.14)); D.rect(gg, -0.38, 0, 0.76, 0.13, 0.05);
    gg.fillStyle = ink(cuff); D.rect(gg, -0.38, 0.78, 0.76, 0.1);
    gg.fillStyle = ink(shade(hood, -0.1)); D.rect(gg, -0.25, 0.2, 0.5, 0.3, 0.09);
    gg.fillStyle = ink(shade(hood, -0.24)); D.poly(gg, [[-0.27, 1.28], [0.27, 1.28], [0.12, 1.08], [-0.12, 1.08]]);
    gg.fillStyle = ink(cuff, 'print'); D.rect(gg, -0.1, 0.9, 0.035, 0.22, 0.015); D.rect(gg, 0.065, 0.9, 0.035, 0.22, 0.015);
  }, { w: 0.85, h: 1.3, name: 'hoodie' });
  const topY = 0.78, jx = ext(hoodieFront), topTop = topY + jx.y1;
  card(hoodieFront, 401, { y: topY, z: Z.top, back: plain(shade(hood, -0.06)), name: 'hoodie' });
  const sidePiece = P2.drawnPiece((gg, ink) => { gg.fillStyle = ink(hoodSide); D.rect(gg, -0.24, 0, 0.48, 1.24, 0.18); gg.fillStyle = ink(cuff, 'print'); D.rect(gg, -0.24, 0.78, 0.48, 0.08); gg.fillStyle = ink(shade(hoodSide, -0.2), 'print'); D.rect(gg, -0.02, 0.05, 0.04, 1.1); }, { w: 0.55, h: 1.3, name: 'hoodie side' });
  const TORSO = 0.32, sideZ = behind(sidePiece, Z.top), topBack = Z.top - T / 2 - GAP - TORSO;
  card(sidePiece, 402, { y: 0.8, z: sideZ, ry: PROFILE, name: 'hoodie side', cut: band(sidePiece[0], topBack - sideZ, 9, 0) });
  const legFront = (i) => P2.drawnPiece((gg, ink) => { gg.fillStyle = ink(jeans); D.rect(gg, -0.1, 0.18, 0.2, 0.8, 0.05); gg.fillStyle = ink(shoe); D.rect(gg, -0.12, 0, 0.24, 0.22, 0.07); gg.fillStyle = ink(C.brick, 'print'); D.rect(gg, -0.12, 0.02, 0.24, 0.04); }, { w: 0.3, h: 1.0, name: `leg ${i}` });
  const legSide = (i) => P2.drawnPiece((gg, ink) => { gg.fillStyle = ink(shade(jeans, -0.08)); D.rect(gg, -0.1, 0.18, 0.2, 0.8, 0.05); gg.fillStyle = ink(shoe); D.rect(gg, -0.1, 0, 0.3, 0.22, 0.08); gg.fillStyle = ink(C.brick, 'print'); D.rect(gg, -0.1, 0.02, 0.3, 0.04); }, { w: 0.45, h: 1.0, name: `leg ${i} side` });
  const hipX = ext(legFront(0)).x1 + T / 2 + SIDE;
  const legs = [-hipX, hipX].map((x, i) => {
    const hip = new H.THREE.Group(); hip.position.set(x, 0.95, Z.legs); body.add(hip);
    const side = legSide(i);
    card(legFront(i), 410 + i, { y: -0.97, parent: hip, name: `leg ${i}` });
    card(side, 420 + i, { y: -0.97, z: behind(side, 0), ry: PROFILE, parent: hip, name: `leg ${i} side` });
    return hip;
  });
  const face = P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink(skin); D.ell(gg, 0, 0.38, 0.36, 0.38);
    gg.fillStyle = ink('#2a1608', 'print'); D.ell(gg, -0.12, 0.33, 0.04, 0.05); D.ell(gg, 0.12, 0.33, 0.04, 0.05);
    gg.fillStyle = ink('#e08a6a', 'print'); D.ell(gg, -0.2, 0.23, 0.05, 0.03); D.ell(gg, 0.2, 0.23, 0.05, 0.03);
    gg.fillStyle = ink('#8a3a22', 'print'); D.rect(gg, -0.07, 0.15, 0.14, 0.03, 0.015);
  }, { w: 0.8, h: 0.8, name: 'face' });
  card(face, 404, { y: 1.88, z: Z.face, back: plain(hair), name: 'face' });
  const hairY = 2.42, headY = 1.86;
  const headSide = P2.drawnPiece((gg, ink) => { gg.fillStyle = ink(shade(skin, -0.04)); D.ell(gg, 0, 0.38, 0.34, 0.38); gg.fillStyle = ink(hair); D.ell(gg, -0.12, 0.46, 0.24, 0.32); gg.fillStyle = ink('#e0b896', 'print'); D.ell(gg, 0.02, 0.36, 0.06, 0.08); gg.fillStyle = ink('#2a1608', 'print'); D.ell(gg, 0.22, 0.33, 0.03, 0.045); }, { w: 0.75, h: 0.8, name: 'head side' });
  const headSideZ = behind(headSide, Z.face), headBack = headSideZ + ext(headSide).x0;
  card(headSide, 405, { y: headY, z: headSideZ, ry: PROFILE, name: 'head side', cut: band(headSide[0], topTop + GAP - headY, hairY - GAP - headY) });
  // the hair: a fringe cap in front of the face, its profile behind it (black hair, a few highlights)
  const hairFront = P2.drawnPiece((gg, ink) => {   // a fringe cap over the forehead: black hair, one highlight
    gg.fillStyle = ink(hair); D.rect(gg, -0.38, 0.1, 0.76, 0.38, 0.17); D.ell(gg, -0.23, 0.12, 0.15, 0.11); D.ell(gg, 0.02, 0.1, 0.15, 0.1); D.ell(gg, 0.25, 0.13, 0.14, 0.1);
    gg.fillStyle = ink(shade(hair, 0.4), 'print'); D.rect(gg, -0.2, 0.34, 0.2, 0.045, 0.02);
  }, { w: 0.86, h: 0.52, name: 'hair' });
  card(hairFront, 406, { y: hairY - 0.03, z: Z.hair, name: 'hair' });
  const hairSide = P2.drawnPiece((gg, ink) => { gg.fillStyle = ink(shade(hair, 0.08)); D.rect(gg, -0.3, 0, 0.56, 0.2, 0.1); D.ell(gg, -0.24, 0.08, 0.08, 0.08); gg.fillStyle = ink(shade(hair, 0.4), 'print'); D.rect(gg, -0.08, 0.12, 0.18, 0.035, 0.015); }, { w: 0.72, h: 0.24, name: 'hair side' });
  card(hairSide, 407, { y: hairY, z: behind(hairSide, Z.face), ry: PROFILE, name: 'hair side' });
  const armArt = (c, name) => P2.drawnPiece((gg, ink) => { gg.fillStyle = ink(c); D.rect(gg, -0.1, 0.14, 0.2, 0.66, 0.09); gg.fillStyle = ink(cuff); D.rect(gg, -0.1, 0.12, 0.2, 0.09, 0.04); gg.fillStyle = ink(skin); D.ell(gg, 0, 0.08, 0.09, 0.08); }, { w: 0.3, h: 0.85, name });
  const shoulderX = jx.x1 + ext(armArt(hood, 'arm')).x1 + SIDE;
  const arms = [-shoulderX, shoulderX].map((x, i) => {
    const sh = new H.THREE.Group(); sh.position.set(x, 1.98, Z.top); body.add(sh);
    const side = armArt(hoodSide, `arm ${i} side`);
    card(armArt(hood, `arm ${i}`), 430 + i, { y: -0.8, parent: sh, name: `arm ${i}` });
    card(side, 440 + i, { y: -0.8, z: behind(side, 0), ry: PROFILE, parent: sh, name: `arm ${i} side` });
    return sh;
  });
  const book = P2.drawnPiece((gg, ink) => { gg.fillStyle = ink('#3f6f9a'); D.rect(gg, -0.26, 0, 0.52, 0.4, 0.03); gg.fillStyle = ink('#f6ecd6'); D.rect(gg, -0.22, 0.04, 0.44, 0.05); gg.fillStyle = ink(C.gold, 'print'); D.rect(gg, -0.14, 0.2, 0.28, 0.06); }, { w: 0.6, h: 0.45, name: 'book' });
  card(book, 450, { y: -0.8 - GAP - ext(book).y1, ry: PROFILE, parent: arms[1], name: 'book' });
  const backpack = (side) => P2.drawnPiece((gg, ink) => {   // a teal backpack: flap, front pocket, a gold zip pull
    gg.fillStyle = ink(side ? shade(pack, -0.06) : pack); D.rect(gg, side ? -0.22 : -0.32, 0, side ? 0.44 : 0.64, 0.86, 0.14);
    gg.fillStyle = ink(shade(pack, -0.16)); D.rect(gg, side ? -0.22 : -0.32, 0.62, side ? 0.44 : 0.64, 0.24, 0.1);
    if (!side) { gg.fillStyle = ink(shade(pack, 0.12)); D.rect(gg, -0.22, 0.1, 0.44, 0.34, 0.08); gg.fillStyle = ink(C.gold, 'print'); D.rect(gg, 0.08, 0.36, 0.05, 0.08); }
  }, { w: 0.75, h: 0.95, name: 'backpack' });
  const packSide = backpack(true), bs = ext(packSide), packY = 0.98, DEPTH = 0.25;
  const packSideZ = topBack - GAP - bs.x1, packZ = packSideZ + bs.x1 - DEPTH - GAP - T / 2;
  card(packSide, 461, { x: T + SIDE, y: packY, z: packSideZ, ry: PROFILE, name: 'backpack side', cut: band(packSide[0], bs.x1 - DEPTH, 9, 0) });
  card(backpack(false), 460, { y: packY, z: Math.min(packZ, headBack - T / 2 - GAP), name: 'backpack' });
  const legLen = 0.97 * 1.25, stepLen = 1.2, R = stepLen / (2 * legLen);
  const leg = (ph, gait) => { const u = (ph / Math.PI) % 2, A = gait * R; if (u >= 1) return A * (3 - 2 * u); const e = u * u * (3 - 2 * u); return A * (2 * e - 1); };
  g.userData.stride = (walked, gait) => {
    const ph = walked / stepLen * Math.PI, l0 = leg(ph, gait), l1 = leg(ph + Math.PI, gait);
    legs[0].rotation.x = -l0; legs[1].rotation.x = -l1;
    arms[0].rotation.x = l0 * 0.7; arms[1].rotation.x = l1 * 0.7 * 0.35;
    body.position.y = Math.abs(Math.sin(ph)) * 0.05 * gait;
  };
  return g;
};

// ---- this campus's own extra pieces ---------------------------------------------------------------------------------
// 羅漢松 topiary: a dark trunk, cloud-pruned pads stepped up it (the plaza's)
function topiary(seed, s = 1) {
  const r = P2.rng(seed), h = (4.6 + r() * 0.8) * s, n = 4 + Math.floor(r() * 2), pads = [];
  for (let i = 0; i < n; i++) { const t = i / (n - 1), y = h * (0.32 + t * 0.6), side = i === n - 1 ? 0 : (i % 2 ? 1 : -1) * (0.5 + r() * 0.4) * s, w = (1.5 - t * 0.6 + r() * 0.2) * s; pads.push([side, y, w, w * 0.42]); }
  const sil = (g) => { g.beginPath(); g.moveTo(-0.22 * s, 0); g.lineTo(0.22 * s, 0); g.lineTo(0.12 * s, h * 0.95); g.lineTo(-0.12 * s, h * 0.95); g.closePath(); g.fill();
    pads.forEach(([x, y, w, hh]) => { bar(g, 0, y - hh * 0.6, x, y, 0.16 * s); D.ell(g, x, y, w / 2, hh / 2); }); };
  const paint = (P) => {
    const { r: pr } = P;
    P.fill('#7a5a40'); P.felt(0.5);
    P.layer((g) => pads.forEach(([x, y, w, hh]) => D.ell(g, x, y, w / 2, hh / 2)), C.pine, { rim: 0.6 });
    P.layer((g) => pads.forEach(([x, y, w, hh]) => circles(g, [[x - w * 0.22, y + hh * 0.1, hh * 0.4], [x + w * 0.04, y + hh * 0.2, hh * 0.44], [x + w * 0.26, y + hh * 0.06, hh * 0.36]])), shade(C.pine, 0.2), { lip: 0.8, depth: 0.7 });
    P.draw((g) => { g.strokeStyle = rgba(shade(C.pine, -0.35), 0.6); g.lineWidth = 0.05 * s; pads.forEach(([x, y, w, hh]) => { for (let k = 0; k < 10; k++) { const px = x + (pr() - 0.5) * w * 0.8, py = y + (pr() - 0.5) * hh * 0.6; g.beginPath(); g.moveTo(px, py); g.lineTo(px + 0.12 * s, py + 0.08 * s); g.stroke(); } }); });
    P.innerShade(shade(C.pine, -0.6), { alpha: 0.3, blurPx: 8 });
  };
  return [P2.fromDrawing(sil, { w: 4.2 * s, h: h + 0.6 * s, name: 'topiary' }), paint];
}
// 仙丹 ixora: a clipped green mound starred with round heads of small red flowers (the plaza's ring)
const ixoraPaint = (P) => {
  const { box, r } = P;
  P.gradient(shade(C.leaf, 0.12), shade(C.leaf, -0.14), 0.3); P.felt(0.8);
  P.layer((g) => { for (let k = 0; k < 16; k++) { const x = box.x0 + r() * box.w, y = box.y0 + box.h * (0.25 + r() * 0.6); g.fillStyle = k % 3 ? shade(C.leaf, 0.22) : shade(C.leaf, -0.12); P2.fillLeaf(g, x, y, box.h * 0.3, r() * 6.28, 0.42); } }, C.leaf, { lip: 0.6, depth: 0.7 });
  const cl = []; for (let guard = 0; cl.length < Math.round(box.w * 2.2) && guard < 200; guard++) { const x = box.x0 + box.w * (0.06 + r() * 0.88), y = box.y0 + box.h * (0.45 + r() * 0.45); if (cl.some(([a, b]) => Math.hypot(a - x, b - y) < box.h * 0.3)) continue; cl.push([x, y]); }
  P.layer((g) => cl.forEach(([x, y]) => { for (let q = 0; q < 7; q++) { const a = q / 7 * 6.283, d = box.h * 0.09; g.beginPath(); g.arc(x + Math.cos(a) * d, y + Math.sin(a) * d * 0.8, box.h * 0.055, 0, 7); g.fill(); } }), C.ixora, { lip: 0.9, depth: 0.6 });
  P.innerShade(shade(C.leaf, -0.6), { alpha: 0.3, blurPx: 8 });
};
const ixora = (w = 2.4) => [P2.roughen(P2.shape.mound(rnd, { w, h: 1.2, lobes: Math.round(w * 1.8), depth: 0.12 }), rnd), ixoraPaint];
const concrete = (base) => (P) => { P.gradient(shade(base, 0.06), shade(base, -0.08), 0.5); P.felt(0.5); P.marks('dab', { color: shade(base, -0.25), alpha: 0.14, size: 0.35, units: true, density: 0.3 }); P.innerShade(shade(base, -0.6), { alpha: 0.22, blurPx: 8 }); };
const gateBeam = (P) => {   // the portal's beam: the school's name in brown, the English under it, a pale cap
  const { box } = P, cx = box.x0 + box.w / 2;
  P.gradient(shade(C.cream, 0.06), shade(C.cream, -0.06), 0.5); P.felt(0.5);
  P.layer((g) => g.fillRect(box.x0 - 1, box.h - 0.3, box.w + 2, 1), mix(C.cream, '#fffaf0', 0.5), { rim: 0.9, depth: 0.8 });
  P.layer((g) => g.fillRect(box.x0 - 1, -1, box.w + 2, 1.16), shade(C.cream, -0.1), { lip: 0.6, depth: 0.6 });
  P.text('國立高雄師範大學', cx, box.h * 0.58, { size: 0.74, font: CJK, weight: 800, color: C.plaque, maxWidth: box.w - 1.0, layer: true });
  P.text('NATIONAL KAOHSIUNG NORMAL UNIVERSITY', cx, box.h * 0.27, { size: 0.22, font: 'Georgia, serif', weight: 700, color: C.plaque, maxWidth: box.w - 1.4, layer: true });
  P.innerShade(shade(C.cream, -0.6), { alpha: 0.22, blurPx: 8 });
};
const bleacherWall = (P) => { const { box } = P; P.gradient(shade(C.brick, 0.06), shade(C.brick, -0.08), 0.5); P.felt(0.5); P.marks('brick', { color: shade(C.brick, -0.35), alpha: 0.3, size: 0.2, units: true });
  P.layer((g) => g.fillRect(box.x0 - 1, box.h - 0.12, box.w + 2, 1), C.cream, { rim: 0.8, depth: 0.6 }); P.innerShade(C.ink, { alpha: 0.25, blurPx: 6 }); };
const bleacherTop = (P) => { const { box } = P; P.fill(shade(C.brick, 0.1)); P.felt(0.5);
  P.layer((g) => { for (let x = box.x0 + 0.3; x < box.x1; x += 0.9) g.fillRect(x, box.y0 + 0.14, 0.62, box.h - 0.28); }, shade(C.brick, -0.12), { lip: 0.6, depth: 0.5 });
  P.layer((g) => g.fillRect(box.x0 - 1, box.y0 - 1, box.w + 2, 1.12), C.cream, { rim: 0.6 }); P.innerShade(C.ink, { alpha: 0.2, blurPx: 6 }); };
const vending = (x, z, yaw) => {
  const vend = prismFold(rectFp(1.2, 0.9), { h: 2.4, roof: 'flat', paper: H.paper, seed: 990, center: true, print: H.cardOpts(x, z),
    paints: { wall: [(P) => { const { box } = P; P.fill('#c8423a'); P.felt(0.4); P.layer((g) => D.rect(g, box.x0 + 0.12, 1.0, 0.72, 1.22, 0.04), '#f2e5cb', { lip: 0.8 });
      P.draw((g) => { for (let row = 0; row < 3; row++) for (let k = 0; k < 4; k++) { g.fillStyle = [C.gold, C.glass, '#f6ecd6', C.magenta][(row + k) % 4]; g.fillRect(box.x0 + 0.2 + k * 0.16, 1.12 + row * 0.38, 0.1, 0.24); } });
      P.layer((g) => D.rect(g, box.x0 + 0.12, 0.2, 0.72, 0.3, 0.03), '#3a2a26', { lip: 0.5 }); P.layer((g) => D.rect(g, box.x0 + 0.9, 1.1, 0.2, 0.5, 0.03), '#e9d9b8', { lip: 0.6 });
      P.glow((g) => g.fillRect(box.x0 + 0.14, 1.02, 0.68, 1.18)); P.innerShade(C.ink, { alpha: 0.25, blurPx: 6 }); }, (P) => { P.fill('#b8382f'); P.felt(0.4); P.innerShade(C.ink, { alpha: 0.25, blurPx: 6 }); }], roof: (P) => P.fill('#a8322a') } });
  H.glowing(popup(null, null, { node: vend, height: 2.4, x, z, yaw, level: true }).group); walk.solid(x, z, 0.7); mark(x, z, 1.2);
};

// ---- 5. ?test: the material on a few cards under the final light and lens ---------------------------------------
const LIFE = { flowers: [], creatures: [], floaters: [], runners: [] };
if (flags.TEST) {
  { const doll = studentDoll(), h = popup(null, null, { node: doll, height: 3.1, x: 3, z: -4, sway: 0.2, scale: 1.25 }); h.group.rotation.y = 0.62; H.setHero(h, { stride: doll.userData.stride }); }
  popup(...banyan(7), { x: -4, z: -10, cross: true, sway: 0.6 });
  popup(...palm(9), { x: 9, z: -6.5, cross: true, sway: 0.4 });
  popup(...topiary(13), { x: 0.5, z: -12, cross: true, sway: 0.3 });
  bougain(6.5, -3);
  popup(...ixora(2.4), { x: -2.5, z: -1.5 });
  popup(...scooter('#e8e2d2'), { x: -1, z: -2.5, scale: 1.3 });
  building({ name: '特教大樓', style: STYLES.特教大樓, pts: Wp(rectG(8.5, -15.5, 13.5, -11)), seed: 61, campus: true });
} else buildWorld();

// ---- 6. the world: the campus from OSM, its built ground and landmarks, then the fill ------------------------------------
function buildWorld() {
  for (const b of BLDGS) if (b.campus) building(b);
  for (const id of BRIDGES) skybridge(Wp(CAMPUS.buildings.find((b) => b.id === id).pts));
  // the gate: two square legs and a deep beam with the school's name, on 和平一路 (he walks under it)
  {
    const [gx, gz] = W([GATE_G.x, GATE_G.z]), legW = 1.25, legH = 4.9, beamH = 1.9, half = GATE_G.span / 2, opt = H.cardOpts(gx, gz);
    const g = new H.THREE.Group(); g.name = 'gate';
    for (const s of [-1, 1]) { const leg = prismFold(rectFp(legW, legW), { h: legH, roof: 'flat', paper: H.paper, seed: 900 + s, center: true, print: opt, paints: { wall: concrete(C.cream), roof: concrete(C.cream) } }); leg.position.x = s * (half + legW / 2); g.add(leg); }
    const beam = prismFold(rectFp(GATE_G.span + 2 * legW + 0.6, 1.6), { h: beamH, roof: 'flat', paper: H.paper, seed: 905, center: true, print: opt,
      paints: { wall: [gateBeam, concrete(C.cream), concrete(C.cream), concrete(C.cream)], roof: concrete(mix(C.cream, '#fffaf0', 0.3)) } });
    beam.position.y = legH; g.add(beam);
    popup(null, null, { node: g, height: legH + beamH, x: gx, z: gz, yaw: GYAW, level: true, sight: true });
    for (const s of [-1, 1]) { const [lx, lz] = W([GATE_G.x + s * (half + legW / 2), GATE_G.z]); walk.solid(lx, lz, legW * 0.75); }
    mark(gx, gz, 4.8); H.spots.gate = [gx, gz];
  }
  // the scooter sheds inside the wall (北車棚 / 南車棚): canopies on posts, scooters in the bays and behind
  const SCOOTS = ['#e8e2d2', '#8fb6c9', '#c8423a', '#2f3b4a', '#e5ad35', '#9fc19a', '#d98a9a'];
  for (const s of SHEDS_G) {
    const sw = s.x1 - s.x0, sd = s.z1 - s.z0, sh = 2.7, [fx, fz] = W([(s.x0 + s.x1) / 2, s.z1]);
    const posts = (w, h) => P2.fromDrawing((gg) => { D.rect(gg, -w / 2, h - 0.2, w, 0.2); const n = Math.round(w / 1.8); for (let i = 0; i <= n; i++) D.rect(gg, -w / 2 + (n ? i * (w - 0.16) / n : 0), 0, 0.16, h); }, { w: w + 0.1, h: h + 0.05, name: 'shed posts' });
    const steel = (P) => { P.gradient(shade(C.steel, 0.1), shade(C.steel, -0.1), 0); P.innerShade(C.ink, { alpha: 0.2, blurPx: 4 }); };
    const shed = platform({ w: sw, d: sd, h: sh, paper: H.paper, seed: s.seed, facePts: posts(sw, sh), supportPts: posts(sw * 0.9, sh).map(([px, py]) => [px, py - sh]), print: H.cardOpts(fx, fz),
      paints: { face: steel, support: steel, deck: (P) => { const { box, r } = P; P.gradient(shade(C.shed, 0.1), shade(C.shed, -0.06), 0.5);   // corrugated sheet: ribs, a cream ridge, fallen leaves
        P.layer((g) => { for (let x = box.x0 + 0.15; x < box.x1; x += 0.42) g.fillRect(x, box.y0 - 1, 0.17, box.h + 2); }, shade(C.shed, -0.16), { lip: 0.6, depth: 0.5, shadow: 0.6 });
        P.layer((g) => g.fillRect(box.x0 - 1, box.y0 + box.h * 0.46, box.w + 2, 0.28), C.cream, { rim: 0.7, depth: 0.6 });
        P.layer((g) => g.fillRect(box.x0 - 1, box.y0 - 1, box.w + 2, 1.3), C.steel, { rim: 0.6 });
        P.layer((g) => { for (let k = 0; k < 9; k++) { g.fillStyle = [C.capsule, C.leafPale, '#b48a4a'][k % 3]; P2.fillLeaf(g, box.x0 + r() * box.w, box.y0 + 0.5 + r() * (box.h - 0.8), 0.32, r() * 6.28, 0.45); } }, C.capsule, { lip: 0.7, depth: 0.5 });
        P.innerShade(C.ink, { alpha: 0.2, blurPx: 8 }); } } });
    shed.name = 'shed';
    popup(null, null, { node: shed, height: sh, x: fx, z: fz, yaw: GYAW, level: true });
    const n = Math.round(sw / 1.25);
    for (let i = 0; i < n; i++) { if (rnd() < 0.18) continue; const [x, z] = W([s.x0 + 0.7 + i * (sw - 1.4) / (n - 1), s.z1 - 1.2]); popup(...scooter(SCOOTS[(i + (s.seed % 7)) % SCOOTS.length]), { x, z, scale: 1.15, yaw: GYAW + 0.05 * (rnd() - 0.5) }); }
  }
  // the gate drive: clipped hedges and planters along it, the signpost
  for (const gz of [5.6, 7.6]) for (const s of [-1, 1]) { const [x, z] = W([GATE_G.x + s * 3.5, gz]); popup(...hedge(2.6), { x, z, yaw: GYAW - s * 0.35, scale: 0.85 }); mark(x, z, 1.4); }
  { const [x, z] = W([GATE_G.x - 3.1, 8.9]); popup(...signpost(), { x, z, scale: 1.05 }); mark(x, z, 1.0); }
  // the round plaza: a red ixora ring, the motto stone, a royal palm and two cloud-pruned pines on the island; lamps round it
  { const [px, pz] = W([PLAZA_G.x, PLAZA_G.z]), R0 = PLAZA_G.island;
    for (let k = 0; k < 11; k++) { const a = k / 11 * 6.283 + 0.3, x = px + Math.cos(a) * (R0 - 0.25), z = pz + Math.sin(a) * (R0 - 0.25); stamp(pooled('ixora', 5, () => ixora(between(1.9, 2.5))), { x, z, scale: 0.78 }); if (k % 3 === 0) LIFE.flowers.push([x, z]); }
    popup(...mottoStone(), { x: px + 0.2, z: pz + 1.0, cross: 'half', solid: 0.9, scale: 0.85 });
    popup(...palm(404, 0.95), { x: px + 1.7, z: pz - 0.9, cross: true, sway: 0.3 });
    for (const [dx, dz, sd] of [[-1.6, -0.2, 31], [0.1, -1.5, 37]]) popup(...topiary(sd, 0.82), { x: px + dx, z: pz + dz, cross: true, sway: 0.25 });
    for (const a of [0.5, 1.6, 2.6, 3.7, 4.7, 5.6]) { const x = px + Math.cos(a) * (PLAZA_G.r + 0.7), z = pz + Math.sin(a) * (PLAZA_G.r + 0.7); popup(...lampPost(), { x, z, scale: 1.05 }); H.lamp(x, 3.4, z, 0.6, 8); walk.solid(x, z, 0.25); mark(x, z, 0.8); }
    for (const [x, z, sc] of [[px - 1.5, pz + 3.6, 1.0], [px - 0.6, pz + 4.1, 0.9], [px + 3.4, pz + 2.6, 1.05]]) { const h = popup(...pigeon(), { x, z, scale: sc }); LIFE.creatures.push([h, 'peck', 0.8]); }
    mark(px, pz, PLAZA_G.r + 0.4); H.spots.plaza = [px, pz]; }
  // the track: three brick bleacher tiers on its east straight, runners on the lanes, a few students on the field
  for (let k = 0; k < BLEACH_G.tiers; k++) {
    const z1 = BLEACH_G.z - k * BLEACH_G.step, F = footFrame(Wp(rectG(BLEACH_G.x0, z1 - BLEACH_G.step + 0.05, BLEACH_G.x1, z1))), hh = BLEACH_G.rise * (k + 1);
    const node = prismFold(F.fp, { h: hh, roof: 'flat', paper: H.paper, seed: 1700 + k * 7, center: true, print: H.cardOpts(F.wx, F.wz, 1, null, 0.8), paints: { wall: bleacherWall, roof: bleacherTop } });
    popup(null, null, { node, height: hh, x: F.wx, z: F.wz, yaw: F.yaw, level: true });
  }
  for (let i = 0; i < 4; i++) { const [x, z] = W(stadAt(0, TR.r + 0.5)), h = popup(...person('runner', 800 + i * 7), { x, z, scale: 1.15 }); LIFE.runners.push([h, i * 23 + 5, 3.0 + i * 0.3, 0.4 + (i % 2) * 0.9]); }
  for (const [dx, dz, kind, sd] of [[-3.2, 1.4, 'phone', 860], [-2.2, 2.1, 'backpack', 867], [4.5, -2.5, 'tote', 874]]) { const [x, z] = W([TR.x + dx, TR.z + dz]); popup(...person(kind, sd), { x, z, scale: 1.15, solid: 0.35 }); }
  H.spots.track = W([TR.x, TR.z]);
  // 維也納森林's pond: the sign, egrets on the bank, a turtle, reeds
  { const [cx, cz] = avg(POND), b = bboxOf(POND), rx = (b.x1 - b.x0) / 2 + 0.5, rz = (b.z1 - b.z0) / 2 + 0.5;
    popup(...pondSign(), { x: cx - rx - 0.6, z: cz + rz * 0.8, scale: 1.0 }); mark(cx - rx - 0.6, cz + rz * 0.8, 1.2);
    for (const [a, sc] of [[2.5, 1.0], [5.6, 0.95]]) { const h = popup(...egret(), { x: cx + Math.cos(a) * (rx + 0.3), z: cz + Math.sin(a) * (rz + 0.3), scale: sc }); LIFE.creatures.push([h, 'perch', 0.4]); }
    LIFE.floaters.push([popup(...turtle(), { x: cx + 0.3, z: cz - 0.1, scale: 1.1 }), 0.2]);
    for (const a of [0.4, 1.3, 3.6, 4.4]) popup(...tuft(), { x: cx + Math.cos(a) * (rx + 0.5), z: cz + Math.sin(a) * (rz + 0.5), scale: 0.75, sway: 0.6 });
    mark(cx, cz, Math.max(rx, rz) + 1.2); H.spots.pond = [cx, cz]; }
  // in front of the buildings: bicycles, bins, a vending machine, planters, benches; spots for the captures
  const fronts = (name) => { const t = BUILT[name]; if (!t) return null; const p = t.b.pts, F = footFrame(p); const [a, b2] = [F.fp[0], F.fp[1]];
    const ang = -F.yaw, ca = Math.cos(ang), sa = Math.sin(ang), toW = ([x, z]) => [F.wx + (x - F.cx) * ca - (z - F.cz) * sa, F.wz + (x - F.cx) * sa + (z - F.cz) * ca];
    return { at: (along, out) => toW([(a[0] + b2[0]) / 2 + along, out]), len: Math.hypot(b2[0] - a[0], b2[1] - a[1]), yaw: F.yaw }; };
  const okProp = (x, z) => !(maskAt(x, z) & (BLD | HARD | OUT)) && keepCircles.every(([cx, cz, r]) => Math.hypot(x - cx, z - cz) > r);
  const BIKES = ['#e8a23a', '#f0e8d8', '#9fc19a', '#c8423a', '#3f6f9a'];
  let pi = 0;
  for (const name of ['圖書館', '教育大樓', '文學大樓', '特教大樓', '愛閱館', '活動中心', '研究大樓', '綜合大樓', '逸清樓', '雋永樓', '晨曦樓', '國立高師大附中圖書館', '體育館', '芝心樓', '蘭苑']) {
    const f = fronts(name); if (!f) continue; pi++;
    const spot = f.at(0, 3.2); H.spots[name] = spot;
    const roomy = (along, out) => !(maskAt(...f.at(along, out + 2.6)) & (BLD | HARD | OUT));   // never in a passage between two blocks
    const put = (along, out, fn) => { const [x, z] = f.at(along, out * 0.72); if (okProp(x, z) && roomy(along, out * 0.72)) { fn(x, z); mark(x, z, 1.0); } };   // close to the wall: the walk along the front stays clear
    const side = Math.min(f.len / 2 - 0.9, 3.2);
    if (pi % 2) for (let k = 0; k < 3; k++) put(-side + k * 1.2, 1.9, (x, z) => popup(...bicycle(BIKES[(pi + k) % 5]), { x, z, scale: 1.2, yaw: f.yaw + 0.15, solid: 0.5 }));
    else put(-side, 1.9, (x, z) => popup(...bins(), { x, z, scale: 1.0, yaw: f.yaw, solid: 0.6 }));
    put(side, 1.9, (x, z) => { stamp(pooled('planter', 5, () => planter()), { x, z, scale: 1.0, solid: 0.5 }); LIFE.flowers.push([x, z]); });
    if (pi % 3 === 0) put(side + 1.6, 2.6, (x, z) => stamp(pooled('bench', 2, () => bench()), { x, z, scale: 1.45, yaw: f.yaw, solid: 0.6 }));
    if (name === '圖書館' && roomy(-side - 1.3, 1.4)) { const [x, z] = f.at(-side - 1.3, 1.4); vending(x, z, f.yaw); }
    if (name === '活動中心') { put(-side - 1.8, 2.4, (x, z) => popup(...board(), { x, z, scale: 1.2, solid: 0.6 })); put(side + 1.4, 2.8, (x, z) => { bougain(x, z); LIFE.flowers.push([x, z]); }); }
  }
  for (const [k, name] of [['library', '圖書館'], ['edu', '教育大樓'], ['lit', '文學大樓'], ['act', '活動中心'], ['gym', '體育館'], ['affil', '雋永樓'], ['research', '研究大樓'], ['dorm', '逸清樓'], ['zonghe', '綜合大樓']]) if (H.spots[name]) H.spots[k] = H.spots[name];
  { const f = fronts('行政大樓'); if (f) { H.spots.admin = f.at(0, 3.6); mark(...f.at(0, 4.2), 4.0);
    for (const s of [-1, 1]) { const [x, z] = f.at(s * 2.6, 1.6); stamp(pooled('planter', 5, () => planter()), { x, z, scale: 1.1, solid: 0.5 }); mark(x, z, 1.0); LIFE.flowers.push([x, z]); }
    for (const s of [-1, 1]) { const [x, z] = f.at(s * 3.8, 1.4); popup(...hedge(2.6), { x, z, yaw: f.yaw, scale: 0.9 }); mark(x, z, 1.4); } } }
  // students along the paths (beside them, never on them), and campus cats
  { let n = 0; const used = [];
    for (const [pi2, p] of CAMPUS.paths.entries()) { if (p.hw !== 'footway' && p.hw !== 'service') continue; const pts = Wp(p.pts);
      for (let k = 0; k < pts.length - 1 && n < 30; k++) { const [x0, z0] = pts[k], [x1, z1] = pts[k + 1], L = Math.hypot(x1 - x0, z1 - z0); if (L < 4) continue;
        rnd = P2.rng(5000 + pi2 * 31 + k); if (rnd() < 0.55) continue;
        const t = 0.3 + rnd() * 0.4, side = rnd() < 0.5 ? -1 : 1, off = (PATHW[p.hw] ?? 0.75) + 0.8, x = x0 + (x1 - x0) * t - (z1 - z0) / L * off * side, z = z0 + (z1 - z0) * t + (x1 - x0) / L * off * side;
        if (!okProp(x, z) || used.some(([ux, uz]) => Math.hypot(ux - x, uz - z) < 9)) continue;
        used.push([x, z]); n++; popup(...person(['backpack', 'reader', 'phone', 'tote'][n % 4], 700 + n * 13), { x, z, scale: 1.2, solid: 0.35 }); mark(x, z, 0.9);
        if (n % 7 === 3) { const h = popup(...cat(['#d98a3e', '#4a4440', '#e8e0d0'][n % 3], '#f3e2c4'), { x: x + 1.4, z: z + 0.6, scale: 1.0 }); LIFE.creatures.push([h, 'pet', 1.2]); } } } }

  // the hero, inside the gate, the plaza ahead
  const doll = studentDoll(), hero = popup(null, null, { node: doll, height: 3.1, x: HERO_AT[0], z: HERO_AT[1], sway: 0.2, scale: 1.25 });
  hero.group.rotation.y = 0.62;   // three-quarter, toward the plaza: the model reads as 3D from the first frame
  H.setHero(hero, { stride: doll.userData.stride, surface: (x, z) => (isPaved(x, z) ? 'path' : 'grass') });

  // ---- the fill: the lawns between the blocks. A slow noise picks trees (high), groups (middle) and clearings (low);
  // 維也納森林 and the lawn by 逸清樓 are woods throughout. Every cell has its own seed: every frame shape sees the same.
  rnd = P2.rng(202);
  const cellSeed = (gx, gz, salt) => (Math.imul(Math.round(gx * 10), 73856093) ^ Math.imul(Math.round(gz * 10), 19349663) ^ Math.imul(salt, 83492791)) >>> 0;
  const ph = [rnd() * 6.28, rnd() * 6.28, rnd() * 6.28];
  const lush = (x, z) => 0.52 + 0.25 * Math.sin(x * 0.13 + ph[0]) * Math.sin(z * 0.15 + ph[1]) + 0.18 * Math.sin(x * 0.21 + z * 0.17 + ph[2]);
  const WOODS = [Wp(FOREST_G), Wp(CAMPUS.gardens.find((g2) => g2.id === '179222432').pts)];
  const forest = (x, z) => WOODS.some((p) => inPoly(x, z, p));
  const trees = [], placed = [];
  const CAP = { cat: 3, squirrel: 4 }, used = {};
  const LAWN = ['bougain', 'hedge', 'hibiscus', 'rock', 'tuft', 'planter', 'bench', 'cat', 'squirrel', 'tuft', 'rock', 'ixora'];
  const ORDER = ['bougain', 'hedge', 'ixora', 'hibiscus', 'planter', 'bench', 'rock', 'tuft', 'cat', 'squirrel'];
  const kindsFor = (n) => { const out = []; for (let guard = 0; out.length < n && guard < 60; guard++) { const k = LAWN[Math.floor(rnd() * LAWN.length)]; if (!out.includes(k) && (used[k] || 0) < (CAP[k] ?? Infinity)) { out.push(k); if (CAP[k]) used[k] = (used[k] || 0) + 1; } } return out.sort((a, b) => ORDER.indexOf(a) - ORDER.indexOf(b)); };
  const group = (x, z, kinds, size = 1) => clusterLayout(x, z, { n: kinds.length, size: size * 5.2, seed: Math.round(x * 13 + z * 7) & 1023 }).forEach((c, i) => {
    if (!free(c.x, c.z, 0.1)) return;
    const k = kinds[i];
    if (k === 'bougain') { bougain(c.x, c.z, { scale: c.scale * size * 0.9 }); LIFE.flowers.push([c.x, c.z]); return; }
    const sc = k === 'bench' ? 1.45 : k === 'cat' ? 1.0 : k === 'squirrel' ? 1.0 : c.scale * size;
    const o = { x: c.x, z: c.z, yaw: k === 'hedge' || k === 'bench' ? c.yaw : undefined, scale: sc, sway: k === 'tuft' || k === 'hibiscus' ? 0.6 : 0, solid: k === 'tuft' || k === 'cat' || k === 'squirrel' ? 0 : 0.5 };
    const h = k === 'cat' ? popup(...cat(pickOf(['#d98a3e', '#4a4440', '#e8e0d0']), '#f3e2c4'), o) : k === 'squirrel' ? popup(...squirrel(), o)
      : stamp(pooled(k, k === 'bench' ? 2 : 5, () => (k === 'hedge' ? hedge(between(3.4, 4.6)) : k === 'hibiscus' ? hibiscus() : k === 'rock' ? rock() : k === 'tuft' ? tuft() : k === 'planter' ? planter() : k === 'ixora' ? ixora(between(2.2, 3.0)) : bench())), o);
    if (k === 'cat') LIFE.creatures.push([h, 'pet', 1.2]); if (k === 'squirrel') LIFE.creatures.push([h, 'shy', 1.4]); if (k === 'hibiscus' || k === 'planter' || k === 'ixora') LIFE.flowers.push([c.x, c.z]);
  });
  const plant = (x, z, inWood, room = 1) => {
    const u = rnd(), s = between(0.82, 1.02) * Math.max(0.7, room);
    const o = { x, z, cross: true, scale: s };
    if (inWood ? u < 0.45 : u < 0.32) stamp(pooled('banyan', 4, () => banyan(Math.floor(rnd() * 1e6)), { cross: true, res: 0.8 }), { ...o, sway: 0.45, solid: 0.8 });
    else if (inWood ? u < 0.85 : u < 0.76) stamp(pooled('rain', 4, () => rainTree(Math.floor(rnd() * 1e6)), { cross: true, res: 0.8 }), { ...o, sway: 0.6, solid: 0.6 });
    else stamp(pooled('palm', 4, () => palm(Math.floor(rnd() * 1e6)), { cross: true, res: 0.8 }), { ...o, sway: 0.35, solid: 0.45 });
  };
  const pathTrees = (see) => { for (const [pi3, p] of CAMPUS.paths.entries()) { if (p.hw === 'steps') continue; const pts = Wp(p.pts), off = (PATHW[p.hw] ?? 0.7) + 1.5;
    for (let k = 0; k < pts.length - 1; k++) { const [x0, z0] = pts[k], [x1, z1] = pts[k + 1], L = Math.hypot(x1 - x0, z1 - z0);
      for (let t = 2.5; t < L; t += 6.5) { rnd = P2.rng(cellSeed(pi3 * 7 + k, t, 41)); const side = rnd() < 0.5 ? -1 : 1, x = x0 + (x1 - x0) / L * t - (z1 - z0) / L * off * side, z = z0 + (z1 - z0) / L * t + (x1 - x0) / L * off * side;
        if (!see(x, z, 0.12, 4) || maskAt(x, z) || distB(x, z) < 2.4 || !keepCircles.every(([cx, cz, r]) => Math.hypot(x - cx, z - cz) > r) || [0.6, 1.4].some((d) => maskAt(x, z - d) & BLD)) continue;
        if (trees.some(([tx, tz]) => Math.hypot(x - tx, z - tz) < 4.4) || rnd() < 0.2) continue;
        trees.push([x, z]); placed.push([x, z]); plant(x, z, false, Math.min(1, (distB(x, z) - 0.3) / 3.9)); } } } };
  const fill = (see, lean = false) => { for (let gz = -66; gz <= 31; gz += 3.0) for (let gx = -38; gx <= 68; gx += 3.0) {
    rnd = P2.rng(cellSeed(gx, gz, 19));
    const x = gx + (rnd() - 0.5) * 2.4, z = gz + (rnd() - 0.5) * 2.4, l = lush(x, z), wood = forest(x, z);
    const treeOK = !maskAt(x, z) && distAt(x, z) > 0.9 && distB(x, z) > 2.9 && keepCircles.every(([cx, cz, r]) => Math.hypot(x - cx, z - cz) > r) && !facadeAhead(x, z);
    if (!see(x, z, 0.12, 4) || !(treeOK || free(x, z, 0.05)) || placed.some(([px, pz]) => Math.hypot(x - px, z - pz) < 2.8)) continue;
    if (!wood && l < 0.3) continue;
    if (lean && rnd() < 0.3) continue;            // the walk's ring a little sparser than the overview
    placed.push([x, z]);
    if ((wood || l > 0.45) && treeOK && trees.every(([tx, tz]) => Math.hypot(x - tx, z - tz) > (wood ? 4.2 : 4.8))) { trees.push([x, z]); plant(x, z, wood, Math.min(1, (distB(x, z) - 0.3) / 3.9)); }
    else if (free(x, z, 0.9)) group(x, z, kindsFor(lean ? 3 : 3 + Math.floor(rnd() * 3)), 1.0);
  } };
  pathTrees(H.inFrame); fill(H.inFrame);
  const fillSmall = (see) => { for (let gz = -66; gz <= 31; gz += 2.2) for (let gx = -38; gx <= 68; gx += 2.2) {
    rnd = P2.rng(cellSeed(gx, gz, 69));
    const x = gx + (rnd() - 0.5) * 1.6, z = gz + (rnd() - 0.5) * 1.6;
    if (!see(x, z, 0.05, 1) || lush(x, z) < 0.26 || !free(x, z, 0.3) || placed.some(([px, pz]) => Math.hypot(x - px, z - pz) < 2.0)) continue;
    if (see !== H.inFrame && rnd() < 0.5) continue;   // the walk's ring: half as many fillers (a lighter build)
    placed.push([x, z]);
    const k = ['tuft', 'tuft', 'rock', 'hibiscus'][Math.floor(rnd() * 4)];
    stamp(pooled(k, 5, () => (k === 'tuft' ? tuft() : k === 'rock' ? rock() : hibiscus())), { x, z, scale: 0.6 + rnd() * 0.25, sway: k === 'rock' ? 0 : 0.6 });
  } };
  fillSmall(H.inFrame);
  // outside the wall: 和平一路's median and far sidewalk planted (the big blurred pieces at the bottom edge), the city blocks
  const ROADSIDE = []; for (const [ri, r] of CAMPUS.roads.entries()) { if (r.name === '和平一路') continue; const big = r.hw === 'tertiary', off = big ? 2.5 : 2.0;
    for (let k = 0; k < r.pts.length - 1; k++) { const [x0, z0] = r.pts[k], [x1, z1] = r.pts[k + 1], L = Math.hypot(x1 - x0, z1 - z0);
      for (let t = 1.5; t < L; t += 7) for (const sd of [-1, 1]) { const gx = x0 + (x1 - x0) / L * t - (z1 - z0) / L * off * sd, gz = z0 + (z1 - z0) / L * t + (x1 - x0) / L * off * sd; if (!inCampusG(gx, gz) && polyDist(gx, gz, EDGE_G) > 1.2) ROADSIDE.push([gx, gz]); } } }
  const street = (see) => { for (const [gz, step, off] of [[13.7, 7.5, 0], [18.0, 6.5, 3.2], [null, 0, 0]]) for (const [gx, gz2] of gz === null ? ROADSIDE : Array.from({ length: Math.ceil((94 - off) / step) }, (_, i) => [-30 + off + i * step, gz])) {
    const [x, z] = W([gx, gz2]); if (!see(x, z, 0.05, 3) || (maskAt(x, z) & BLD)) continue; rnd = P2.rng(cellSeed(gx, gz2, 77)); const k = rnd();
    if (gz2 > 15 && k < 0.3) bougain(x, z, { scale: 1.2 });
    else { const kind = k < 0.5 ? 'rain' : k < 0.75 ? 'banyan' : 'palm'; stamp(pooled(kind, 4, () => (kind === 'rain' ? rainTree(Math.floor(rnd() * 1e6)) : kind === 'banyan' ? banyan(Math.floor(rnd() * 1e6)) : palm(Math.floor(rnd() * 1e6))), { cross: true, res: 0.8 }), { x, z, cross: true, scale: between(0.72, 0.92), sway: 0.4 }); }
  } };
  street(H.inFrame);
  // the ring the walking camera can bring into view
  const ring = (x, z, m, y) => H.inReach(x, z, 0.02, y) && !H.inFrame(x, z, m, y);
  RES = 0.55; pathTrees(ring); fill(ring, true); fillSmall(ring); street(ring);
  for (const b of BLDGS) if (!b.campus) { const [x, z] = avg(b.pts); if (H.inReach(x, z, 0.05, 4)) building(b); }
  RES = 1;
}

// ---- 7. a living campus: egrets crossing, butterflies at the flowers, leaves and seed lanterns falling, cats,
// squirrels and pigeons with their own behaviours, a turtle in the pond, runners on the track --------------------------
if (!flags.TEST) {
  const life = createLife({ scene: H.scene, camera: H.camera, heroHeight: H.heroHeight, seed: 57, wind: [0.9, 0.42] });
  life.fallers({ count: 36, cut: 'leaf', colors: [C.leafPale, '#8fa452', C.capsule, '#c98a5a'], size: [0.18, 0.28], land: 10 });
  life.flock({ size: 5, height: 3.6, colors: ['#f7f3ea', '#ece6d8'] });
  life.flyers({ count: 9, colors: ['#fff6e0', '#f2c94c', '#e8875a', '#f3b6c8'], anchors: LIFE.flowers.slice(0, 12), roam: 1.3 });
  life.cloudShadows({ count: 4 });
  for (const [h, roam] of LIFE.floaters) life.critter(h.group, { behaviour: 'float', roam });
  for (const [h, behaviour, roam] of LIFE.creatures) life.critter(h.group, { behaviour, hero: H.hero.group.position, walk: H.walk, roam });
  life.setNight({ night: 1, dusk: 0.5 }[flags.MOOD] ?? 0);
  life.reset(H.target);
  // runners: each loops the track on a lane of its own, turning to face the way it runs (the paper flip)
  const camRight = () => { const v = new H.THREE.Vector3(); H.camera.matrixWorld.extractBasis(v, new H.THREE.Vector3(), new H.THREE.Vector3()); return v; };
  const runners = LIFE.runners.map(([h, s0, speed, lane]) => ({ h, s0, speed, lane, flip: 1, base: Math.abs(h.group.scale.x) || 1 }));
  const placeRunners = (t, dt) => { const cr = camRight(); for (const q of runners) {
    const R = TR.r + q.lane, s = q.s0 + t * q.speed, [x, z] = W(stadAt(s, R)), [x2, z2] = W(stadAt(s + 0.05, R));
    q.h.group.position.x = x; q.h.group.position.z = z;
    const want = Math.sign((x2 - x) * cr.x + (z2 - z) * cr.z) || 1;
    q.flip += (want - q.flip) * Math.min(1, dt * 11); if (Math.abs(q.flip) < 0.3) q.flip = 0.3 * Math.sign(want);
    q.h.group.scale.x = q.base * q.flip;
  } };
  H.onStep((t, dt) => { life.update(dt, H.target); placeRunners(t, dt); });
  H.onRestart(() => { life.reset(H.target); runners.forEach((q) => { q.flip = 1; }); placeRunners(0, 1); });
  placeRunners(0, 1);
}

H.start();
// the world rises by itself on load and on every restart; F (or Enter) folds it flat and raises it again
let worldOpen = true;
H.setOpen(true);
H.onRestart(() => { worldOpen = true; H.setOpen(true); });
addEventListener('keydown', (e) => { if ((e.code === 'KeyF' || e.code === 'Enter') && !e.repeat && !e.metaKey && !e.ctrlKey && !e.altKey) { worldOpen = !worldOpen; H.setOpen(worldOpen); } });
