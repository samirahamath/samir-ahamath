import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';

const RED = 0xff3c00, GOLD = 0xffb347, ORANGE = 0xff7a45;

function setup(wrap, camZ, bloomStrength) {
  const canvas = wrap.querySelector('canvas');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100); camera.position.set(0, 0, camZ);
  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  composer.addPass(new UnrealBloomPass(new THREE.Vector2(512, 512), bloomStrength, 0.5, 0.3));
  function resize() { const w = wrap.clientWidth, h = canvas.clientHeight || w; renderer.setSize(w, h, false); composer.setSize(w, h); camera.aspect = w / h; camera.updateProjectionMatrix(); }
  addEventListener('resize', resize); resize();
  let vis = true; new IntersectionObserver(e => vis = e[0].isIntersecting).observe(wrap);
  let drag = false, lx = 0, boost = 0;
  canvas.addEventListener('pointerdown', e => { drag = true; lx = e.clientX; });
  addEventListener('pointerup', () => drag = false);
  addEventListener('pointermove', e => { if (drag) { boost += (e.clientX - lx) * 0.003; lx = e.clientX; } });
  return { scene, camera, run(fn) { const c = new THREE.Clock(); (function loop() { requestAnimationFrame(loop); if (!vis) return; boost *= 0.94; fn(c.getElapsedTime(), boost); composer.render(); })(); } };
}

/* ---------- About: rotating 4D tesseract ---------- */
const about = document.getElementById('aboutCore');
if (about) {
  const { scene, run } = setup(about, 7, 0.7);
  const verts4 = []; for (let i = 0; i < 16; i++) verts4.push([i & 1 ? 1 : -1, i & 2 ? 1 : -1, i & 4 ? 1 : -1, i & 8 ? 1 : -1]);
  const edges = []; for (let i = 0; i < 16; i++) for (let b = 0; b < 4; b++) { const j = i ^ (1 << b); if (i < j) edges.push([i, j]); }
  const lineGeo = new THREE.BufferGeometry(); const lp = new Float32Array(edges.length * 6);
  lineGeo.setAttribute('position', new THREE.BufferAttribute(lp, 3));
  const lines = new THREE.LineSegments(lineGeo, new THREE.LineBasicMaterial({ color: RED }));
  const nodes = verts4.map((_, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.07, 16, 16), new THREE.MeshBasicMaterial({ color: i < 8 ? GOLD : ORANGE })); scene.add(m); return m; });
  const g = new THREE.Group(); g.add(lines); scene.add(g); nodes.forEach(n => g.add(n));
  const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.45, 0), new THREE.MeshBasicMaterial({ color: RED, wireframe: true })); g.add(core);
  const glow = new THREE.Mesh(new THREE.SphereGeometry(0.25, 24, 24), new THREE.MeshBasicMaterial({ color: GOLD })); g.add(glow);
  // particles
  const pp = new Float32Array(600 * 3); for (let i = 0; i < 600; i++) { const v = new THREE.Vector3().randomDirection().multiplyScalar(2.6 + Math.random() * 1.4); pp.set([v.x, v.y, v.z], i * 3); }
  const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pp, 3));
  const dust = new THREE.Points(pg, new THREE.PointsMaterial({ color: ORANGE, size: 0.03, transparent: true, opacity: 0.7 })); scene.add(dust);
  const P = [];
  run((t, boost) => {
    const a = t * 0.5, b = t * 0.35;
    verts4.forEach(([x, y, z, w], i) => {
      let x1 = x * Math.cos(a) - w * Math.sin(a), w1 = x * Math.sin(a) + w * Math.cos(a);
      let y1 = y * Math.cos(b) - w1 * Math.sin(b), w2 = y * Math.sin(b) + w1 * Math.cos(b);
      const k = 2.4 / (3 - w2); P[i] = [x1 * k, y1 * k, z * k];
      nodes[i].position.set(...P[i]);
    });
    edges.forEach(([i, j], e) => lp.set([...P[i], ...P[j]], e * 6)); lineGeo.attributes.position.needsUpdate = true;
    g.rotation.y += 0.004 + boost * 0.1; g.rotation.x = Math.sin(t * 0.3) * 0.4;
    core.rotation.set(t, t * 1.3, 0); glow.scale.setScalar(1 + Math.sin(t * 3) * 0.2);
    dust.rotation.y = -t * 0.04;
  });
}

