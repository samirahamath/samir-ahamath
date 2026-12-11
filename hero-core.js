import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';

const wrap = document.getElementById('hero3d');
if (wrap) init();

function init() {
  const canvas = wrap.querySelector('canvas');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  renderer.setClearColor(0x000000, 0);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
  camera.position.set(0, 0, 11.5);

  const RED = new THREE.Color(0xff3c00), ORANGE = new THREE.Color(0xff7a45), GOLD = new THREE.Color(0xffb347);
  const root = new THREE.Group(); scene.add(root);

  // pulsing AI core
  const coreMat = new THREE.ShaderMaterial({
    uniforms: { t: { value: 0 } },
    vertexShader: `uniform float t; varying float vN; varying vec3 vNorm;
      void main(){ vec3 p=position; float n=sin(p.x*3.+t*2.)*sin(p.y*3.+t*1.7)*sin(p.z*3.+t*1.3);
      p+=normal*n*0.18; vN=n; vNorm=normalMatrix*normal; gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
    fragmentShader: `varying float vN; varying vec3 vNorm;
      void main(){ float f=pow(1.-abs(dot(normalize(vNorm),vec3(0,0,1))),2.);
      vec3 c=mix(vec3(1.,.24,0.),vec3(1.,.7,.28),vN*.5+.5); gl_FragColor=vec4(c*(.18+f*1.1),1.);}`
  });
  const core = new THREE.Mesh(new THREE.IcosahedronGeometry(1.05, 24), coreMat); root.add(core);
  const shell = new THREE.Mesh(new THREE.IcosahedronGeometry(1.45, 1), new THREE.MeshBasicMaterial({ color: RED, wireframe: true, transparent: true, opacity: 0.35 }));
  root.add(shell);

  // gyroscope rings with data nodes
  const rings = [];
  [[2.2, 0.9, 0.2], [2.7, -0.5, 1.1], [3.2, 1.4, -0.6]].forEach(([r, rx, rz], i) => {
    const g = new THREE.Group(); g.rotation.set(rx, 0, rz);
    g.add(new THREE.Mesh(new THREE.TorusGeometry(r, 0.012, 8, 200), new THREE.MeshBasicMaterial({ color: i === 1 ? GOLD : RED, transparent: true, opacity: 0.8 })));
    for (let k = 0; k < 3 + i; k++) {
      const n = new THREE.Mesh(new THREE.SphereGeometry(0.07, 16, 16), new THREE.MeshBasicMaterial({ color: k % 2 ? GOLD : RED }));
      const a = k / (3 + i) * Math.PI * 2; n.position.set(Math.cos(a) * r, Math.sin(a) * r, 0); g.add(n);
    }
    g.userData.speed = 0.25 + i * 0.12 * (i % 2 ? -1 : 1); root.add(g); rings.push(g);
  });

  // neural network particle sphere
  const N = 420, R = 3.9, pos = new Float32Array(N * 3), pts = [];
  for (let i = 0; i < N; i++) {
    const v = new THREE.Vector3().randomDirection().multiplyScalar(R * (0.82 + Math.random() * 0.18));
    pts.push(v); pos.set([v.x, v.y, v.z], i * 3);
  }
  const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const cloud = new THREE.Points(pg, new THREE.PointsMaterial({ color: ORANGE, size: 0.045, transparent: true, opacity: 0.9 }));
  root.add(cloud);
  const lp = [];
  for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) if (pts[i].distanceTo(pts[j]) < 0.78) lp.push(pts[i].x, pts[i].y, pts[i].z, pts[j].x, pts[j].y, pts[j].z);
  const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.Float32BufferAttribute(lp, 3));
  const net = new THREE.LineSegments(lg, new THREE.LineBasicMaterial({ color: RED, transparent: true, opacity: 0.12 }));
  root.add(net);

  // data pulses travelling to core
  const pulses = [];
  for (let i = 0; i < 18; i++) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 8), new THREE.MeshBasicMaterial({ color: GOLD }));
    m.userData = { from: pts[(Math.random() * N) | 0].clone(), t: Math.random() }; root.add(m); pulses.push(m);
  }

  // floating tech labels
  const labels = ['PHP', 'React', 'Node', 'AI', 'SQL', 'API', 'Mongo', 'Laravel'];
  const sprites = labels.map((txt, i) => {
    const c = document.createElement('canvas'); c.width = 256; c.height = 96; const x = c.getContext('2d');
    x.fillStyle = 'rgba(20,10,8,.85)'; x.strokeStyle = '#ff3c00'; x.lineWidth = 4;
    x.beginPath(); x.roundRect(6, 10, 244, 76, 38); x.fill(); x.stroke();
    x.fillStyle = '#fff'; x.font = 'bold 40px Consolas, monospace'; x.textAlign = 'center'; x.fillText(txt, 128, 62);
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true }));
    s.scale.set(0.95, 0.36, 1); s.userData.a = i / labels.length * Math.PI * 2; s.userData.y = (i % 3 - 1) * 1.3;
    scene.add(s); return s;
  });

  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new THREE.Vector2(512, 512), 0.55, 0.5, 0.35);
  composer.addPass(bloom);

  function resize() {
    const w = wrap.clientWidth, h = canvas.clientHeight || w;
    renderer.setSize(w, h, false); composer.setSize(w, h); camera.aspect = w / h; camera.updateProjectionMatrix();
  }
  addEventListener('resize', resize); resize();

  const mouse = { x: 0, y: 0 };
  addEventListener('pointermove', e => { mouse.x = e.clientX / innerWidth - 0.5; mouse.y = e.clientY / innerHeight - 0.5; });
  let dragging = false, lx = 0, spinBoost = 0;
  canvas.addEventListener('pointerdown', e => { dragging = true; lx = e.clientX; });
  addEventListener('pointerup', () => dragging = false);
  addEventListener('pointermove', e => { if (dragging) { spinBoost += (e.clientX - lx) * 0.004; lx = e.clientX; } });

  let vis = true; new IntersectionObserver(e => vis = e[0].isIntersecting).observe(wrap);
  const clock = new THREE.Clock();
  (function loop() {
    requestAnimationFrame(loop); if (!vis) return;
    const t = clock.getElapsedTime(), dt = Math.min(clock.getDelta(), 0.05);
    coreMat.uniforms.t.value = t;
    core.scale.setScalar(1 + Math.sin(t * 2.4) * 0.04);
    shell.rotation.set(t * 0.2, t * 0.3, 0);
    rings.forEach(g => g.rotation.z += g.userData.speed * 0.016);
    cloud.rotation.y = net.rotation.y = t * 0.05;
    pulses.forEach(p => { p.userData.t = (p.userData.t + 0.006) % 1; const k = 1 - p.userData.t; p.position.copy(p.userData.from).multiplyScalar(k).applyAxisAngle(new THREE.Vector3(0, 1, 0), t * 0.05); p.scale.setScalar(0.6 + k); });
    sprites.forEach(s => { const a = s.userData.a + t * 0.25; s.position.set(Math.cos(a) * 3.5, s.userData.y + Math.sin(t + s.userData.a) * 0.2, Math.sin(a) * 3.5); });
    spinBoost *= 0.94; root.rotation.y += spinBoost * 0.1 + 0.002;
    root.rotation.x += ((mouse.y * 0.5) - root.rotation.x) * 0.05;
    root.rotation.z += ((-mouse.x * 0.3) - root.rotation.z) * 0.05;
    composer.render();
  })();
}
