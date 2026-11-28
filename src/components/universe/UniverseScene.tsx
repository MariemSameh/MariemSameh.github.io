import { useEffect, useLayoutEffect, useMemo, useRef, useState, type MutableRefObject } from 'react';
import { Canvas, useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import { CELESTIAL_BODIES } from '../../content/profile';
import type { CelestialBody } from '../../content/types';
import { sound } from '../../lib/audio';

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

/* ───────────── Scene parts ───────────── */

export interface LabelRefs {
  current: (HTMLElement | null)[];
}

function Core({ levelRef, glow }: { levelRef: MutableRefObject<number>; glow: THREE.Texture }) {
  const mesh = useRef<THREE.Mesh>(null);
  const halo = useRef<THREE.Sprite>(null);
  const uniforms = useMemo(() => ({ uTime: { value: 0 }, uLevel: { value: 0 } }), []);
  useFrame((_, dt) => {
    uniforms.uTime.value += dt;
    uniforms.uLevel.value += (levelRef.current - uniforms.uLevel.value) * 0.1;
    if (mesh.current) mesh.current.rotation.y += dt * 0.08;
    if (halo.current) {
      const s = 5.2 + Math.sin(uniforms.uTime.value * 1.3) * 0.18 + uniforms.uLevel.value * 1.6;
      halo.current.scale.set(s, s, 1);
    }
  });
  return (
    <group>
      <mesh ref={mesh}>
        <icosahedronGeometry args={[1.05, 24]} />
        <shaderMaterial vertexShader={planetVertex} fragmentShader={coreFragment} uniforms={uniforms} />
      </mesh>
      <mesh rotation={[0.6, 0.2, 0]}>
        <icosahedronGeometry args={[1.45, 1]} />
        <meshBasicMaterial color="#55E6F2" wireframe transparent opacity={0.12} />
      </mesh>
      <sprite ref={halo} scale={[5, 5, 1]}>
        <spriteMaterial map={glow} color="#4D8DFF" transparent opacity={0.75} blending={THREE.AdditiveBlending} depthWrite={false} />
      </sprite>
      <pointLight color="#7FB2FF" intensity={30} distance={30} />
    </group>
  );
}

function OrbitLine({ o, active }: { o: Orbit; active: boolean }) {
  const geometry = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    const v = new THREE.Vector3();
    for (let i = 0; i <= 160; i++) pts.push(orbitPosition({ ...o, phase: 0, speed: 1 }, (i / 160) * Math.PI * 2, v).clone());
    return new THREE.BufferGeometry().setFromPoints(pts);
  }, [o]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return (
    <lineLoop geometry={geometry}>
      <lineBasicMaterial color={active ? '#55E6F2' : '#4D8DFF'} transparent opacity={active ? 0.55 : 0.14} />
    </lineLoop>
  );
}

function Planet({
  body,
  orbit,
  index,
  glow,
  hovered,
  setHovered,
  onSelect,
  labels,
  timeRef,
}: {
  body: CelestialBody;
  orbit: Orbit;
  index: number;
  glow: THREE.Texture;
  hovered: number | null;
  setHovered: (i: number | null) => void;
  onSelect: (b: CelestialBody) => void;
  labels: LabelRefs;
  timeRef: MutableRefObject<number>;
}) {
  const group = useRef<THREE.Group>(null);
  const mesh = useRef<THREE.Mesh>(null);
  const isHover = hovered === index;
  const { camera, size } = useThree();
  const tmp = useMemo(() => new THREE.Vector3(), []);
  const uniforms = useMemo(
    () => ({
      uColor: { value: new THREE.Color(body.color) },
      uColor2: { value: new THREE.Color(body.color).multiplyScalar(0.22) },
      uTime: { value: 0 },
      uHover: { value: 0 },
      uBands: { value: KIND_BANDS[body.kind] },
      uSeed: { value: index * 3.7 },
    }),
    [body, index],
  );

  useFrame((_, dt) => {
    if (!group.current || !mesh.current) return;
    orbitPosition(orbit, timeRef.current, group.current.position);
    uniforms.uTime.value += dt;
    uniforms.uHover.value += ((isHover ? 1 : 0) - uniforms.uHover.value) * 0.12;
    const s = 1 + uniforms.uHover.value * 0.35;
    mesh.current.scale.setScalar(s);
    mesh.current.rotation.y += dt * 0.3;
    // Project to screen for the DOM label.
    const el = labels.current[index];
    if (el) {
      tmp.copy(group.current.position).project(camera);
      const half = el.offsetWidth / 2 + 6;
      const x = Math.min(size.width - half, Math.max(half, (tmp.x * 0.5 + 0.5) * size.width));
      const y = (-tmp.y * 0.5 + 0.5) * size.height;
      const behind = tmp.z > 1;
      // Only write what changed: attribute/opacity writes force a style recalc.
      el.style.transform = `translate3d(${x.toFixed(1)}px, ${(y - orbit.size * 60 - 18).toFixed(1)}px, 0) translate(-50%, -100%)`;
      const op = behind ? '0' : (0.55 + uniforms.uHover.value * 0.45).toFixed(2);
      if (el.style.opacity !== op) el.style.opacity = op;
      const act = isHover ? 'true' : 'false';
      if (el.dataset['active'] !== act) el.dataset['active'] = act;
    }
  });

  const over = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    if (hovered !== index) sound.hover();
    setHovered(index);
    window.dispatchEvent(new CustomEvent('frontier:cursor', { detail: 'Visit' }));
  };
  const out = () => {
    setHovered(null);
    window.dispatchEvent(new CustomEvent('frontier:cursor', { detail: null }));
  };

  return (
    <group ref={group}>
      <mesh
        ref={mesh}
        onPointerOver={over}
        onPointerOut={out}
        onClick={(e) => {
          e.stopPropagation();
          onSelect(body);
        }}
      >
        <sphereGeometry args={[orbit.size, 48, 48]} />
        <shaderMaterial vertexShader={planetVertex} fragmentShader={planetFragment} uniforms={uniforms} />
      </mesh>
      {body.kind === 'ringed' && (
        <mesh rotation={[1.25, 0.2, 0]}>
          <ringGeometry args={[orbit.size * 1.4, orbit.size * 2.1, 96]} />
          <meshBasicMaterial color={body.color} transparent opacity={0.28} side={THREE.DoubleSide} depthWrite={false} />
        </mesh>
      )}
      {body.kind === 'crystal' && (
        <mesh rotation={[0.4, 0.4, 0]}>
          <octahedronGeometry args={[orbit.size * 1.5, 0]} />
          <meshBasicMaterial color={body.color} wireframe transparent opacity={0.25} />
        </mesh>
      )}
      {body.kind === 'pulsar' && (
        <mesh rotation={[0, 0, 0.5]}>
          <cylinderGeometry args={[0.015, 0.015, orbit.size * 6, 6, 1, true]} />
          <meshBasicMaterial color={body.color} transparent opacity={0.6} blending={THREE.AdditiveBlending} depthWrite={false} />
        </mesh>
      )}
      <sprite scale={[orbit.size * 4.4, orbit.size * 4.4, 1]}>
        <spriteMaterial map={glow} color={body.color} transparent opacity={isHover ? 0.75 : 0.32} blending={THREE.AdditiveBlending} depthWrite={false} />
      </sprite>
    </group>
  );
}

