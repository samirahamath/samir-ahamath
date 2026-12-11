import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
import { OrbitControls } from 'https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/controls/OrbitControls.js';

const wrap = document.getElementById('hero3d');
if (wrap) init();

function init() {
  const canvas = wrap.querySelector('canvas');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
  camera.position.set(0, 1.2, 7.5);

  const controls = new OrbitControls(camera, canvas);
  controls.enableZoom = false; controls.enablePan = false;
  controls.enableDamping = true; controls.autoRotate = true; controls.autoRotateSpeed = 2.2;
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
    const c = document.createElement('canvas'); c.width = 512; c.height = 320;
    const x = c.getContext('2d');
    x.fillStyle = '#0d0d12'; x.fillRect(0, 0, 512, 320);
    const lines = [['#ff3c00', 'const '], ['#fff', 'app = express();'], ['#ff7a45', 'app.get'], ['#ccc', "('/api', auth,"], ['#ffb347', '  async (req,res)=>'], ['#fff', '  res.json(data));'], ['#ff3c00', '<?php '], ['#ccc', 'echo $lead->name;'], ['#ffb347', 'git push origin'], ['#fff', 'npm run build']];
    x.font = 'bold 26px monospace';
    lines.forEach((l, i) => { x.fillStyle = l[0]; x.fillText(l[1], 24 + (i % 3) * 14, 40 + i * 28); });
    return new THREE.CanvasTexture(c);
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
  show('laptop');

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
        if (o.userData.orbit) o.position.set(Math.cos(t) * 2, Math.sin(t) * 0.7, Math.sin(t) * 1.8);
      });
    }
    ring.scale.setScalar(1 + Math.sin(t * 2) * 0.03);
    controls.update(); renderer.render(scene, camera);
  })();
}
