import * as THREE from 'three';
import { CELESTIAL_BODIES } from '../../content/profile';
import type { CelestialBody } from '../../content/types';

/* ───────────── Shaders ───────────── */

const planetVertex = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vWorldPos;
  varying vec3 vObjPos;
  void main() {
    vObjPos = position;
    vec4 world = modelMatrix * vec4(position, 1.0);
    vWorldPos = world.xyz;
    vNormal = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`;

const planetFragment = /* glsl */ `
  uniform vec3 uColor;
  uniform vec3 uColor2;
  uniform float uTime;
  uniform float uHover;
  uniform float uBands;
  uniform float uSeed;
  varying vec3 vNormal;
  varying vec3 vWorldPos;
  varying vec3 vObjPos;

  float hash(vec3 p) { return fract(sin(dot(p, vec3(12.9898, 78.233, 37.719))) * 43758.5453); }
  float noise(vec3 p) {
    vec3 i = floor(p); vec3 f = fract(p); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(mix(hash(i), hash(i + vec3(1,0,0)), f.x), mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
               mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x), mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y), f.z);
  }
  float fbm(vec3 p) { float v = 0.0; float a = 0.5; for (int i = 0; i < 4; i++) { v += a * noise(p); p *= 2.03; a *= 0.5; } return v; }

  void main() {
    vec3 n = normalize(vNormal);
    vec3 viewDir = normalize(cameraPosition - vWorldPos);
    vec3 lightDir = normalize(-vWorldPos);              // the core star at the origin
    float diff = clamp(dot(n, lightDir) * 0.75 + 0.35, 0.0, 1.0);

    vec3 p = normalize(vObjPos) * 2.2 + uSeed;
    float surface = mix(fbm(p * 1.6 + uTime * 0.03), sin((vObjPos.y * 6.0 + fbm(p * 2.0) * 3.0)) * 0.5 + 0.5, uBands);
    vec3 base = mix(uColor2, uColor, smoothstep(0.25, 0.85, surface));

    float fres = pow(1.0 - max(dot(n, viewDir), 0.0), 2.4);
    vec3 col = base * diff + uColor * fres * (0.9 + uHover * 1.4);
    col += uColor * uHover * 0.18;
    gl_FragColor = vec4(col, 1.0);
  }
`;

const coreFragment = /* glsl */ `
  uniform float uTime;
  uniform float uLevel;
  varying vec3 vNormal;
  varying vec3 vWorldPos;
  varying vec3 vObjPos;
  float hash(vec3 p) { return fract(sin(dot(p, vec3(12.9898, 78.233, 37.719))) * 43758.5453); }
  float noise(vec3 p) {
    vec3 i = floor(p); vec3 f = fract(p); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(mix(hash(i), hash(i + vec3(1,0,0)), f.x), mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
               mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x), mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y), f.z);
  }
  void main() {
    vec3 n = normalize(vNormal);
    vec3 viewDir = normalize(cameraPosition - vWorldPos);
    float fres = pow(1.0 - max(dot(n, viewDir), 0.0), 1.6);
    float plasma = noise(vObjPos * 3.0 + uTime * 0.4) * 0.6 + noise(vObjPos * 7.0 - uTime * 0.6) * 0.4;
    vec3 cyan = vec3(0.333, 0.902, 0.949);
    vec3 blue = vec3(0.302, 0.553, 1.0);
    vec3 violet = vec3(0.584, 0.396, 1.0);
    vec3 col = mix(blue, cyan, plasma);
    col = mix(col, violet, fres);
    col *= 1.1 + plasma * 0.6 + uLevel * 0.8;
    gl_FragColor = vec4(col, 1.0);
  }
