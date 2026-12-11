import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

document.querySelectorAll('.scene3d').forEach(init);

function init(wrap) {
  const canvas = wrap.querySelector('canvas');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
  camera.position.set(0, 1.1, 7);

  const controls = new OrbitControls(camera, canvas);
  controls.enableZoom = false; controls.enablePan = false;
  controls.enableDamping = true; controls.autoRotate = true; controls.autoRotateSpeed = 2.2;
  if (wrap.dataset.cam) camera.position.z = +wrap.dataset.cam;
  controls.minPolarAngle = Math.PI * 0.3; controls.maxPolarAngle = Math.PI * 0.62;

  const RED = 0xff3c00;
  scene.add(new THREE.AmbientLight(0xffffff, 0.45));
  const key = new THREE.DirectionalLight(0xffffff, 1.6); key.position.set(4, 6, 5); scene.add(key);
  const redL = new THREE.PointLight(RED, 40, 20); redL.position.set(-3, 1, 3); scene.add(redL);
  const rim = new THREE.PointLight(0xff7a45, 25, 20); rim.position.set(3, -1, -3); scene.add(rim);

  const dark = new THREE.MeshStandardMaterial({ color: 0x1b1b22, metalness: 0.7, roughness: 0.35 });
  const red = new THREE.MeshStandardMaterial({ color: RED, emissive: RED, emissiveIntensity: 0.55, metalness: 0.4, roughness: 0.3 });
  const glow = new THREE.MeshBasicMaterial({ color: RED });

  // glowing floor rings
  const ring = new THREE.Mesh(new THREE.TorusGeometry(2.2, 0.025, 16, 128), glow);
  ring.rotation.x = Math.PI / 2; ring.position.y = -1.7; scene.add(ring);
  const ring2 = new THREE.Mesh(new THREE.TorusGeometry(2.7, 0.012, 16, 128), new THREE.MeshBasicMaterial({ color: RED, transparent: true, opacity: 0.4 }));
  ring2.rotation.x = Math.PI / 2; ring2.position.y = -1.7; scene.add(ring2);

  function codeTexture() {
    const W = 1024, H = 640, c = document.createElement('canvas'); c.width = W; c.height = H;
    const x = c.getContext('2d');
    x.fillStyle = '#0f0f14'; x.fillRect(0, 0, W, H);
    x.fillStyle = '#17171f'; x.fillRect(0, 0, W, 54);
    ['#ff5f57', '#febc2e', '#28c840'].forEach((col, i) => { x.fillStyle = col; x.beginPath(); x.arc(28 + i * 26, 27, 8, 0, 7); x.fill(); });
    x.fillStyle = '#0f0f14'; x.fillRect(120, 12, 190, 42);
    x.fillStyle = '#ff3c00'; x.fillRect(120, 12, 190, 3);
    x.font = '500 22px Consolas, Menlo, monospace'; x.fillStyle = '#e8e8ee'; x.fillText('server.js', 160, 42);
    x.fillStyle = '#6b6b78'; x.fillText('leads.php', 340, 42);
    const K = '#ff3c00', F = '#ffb347', S = '#9ece6a', V = '#e8e8ee', C = '#5c5c6b', P = '#ff7a45';
    const code = [
      [[C, '// Zamzy — lead automation API']],
      [[K, 'import '], [V, 'express '], [K, 'from '], [S, "'express'"], [V, ';']],
      [[K, 'import '], [V, '{ sendWhatsApp } '], [K, 'from '], [S, "'./ai'"], [V, ';']],
      [],
      [[K, 'const '], [V, 'app = '], [F, 'express'], [V, '();']],
      [],
      [[V, 'app.'], [F, 'post'], [V, '('], [S, "'/api/leads'"], [V, ', '], [K, 'async '], [V, '(req, res) => {']],
      [[K, '  const '], [V, 'lead = '], [K, 'await '], [V, 'Lead.'], [F, 'create'], [V, '(req.body);']],
      [[K, '  await '], [F, 'sendWhatsApp'], [V, '(lead.phone, '], [P, 'brainPrompt'], [V, ');']],
      [[V, '  res.'], [F, 'json'], [V, '({ ok: '], [K, 'true'], [V, ', id: lead.id });']],
      [[V, '});']],
      [],
      [[V, 'app.'], [F, 'listen'], [V, '('], [P, '3000'], [V, ');  '], [C, '// 🚀 shipped']],
    ];
    x.font = '24px Consolas, Menlo, monospace';
    code.forEach((line, i) => {
      const y = 98 + i * 40;
      x.fillStyle = '#3d3d4a'; x.textAlign = 'right'; x.fillText(String(i + 1), 52, y); x.textAlign = 'left';
      let cx = 76; line.forEach(([col, t]) => { x.fillStyle = col; x.fillText(t, cx, y); cx += x.measureText(t).width; });
    });
    x.fillStyle = '#ff3c00'; x.fillRect(76 + 0, 98 + 12 * 40 + 14, 2, 0);
    x.fillStyle = '#ff3c00'; x.fillRect(0, H - 30, W, 30);
    x.fillStyle = '#fff'; x.font = '18px Consolas, monospace'; x.fillText('● main   Node.js   UTF-8   Ln 13, Col 24', 20, H - 9);
    const t = new THREE.CanvasTexture(c); t.anisotropy = 8; t.colorSpace = THREE.SRGBColorSpace; return t;
  }

  const models = {
    laptop() {
      const g = new THREE.Group();
      const base = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.14, 2.1), dark); g.add(base);
      const pad = new THREE.Mesh(new THREE.BoxGeometry(1, 0.02, 0.6), red); pad.position.set(0, 0.08, 0.6); g.add(pad);
      const hinge = new THREE.Group(); hinge.position.set(0, 0.07, -1.05); g.add(hinge);
      const lid = new THREE.Mesh(new THREE.BoxGeometry(3.2, 2.05, 0.1), dark); lid.position.set(0, 1.02, 0); hinge.add(lid);
      const screen = new THREE.Mesh(new THREE.PlaneGeometry(2.95, 1.8), new THREE.MeshBasicMaterial({ map: codeTexture() }));
      screen.position.set(0, 1.02, 0.056); hinge.add(screen);
      hinge.rotation.x = -0.25;
      g.position.y = -0.6; return g;
    },
    code() {
      const g = new THREE.Group();
      const ext = { depth: 0.45, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.05, bevelSegments: 3 };
      const lt = new THREE.Shape(); lt.moveTo(0, 0); lt.lineTo(1, 0.9); lt.lineTo(1, 0.55); lt.lineTo(0.4, 0); lt.lineTo(1, -0.55); lt.lineTo(1, -0.9); lt.closePath();
      const sl = new THREE.Shape(); sl.moveTo(0.25, -1.1); sl.lineTo(0.6, -1.1); sl.lineTo(-0.25, 1.1); sl.lineTo(-0.6, 1.1); sl.closePath();
      const a = new THREE.Mesh(new THREE.ExtrudeGeometry(lt, ext), dark); a.position.x = -2;
      const b = new THREE.Mesh(new THREE.ExtrudeGeometry(sl, ext), red);
      const c = new THREE.Mesh(new THREE.ExtrudeGeometry(lt, ext), dark); c.rotation.y = Math.PI; c.position.set(2, 0, 0.45);
      [a, b, c].forEach(m => g.add(m)); g.position.z = -0.22; return g;
    },
    server() {
      const g = new THREE.Group();
      for (let i = 0; i < 4; i++) {
        const u = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.55, 1.6), dark); u.position.y = -1.1 + i * 0.66; g.add(u);
        const strip = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.06, 0.02), red); strip.position.set(-0.3, u.position.y, 0.81); g.add(strip);
        for (let j = 0; j < 3; j++) {
          const led = new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 12), j === 0 ? glow : new THREE.MeshBasicMaterial({ color: 0x28c840 }));
          led.position.set(0.7 + j * 0.16, u.position.y, 0.82); led.userData.blink = Math.random() * 6; g.add(led);
        }
      }
      return g;
    },
    database() {
      const g = new THREE.Group();
      for (let i = 0; i < 3; i++) {
        const d = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.2, 0.7, 48), dark); d.position.y = -0.9 + i * 0.85; g.add(d);
        const r = new THREE.Mesh(new THREE.TorusGeometry(1.21, 0.035, 12, 64), red); r.rotation.x = Math.PI / 2; r.position.y = d.position.y + 0.36; g.add(r);
      }
      const top = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.2, 0.04, 48), red); top.position.y = 1.18; g.add(top);
      return g;
    },
    chip() {
      const g = new THREE.Group();
      const body = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.3, 2.2), dark); g.add(body);
      const core = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.12, 1.1), red); core.position.y = 0.2; g.add(core);
      for (let s = 0; s < 4; s++) for (let i = 0; i < 6; i++) {
        const pin = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.06, 0.45), new THREE.MeshStandardMaterial({ color: 0xc9c9d1, metalness: 1, roughness: 0.25 }));
        const o = -0.8 + i * 0.32;
        if (s === 0) pin.position.set(o, -0.05, 1.3); if (s === 1) pin.position.set(o, -0.05, -1.3);
        if (s === 2) { pin.rotation.y = Math.PI / 2; pin.position.set(1.3, -0.05, o); }
        if (s === 3) { pin.rotation.y = Math.PI / 2; pin.position.set(-1.3, -0.05, o); }
        g.add(pin);
      }
      g.rotation.x = 0.5; return g;
    },
    phone() {
      const g = new THREE.Group();
      const body = new THREE.Mesh(new THREE.BoxGeometry(1.5, 3, 0.16), dark); g.add(body);
      const c = document.createElement('canvas'); c.width = 256; c.height = 512; const x = c.getContext('2d');
      x.fillStyle = '#0d0d12'; x.fillRect(0, 0, 256, 512);
      x.fillStyle = '#ff3c00'; x.fillRect(20, 40, 216, 60); x.fillStyle = '#fff'; x.font = 'bold 28px sans-serif'; x.fillText('Zamzy CRM', 40, 80);
      for (let i = 0; i < 6; i++) { x.fillStyle = i % 2 ? '#1d1d26' : '#24242f'; x.fillRect(20, 120 + i * 58, 216, 48); x.fillStyle = '#25D366'; x.beginPath(); x.arc(48, 144 + i * 58, 12, 0, 7); x.fill(); x.fillStyle = '#bbb'; x.fillRect(72, 136 + i * 58, 130, 14); }
      const scr = new THREE.Mesh(new THREE.PlaneGeometry(1.36, 2.8), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c) })); scr.position.z = 0.081; g.add(scr);
      const cam = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.05, 20), red); cam.rotation.x = Math.PI / 2; cam.position.set(-0.45, 1.2, -0.1); g.add(cam);
      return g;
    },
    rocket() {
      const g = new THREE.Group();
      const body = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.6, 2.2, 32), new THREE.MeshStandardMaterial({ color: 0xe9e9ee, metalness: 0.4, roughness: 0.3 })); g.add(body);
      const nose = new THREE.Mesh(new THREE.ConeGeometry(0.55, 1, 32), red); nose.position.y = 1.6; g.add(nose);
      const win = new THREE.Mesh(new THREE.SphereGeometry(0.22, 20, 20), new THREE.MeshStandardMaterial({ color: 0x15151b, metalness: 0.9, roughness: 0.1 })); win.position.set(0, 0.45, 0.5); g.add(win);
      for (let i = 0; i < 3; i++) {
        const f = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.8, 0.6), red); const a = i * Math.PI * 2 / 3;
        f.position.set(Math.sin(a) * 0.6, -0.9, Math.cos(a) * 0.6); f.rotation.y = a; g.add(f);
      }
      const flame = new THREE.Mesh(new THREE.ConeGeometry(0.4, 1, 24), new THREE.MeshBasicMaterial({ color: 0xffb347, transparent: true, opacity: 0.85 }));
      flame.rotation.x = Math.PI; flame.position.y = -1.6; flame.userData.flame = true; g.add(flame);
      g.rotation.z = -0.35; return g;
    },
    stack() {
      const g = new THREE.Group();
      const cols = [0xff3c00, 0x1b1b22, 0xff7a45, 0x1b1b22, 0xff3c00];
      for (let i = 0; i < 5; i++) {
        const b = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.9, 0.9), new THREE.MeshStandardMaterial({ color: cols[i], metalness: 0.5, roughness: 0.3, emissive: i % 2 ? 0 : cols[i], emissiveIntensity: 0.25 }));
        b.position.set(-2.4 + i * 1.2, 0, 0); b.userData.bob = i; g.add(b);
      }
      return g;
    },
    dashboard() {
      const g = new THREE.Group();
      const glass = (w, h, op) => new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: 0x1a0d09, transparent: true, opacity: op, side: THREE.DoubleSide }));
      const edge = (w, h) => new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.PlaneGeometry(w, h)), new THREE.LineBasicMaterial({ color: RED }));
      // main panel
      const main = new THREE.Group(); main.add(glass(4.4, 2.6, 0.75), edge(4.4, 2.6)); g.add(main);
      // bars
      for (let i = 0; i < 7; i++) {
        const b = new THREE.Mesh(new THREE.BoxGeometry(0.2, 1, 0.1), i % 2 ? red : new THREE.MeshStandardMaterial({ color: 0xffb347, emissive: 0xffb347, emissiveIntensity: 0.5 }));
        b.position.set(-1.9 + i * 0.3, -0.9, 0.08); b.userData.bar = i; main.add(b);
      }
      // line graph
      const pts = []; for (let i = 0; i <= 20; i++) pts.push(new THREE.Vector3(0.1 + i * 0.09, -0.7 + Math.sin(i * 0.6) * 0.3 + i * 0.035, 0.06));
      const line = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 80, 0.02, 6), glow); main.add(line);
      // donut
      const donut = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.08, 12, 48, Math.PI * 1.4), red); donut.position.set(1.6, 0.75, 0.08); donut.userData.spin = 1; main.add(donut);
      const donut2 = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.05, 12, 48), new THREE.MeshBasicMaterial({ color: 0x3a2018 })); donut2.position.copy(donut.position); main.add(donut2);
      // floating side cards
      [[-2.9, 0.7, 0.6, 1], [2.9, -0.5, 0.6, -1]].forEach(([x, y, z, d]) => {
        const c = new THREE.Group(); c.add(glass(1.3, 0.8, 0.85), edge(1.3, 0.8));
        const dot = new THREE.Mesh(new THREE.CircleGeometry(0.12, 24), glow); dot.position.set(-0.4, 0.12, 0.01); c.add(dot);
        for (let k = 0; k < 2; k++) { const l = new THREE.Mesh(new THREE.PlaneGeometry(0.6 - k * 0.2, 0.06), new THREE.MeshBasicMaterial({ color: k ? 0x777777 : 0xffffff })); l.position.set(0.15 - k * 0.1, 0.15 - k * 0.22, 0.01); c.add(l); }
        c.position.set(x, y, z); c.rotation.y = -d * 0.35; c.userData.float = x; g.add(c);
      });
      g.rotation.x = -0.15; return g;
    },
    cap() {
      const g = new THREE.Group();
      const board = new THREE.Mesh(new THREE.BoxGeometry(3, 0.12, 3), dark); board.rotation.y = Math.PI / 4; board.position.y = 0.55; g.add(board);
      const trim = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(3.02, 0.14, 3.02)), new THREE.LineBasicMaterial({ color: RED })); trim.rotation.y = Math.PI / 4; trim.position.y = 0.55; g.add(trim);
      const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.05, 0.9, 40, 1, true), dark); crown.position.y = 0.05; g.add(crown);
      const band = new THREE.Mesh(new THREE.TorusGeometry(1.05, 0.05, 12, 60), red); band.rotation.x = Math.PI / 2; band.position.y = -0.38; g.add(band);
      const button = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.08, 20), red); button.position.y = 0.65; g.add(button);
      const cord = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0.66, 0), new THREE.Vector3(0.9, 0.62, 0.9), new THREE.Vector3(1.45, 0.4, 1.45), new THREE.Vector3(1.5, -0.3, 1.5)]), 30, 0.025, 6), new THREE.MeshBasicMaterial({ color: 0xffb347 })); g.add(cord);
      const tassel = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.45, 16), new THREE.MeshBasicMaterial({ color: 0xffb347 })); tassel.position.set(1.5, -0.5, 1.5); tassel.userData.swing = true; g.add(tassel);
      g.rotation.x = 0.25; return g;
    },
    plane() {
      const g = new THREE.Group();
      const shape = new THREE.BufferGeometry();
      const v = new Float32Array([0,0,1.6, -1.3,0,-1, 0,0.05,-0.6,  0,0,1.6, 0,0.05,-0.6, 1.3,0,-1,  0,0,1.6, 0,0.05,-0.6, 0,-0.5,-0.8]);
      shape.setAttribute('position', new THREE.BufferAttribute(v, 3)); shape.computeVertexNormals();
      const paper = new THREE.Mesh(shape, new THREE.MeshStandardMaterial({ color: 0xf2ece9, side: THREE.DoubleSide, roughness: 0.6 }));
      const edges = new THREE.LineSegments(new THREE.EdgesGeometry(shape), new THREE.LineBasicMaterial({ color: RED }));
      const p = new THREE.Group(); p.add(paper, edges); p.userData.fly = true; g.add(p);
      const trail = []; for (let i = 0; i < 18; i++) { const d = new THREE.Mesh(new THREE.SphereGeometry(0.04 - i * 0.0018, 8, 8), new THREE.MeshBasicMaterial({ color: i % 2 ? RED : 0xffb347, transparent: true, opacity: 1 - i / 18 })); d.userData.trail = i; g.add(d); }
      return g;
    },
    globe() {
      const g = new THREE.Group();
      g.add(new THREE.Mesh(new THREE.SphereGeometry(1.35, 48, 48), new THREE.MeshStandardMaterial({ color: 0x15151b, metalness: 0.5, roughness: 0.6 })));
      g.add(new THREE.Mesh(new THREE.IcosahedronGeometry(1.42, 2), new THREE.MeshBasicMaterial({ color: RED, wireframe: true, transparent: true, opacity: 0.55 })));
      const pts = new THREE.IcosahedronGeometry(1.42, 2);
      const nodes = new THREE.Points(pts, new THREE.PointsMaterial({ color: 0xffb347, size: 0.07 })); g.add(nodes);
      const orbit = new THREE.Mesh(new THREE.TorusGeometry(2, 0.02, 12, 100), glow); orbit.rotation.set(1.2, 0.3, 0); g.add(orbit);
      const sat = new THREE.Mesh(new THREE.SphereGeometry(0.12, 16, 16), red); sat.userData.orbit = true; g.add(sat);
      return g;
    }
  };

  let current = null, currentName = '';
  function show(name) {
    if (name === currentName) return;
    if (current) scene.remove(current);
    current = models[name](); current.scale.setScalar(0.01); scene.add(current); currentName = name;
    wrap.querySelectorAll('.h3d-btn').forEach(b => b.classList.toggle('active', b.dataset.m === name));
  }
  wrap.querySelectorAll('.h3d-btn').forEach(b => b.addEventListener('click', () => show(b.dataset.m)));
  show(wrap.dataset.start || wrap.querySelector('.h3d-btn')?.dataset.m || 'laptop');

  function resize() {
    const w = wrap.clientWidth, h = canvas.clientHeight || w;
    renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
  }
  addEventListener('resize', resize); resize();

  let visible = true;
  new IntersectionObserver(e => visible = e[0].isIntersecting).observe(wrap);
  const clock = new THREE.Clock();
  (function loop() {
    requestAnimationFrame(loop);
    if (!visible) return;
    const t = clock.getElapsedTime();
    if (current) {
      const s = current.scale.x + (1 - current.scale.x) * 0.12; current.scale.setScalar(s);
      current.position.y = Math.sin(t * 1.4) * 0.12 + (currentName === 'laptop' ? -0.6 : 0);
      current.traverse(o => {
        if (o.userData.blink !== undefined) o.visible = Math.sin(t * 4 + o.userData.blink) > -0.3;
        if (o.userData.bar !== undefined) { o.scale.y = 0.3 + Math.abs(Math.sin(t * 1.5 + o.userData.bar * 0.7)) * 1.1; o.position.y = -1.15 + o.scale.y * 0.5; }
        if (o.userData.spin) o.rotation.z = t * 1.2;
        if (o.userData.float !== undefined) o.position.y += Math.sin(t * 1.6 + o.userData.float) * 0.004;
        if (o.userData.swing) o.position.x = 1.5 + Math.sin(t * 2) * 0.08;
        if (o.userData.fly) { o.position.set(Math.sin(t * 0.8) * 1.4, Math.sin(t * 1.6) * 0.4, Math.cos(t * 0.8) * 0.6); o.rotation.set(Math.sin(t * 1.6) * 0.25, Math.cos(t * 0.8) * 0.9 + Math.PI / 2 * 0, Math.sin(t * 0.8) * -0.5); }
        if (o.userData.trail !== undefined) { const tt = t - o.userData.trail * 0.06; o.position.set(Math.sin(tt * 0.8) * 1.4, Math.sin(tt * 1.6) * 0.4, Math.cos(tt * 0.8) * 0.6); }
        if (o.userData.flame) o.scale.y = 0.8 + Math.sin(t * 20) * 0.2;
        if (o.userData.bob !== undefined) { o.position.y = Math.sin(t * 2 + o.userData.bob) * 0.35; o.rotation.x = o.rotation.y = t * 0.8 + o.userData.bob; }
        if (o.userData.orbit) o.position.set(Math.cos(t) * 2, Math.sin(t) * 0.7, Math.sin(t) * 1.8);
      });
    }
    ring.scale.setScalar(1 + Math.sin(t * 2) * 0.03);
    controls.update(); renderer.render(scene, camera);
  })();
}

