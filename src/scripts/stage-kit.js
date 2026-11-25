// "The kit, laid out": one piece of equipment per range drops into a knolled grid. Second
// candidate for the home page's signature moment — same rules as the turbine: plays itself once,
// 3–4 s, labels only at the end, replay, pauses off screen.
import {
  WebGLRenderer,
  Scene,
  PerspectiveCamera,
  Group,
  Mesh,
  LineSegments,
  CylinderGeometry,
  BoxGeometry,
  SphereGeometry,
  TorusGeometry,
  ExtrudeGeometry,
  PlaneGeometry,
  EdgesGeometry,
  BufferGeometry,
  Float32BufferAttribute,
  Shape,
  Path,
  MeshStandardMaterial,
  MeshBasicMaterial,
  LineBasicMaterial,
  HemisphereLight,
  DirectionalLight,
  Color,
  Fog,
  Vector3,
  MathUtils,
  SRGBColorSpace,
  ACESFilmicToneMapping,
} from 'three';

const INK = 0x0b0d0e;
const ORANGE = 0xff914d;
const easeOut = (t) => 1 - Math.pow(1 - t, 4);
const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const clamp01 = (t) => Math.min(1, Math.max(0, t));

export function mount(el, { onDone } = {}) {
  const canvas = el.querySelector('[data-stage-canvas]');
  const view = el.querySelector('[data-stage-view]');
  const pinsEl = [...el.querySelectorAll('[data-stage-pin]')];
  const ids = pinsEl.map((p) => p.dataset.stagePin);
  const mobile = matchMedia('(max-width: 760px)').matches;

  let renderer;
  try {
    renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  } catch {
    return null;
  }
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, mobile ? 1.25 : 1.5));
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.2;
  renderer.setClearColor(INK, 0);

  const scene = new Scene();
  scene.fog = new Fog(INK, 60, 150);
  const camera = new PerspectiveCamera(30, 1, 0.5, 400);
  scene.add(new HemisphereLight(0xc4d0d8, 0x0b0d0e, 0.7));
  const sun = new DirectionalLight(0xffa868, 3.6);
  sun.position.set(-30, 22, -18);
  scene.add(sun);
  const key = new DirectionalLight(0xe9f0f4, 1.7);
  key.position.set(18, 30, 26);
  scene.add(key);

  const mPale = new MeshStandardMaterial({ color: 0xeef1f2, roughness: 0.56, metalness: 0.04 });
  const mPale2 = new MeshStandardMaterial({ color: 0xcfd5d8, roughness: 0.66 });
  const mGraphite = new MeshStandardMaterial({ color: 0x2b3135, roughness: 0.82 });
  const mOrange = new MeshStandardMaterial({ color: ORANGE, roughness: 0.5, emissive: new Color(ORANGE), emissiveIntensity: 0.16 });
  const lEdge = new LineBasicMaterial({ color: 0x1b2023, transparent: true, opacity: 0.5 });
  const lGrid = new LineBasicMaterial({ color: 0x8f9aa1, transparent: true, opacity: 0.15 });
  const lPad = new LineBasicMaterial({ color: ORANGE, transparent: true, opacity: 0.5 });
  const disposables = [mPale, mPale2, mGraphite, mOrange, lEdge, lGrid, lPad];
  const mesh = (geo, mat) => {
    disposables.push(geo);
    return new Mesh(geo, mat);
  };
  const edged = (geo, mat, angle = 30) => {
    const g = new Group();
    const e = new LineSegments(new EdgesGeometry(geo, angle), lEdge);
    disposables.push(geo, e.geometry);
    g.add(new Mesh(geo, mat), e);
    return g;
  };
  const at = (o, x, y, z) => {
    o.position.set(x, y, z);
    return o;
  };

  /* ------------------------------------------------------------------- ground */
  const world = new Group();
  scene.add(world);
  {
    const pts = [];
    for (let i = -120; i <= 120; i += 4) pts.push(i, 0, -120, i, 0, 120, -120, 0, i, 120, 0, i);
    const geo = new BufferGeometry();
    geo.setAttribute('position', new Float32BufferAttribute(pts, 3));
    disposables.push(geo);
    world.add(at(new LineSegments(geo, lGrid), 0, -0.02, 0));
    const floor = mesh(new PlaneGeometry(400, 400), new MeshBasicMaterial({ color: 0x111517 }));
    disposables.push(floor.material);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -0.06;
    world.add(floor);
  }

  /* ---------------------------------------------------------------- the items */
  const builders = {
    // first aid case with a cross
    'first-aid-equipment'() {
      const g = new Group();
      g.add(at(edged(new BoxGeometry(4.6, 1.5, 3.3), mPale), 0, 0.75, 0));
      g.add(at(mesh(new BoxGeometry(1.9, 0.08, 0.56), mOrange), 0, 1.53, 0));
      g.add(at(mesh(new BoxGeometry(0.56, 0.08, 1.9), mOrange), 0, 1.53, 0));
      g.add(at(mesh(new BoxGeometry(1.5, 0.34, 0.3), mGraphite), 0, 0.9, 1.8));
      g.add(at(mesh(new BoxGeometry(0.5, 0.5, 0.14), mGraphite), -1.5, 0.9, 1.7));
      g.add(at(mesh(new BoxGeometry(0.5, 0.5, 0.14), mGraphite), 1.5, 0.9, 1.7));
      return g;
    },
    // wheeled spill bin
    'spill-containment-equipment'() {
      const g = new Group();
      const body = edged(new CylinderGeometry(1.75, 1.4, 3.3, 4, 1), mPale, 20);
      body.rotation.y = Math.PI / 4;
      g.add(at(body, 0, 1.85, 0));
      const lid = mesh(new BoxGeometry(2.7, 0.24, 2.7), mOrange);
      lid.rotation.x = -0.14;
      g.add(at(lid, 0, 3.66, -0.05));
      for (const x of [-1.15, 1.15]) {
        const w = mesh(new CylinderGeometry(0.42, 0.42, 0.26, 24), mGraphite);
        w.rotation.z = Math.PI / 2;
        g.add(at(w, x, 0.42, -0.95));
      }
      g.add(at(mesh(new BoxGeometry(2.1, 0.16, 0.16), mGraphite), 0, 3.5, -1.42));
      return g;
    },
    // fire extinguisher
    'fire-safety-equipment'() {
      const g = new Group();
      g.add(at(mesh(new CylinderGeometry(0.86, 0.86, 3.1, 40), mPale), 0, 1.55, 0));
      g.add(at(mesh(new SphereGeometry(0.86, 40, 16, 0, Math.PI * 2, 0, Math.PI / 2), mPale), 0, 3.1, 0));
      g.add(at(mesh(new CylinderGeometry(0.885, 0.885, 1.0, 40, 1, true), mOrange), 0, 1.9, 0));
      g.add(at(mesh(new CylinderGeometry(0.24, 0.3, 0.5, 20), mGraphite), 0, 4.1, 0));
      const h1 = mesh(new BoxGeometry(1.25, 0.13, 0.3), mGraphite);
      h1.rotation.z = 0.2;
      g.add(at(h1, 0.5, 4.48, 0));
      g.add(at(mesh(new BoxGeometry(1.1, 0.12, 0.3), mGraphite), 0.45, 4.22, 0));
      const hose = mesh(new TorusGeometry(1.0, 0.085, 10, 36, Math.PI * 0.95), mGraphite);
      hose.rotation.set(0, Math.PI / 2, -Math.PI * 0.52);
      g.add(at(hose, -0.1, 3.3, 0.55));
      g.add(at(mesh(new CylinderGeometry(0.95, 0.95, 0.12, 40), mGraphite), 0, 0.06, 0));
      return g;
    },
    // defibrillator case
    'emergency-response-equipment'() {
      const g = new Group();
      const body = new Group();
      body.add(edged(new BoxGeometry(3.5, 2.8, 1.15), mPale));
      body.add(at(mesh(new BoxGeometry(1.9, 1.35, 0.08), mOrange), -0.35, 0.2, 0.6));
      body.add(at(mesh(new CylinderGeometry(0.26, 0.26, 0.1, 24).rotateX(Math.PI / 2), mGraphite), 1.2, 0.55, 0.6));
      body.add(at(mesh(new CylinderGeometry(0.26, 0.26, 0.1, 24).rotateX(Math.PI / 2), mGraphite), 1.2, -0.15, 0.6));
      body.add(at(mesh(new BoxGeometry(2.6, 0.14, 0.08), mGraphite), 0, -1.0, 0.6));
      const handle = mesh(new TorusGeometry(0.72, 0.1, 10, 28, Math.PI), mGraphite);
      body.add(at(handle, 0, 1.4, 0));
      body.rotation.x = -0.16;
      g.add(at(body, 0, 1.55, 0));
      return g;
    },
    // traffic cone
    'barriers-and-storage'() {
      const g = new Group();
      g.add(at(edged(new BoxGeometry(2.7, 0.2, 2.7), mGraphite), 0, 0.1, 0));
      const r = (y) => MathUtils.lerp(1.02, 0.17, y / 3.5);
      const seg = (y0, y1, mat) => at(mesh(new CylinderGeometry(r(y1), r(y0), y1 - y0, 40), mat), 0, 0.2 + (y0 + y1) / 2, 0);
      g.add(seg(0, 1.05, mOrange), seg(1.05, 1.6, mPale), seg(1.6, 2.25, mOrange), seg(2.25, 2.7, mPale), seg(2.7, 3.5, mOrange));
      return g;
    },
    // warning triangle + wheel chock
    'vehicle-safety-adr-kits'() {
      const g = new Group();
      const tri = (s) => [new Vector3(-s / 2, 0, 0), new Vector3(s / 2, 0, 0), new Vector3(0, s * 0.866, 0)];
      const sh = new Shape();
      const [a, b, c] = tri(4.2);
      sh.moveTo(a.x, a.y);
      sh.lineTo(b.x, b.y);
      sh.lineTo(c.x, c.y);
      sh.closePath();
      const hole = new Path();
      const k = 0.62;
      hole.moveTo(a.x * k, 0.52);
      hole.lineTo(c.x, 0.52 + 4.2 * 0.866 * k - 0.36);
      hole.lineTo(b.x * k, 0.52);
      hole.closePath();
      sh.holes.push(hole);
      const t = mesh(new ExtrudeGeometry(sh, { depth: 0.2, bevelEnabled: false }), mOrange);
      t.rotation.x = -0.2;
      g.add(at(t, -0.5, 0.2, -0.3));
      g.add(at(mesh(new BoxGeometry(3.4, 0.14, 0.5), mGraphite), -0.5, 0.1, -0.2));
      g.add(at(mesh(new BoxGeometry(0.5, 0.14, 2.2), mGraphite), -0.5, 0.1, -0.2));
      const wedge = new Shape();
      wedge.moveTo(0, 0);
      wedge.lineTo(1.9, 0);
      wedge.lineTo(0, 1.05);
      wedge.closePath();
      const chock = edged(new ExtrudeGeometry(wedge, { depth: 1.1, bevelEnabled: false }), mPale2);
      chock.rotation.y = -0.5;
      g.add(at(chock, 1.1, 0, 1.4));
      return g;
    },
  };

  const COLS = Math.min(3, ids.length);
  const GAP = 9.4;
  const rowsN = Math.ceil(ids.length / COLS);
  const parts = [];
  const zones = {};
  const anchors = {};
  const pad = [];
  ids.forEach((id, i) => {
    const col = i % COLS;
    const row = Math.floor(i / COLS);
    const x = (col - (COLS - 1) / 2) * GAP;
    const z = (row - (rowsN - 1) / 2) * GAP;
    const item = (builders[id] || builders['first-aid-equipment'])();
    item.position.set(x, 0, z);
    item.rotation.y = -0.32;
    world.add(item);
    zones[id] = [];
    item.traverse((o) => o.isMesh && o.material !== mOrange && zones[id].push(o));
    anchors[id] = new Vector3(x - 3.2, 0.1, z + 3.2);
    parts.push({ obj: item, from: 26 + i * 2.2, delay: 0.12 + i * 0.13, dur: 1.15, spin: 1.5 });
    const h = 3.9;
    pad.push(x - h, 0, z - h, x + h, 0, z - h, x + h, 0, z - h, x + h, 0, z + h, x + h, 0, z + h, x - h, 0, z + h, x - h, 0, z + h, x - h, 0, z - h);
  });
  const padGeo = new BufferGeometry();
  padGeo.setAttribute('position', new Float32BufferAttribute(pad, 3));
  disposables.push(padGeo);
  world.add(at(new LineSegments(padGeo, lPad), 0, 0.02, 0));

  /* ------------------------------------------------------------------- camera */
  const v = new Vector3();
  const UP = new Vector3(0, 1, 0);
  const target = new Vector3(0, 1.2, 2.4);
  const dir = new Vector3(0, 0.92, 1).normalize();
  let dist = 60;
  let w = 0;
  let h = 0;
  let needs = true;
  function resize() {
    const r = view.getBoundingClientRect();
    if (!r.width || !r.height) return;
    w = r.width;
    h = r.height;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    const t = Math.tan(MathUtils.degToRad(camera.fov / 2));
    const halfW = ((COLS - 1) / 2) * GAP + 6.4;
    const halfH = ((rowsN - 1) / 2) * GAP * 0.72 + 5.6;
    dist = Math.max(halfH / t, halfW / (t * camera.aspect));
    camera.updateProjectionMatrix();
    needs = true;
  }
  function poseCamera(c, sway) {
    v.copy(dir).applyAxisAngle(UP, MathUtils.lerp(-0.38, 0, c) + sway);
    camera.position.copy(target).addScaledVector(v, MathUtils.lerp(dist * 1.25, dist, c));
    camera.lookAt(target);
  }

  /* ---------------------------------------------------------------- highlight */
  let hot = null;
  const glow = new Color(ORANGE);
  const hotMats = new Map();
  function highlight(zone) {
    if (zone === hot) return;
    hotMats.forEach((orig, m) => {
      m.material.dispose();
      m.material = orig;
    });
    hotMats.clear();
    hot = zone;
    if (zone && zones[zone]) {
      for (const m of zones[zone]) {
        const mat = m.material.clone();
        mat.emissive = glow;
        mat.emissiveIntensity = 0.45;
        hotMats.set(m, m.material);
        m.material = mat;
      }
    }
    pinsEl.forEach((p) => p.classList.toggle('is-hot', p.dataset.stagePin === zone));
    needs = true;
    kick();
  }

  /* ---------------------------------------------------------------- animation */
  const DURATION = 3.2;
  let t0 = 0;
  let playing = false;
  let finished = false;
  let visible = false;
  let raf = 0;
  function placePins() {
    for (const p of pinsEl) {
      const a = anchors[p.dataset.stagePin];
      if (!a) continue;
      v.copy(a).project(camera);
      p.style.transform = `translate3d(${((v.x + 1) / 2) * w}px, ${((1 - v.y) / 2) * h}px, 0)`;
    }
  }
  function frame(now) {
    raf = 0;
    if (!visible) return;
    let t = DURATION;
    if (playing) {
      t = (now - t0) / 1000;
      if (t >= DURATION) {
        t = DURATION;
        playing = false;
        if (!finished) {
          finished = true;
          el.classList.add('is-done');
          onDone?.();
        }
      }
    }
    for (const p of parts) {
      const k = easeOut(clamp01((t - p.delay) / p.dur));
      p.obj.position.y = MathUtils.lerp(p.from, 0, k);
      p.obj.rotation.y = -0.32 + (1 - k) * p.spin;
      p.obj.visible = t >= p.delay;
    }
    poseCamera(easeInOut(clamp01(t / DURATION)), finished ? Math.sin(now / 5200) * 0.05 : 0);
    renderer.render(scene, camera);
    placePins();
    raf = requestAnimationFrame(frame); // slow camera drift while on screen
  }
  const kick = () => {
    if (!raf && visible) raf = requestAnimationFrame(frame);
  };
  function play() {
    finished = false;
    el.classList.remove('is-done');
    highlight(null);
    t0 = performance.now();
    playing = true;
    kick();
  }

  const ro = new ResizeObserver(resize);
  ro.observe(view);
  resize();
  poseCamera(1, 0);
  renderer.compile(scene, camera);
  parts.forEach((p) => (p.obj.visible = false));

  let started = false;
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        visible = e.isIntersecting;
        if (!visible) continue;
        if (!started && e.intersectionRatio >= 0.5) {
          started = true;
          play();
        } else kick();
      }
    },
    { threshold: [0, 0.5] },
  );
  io.observe(view);

  const api = {
    play,
    highlight,
    finish() {
      started = true;
      playing = false;
      finished = true;
      t0 = performance.now() - DURATION * 1000;
      el.classList.add('is-done');
      visible = true;
      kick();
    },
    destroy() {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      highlight(null);
      disposables.forEach((d) => d.dispose?.());
      renderer.dispose();
    },
  };
  addEventListener('pagehide', () => api.destroy(), { once: true });
  return api;
}