`;

/* ───────────── Helpers ───────────── */

function glowTexture(): THREE.Texture {
  const size = 128;
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const ctx = c.getContext('2d')!;
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.2, 'rgba(255,255,255,0.45)');
  g.addColorStop(0.5, 'rgba(255,255,255,0.1)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

interface Orbit {
  radius: number;
  speed: number;
  phase: number;
  tilt: number;
  size: number;
}

const ORBITS: Orbit[] = [
  { radius: 3.3, speed: 0.16, phase: 0.3, tilt: 0.18, size: 0.42 },
  { radius: 4.5, speed: 0.12, phase: 2.1, tilt: -0.12, size: 0.55 },
  { radius: 5.9, speed: 0.09, phase: 4.0, tilt: 0.1, size: 0.7 },
  { radius: 7.1, speed: 0.07, phase: 1.2, tilt: -0.2, size: 0.6 },
  { radius: 8.4, speed: 0.055, phase: 3.3, tilt: 0.14, size: 0.48 },
  { radius: 9.6, speed: 0.045, phase: 5.2, tilt: -0.08, size: 0.36 },
];

const KIND_BANDS: Record<CelestialBody['kind'], number> = { rocky: 0.1, ringed: 0.8, gas: 1, crystal: 0.3, ice: 0.2, pulsar: 0 };

function orbitPosition(o: Orbit, t: number, target: THREE.Vector3) {
  const a = o.phase + t * o.speed;
  target.set(Math.cos(a) * o.radius, Math.sin(a) * o.radius * Math.sin(o.tilt) * 1.6, Math.sin(a) * o.radius * 0.62);
  return target;
}

/* ───────────── Imperative scene (plain three.js) ───────────── */

export interface UniverseHandlers {
  onHover: (index: number | null) => void;
  onSelect: (body: CelestialBody) => void;
}

interface PlanetParts {
  group: THREE.Group;
  mesh: THREE.Mesh;
  glow: THREE.Sprite;
  orbitLine: THREE.LineLoop;
  uniforms: { uColor: { value: THREE.Color }; uColor2: { value: THREE.Color }; uTime: { value: number }; uHover: { value: number }; uBands: { value: number }; uSeed: { value: number } };
}

/**
 * The 3D universe: a plasma core, six shader-lit planets on tilted orbits, dust and glow
 * sprites (additive, no post-processing). Owns its render loop, raycast hover/click,
 * DOM label projection and disposal.
 */
export class UniverseScene {
  private readonly renderer: THREE.WebGLRenderer;
  private readonly scene = new THREE.Scene();
  private readonly camera: THREE.PerspectiveCamera;
  private readonly glow = glowTexture();
  private readonly planets: PlanetParts[] = [];
  private readonly coreUniforms = { uTime: { value: 0 }, uLevel: { value: 0 } };
  private readonly core: THREE.Mesh;
  private readonly halo: THREE.Sprite;
  private readonly dust: THREE.Points;
  private readonly raycaster = new THREE.Raycaster();
  private readonly pointer = new THREE.Vector2(0, 0);
  private pointerInside = false;
  private readonly tmp = new THREE.Vector3();
  private readonly mobile: boolean;
  private width = 0;
  private height = 0;
  private time = 0;
  private last = performance.now();
  private raf = 0;
  private active = false;
  private hovered: number | null = null;
  private readonly ro: ResizeObserver;
  private readonly disposables: { dispose(): void }[] = [];

  constructor(
    private readonly canvas: HTMLCanvasElement,
    private readonly labels: readonly (HTMLElement | null)[],
    private readonly handlers: UniverseHandlers,
    private readonly opts: { reduced: boolean; progress: () => number; level: () => number },
  ) {
    this.mobile = window.innerWidth < 768;
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: !this.mobile, alpha: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    this.camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
    this.camera.position.set(0, 4.2, 15);

    this.scene.add(new THREE.AmbientLight(0xffffff, 0.25));

    // Core: plasma sphere, wireframe shell, additive halo, point light.
    const coreGeo = new THREE.IcosahedronGeometry(1.05, 24);
    const coreMat = new THREE.ShaderMaterial({ vertexShader: planetVertex, fragmentShader: coreFragment, uniforms: this.coreUniforms });
    this.core = new THREE.Mesh(coreGeo, coreMat);
    const wireGeo = new THREE.IcosahedronGeometry(1.45, 1);
    const wireMat = new THREE.MeshBasicMaterial({ color: '#55E6F2', wireframe: true, transparent: true, opacity: 0.12 });
    const wire = new THREE.Mesh(wireGeo, wireMat);
    wire.rotation.set(0.6, 0.2, 0);
    const haloMat = new THREE.SpriteMaterial({ map: this.glow, color: '#4D8DFF', transparent: true, opacity: 0.75, blending: THREE.AdditiveBlending, depthWrite: false });
    this.halo = new THREE.Sprite(haloMat);
    this.halo.scale.set(5, 5, 1);
    const light = new THREE.PointLight('#7FB2FF', 30, 30);
    this.scene.add(this.core, wire, this.halo, light);
    this.disposables.push(coreGeo, coreMat, wireGeo, wireMat, haloMat, this.glow);

    this.dust = this.makeDust(this.mobile ? 900 : 2200);
    this.scene.add(this.dust);

    CELESTIAL_BODIES.forEach((body, i) => this.planets.push(this.makePlanet(body, ORBITS[i]!, i)));

    // Compile every shader now (idle time), not on the first visible frame.
    this.renderer.compile(this.scene, this.camera);

    this.ro = new ResizeObserver(() => this.resize());
    this.ro.observe(canvas);
    this.resize();
    canvas.addEventListener('pointermove', this.onPointerMove);
    canvas.addEventListener('pointerleave', this.onPointerLeave);
    canvas.addEventListener('click', this.onClick);
    // Render one frame right away so GPU uploads happen now, not mid-scroll.
    this.frame(performance.now());
  }

  /** Runs the render loop only while the scene is on screen. */
  setActive(active: boolean) {
    this.active = active;
    if (active && !this.raf) {
      this.last = performance.now();
      this.raf = requestAnimationFrame(this.loop);
    }
  }

  /** Highlight a planet from outside (the destination list). */
  setHovered(index: number | null) {
    this.hovered = index;
    if (!this.active || this.opts.reduced) this.frame(performance.now());
  }

  dispose() {
    cancelAnimationFrame(this.raf);
    this.raf = 0;
    this.active = false;
    this.ro.disconnect();
    this.canvas.removeEventListener('pointermove', this.onPointerMove);
    this.canvas.removeEventListener('pointerleave', this.onPointerLeave);
    this.canvas.removeEventListener('click', this.onClick);
    for (const d of this.disposables) d.dispose();
    this.renderer.dispose();
  }

  /* ───── internals ───── */

  private makeDust(count: number) {
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const palette = [new THREE.Color('#55E6F2'), new THREE.Color('#4D8DFF'), new THREE.Color('#9565FF'), new THREE.Color('#F4F6FF')];
    for (let i = 0; i < count; i++) {
      const r = 2 + Math.random() ** 0.7 * 14;
      const a = Math.random() * Math.PI * 2;
      pos[i * 3] = Math.cos(a) * r;
      pos[i * 3 + 1] = (Math.random() - 0.5) * (0.6 + r * 0.12);
      pos[i * 3 + 2] = Math.sin(a) * r * 0.62;
      const c = palette[i % palette.length]!;
      col[i * 3] = c.r;
      col[i * 3 + 1] = c.g;
      col[i * 3 + 2] = c.b;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    const m = new THREE.PointsMaterial({ size: 0.035, vertexColors: true, transparent: true, opacity: 0.8, sizeAttenuation: true, depthWrite: false, blending: THREE.AdditiveBlending });
    this.disposables.push(g, m);
    return new THREE.Points(g, m);
  }

  private makePlanet(body: CelestialBody, orbit: Orbit, index: number): PlanetParts {
    const group = new THREE.Group();
    const uniforms = {
      uColor: { value: new THREE.Color(body.color) },
      uColor2: { value: new THREE.Color(body.color).multiplyScalar(0.22) },
      uTime: { value: 0 },
      uHover: { value: 0 },
      uBands: { value: KIND_BANDS[body.kind] },
      uSeed: { value: index * 3.7 },
    };
    const geo = new THREE.SphereGeometry(orbit.size, 48, 48);
    const mat = new THREE.ShaderMaterial({ vertexShader: planetVertex, fragmentShader: planetFragment, uniforms });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.userData['index'] = index;
    group.add(mesh);
    this.disposables.push(geo, mat);

    if (body.kind === 'ringed') {
      const rg = new THREE.RingGeometry(orbit.size * 1.4, orbit.size * 2.1, 96);
      const rm = new THREE.MeshBasicMaterial({ color: body.color, transparent: true, opacity: 0.28, side: THREE.DoubleSide, depthWrite: false });
      const ring = new THREE.Mesh(rg, rm);
      ring.rotation.set(1.25, 0.2, 0);
      group.add(ring);
      this.disposables.push(rg, rm);
    }
    if (body.kind === 'crystal') {
      const cg = new THREE.OctahedronGeometry(orbit.size * 1.5, 0);
      const cm = new THREE.MeshBasicMaterial({ color: body.color, wireframe: true, transparent: true, opacity: 0.25 });
      const crystal = new THREE.Mesh(cg, cm);
      crystal.rotation.set(0.4, 0.4, 0);
      group.add(crystal);
      this.disposables.push(cg, cm);
    }
    if (body.kind === 'pulsar') {
      const bg = new THREE.CylinderGeometry(0.015, 0.015, orbit.size * 6, 6, 1, true);
      const bm = new THREE.MeshBasicMaterial({ color: body.color, transparent: true, opacity: 0.6, blending: THREE.AdditiveBlending, depthWrite: false });
      const beam = new THREE.Mesh(bg, bm);
      beam.rotation.set(0, 0, 0.5);
      group.add(beam);
      this.disposables.push(bg, bm);
    }
    const gm = new THREE.SpriteMaterial({ map: this.glow, color: body.color, transparent: true, opacity: 0.32, blending: THREE.AdditiveBlending, depthWrite: false });
    const glow = new THREE.Sprite(gm);
    glow.scale.set(orbit.size * 4.4, orbit.size * 4.4, 1);
    group.add(glow);
    this.disposables.push(gm);

    const pts: THREE.Vector3[] = [];
    const v = new THREE.Vector3();
    for (let i = 0; i <= 160; i++) pts.push(orbitPosition({ ...orbit, phase: 0, speed: 1 }, (i / 160) * Math.PI * 2, v).clone());
    const lg = new THREE.BufferGeometry().setFromPoints(pts);
    const lm = new THREE.LineBasicMaterial({ color: '#4D8DFF', transparent: true, opacity: 0.14 });
    const orbitLine = new THREE.LineLoop(lg, lm);
    this.disposables.push(lg, lm);

    this.scene.add(orbitLine, group);
    orbitPosition(orbit, 0, group.position);
    return { group, mesh, glow, orbitLine, uniforms };
  }

  private resize() {
    const w = this.canvas.clientWidth || 1;
    const h = this.canvas.clientHeight || 1;
    if (w === this.width && h === this.height) return;
    this.width = w;
    this.height = h;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    if (!this.active) this.frame(performance.now());
  }

  private readonly loop = (now: number) => {
    if (!this.active) {
      this.raf = 0;
      return;
    }
    this.frame(now);
    this.raf = this.opts.reduced ? 0 : requestAnimationFrame(this.loop);
  };

  private frame(now: number) {
    const dt = Math.max(0, Math.min((now - this.last) / 1000, 0.05));
    this.last = now;
    const { reduced } = this.opts;

    // The clock pauses while a planet is hovered, so it is easy to click.
    if (!reduced && this.hovered === null) this.time += dt;

    // Camera rig: pointer parallax + scroll dolly.
    const p = this.opts.progress();
    const baseZ = (this.mobile ? 22 : 15) - p * 3.5;
    const tx = reduced ? 0 : this.pointer.x * 1.4;
    const ty = (this.mobile ? 6 : 4.2) + (reduced ? 0 : this.pointer.y * 0.8) - p * 1.2;
    this.camera.position.x += (tx - this.camera.position.x) * 0.04;
    this.camera.position.y += (ty - this.camera.position.y) * 0.04;
    this.camera.position.z += (baseZ - this.camera.position.z) * 0.06;
    this.camera.lookAt(0, 0, 0);

    this.coreUniforms.uTime.value += dt;
    this.coreUniforms.uLevel.value += (this.opts.level() - this.coreUniforms.uLevel.value) * 0.1;
    this.core.rotation.y += dt * 0.08;
    const s = 5.2 + Math.sin(this.coreUniforms.uTime.value * 1.3) * 0.18 + this.coreUniforms.uLevel.value * 1.6;
    this.halo.scale.set(s, s, 1);
    this.dust.rotation.y += dt * 0.015;

    // Hover by raycast.
    if (this.pointerInside) {
      this.raycaster.setFromCamera(this.pointer, this.camera);
      const hit = this.raycaster.intersectObjects(
        this.planets.map((pl) => pl.mesh),
        false,
      )[0];
      const idx = hit ? (hit.object.userData['index'] as number) : null;
      if (idx !== this.hovered) {
        this.hovered = idx;
        this.handlers.onHover(idx);
        this.canvas.style.cursor = idx === null ? '' : 'pointer';
        window.dispatchEvent(new CustomEvent('frontier:cursor', { detail: idx === null ? null : 'Visit' }));
      }
    }

    this.planets.forEach((pl, i) => {
      const orbit = ORBITS[i]!;
      const isHover = this.hovered === i;
      orbitPosition(orbit, this.time, pl.group.position);
      pl.uniforms.uTime.value += dt;
      pl.uniforms.uHover.value += ((isHover ? 1 : 0) - pl.uniforms.uHover.value) * 0.12;
      pl.mesh.scale.setScalar(1 + pl.uniforms.uHover.value * 0.35);
      pl.mesh.rotation.y += dt * 0.3;
      (pl.glow.material as THREE.SpriteMaterial).opacity = isHover ? 0.75 : 0.32;
      const lm = pl.orbitLine.material as THREE.LineBasicMaterial;
      lm.color.set(isHover ? '#55E6F2' : '#4D8DFF');
      lm.opacity = isHover ? 0.55 : 0.14;

      // Project to screen for the DOM label; only write what changed (style writes force recalcs).
      const el = this.labels[i];
      if (el) {
        this.tmp.copy(pl.group.position).project(this.camera);
        const half = el.offsetWidth / 2 + 6;
        const x = Math.min(this.width - half, Math.max(half, (this.tmp.x * 0.5 + 0.5) * this.width));
        const y = (-this.tmp.y * 0.5 + 0.5) * this.height;
        el.style.transform = `translate3d(${x.toFixed(1)}px, ${(y - orbit.size * 60 - 18).toFixed(1)}px, 0) translate(-50%, -100%)`;
        const op = this.tmp.z > 1 ? '0' : (0.55 + pl.uniforms.uHover.value * 0.45).toFixed(2);
        if (el.style.opacity !== op) el.style.opacity = op;
        const act = isHover ? 'true' : 'false';
        if (el.dataset['active'] !== act) el.dataset['active'] = act;
      }
    });

    this.renderer.render(this.scene, this.camera);
  }

  private readonly onPointerMove = (e: PointerEvent) => {
    const r = this.canvas.getBoundingClientRect();
    this.pointer.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    this.pointerInside = true;
  };

  private readonly onPointerLeave = () => {
    this.pointerInside = false;
    if (this.hovered !== null) {
      this.hovered = null;
      this.handlers.onHover(null);
      this.canvas.style.cursor = '';
      window.dispatchEvent(new CustomEvent('frontier:cursor', { detail: null }));
    }
  };

  private readonly onClick = () => {
    if (this.hovered === null) return;
    const body = CELESTIAL_BODIES[this.hovered];
    if (body) this.handlers.onSelect(body);
  };
}