// ---- downloaded .glb models (Sketchfab) ----
document.querySelectorAll('[data-glb]').forEach(wrap => {
  const canvas = wrap.querySelector('canvas');
  new GLTFLoader().load(wrap.dataset.glb, gltf => {
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
    const scene = new THREE.Scene();
    scene.add(new THREE.AmbientLight(0xffffff, 1.2));
    const d = new THREE.DirectionalLight(0xffffff, 2); d.position.set(3, 4, 5); scene.add(d);
    const m = gltf.scene;
    const box = new THREE.Box3().setFromObject(m), size = box.getSize(new THREE.Vector3()), c = box.getCenter(new THREE.Vector3());
    m.position.sub(c); const s = 4 / Math.max(size.x, size.y, size.z); const g = new THREE.Group(); g.add(m); g.scale.setScalar(s); scene.add(g);
    const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100); camera.position.set(0, 1.2, 6);
    camera.lookAt(0, 0, 0);
    const mixer = gltf.animations.length ? new THREE.AnimationMixer(m) : null;
    if (mixer) gltf.animations.forEach(a => mixer.clipAction(a).play());
    function resize() { const w = wrap.clientWidth, h = wrap.clientHeight; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); }
    addEventListener('resize', resize); resize();
    let vis = true; new IntersectionObserver(e => vis = e[0].isIntersecting).observe(wrap);
    const clock = new THREE.Clock();
    (function loop() { requestAnimationFrame(loop); if (!vis) return; const dt = clock.getDelta(); if (mixer) mixer.update(dt); g.rotation.y += dt * (+wrap.dataset.spin || 0.15); renderer.render(scene, camera); })();
    wrap.classList.add('glb-ready');
  }, undefined, () => wrap.remove());
});