/* ---------- Footer: holographic data globe with arcs ---------- */
const foot = document.getElementById('footGlobe');
if (foot) {
  const { scene, run } = setup(foot, 10, 0.6);
  const R = 2;
  const g = new THREE.Group(); scene.add(g); g.rotation.x = 0.35;
  // dotted sphere (fibonacci)
  const N = 1800, dp = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) { const y = 1 - (i / (N - 1)) * 2, r = Math.sqrt(1 - y * y), th = i * 2.39996; dp.set([Math.cos(th) * r * R, y * R, Math.sin(th) * r * R], i * 3); }
  const dg = new THREE.BufferGeometry(); dg.setAttribute('position', new THREE.BufferAttribute(dp, 3));
  g.add(new THREE.Points(dg, new THREE.PointsMaterial({ color: ORANGE, size: 0.035, transparent: true, opacity: 0.85 })));
  g.add(new THREE.Mesh(new THREE.SphereGeometry(R * 0.985, 48, 48), new THREE.MeshBasicMaterial({ color: 0x120604, transparent: true, opacity: 0.85 })));
  // atmosphere
  const atm = new THREE.Mesh(new THREE.SphereGeometry(R * 1.06, 48, 48), new THREE.ShaderMaterial({
    transparent: true, side: THREE.BackSide, blending: THREE.AdditiveBlending,
    vertexShader: 'varying vec3 n; void main(){ n=normalize(normalMatrix*normal); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'varying vec3 n; void main(){ float i=pow(.7-dot(n,vec3(0,0,1.)),4.)*.8; gl_FragColor=vec4(1.,.24,0.,1.)*i; }'
  })); scene.add(atm);
  // arcs
  const city = () => new THREE.Vector3().randomDirection().multiplyScalar(R);
  const arcs = [];
  for (let i = 0; i < 14; i++) {
    const a = city(), b = city(); const mid = a.clone().add(b).multiplyScalar(0.5).normalize().multiplyScalar(R + a.distanceTo(b) * 0.45);
    const curve = new THREE.QuadraticBezierCurve3(a, mid, b);
    const geo = new THREE.TubeGeometry(curve, 60, 0.012, 6, false);
    geo.setDrawRange(0, 0);
    const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: i % 3 ? RED : GOLD, transparent: true, opacity: 0.9 })); g.add(m);
    [a, b].forEach(p => { const d = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 10), new THREE.MeshBasicMaterial({ color: GOLD })); d.position.copy(p); g.add(d); });
    arcs.push({ m, total: geo.index.count, off: Math.random() * 3 });
  }
  // orbit ring + satellite
  const ring = new THREE.Mesh(new THREE.TorusGeometry(R * 1.45, 0.01, 8, 200), new THREE.MeshBasicMaterial({ color: RED, transparent: true, opacity: 0.6 }));
  ring.rotation.x = Math.PI / 2.3; scene.add(ring);
  const sat = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.08, 0.08), new THREE.MeshBasicMaterial({ color: GOLD })); scene.add(sat);
  run((t, boost) => {
    g.rotation.y += 0.0035 + boost * 0.1;
    arcs.forEach(a => { const p = ((t * 0.4 + a.off) % 3) / 3; const s = Math.max(0, p * 2 - 1), e = Math.min(1, p * 2); a.m.geometry.setDrawRange(Math.floor(s * a.total / 3) * 3, Math.floor((e - s) * a.total / 3) * 3); });
    const ang = t * 0.6; sat.position.set(Math.cos(ang) * R * 1.45, Math.sin(ang) * R * 1.45 * Math.cos(Math.PI / 2.3), Math.sin(ang) * R * 1.45 * Math.sin(Math.PI / 2.3) * -1);
  });
}