function Dust({ count }: { count: number }) {
  const ref = useRef<THREE.Points>(null);
  const geometry = useMemo(() => {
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
    return g;
  }, [count]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  useFrame((_, dt) => {
    if (ref.current) ref.current.rotation.y += dt * 0.015;
  });
  return (
    <points ref={ref} geometry={geometry}>
      <pointsMaterial size={0.035} vertexColors transparent opacity={0.8} sizeAttenuation depthWrite={false} blending={THREE.AdditiveBlending} />
    </points>
  );
}

function Rig({ progressRef, reduced }: { progressRef: MutableRefObject<number>; reduced: boolean }) {
  const { camera, pointer, size } = useThree();
  const mobile = size.width < 768;
  useFrame(() => {
    const p = progressRef.current;
    const baseZ = (mobile ? 22 : 15) - p * 3.5;
    const tx = reduced ? 0 : pointer.x * 1.4;
    const ty = (mobile ? 6 : 4.2) + (reduced ? 0 : pointer.y * 0.8) - p * 1.2;
    camera.position.x += (tx - camera.position.x) * 0.04;
    camera.position.y += (ty - camera.position.y) * 0.04;
    camera.position.z += (baseZ - camera.position.z) * 0.06;
    camera.lookAt(0, 0, 0);
  });
  return null;
}

/** Compiles every shader once the scene is mounted (idle time), not on the first visible frame. */
function Precompile() {
  const { gl, scene, camera } = useThree();
  useLayoutEffect(() => {
    gl.compile(scene, camera);
  }, [gl, scene, camera]);
  return null;
}

function Clock({ timeRef, paused }: { timeRef: MutableRefObject<number>; paused: boolean }) {
  useFrame((_, dt) => {
    if (!paused) timeRef.current += Math.min(dt, 0.05);
  });
  return null;
}

/* ───────────── Root ───────────── */

export interface UniverseSceneProps {
  active: boolean;
  reduced: boolean;
  progressRef: MutableRefObject<number>;
  levelRef: MutableRefObject<number>;
  labels: LabelRefs;
  hovered: number | null;
  setHovered: (i: number | null) => void;
  onSelect: (b: CelestialBody) => void;
}

export default function UniverseScene(props: UniverseSceneProps) {
  const { active, reduced, progressRef, levelRef, labels, hovered, setHovered, onSelect } = props;
  const glow = useMemo(() => glowTexture(), []);
  const timeRef = useRef(0);
  const [mobile] = useState(() => window.innerWidth < 768);
  useEffect(() => () => glow.dispose(), [glow]);

  return (
    <Canvas
      frameloop={active && !reduced ? 'always' : 'demand'}
      dpr={[1, mobile ? 1.5 : 1.5]}
      camera={{ position: [0, 4.2, 15], fov: 45, near: 0.1, far: 100 }}
      gl={{ antialias: !mobile, alpha: true, powerPreference: 'high-performance' }}
      onPointerMissed={() => setHovered(null)}
      aria-hidden="true"
    >
      <ambientLight intensity={0.25} />
      <Clock timeRef={timeRef} paused={reduced || hovered !== null} />
      <Rig progressRef={progressRef} reduced={reduced} />
      <Core levelRef={levelRef} glow={glow} />
      <Dust count={mobile ? 900 : 2200} />
      {CELESTIAL_BODIES.map((b, i) => (
        <group key={b.id}>
          <OrbitLine o={ORBITS[i]!} active={hovered === i} />
          <Planet body={b} orbit={ORBITS[i]!} index={i} glow={glow} hovered={hovered} setHovered={setHovered} onSelect={onSelect} labels={labels} timeRef={timeRef} />
        </group>
      ))}
      <Precompile />
    </Canvas>
  );
}
