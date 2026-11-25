// "Kitted out": a wind turbine and its site compound assemble as a lit technical model, then pins
// mark where HAZPREV's kit lives (from the Vestas case study). One 3–4 s assembly that plays itself.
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
  ExtrudeGeometry,
  PlaneGeometry,
  CircleGeometry,
  EdgesGeometry,
  BufferGeometry,
  Float32BufferAttribute,
  Shape,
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

export function mount(el, { onDone, onZone } = {}) {
  const canvas = el.querySelector('[data-stage-canvas]');
  const pinsEl = [...el.querySelectorAll('[data-stage-pin]')];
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
  renderer.toneMappingExposure = 1.22;
  renderer.setClearColor(INK, 0);

  const scene = new Scene();
  scene.fog = new Fog(INK, 190, 520);
  const camera = new PerspectiveCamera(30, 1, 1, 1200);

  scene.add(new HemisphereLight(0xc4d0d8, 0x0b0d0e, 0.62));
  const sun = new DirectionalLight(0xffa868, 4.4);
  sun.position.set(-90, 46, -30); // low, warm, from behind-left: rims the tower like the hero film
  scene.add(sun);
  const key = new DirectionalLight(0xe9f0f4, 1.55);
  key.position.set(80, 70, 110);
  scene.add(key);

  /* ---------------------------------------------------------------- materials */
  const mPale = new MeshStandardMaterial({ color: 0xeef1f2, roughness: 0.58, metalness: 0.05 });
  const mPale2 = new MeshStandardMaterial({ color: 0xd5dadd, roughness: 0.66, metalness: 0.05 });
  const mGraphite = new MeshStandardMaterial({ color: 0x2b3135, roughness: 0.85 });
  const mSteel = new MeshStandardMaterial({ color: 0x6b767e, roughness: 0.78 });
  const mOrange = new MeshStandardMaterial({ color: ORANGE, roughness: 0.55, emissive: new Color(ORANGE), emissiveIntensity: 0.18 });
  const mGround = new MeshBasicMaterial({ color: 0x111517 });
  const lEdgeDark = new LineBasicMaterial({ color: 0x1b2023, transparent: true, opacity: 0.55 });
  const lEdgeLight = new LineBasicMaterial({ color: 0xaeb7bd, transparent: true, opacity: 0.5 });
  const lGrid = new LineBasicMaterial({ color: 0x8f9aa1, transparent: true, opacity: 0.16 });
  const lOrange = new LineBasicMaterial({ color: ORANGE, transparent: true, opacity: 0.9 });
  const disposables = [mPale, mPale2, mGraphite, mSteel, mOrange, mGround, lEdgeDark, lEdgeLight, lGrid, lOrange];

  const withEdges = (geo, mat, lineMat, angle = 28) => {
    const g = new Group();
    const mesh = new Mesh(geo, mat);
    const edges = new LineSegments(new EdgesGeometry(geo, angle), lineMat);
    g.add(mesh, edges);
    disposables.push(geo, edges.geometry);
    return g;
  };

  const world = new Group();
  scene.add(world);
  const parts = []; // {obj, y, from, delay, dur, scale?}
  const zones = { nacelle: [], base: [], compound: [] };
  const tag = (zone, group) => group.traverse((o) => o.isMesh && o.material !== mOrange && zones[zone].push(o));

  /* ------------------------------------------------------------------- ground */
  {
    const size = 620;
    const step = 10;
    const pts = [];
    for (let i = -size / 2; i <= size / 2; i += step) {
      pts.push(i, 0, -size / 2, i, 0, size / 2, -size / 2, 0, i, size / 2, 0, i);
    }
    const geo = new BufferGeometry();
    geo.setAttribute('position', new Float32BufferAttribute(pts, 3));
    const grid = new LineSegments(geo, lGrid);
    grid.position.y = -0.02;
    world.add(grid);
    disposables.push(geo);
    const floor = new Mesh(new PlaneGeometry(1400, 1400), mGround);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -0.08;
    world.add(floor);
    disposables.push(floor.geometry);

    // hardstanding outline + access track, drawn in orange like a marked-up site plan
    const o = [];
    const rect = (x0, z0, x1, z1) => o.push(x0, 0, z0, x1, 0, z0, x1, 0, z0, x1, 0, z1, x1, 0, z1, x0, 0, z1, x0, 0, z1, x0, 0, z0);
    rect(-12, -12, 78, 60);
    o.push(78, 0, 30, 220, 0, 30, 78, 0, 40, 220, 0, 40);
    const og = new BufferGeometry();
    og.setAttribute('position', new Float32BufferAttribute(o, 3));
    const plan = new LineSegments(og, new LineBasicMaterial({ color: ORANGE, transparent: true, opacity: 0.42 }));
    plan.position.y = 0.03;
    world.add(plan);
    disposables.push(og, plan.material);
    const pad = new Mesh(new CircleGeometry(5.2, 48), new MeshBasicMaterial({ color: 0x1a1f22 }));
    pad.rotation.x = -Math.PI / 2;
    pad.position.y = 0.01;
    world.add(pad);
    disposables.push(pad.geometry, pad.material);
  }

  /* -------------------------------------------------------------------- tower */
  const H = 60;
  const SECTIONS = 4;
  const rAt = (y) => MathUtils.lerp(2.5, 1.45, y / H);
  for (let i = 0; i < SECTIONS; i++) {
    const y0 = (H / SECTIONS) * i;
    const y1 = (H / SECTIONS) * (i + 1);
    const g = withEdges(new CylinderGeometry(rAt(y1), rAt(y0), y1 - y0, 40, 1), i % 2 ? mPale2 : mPale, lEdgeDark, 40);
    const y = (y0 + y1) / 2;
    g.position.y = y;
    world.add(g);
    parts.push({ obj: g, y, from: y + 46 + i * 6, delay: 0.1 + i * 0.13, dur: 1.05 });
    if (i === 0) tag('base', g);
  }
  {
    // door + steps at the base
    const door = withEdges(new BoxGeometry(0.25, 2.3, 1.1), mGraphite, lOrange);
    door.position.set(2.42, 2.0, 0.6);
    const steps = withEdges(new BoxGeometry(1.8, 0.8, 1.6), mSteel, lEdgeLight);
    steps.position.set(3.3, 0.4, 0.6);
    const g = new Group();
    g.add(door, steps);
    world.add(g);
    parts.push({ obj: g, y: 0, from: -4, delay: 0.55, dur: 0.8 });
    tag('base', steps);
  }

  /* ---------------------------------------------------------- nacelle + rotor */
  const top = new Group();
  top.position.y = H;
  world.add(top);
  parts.push({ obj: top, y: H, from: H + 70, delay: 0.62, dur: 1.15 });
  const nacelle = withEdges(new BoxGeometry(3.4, 3.3, 9.5), mPale, lEdgeDark);
  nacelle.position.set(0, 1.75, -1.6);
  top.add(nacelle);
  const cooler = withEdges(new BoxGeometry(2.6, 0.9, 2.2), mPale2, lEdgeDark);
  cooler.position.set(0, 3.85, -4.4);
  top.add(cooler);
  tag('nacelle', nacelle);
  tag('nacelle', cooler);

  const rotor = new Group();
  rotor.position.set(0, 1.75, 4.1);
  top.add(rotor);
  const hub = new Mesh(new SphereGeometry(1.75, 32, 20), mPale2);
  hub.scale.set(1, 1, 1.25);
  rotor.add(hub);
  disposables.push(hub.geometry);
  const bladeShape = new Shape();
  bladeShape.moveTo(-0.5, 0);
  bladeShape.bezierCurveTo(-0.9, 1.6, -1.45, 3.4, -1.5, 6.2);
  bladeShape.bezierCurveTo(-1.4, 13, -0.75, 22, -0.18, 28.5);
  bladeShape.lineTo(0.12, 28.6);
  bladeShape.bezierCurveTo(0.4, 20, 0.62, 10, 0.55, 5.5);
  bladeShape.bezierCurveTo(0.55, 3, 0.5, 1.4, 0.5, 0);
  bladeShape.closePath();
  const bladeGeo = new ExtrudeGeometry(bladeShape, { depth: 0.34, bevelEnabled: true, bevelThickness: 0.12, bevelSize: 0.12, bevelSegments: 2, curveSegments: 16 });
  bladeGeo.translate(0, 1.2, -0.17);
  disposables.push(bladeGeo);
  const blades = [];
  for (let i = 0; i < 3; i++) {
    const arm = new Group();
    const blade = new Mesh(bladeGeo, mPale);
    blade.rotation.y = 0.16; // a little pitch so the blade catches the light
    arm.add(blade);
    arm.rotation.z = (i * Math.PI * 2) / 3;
    rotor.add(arm);
    blades.push(arm);
  }
  rotor.rotation.z = 0.5;

  /* ----------------------------------------------------------------- compound */
  const compound = new Group();
  compound.position.set(20, 0, 24); // set forward of the tower so it reads large in the foreground
  compound.scale.setScalar(1.45);
  world.add(compound);
  const cabin = (x, z, rot, len, delay, accent) => {
    const g = new Group();
    const body = withEdges(new BoxGeometry(len, 2.8, 3.1), mSteel, lEdgeLight);
    body.position.y = 1.4;
    g.add(body);
    if (accent) {
      const band = new Mesh(new BoxGeometry(len + 0.04, 0.5, 3.14), mOrange);
      band.position.y = 2.35;
      g.add(band);
      disposables.push(band.geometry);
    }
    const door = withEdges(new BoxGeometry(1.1, 2.1, 0.1), mGraphite, lEdgeLight);
    door.position.set(-len / 2 + 1.6, 1.05, 1.56);
    g.add(door);
    const win = withEdges(new BoxGeometry(2.2, 0.9, 0.1), mGraphite, lEdgeLight);
    win.position.set(1.2, 1.7, 1.56);
    g.add(win);
    g.position.set(x, 0, z);
    g.rotation.y = rot;
    compound.add(g);
    parts.push({ obj: g, y: 0, from: -3.4, delay, dur: 0.8, grow: true });
    tag('compound', body);
    return g;
  };
  cabin(17, 1.5, 0, 9.5, 0.32, true);
  cabin(17, 7.2, 0, 9.5, 0.4, false);
  cabin(29, 4.4, Math.PI / 2, 8.5, 0.48, false);
  {
    // storage container + spill bin + extinguisher point
    const box = withEdges(new BoxGeometry(6.1, 2.6, 2.5), mGraphite, lEdgeLight);
    box.position.set(27.5, 1.3, 15.5);
    compound.add(box);
    parts.push({ obj: box, y: 1.3, from: -2.4, delay: 0.56, dur: 0.8 });
    tag('compound', box);
    const bin = new Mesh(new BoxGeometry(1.1, 1.5, 1.1), mOrange);
    bin.position.set(20.5, 0.75, 13.4);
    compound.add(bin);
    parts.push({ obj: bin, y: 0.75, from: -2, delay: 0.66, dur: 0.7 });
    const post = new Mesh(new BoxGeometry(0.7, 1.9, 0.5), mOrange);
    post.position.set(11.6, 0.95, 3.3);
    compound.add(post);
    parts.push({ obj: post, y: 0.95, from: -2.2, delay: 0.7, dur: 0.7 });
    disposables.push(bin.geometry, post.geometry);
    // perimeter fence
    const f = [];
    const P = [
      [9.5, -3],
      [35, -3],
      [35, 20],
      [9.5, 20],
    ];
    for (let i = 0; i < 4; i++) {
      const [x0, z0] = P[i];
      const [x1, z1] = P[(i + 1) % 4];
      if (i === 3) continue; // open side faces the tower
      f.push(x0, 1.5, z0, x1, 1.5, z1, x0, 0.75, z0, x1, 0.75, z1);
      const n = Math.round(Math.hypot(x1 - x0, z1 - z0) / 2.6);
      for (let k = 0; k <= n; k++) {
        const x = MathUtils.lerp(x0, x1, k / n);
        const z = MathUtils.lerp(z0, z1, k / n);
        f.push(x, 0, z, x, 1.5, z);
      }
    }
    const fg = new BufferGeometry();
    fg.setAttribute('position', new Float32BufferAttribute(f, 3));
    const fence = new LineSegments(fg, new LineBasicMaterial({ color: 0xaeb7bd, transparent: true, opacity: 0.34 }));
    compound.add(fence);
    disposables.push(fg, fence.material);
    parts.push({ obj: fence, y: 0, from: -2, delay: 0.5, dur: 0.8, grow: true });
  }

  /* --------------------------------------------------------------------- pins */
  const anchors = {
    nacelle: new Vector3(1.75, H + 1.9, -1.2),
    base: new Vector3(2.6, 2.3, 0.7),
    compound: new Vector3(44.6, 6.4, 27),
  };
  const v = new Vector3();

  /* ------------------------------------------------------------------- camera */
  const target = new Vector3(20, 37, 8);
  const dir = new Vector3(0.5, -0.1, 1).normalize();
  let dist = 190;
  let w = 0;
  let h = 0;
  function resize() {
    const r = el.querySelector('[data-stage-view]').getBoundingClientRect();
    if (!r.width || !r.height) return;
    w = r.width;
    h = r.height;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    const t = Math.tan(MathUtils.degToRad(camera.fov / 2));
    dist = Math.max(50 / t, 50 / (t * camera.aspect));
    camera.updateProjectionMatrix();
    needs = true;
  }

  /* ---------------------------------------------------------------- highlight */
  let hot = null;
  const glow = new Color(ORANGE);
  const none = new Color(0x000000);
  const hotMats = new Map(); // mesh -> original material
  function highlight(zone) {
    if (zone === hot) return;
    hotMats.forEach((orig, mesh) => {
      mesh.material.dispose();
      mesh.material = orig;
    });
    hotMats.clear();
    hot = zone;
    if (zone && zones[zone]) {
      for (const mesh of zones[zone]) {
        const m = mesh.material.clone();
        m.emissive = glow;
        m.emissiveIntensity = 0.42;
        hotMats.set(mesh, mesh.material);
        mesh.material = m;
      }
    }
    pinsEl.forEach((p) => p.classList.toggle('is-hot', p.dataset.stagePin === zone));
    needs = true;
  }

  /* ---------------------------------------------------------------- animation */
  const DURATION = 3.4;
  let t0 = 0;
  let playing = false;
  let finished = false;
  let visible = false;
  let needs = true;
  let raf = 0;
  let last = 0;
  let spin = 0;

  const UP = new Vector3(0, 1, 0);
  function poseCamera(c, sway) {
    const d = MathUtils.lerp(dist * 1.22, dist, c);
    v.copy(dir).applyAxisAngle(UP, MathUtils.lerp(-0.2, 0, c) + sway);
    camera.position.copy(target).addScaledVector(v, d);
    camera.position.y = Math.max(6, camera.position.y);
    camera.lookAt(target.x, MathUtils.lerp(target.y - 6, target.y, c), target.z);
  }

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
    const dt = Math.min(0.05, (now - last) / 1000 || 0);
    last = now;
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
      p.obj.position.y = MathUtils.lerp(p.from, p.y, k);
      p.obj.visible = t >= p.delay;
      if (p.grow) p.obj.scale.y = Math.max(0.001, k);
    }
    blades.forEach((b, i) => b.scale.setScalar(Math.max(0.001, easeOut(clamp01((t - 1.25 - i * 0.1) / 1.0)))));
    spin += dt * 0.42 * easeOut(clamp01((t - 1.3) / 1.6));
    rotor.rotation.z = 0.5 - spin;
    const sway = finished ? Math.sin(now / 5200) * 0.035 : 0;
    poseCamera(easeInOut(clamp01(t / DURATION)), sway);
    renderer.render(scene, camera);
    placePins();
    raf = requestAnimationFrame(frame); // the rotor keeps turning while the stage is on screen
  }
  const kick = () => {
    if (!raf && visible) {
      last = performance.now();
      raf = requestAnimationFrame(frame);
    }
  };

  function play() {
    finished = false;
    el.classList.remove('is-done');
    highlight(null);
    spin = 0;
    t0 = performance.now();
    playing = true;
    kick();
  }

  const ro = new ResizeObserver(resize);
  ro.observe(el.querySelector('[data-stage-view]'));
  resize();
  // static first frame (nothing built yet) so shaders are compiled before the section arrives
  parts.forEach((p) => (p.obj.visible = true));
  poseCamera(1, 0);
  renderer.compile(scene, camera);
  parts.forEach((p) => (p.obj.visible = false));
  blades.forEach((b) => b.scale.setScalar(0.001));

  let started = false;
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        visible = e.isIntersecting;
        if (visible) {
          if (!started && e.intersectionRatio >= 0.5) {
            started = true;
            play();
          } else kick();
        }
      }
    },
    { threshold: [0, 0.5] },
  );
  io.observe(el.querySelector('[data-stage-view]'));

  const onLeave = () => api.destroy();
  addEventListener('pagehide', onLeave, { once: true });

  const api = {
    play,
    highlight,
    /** jump straight to the finished model (used for the poster capture) */
    finish() {
      started = true;
      playing = false;
      finished = true;
      t0 = performance.now() - DURATION * 1000;
      spin = 2.2;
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
  onZone && (api.onZone = onZone);
  return api;
}
