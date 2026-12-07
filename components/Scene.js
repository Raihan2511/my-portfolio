import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { AGENT_RUN, AGENT_STEP, DEPTH_ID, HUBS, STAGE_ID, emit } from '../lib/events';

// One fixed three.js scene behind the whole page, laid out as a journey into depth.
//
// • The camera starts in front of the hero's "agent network" and, as you scroll, flies
//   forward along a gently curving path. Each later section sits GAP units deeper.
// • At each section a cloud of dust swirls together into a shape (layers, chain, sphere,
//   helix, core) and breaks apart again once you pass it. The morph runs in a vertex
//   shader, so tens of thousands of particles cost the CPU nothing.
// • The network's agents are faceted glass cores with orbiting rings, joined by curved
//   links. Clicking one starts the simulated agent run; each AGENT_STEP sends a comet along
//   the link between two agents, and the agent it reaches flashes.
// • Dust lines the whole route; while you scroll fast the view widens and speed streaks rush
//   past the camera.
// • Each shape also gets a faint wireframe outline that fades in as it assembles.
// • Dark mode on desktop adds a gentle bloom so rims, flashes and comets glow (the canvas is
//   then opaque, painted in the page background colour).
// • On desktop the view is shifted right by half the sidebar, so the scene is centred on the
//   content rather than the window.
//
// Plain three.js, all per-frame work through refs and uniforms — React never re-renders.
// Pauses while the tab is hidden. Reduced motion: no flight or swirl, the camera simply
// cuts to each section and frames are drawn only when something changes.

const SECTIONS = [
  { id: 'top', formation: null, caption: 'network — agents at work' },
  { id: 'experience', formation: 'layers', caption: 'layers — the production stack' },
  { id: 'projects', formation: 'chain', caption: 'chain — proof of work' },
  { id: 'skills', formation: 'sphere', caption: 'sphere — the toolkit' },
  { id: 'education', formation: 'helix', caption: 'helix — the foundations' },
  { id: 'contact', formation: 'core', caption: 'core — let’s connect' },
];

const GAP = 40; // world units between sections along -z
const VIEW = 14; // how far in front of a section the camera sits when showing it
const FAR = 72; // distance at which things have faded out completely

// The route the camera follows; the sections are placed on it.
const pathX = (f) => Math.sin(f * 1.7) * 1.6;
const pathY = (f) => Math.sin(f * 1.1) * 0.7;

const PALETTE = {
  dark: {
    bg: 0x09090b, node: 0x5eead4, hub: 0x2dd4bf, rim: 0x99f6e4, ring: 0x2dd4bf, pulse: 0xccfbf1,
    line: 0x2dd4bf, lineOpacity: 0.15, arcOpacity: 0.12, particle: 0x5eead4, accent: 0x67e8f9,
    dust: 0x5eead4, dustOpacity: 0.55, outlineOpacity: 0.22, additive: true, bloom: true,
  },
  light: {
    bg: 0xffffff, node: 0x0f766e, hub: 0x0d9488, rim: 0x0f766e, ring: 0x0f766e, pulse: 0x0f766e,
    line: 0x0f766e, lineOpacity: 0.2, arcOpacity: 0.16, particle: 0x0d9488, accent: 0x0e7490,
    dust: 0x0f766e, dustOpacity: 0.4, outlineOpacity: 0.3, additive: false, bloom: false,
  },
};

const SIDEBAR = 240; // px, the desktop sidebar's width (w-60 in Sidebar.js)

const smoothstep = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

// Deterministic pseudo-random numbers, so the shapes are the same on every visit.
function seededRandom(seed) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

// ── Shaders ──────────────────────────────────────────────────────────────────────────────
// Soft glowing points with a per-point size and alpha, faded near the camera (so nothing
// flashes past the lens) and into the distance (the fog for points).
const FADE = `
  float depthFade(float depth, float far) {
    return smoothstep(0.6, 3.5, depth) * (1.0 - smoothstep(far * 0.5, far, depth));
  }
`;

const GLOW_VERTEX = `
  attribute float aSize;
  attribute float aAlpha;
  uniform float uScale;
  uniform float uFar;
  varying float vAlpha;
  ${FADE}
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mv;
    float depth = max(-mv.z, 0.001);
    gl_PointSize = aSize * uScale / depth;
    vAlpha = aAlpha * depthFade(depth, uFar);
  }
`;

const GLOW_FRAGMENT = `
  uniform vec3 uColor;
  uniform float uOpacity;
  varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - 0.5) * 2.0;
    float a = 1.0 - smoothstep(0.0, 1.0, d);
    a = a * a * vAlpha * uOpacity;
    if (a < 0.003) discard;
    gl_FragColor = vec4(uColor, a);
    #include <colorspace_fragment>
  }
`;

// Section shapes: each particle moves from a scattered position to its place in the shape
// as uAssemble goes 0 → 1, pushed around by a swirling flow field while in between.
const FORMATION_VERTEX = `
  attribute vec3 aTarget;
  attribute float aSeed;
  uniform float uAssemble;
  uniform float uTime;
  uniform float uScale;
  uniform float uFar;
  uniform float uSize;
  varying float vAlpha;
  varying float vSeed;
  ${FADE}
  vec3 swirl(vec3 p, float t) {
    return vec3(
      sin(p.y * 0.9 + t) + sin(p.z * 0.7 - t * 0.8),
      sin(p.z * 0.8 + t * 1.1) + sin(p.x * 0.6 + t * 0.7),
      sin(p.x * 0.7 - t * 0.9) + sin(p.y * 0.5 + t * 1.2)
    );
  }
  void main() {
    float k = clamp(uAssemble * 1.3 - aSeed * 0.3, 0.0, 1.0); // staggered per particle
    float e = k * k * (3.0 - 2.0 * k);
    vec3 p = mix(position, aTarget, e);
    p += swirl(p * 0.35 + aSeed * 6.0, uTime * 0.5) * (1.0 - e) * 1.4;
    p += swirl(aTarget * 0.9, uTime * 0.6) * 0.035 * e; // a slow breath once assembled
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    float depth = max(-mv.z, 0.001);
    gl_PointSize = uSize * (0.6 + aSeed * 0.8) * uScale / depth;
    vAlpha = (0.25 + 0.75 * e) * depthFade(depth, uFar);
    vSeed = aSeed;
  }
`;

const FORMATION_FRAGMENT = `
  uniform vec3 uColor;
  uniform vec3 uAccent;
  uniform float uOpacity;
  varying float vAlpha;
  varying float vSeed;
  void main() {
    float d = length(gl_PointCoord - 0.5) * 2.0;
    float a = 1.0 - smoothstep(0.0, 1.0, d);
    a = a * a * vAlpha * uOpacity;
    if (a < 0.003) discard;
    gl_FragColor = vec4(mix(uColor, uAccent, step(0.82, vSeed)), a);
    #include <colorspace_fragment>
  }
`;

// Agent cores: dark in the middle, bright at the rim (a fresnel glow), brighter on a flash.
const CORE_VERTEX = `
  varying vec3 vNormal;
  varying vec3 vView;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vNormal = normalize(normalMatrix * normal);
    vView = normalize(-mv.xyz);
    gl_Position = projectionMatrix * mv;
  }
`;

const CORE_FRAGMENT = `
  uniform vec3 uColor;
  uniform vec3 uRim;
  uniform float uOpacity;
  uniform float uFlash;
  varying vec3 vNormal;
  varying vec3 vView;
  void main() {
    float f = pow(1.0 - max(dot(vNormal, vView), 0.0), 2.0);
    vec3 c = mix(uColor * 0.35, uRim, f) + uRim * uFlash * 0.7;
    gl_FragColor = vec4(c, (0.55 + 0.45 * f) * uOpacity);
    #include <colorspace_fragment>
  }
`;

// ── The hero network ─────────────────────────────────────────────────────────────────────
function buildNetwork(count, rand) {
  const nodes = [];
  HUBS.forEach((_, i) => {
    const a = (i / HUBS.length) * Math.PI * 2 + 0.4;
    nodes.push(new THREE.Vector3(Math.cos(a) * 4.2, Math.sin(a) * 2.6, Math.sin(a * 2) * 1.6));
  });
  while (nodes.length < count) {
    const r = 1.5 + rand() * 5.5;
    const theta = rand() * Math.PI * 2;
    const phi = Math.acos(2 * rand() - 1);
    nodes.push(new THREE.Vector3(r * Math.sin(phi) * Math.cos(theta) * 1.25, r * Math.sin(phi) * Math.sin(theta) * 0.75, r * Math.cos(phi) * 0.8));
  }
  const edges = [];
  const seen = new Set();
  nodes.forEach((p, i) => {
    if (i < HUBS.length) return; // hubs are joined by the curved links instead
    nodes
      .map((q, j) => ({ j, d: p.distanceToSquared(q) }))
      .filter(({ j }) => j !== i)
      .sort((a, b) => a.d - b.d)
      .slice(0, 3)
      .forEach(({ j }) => {
        const key = i < j ? `${i}-${j}` : `${j}-${i}`;
        if (!seen.has(key)) {
          seen.add(key);
          edges.push([i, j]);
        }
      });
  });
  return { nodes, edges };
}

// ── Section shapes ───────────────────────────────────────────────────────────────────────
const FORMATIONS = {
  // Five discs side by side, like the layers of a neural network
  layers(n, rand, out) {
    for (let i = 0; i < n; i += 1) {
      const layer = i % 5;
      const radius = layer === 2 ? 2.9 : layer % 2 ? 2.4 : 1.8;
      const r = Math.sqrt(rand()) * radius;
      const a = rand() * Math.PI * 2;
      out[i * 3] = (layer - 2) * 2.1;
      out[i * 3 + 1] = Math.cos(a) * r;
      out[i * 3 + 2] = Math.sin(a) * r;
    }
  },
  // Wireframe blocks linked in a chain
  chain(n, rand, out) {
    for (let i = 0; i < n; i += 1) {
      const b = Math.floor(rand() * 5);
      const cx = (b - 2) * 2.5;
      const cy = (b - 2) * 0.45;
      if (rand() < 0.86) {
        // a point on one of the cube's 12 edges
        const axis = Math.floor(rand() * 3);
        const k = Math.floor(rand() * 4);
        const s = 0.7;
        const u = (k & 1 ? 1 : -1) * s;
        const v = (k & 2 ? 1 : -1) * s;
        const t = (rand() * 2 - 1) * s;
        const p = axis === 0 ? [t, u, v] : axis === 1 ? [u, t, v] : [u, v, t];
        out[i * 3] = cx + p[0];
        out[i * 3 + 1] = cy + p[1];
        out[i * 3 + 2] = p[2];
      } else {
        // the link to the next block
        const link = Math.min(b, 3);
        const t = rand();
        out[i * 3] = (link - 2) * 2.5 + 0.7 + t * 1.1;
        out[i * 3 + 1] = (link - 2) * 0.45 + t * 0.45;
        out[i * 3 + 2] = 0;
      }
    }
  },
  // An even sphere (Fibonacci lattice)
  sphere(n, rand, out) {
    const golden = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < n; i += 1) {
      const y = 1 - (i / (n - 1)) * 2;
      const r = Math.sqrt(1 - y * y);
      const a = i * golden;
      const R = 3.5 + (rand() - 0.5) * 0.15;
      out[i * 3] = Math.cos(a) * r * R;
      out[i * 3 + 1] = y * R;
      out[i * 3 + 2] = Math.sin(a) * r * R;
    }
  },
  // A double helix with rungs
  helix(n, rand, out) {
    for (let i = 0; i < n; i += 1) {
      if (rand() < 0.8) {
        const t = rand();
        const a = t * Math.PI * 4 + (i % 2) * Math.PI;
        out[i * 3] = Math.cos(a) * 1.8;
        out[i * 3 + 1] = (t - 0.5) * 9;
        out[i * 3 + 2] = Math.sin(a) * 1.8;
      } else {
        const t = Math.floor(rand() * 22) / 22;
        const a = t * Math.PI * 4;
        const u = rand() * 2 - 1;
        out[i * 3] = Math.cos(a) * 1.8 * u;
        out[i * 3 + 1] = (t - 0.5) * 9;
        out[i * 3 + 2] = Math.sin(a) * 1.8 * u;
      }
    }
  },
  // A ring around a dense glowing core
  core(n, rand, out) {
    for (let i = 0; i < n; i += 1) {
      if (rand() < 0.7) {
        const u = rand() * Math.PI * 2;
        const v = rand() * Math.PI * 2;
        const R = 3.3 + Math.cos(v) * 0.25;
        out[i * 3] = Math.cos(u) * R;
        out[i * 3 + 1] = Math.sin(u) * R * 0.35;
        out[i * 3 + 2] = Math.sin(u) * R * 0.9 + Math.sin(v) * 0.25;
      } else {
        const r = Math.cbrt(rand()) * 0.95;
        const theta = rand() * Math.PI * 2;
        const phi = Math.acos(2 * rand() - 1);
        out[i * 3] = r * Math.sin(phi) * Math.cos(theta);
        out[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
        out[i * 3 + 2] = r * Math.cos(phi);
      }
    }
  },
};

// A faint wireframe that matches each shape, so its silhouette stays crisp while the
// particles swirl. The core also gets a glass sphere, echoing the agent cores in the hero.
function buildOutline(name, lineMaterial, glassMaterial) {
  const group = new THREE.Group();
  const geometries = [];
  const keep = (geometry) => {
    geometries.push(geometry);
    return geometry;
  };
  const curve = (fn, steps) => {
    const pts = [];
    for (let k = 0; k <= steps; k += 1) pts.push(fn(k / steps));
    return keep(new THREE.BufferGeometry().setFromPoints(pts));
  };
  const TAU = Math.PI * 2;

  if (name === 'layers') {
    [1.8, 2.4, 2.9, 2.4, 1.8].forEach((r, l) => {
      group.add(new THREE.Line(curve((t) => new THREE.Vector3((l - 2) * 2.1, Math.cos(t * TAU) * r, Math.sin(t * TAU) * r), 72), lineMaterial));
    });
  } else if (name === 'chain') {
    const source = new THREE.BoxGeometry(1.4, 1.4, 1.4);
    const box = keep(new THREE.EdgesGeometry(source));
    source.dispose();
    const links = [];
    for (let b = 0; b < 5; b += 1) {
      const cube = new THREE.LineSegments(box, lineMaterial);
      cube.position.set((b - 2) * 2.5, (b - 2) * 0.45, 0);
      group.add(cube);
      if (b < 4) links.push(new THREE.Vector3((b - 2) * 2.5 + 0.7, (b - 2) * 0.45 + 0.13, 0), new THREE.Vector3((b - 1) * 2.5 - 0.7, (b - 1) * 0.45 - 0.13, 0));
    }
    group.add(new THREE.LineSegments(keep(new THREE.BufferGeometry().setFromPoints(links)), lineMaterial));
  } else if (name === 'sphere') {
    const source = new THREE.IcosahedronGeometry(3.62, 1);
    group.add(new THREE.LineSegments(keep(new THREE.EdgesGeometry(source)), lineMaterial));
    source.dispose();
  } else if (name === 'helix') {
    [0, Math.PI].forEach((phase) => {
      group.add(new THREE.Line(curve((t) => new THREE.Vector3(Math.cos(t * TAU * 2 + phase) * 1.8, (t - 0.5) * 9, Math.sin(t * TAU * 2 + phase) * 1.8), 160), lineMaterial));
    });
  } else if (name === 'core') {
    group.add(new THREE.Line(curve((t) => new THREE.Vector3(Math.cos(t * TAU) * 3.3, Math.sin(t * TAU) * 3.3 * 0.35, Math.sin(t * TAU) * 3.3 * 0.9), 120), lineMaterial));
    group.add(new THREE.Line(curve((t) => new THREE.Vector3(Math.cos(t * TAU) * 2.2, Math.sin(t * TAU) * 2.2 * 0.9, -Math.sin(t * TAU) * 2.2 * 0.4), 120), lineMaterial));
    group.add(new THREE.Mesh(keep(new THREE.IcosahedronGeometry(1.05, 3)), glassMaterial));
  }
  return { group, geometries };
}

// Where the camera should be (in sections, e.g. 2.4) for the current scroll position. It
// holds on a section while you read the first part of it, then flies to the next one.
function scrollDepth() {
  const line = window.innerHeight * 0.5;
  const tops = SECTIONS.map(({ id }) => {
    const el = document.getElementById(id);
    return el ? el.getBoundingClientRect().top : Infinity;
  });
  let i = 0;
  tops.forEach((top, k) => {
    if (top <= line) i = k;
  });
  if (i >= tops.length - 1 || !Number.isFinite(tops[i + 1])) return i;
  const span = tops[i + 1] - tops[i];
  const frac = span > 0 ? (line - tops[i]) / span : 0;
  return i + smoothstep(0.55, 1, frac);
}

export default function Scene() {
  const canvasRef = useRef(null);
  const labelRefs = useRef([]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
    } catch {
      return undefined; // No WebGL: the page still works, just without the scene.
    }
    const pixelRatio = Math.min(window.devicePixelRatio, 1.75);
    renderer.setPixelRatio(pixelRatio);
    renderer.setClearColor(0x000000, 0);

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const small = window.innerWidth < 768;
    const rand = seededRandom(42);

    const scene = new THREE.Scene();
    scene.fog = new THREE.Fog(0x09090b, 20, FAR);
    const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 160);
    camera.position.set(0, 0, VIEW);

    const disposables = [];
    const track = (x) => {
      disposables.push(x);
      return x;
    };
    const transparentMaterials = [];
    const transparent = (m) => {
      transparentMaterials.push(m);
      return track(m);
    };

    // Uniform objects shared by every point material
    const uScale = { value: 1 };
    const uFar = { value: FAR };
    const uTime = { value: 0 };

    const glowMaterial = () =>
      transparent(
        new THREE.ShaderMaterial({
          uniforms: { uColor: { value: new THREE.Color() }, uOpacity: { value: 1 }, uScale, uFar },
          vertexShader: GLOW_VERTEX,
          fragmentShader: GLOW_FRAGMENT,
          transparent: true,
          depthWrite: false,
        }),
      );
    const glowGeometry = (count) => {
      const g = track(new THREE.BufferGeometry());
      g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(count * 3), 3));
      g.setAttribute('aSize', new THREE.BufferAttribute(new Float32Array(count), 1));
      g.setAttribute('aAlpha', new THREE.BufferAttribute(new Float32Array(count), 1));
      return g;
    };
    const glassMaterials = [];
    const coreMaterial = () => {
      const material = transparent(
        new THREE.ShaderMaterial({
          uniforms: { uColor: { value: new THREE.Color() }, uRim: { value: new THREE.Color() }, uOpacity: { value: 1 }, uFlash: { value: 0 } },
          vertexShader: CORE_VERTEX,
          fragmentShader: CORE_FRAGMENT,
          transparent: true,
          depthWrite: false,
        }),
      );
      glassMaterials.push(material);
      return material;
    };
    const glowPoints = (geometry, material, parent) => {
      const points = new THREE.Points(geometry, material);
      points.frustumCulled = false;
      parent.add(points);
      return points;
    };

    // ── Hero network ──
    const networkRoot = new THREE.Group();
    const network = new THREE.Group();
    networkRoot.add(network);
    scene.add(networkRoot);

    const { nodes, edges } = buildNetwork(small ? 48 : 86, rand);

    const linePositions = new Float32Array(edges.length * 6);
    edges.forEach(([a, b], i) => {
      nodes[a].toArray(linePositions, i * 6);
      nodes[b].toArray(linePositions, i * 6 + 3);
    });
    const lineGeometry = track(new THREE.BufferGeometry());
    lineGeometry.setAttribute('position', new THREE.BufferAttribute(linePositions, 3));
    const lineMaterial = transparent(new THREE.LineBasicMaterial({ transparent: true, depthWrite: false }));
    network.add(new THREE.LineSegments(lineGeometry, lineMaterial));

    // Ordinary nodes
    const plainCount = nodes.length - HUBS.length;
    const nodeGeometry = glowGeometry(plainCount);
    for (let i = 0; i < plainCount; i += 1) {
      nodes[i + HUBS.length].toArray(nodeGeometry.attributes.position.array, i * 3);
      nodeGeometry.attributes.aSize.array[i] = 0.16 + rand() * 0.12;
      nodeGeometry.attributes.aAlpha.array[i] = 0.6 + rand() * 0.4;
    }
    const nodeMaterial = glowMaterial();
    glowPoints(nodeGeometry, nodeMaterial, network);

    // Curved links between every pair of agents. Each bends sideways from its own chord
    // (not toward the centre, where opposite pairs would all meet), and each is its own line
    // so the whole link can light up while a message travels along it.
    const ARC_SEGMENTS = 32;
    const arcs = {};
    for (let i = 0; i < HUBS.length; i += 1) {
      for (let j = i + 1; j < HUBS.length; j += 1) {
        const a = nodes[i];
        const b = nodes[j];
        const chord = b.clone().sub(a);
        const side = new THREE.Vector3(-chord.y, chord.x, 0).normalize().multiplyScalar(chord.length() * 0.22);
        const control = a.clone().add(b).multiplyScalar(0.5).add(side);
        control.z += 1;
        const curve = new THREE.QuadraticBezierCurve3(a, control, b);
        const material = transparent(new THREE.LineBasicMaterial({ transparent: true, depthWrite: false }));
        network.add(new THREE.Line(track(new THREE.BufferGeometry().setFromPoints(curve.getPoints(ARC_SEGMENTS))), material));
        arcs[`${i}-${j}`] = { curve, material, glow: 0 };
      }
    }
    const arcBetween = (from, to) => arcs[from < to ? `${from}-${to}` : `${to}-${from}`];
    const pointOnArc = (from, to, t, out) => arcBetween(from, to).curve.getPoint(from < to ? t : 1 - t, out);

    // Agent cores: a glowing faceted core, a wireframe cage, an orbiting ring and a halo
    const flashes = HUBS.map(() => 0);
    const coreGeometry = track(new THREE.IcosahedronGeometry(0.24, 1));
    const cageSource = new THREE.IcosahedronGeometry(0.34, 0);
    const cageGeometry = track(new THREE.EdgesGeometry(cageSource));
    cageSource.dispose();
    const ringGeometry = track(new THREE.TorusGeometry(0.55, 0.01, 6, 72));
    const cageMaterial = transparent(new THREE.LineBasicMaterial({ transparent: true, depthWrite: false }));
    const ringMaterial = transparent(new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false }));
    const cores = HUBS.map((_, i) => {
      const material = coreMaterial();
      const group = new THREE.Group();
      group.position.copy(nodes[i]);
      group.add(new THREE.Mesh(coreGeometry, material));
      const cage = new THREE.LineSegments(cageGeometry, cageMaterial);
      group.add(cage);
      const ring = new THREE.Mesh(ringGeometry, ringMaterial);
      ring.rotation.set(rand() * Math.PI, rand() * Math.PI, 0);
      group.add(ring);
      network.add(group);
      return { group, material, cage, ring };
    });
    const haloGeometry = glowGeometry(HUBS.length);
    HUBS.forEach((_, i) => nodes[i].toArray(haloGeometry.attributes.position.array, i * 3));
    const haloMaterial = glowMaterial();
    glowPoints(haloGeometry, haloMaterial, network);

    // Ambient pulses along the plain links
    const pulseCount = small ? 18 : 34;
    const pulses = Array.from({ length: pulseCount }, () => ({ edge: Math.floor(rand() * edges.length), t: rand(), speed: 0.25 + rand() * 0.45 }));
    const pulseGeometry = glowGeometry(pulseCount);
    pulseGeometry.attributes.aSize.array.fill(0.3);
    pulseGeometry.attributes.aAlpha.array.fill(1);
    const pulseMaterial = glowMaterial();
    glowPoints(pulseGeometry, pulseMaterial, network);

    // Messages between agents during a run: a comet with a fading tail
    const MAX_MESSAGES = 12;
    const TRAIL = 10;
    const TRAIL_STEP = 0.03;
    const messages = [];
    const messageGeometry = glowGeometry(MAX_MESSAGES * TRAIL);
    const messageMaterial = glowMaterial();
    glowPoints(messageGeometry, messageMaterial, network);

    // ── Section shapes, each placed further along the route ──
    const perFormation = small ? 1100 : 2600;
    const formations = [];
    SECTIONS.forEach(({ formation }, index) => {
      if (!formation) return;
      const target = new Float32Array(perFormation * 3);
      FORMATIONS[formation](perFormation, rand, target);
      const scatter = new Float32Array(perFormation * 3);
      const seed = new Float32Array(perFormation);
      for (let i = 0; i < perFormation; i += 1) {
        const theta = rand() * Math.PI * 2;
        const phi = Math.acos(2 * rand() - 1);
        const r = 4 + rand() * 8;
        scatter[i * 3] = target[i * 3] + r * Math.sin(phi) * Math.cos(theta);
        scatter[i * 3 + 1] = target[i * 3 + 1] + r * Math.sin(phi) * Math.sin(theta) * 0.7;
        scatter[i * 3 + 2] = target[i * 3 + 2] + r * Math.cos(phi);
        seed[i] = rand();
      }
      const geometry = track(new THREE.BufferGeometry());
      geometry.setAttribute('position', new THREE.BufferAttribute(scatter, 3));
      geometry.setAttribute('aTarget', new THREE.BufferAttribute(target, 3));
      geometry.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1));
      const material = transparent(
        new THREE.ShaderMaterial({
          uniforms: {
            uColor: { value: new THREE.Color() },
            uAccent: { value: new THREE.Color() },
            uOpacity: { value: 0.9 },
            uAssemble: { value: 0 },
            uSize: { value: small ? 0.085 : 0.07 },
            uTime,
            uScale,
            uFar,
          },
          vertexShader: FORMATION_VERTEX,
          fragmentShader: FORMATION_FRAGMENT,
          transparent: true,
          depthWrite: false,
        }),
      );
      const root = new THREE.Group();
      const spin = new THREE.Group();
      const points = new THREE.Points(geometry, material);
      points.frustumCulled = false;
      spin.add(points);
      const outlineMaterial = transparent(new THREE.LineBasicMaterial({ transparent: true, depthWrite: false, opacity: 0 }));
      const glassMaterial = formation === 'core' ? coreMaterial() : null;
      const outline = buildOutline(formation, outlineMaterial, glassMaterial);
      outline.geometries.forEach(track);
      spin.add(outline.group);
      root.add(spin);
      scene.add(root);
      formations.push({ index, root, spin, material, outline: outline.group, outlineMaterial, glassMaterial });
    });

    // ── Dust along the whole route ──
    const dustCount = small ? 900 : 2400;
    const dustGeometry = glowGeometry(dustCount);
    const firstZ = VIEW + 6;
    const lastZ = -(SECTIONS.length - 1) * GAP - 25;
    for (let i = 0; i < dustCount; i += 1) {
      const z = firstZ - rand() * (firstZ - lastZ);
      const f = -z / GAP;
      const a = rand() * Math.PI * 2;
      const r = 3.5 + rand() * 13;
      dustGeometry.attributes.position.array[i * 3] = pathX(f) + Math.cos(a) * r;
      dustGeometry.attributes.position.array[i * 3 + 1] = pathY(f) + Math.sin(a) * r * 0.7;
      dustGeometry.attributes.position.array[i * 3 + 2] = z;
      dustGeometry.attributes.aSize.array[i] = 0.04 + rand() * 0.1;
      dustGeometry.attributes.aAlpha.array[i] = 0.25 + rand() * 0.65;
    }
    const dustMaterial = glowMaterial();
    glowPoints(dustGeometry, dustMaterial, scene);

    // ── Speed streaks: attached to the camera, shown only while scrolling fast ──
    const streakCount = small ? 50 : 120;
    const streaks = Array.from({ length: streakCount }, () => {
      const a = rand() * Math.PI * 2;
      const r = 2.5 + rand() * 8;
      return { x: Math.cos(a) * r, y: Math.sin(a) * r * 0.7, z: -2 - rand() * 40, length: 0.6 + rand() * 1.4 };
    });
    const streakGeometry = track(new THREE.BufferGeometry());
    streakGeometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(streakCount * 6), 3));
    const streakMaterial = transparent(new THREE.LineBasicMaterial({ transparent: true, depthWrite: false, opacity: 0 }));
    const streakLines = new THREE.LineSegments(streakGeometry, streakMaterial);
    streakLines.frustumCulled = false;
    streakLines.visible = false;
    camera.add(streakLines);
    scene.add(camera);

    // ── Bloom (desktop, dark mode only) ──
    let composer = null;
    let bloomPass = null;
    if (!small && window.innerWidth >= 1024) {
      composer = new EffectComposer(renderer);
      composer.addPass(new RenderPass(scene, camera));
      bloomPass = new UnrealBloomPass(new THREE.Vector2(window.innerWidth, window.innerHeight), 0.45, 0, 0.88);
      // Keep the glow tight: the widest blur levels would spread the overlapping additive
      // glow into a grey haze over the whole background.
      bloomPass.compositeMaterial.uniforms.bloomFactors.value = [1.0, 0.6, 0.2, 0.0, 0.0];
      composer.addPass(bloomPass);
      composer.addPass(new OutputPass());
    }
    const bloomOn = () => Boolean(composer) && palette.bloom;

    // ── Theme ──
    const backgroundColor = new THREE.Color();
    const lineColor = new THREE.Color();
    const pulseColor = new THREE.Color();
    let palette = PALETTE.dark;
    let dirty = true;
    const applyTheme = () => {
      palette = document.documentElement.classList.contains('dark') ? PALETTE.dark : PALETTE.light;
      scene.fog.color.setHex(palette.bg);
      lineMaterial.color.setHex(palette.line);
      lineColor.setHex(palette.line);
      pulseColor.setHex(palette.pulse);
      streakMaterial.color.setHex(palette.pulse);
      cageMaterial.color.setHex(palette.rim);
      ringMaterial.color.setHex(palette.ring);
      nodeMaterial.uniforms.uColor.value.setHex(palette.node);
      haloMaterial.uniforms.uColor.value.setHex(palette.hub);
      pulseMaterial.uniforms.uColor.value.setHex(palette.pulse);
      messageMaterial.uniforms.uColor.value.setHex(palette.pulse);
      dustMaterial.uniforms.uColor.value.setHex(palette.dust);
      glassMaterials.forEach((material) => {
        material.uniforms.uColor.value.setHex(palette.hub);
        material.uniforms.uRim.value.setHex(palette.rim);
      });
      formations.forEach(({ material, outlineMaterial }) => {
        material.uniforms.uColor.value.setHex(palette.particle);
        material.uniforms.uAccent.value.setHex(palette.accent);
        outlineMaterial.color.setHex(palette.rim);
      });
      // Bloom needs an opaque canvas, painted in the page background colour. This goes through
      // scene.background, not setClearColor: a clear colour is converted for the screen when
      // set, so clearing the bloom's linear render target with it comes out grey.
      if (bloomOn()) scene.background = backgroundColor.setHex(palette.bg);
      else scene.background = null;
      transparentMaterials.forEach((m) => {
        m.blending = palette.additive ? THREE.AdditiveBlending : THREE.NormalBlending;
        m.needsUpdate = true;
      });
      dirty = true;
    };
    applyTheme();
    const themeObserver = new MutationObserver(applyTheme);
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });

    // ── Layout ──
    let width = 1;
    let height = 1;
    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      const wide = width >= 1024;
      renderer.setSize(width, height, false);
      uScale.value = (height * pixelRatio) / 2;
      camera.aspect = width / height;
      // Centre the scene on the content, not the window: shift the view right by half the sidebar
      if (wide) camera.setViewOffset(width, height, -SIDEBAR / 2, 0, width, height);
      else camera.clearViewOffset();
      camera.updateProjectionMatrix();
      if (composer) {
        composer.setPixelRatio(pixelRatio);
        composer.setSize(width, height);
      }
      // On narrower desktops (1024–1440) pull the network in and shrink it so the hub labels
      // stay on screen beside the sidebar
      const room = wide ? THREE.MathUtils.clamp((width - 1024) / (1440 - 1024), 0, 1) : 0;
      networkRoot.position.set(wide ? THREE.MathUtils.lerp(2.7, 3.6, room) : 0, 1.6, 0);
      networkRoot.scale.setScalar(wide ? THREE.MathUtils.lerp(0.86, 1, room) : 0.85);
      formations.forEach(({ index, root }) => {
        root.position.set(pathX(index) + (wide ? 3.4 : 0), pathY(index) + (wide ? -0.2 : 0.4), -index * GAP);
        root.scale.setScalar(wide ? 1.3 : 0.8);
      });
      dirty = true;
    };
    resize();
    window.addEventListener('resize', resize);

    // ── Scroll → depth ──
    let targetF = scrollDepth();
    let camF = reduceMotion ? Math.round(targetF) : targetF;
    const onScroll = () => {
      targetF = scrollDepth();
      dirty = true;
    };
    window.addEventListener('scroll', onScroll, { passive: true });

    // ── Pointer: parallax, hub hover and click ──
    const pointer = { x: 0, y: 0 };
    const smoothPointer = { x: 0, y: 0 };
    const hubScreen = HUBS.map(() => ({ x: -1e4, y: -1e4, visible: false }));
    let networkFade = 1;
    let hoveredHub = -1;
    const hubAt = (x, y) => {
      if (networkFade < 0.5) return -1;
      let best = -1;
      let bestDistance = 30; // px
      hubScreen.forEach((s, i) => {
        if (!s.visible) return;
        const d = Math.hypot(s.x - x, s.y - y);
        if (d < bestDistance) {
          bestDistance = d;
          best = i;
        }
      });
      return best;
    };
    const overUi = (e) => e.target.closest && e.target.closest('a, button, input, [role="dialog"], aside, header');
    const onPointerMove = (e) => {
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
      if (e.pointerType === 'mouse') {
        const hub = overUi(e) ? -1 : hubAt(e.clientX, e.clientY);
        if (hub !== hoveredHub) {
          hoveredHub = hub;
          document.documentElement.style.cursor = hub >= 0 ? 'pointer' : '';
        }
      }
      dirty = true;
    };
    const onClick = (e) => {
      if (overUi(e)) return;
      const hub = hubAt(e.clientX, e.clientY);
      if (hub >= 0) emit(AGENT_RUN, { from: HUBS[hub] });
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('click', onClick);

    // ── Agent steps → comets between agents ──
    const onStep = (e) => {
      const { from, to } = e.detail || {};
      const toIndex = HUBS.indexOf(to);
      if (toIndex < 0) return;
      const fromIndex = HUBS.indexOf(from);
      if (fromIndex < 0 || fromIndex === toIndex || reduceMotion) {
        flashes[toIndex] = 1;
      } else {
        if (messages.length >= MAX_MESSAGES) messages.shift();
        messages.push({ from: fromIndex, to: toIndex, t: 0, arrived: false });
        arcBetween(fromIndex, toIndex).glow = 1;
      }
      dirty = true;
    };
    window.addEventListener(AGENT_STEP, onStep);

    // ── Per-frame updates ──
    const tmp = new THREE.Vector3();
    const updateNetwork = (dt) => {
      const pos = pulseGeometry.attributes.position.array;
      pulses.forEach((p, i) => {
        p.t += p.speed * dt;
        if (p.t >= 1) {
          p.t = 0;
          p.edge = Math.floor(rand() * edges.length);
        }
        const [a, b] = edges[p.edge];
        tmp.lerpVectors(nodes[a], nodes[b], p.t).toArray(pos, i * 3);
      });
      pulseGeometry.attributes.position.needsUpdate = true;

      const mPos = messageGeometry.attributes.position.array;
      const mSize = messageGeometry.attributes.aSize.array;
      const mAlpha = messageGeometry.attributes.aAlpha.array;
      mAlpha.fill(0);
      for (let i = messages.length - 1; i >= 0; i -= 1) {
        const m = messages[i];
        m.t += dt * 0.9;
        if (!m.arrived && m.t >= 1) {
          m.arrived = true;
          flashes[m.to] = 1;
        }
        if (m.t < 1) arcBetween(m.from, m.to).glow = 1;
        if (m.t - TRAIL * TRAIL_STEP > 1) messages.splice(i, 1);
      }
      // Hovering a hub lights its own links and dims the rest a little
      Object.entries(arcs).forEach(([key, arc]) => {
        arc.glow = Math.max(0, arc.glow - dt * 0.9);
        const [a, b] = key.split('-').map(Number);
        const linked = hoveredHub === a || hoveredHub === b;
        const glow = linked ? Math.max(arc.glow, 0.6) : arc.glow;
        const dim = hoveredHub >= 0 && !linked ? 0.55 : 1;
        arc.material.color.copy(lineColor).lerp(pulseColor, glow);
        arc.material.opacity = (palette.arcOpacity + glow * 0.55) * networkFade * dim;
      });
      messages.forEach((m, i) => {
        for (let k = 0; k < TRAIL; k += 1) {
          const tk = m.t - k * TRAIL_STEP;
          const slot = i * TRAIL + k;
          if (tk < 0 || tk > 1) continue;
          pointOnArc(m.from, m.to, tk, tmp).toArray(mPos, slot * 3);
          const fade = 1 - k / TRAIL;
          mSize[slot] = 0.12 + 0.48 * fade;
          mAlpha[slot] = fade ** 1.6;
        }
      });
      messageGeometry.attributes.position.needsUpdate = true;
      messageGeometry.attributes.aSize.needsUpdate = true;
      messageGeometry.attributes.aAlpha.needsUpdate = true;

      const hSize = haloGeometry.attributes.aSize.array;
      const hAlpha = haloGeometry.attributes.aAlpha.array;
      cores.forEach(({ group, material, cage, ring }, i) => {
        const f = flashes[i];
        const scale = THREE.MathUtils.lerp(group.scale.x, hoveredHub === i ? 1.18 : 1, Math.min(1, dt * 10));
        group.scale.setScalar(scale);
        material.uniforms.uFlash.value = f;
        material.uniforms.uOpacity.value = networkFade;
        cage.rotation.y += dt * 0.4;
        ring.rotation.x += dt * (0.5 + i * 0.07);
        ring.scale.setScalar(1 + f * 0.8);
        hSize[i] = 1.6 + f * 2.4;
        hAlpha[i] = 0.22 + f * 0.6;
      });
      haloGeometry.attributes.aSize.needsUpdate = true;
      haloGeometry.attributes.aAlpha.needsUpdate = true;
    };

    const updateLabels = () => {
      HUBS.forEach((_, i) => {
        tmp.copy(nodes[i]).applyMatrix4(network.matrixWorld).project(camera);
        const visible = tmp.z < 1 && networkFade > 0.05;
        const x = (tmp.x * 0.5 + 0.5) * width;
        const y = (-tmp.y * 0.5 + 0.5) * height;
        hubScreen[i] = { x, y, visible };
        const el = labelRefs.current[i];
        if (!el) return;
        el.style.transform = `translate3d(${x + 16}px, ${y - 9}px, 0)`;
        el.style.opacity = visible ? String(networkFade) : '0';
        el.classList.toggle('is-active', flashes[i] > 0.25 || hoveredHub === i);
      });
    };

    let lastCaption = -1;
    let lastDepth = '';
    const updateReadouts = () => {
      const index = Math.min(SECTIONS.length - 1, Math.max(0, Math.round(camF)));
      if (index !== lastCaption) {
        const el = document.getElementById(STAGE_ID);
        if (el) {
          lastCaption = index;
          el.textContent = SECTIONS[index].caption;
        }
      }
      const depth = camF * GAP;
      const text = depth < 0.05 ? 'z 0.0' : `z −${depth.toFixed(1)}`;
      if (text !== lastDepth) {
        lastDepth = text;
        const el = document.getElementById(DEPTH_ID);
        if (el) el.textContent = text;
      }
    };

    const clock = new THREE.Clock();
    let frame = 0;
    let warp = 0;
    const tick = () => {
      frame = requestAnimationFrame(tick);
      const dt = Math.min(clock.getDelta(), 0.05);
      if (document.hidden) return;

      const previousF = camF;
      if (reduceMotion) {
        camF = Math.round(targetF);
      } else {
        camF += (targetF - camF) * Math.min(1, dt * 3.2);
        if (Math.abs(targetF - camF) < 0.0005) camF = targetF;
        uTime.value += dt;
      }
      const speed = dt > 0 ? Math.abs(camF - previousF) / dt : 0;
      warp += (Math.min(speed, 2) - warp) * Math.min(1, dt * 6);

      let flashing = false;
      for (let i = 0; i < flashes.length; i += 1) {
        if (flashes[i] > 0) {
          flashes[i] = Math.max(0, flashes[i] - dt * 1.4);
          flashing = true;
        }
      }
      // With reduced motion, draw only when something changed
      if (reduceMotion && !dirty && !flashing && camF === previousF) return;
      dirty = false;

      // Camera: on the route, nudged by the pointer, banking into the curve
      if (!reduceMotion) {
        smoothPointer.x += (pointer.x - smoothPointer.x) * 0.05;
        smoothPointer.y += (pointer.y - smoothPointer.y) * 0.05;
      }
      const cz = VIEW - camF * GAP;
      camera.position.set(pathX(camF) + smoothPointer.x * 0.6, pathY(camF) - smoothPointer.y * 0.4, cz);
      camera.lookAt(pathX(camF + 0.2), pathY(camF + 0.2), cz - VIEW);
      camera.rotateZ((pathX(camF + 0.1) - pathX(camF)) * -0.25);
      camera.fov = 55 + warp * 7;
      camera.updateProjectionMatrix();

      // Network: fades as the camera flies past it
      networkFade = 1 - smoothstep(0.15, 0.7, camF);
      networkRoot.visible = networkFade > 0.01;
      if (networkRoot.visible) {
        network.rotation.y = uTime.value * 0.06 + smoothPointer.x * 0.35;
        network.rotation.x += (smoothPointer.y * 0.22 - network.rotation.x) * 0.05;
        updateNetwork(reduceMotion ? 0 : dt);
        lineMaterial.opacity = palette.lineOpacity * networkFade;
        cageMaterial.opacity = 0.5 * networkFade;
        ringMaterial.opacity = 0.45 * networkFade;
        nodeMaterial.uniforms.uOpacity.value = networkFade;
        haloMaterial.uniforms.uOpacity.value = networkFade;
        pulseMaterial.uniforms.uOpacity.value = networkFade;
        messageMaterial.uniforms.uOpacity.value = networkFade;
      }

      // Shapes: assembled at their own section, scattered before and after it
      formations.forEach(({ index, spin, material, outline, outlineMaterial, glassMaterial }) => {
        const assembled = 1 - smoothstep(0, 0.85, Math.abs(camF - index));
        material.uniforms.uAssemble.value = assembled;
        outline.visible = assembled > 0.01;
        outlineMaterial.opacity = assembled * assembled * palette.outlineOpacity;
        if (glassMaterial) glassMaterial.uniforms.uOpacity.value = assembled * assembled * 0.45; // sits behind the contact text
        spin.rotation.y = uTime.value * 0.12 + index + smoothPointer.x * 0.3;
        spin.rotation.x = smoothPointer.y * 0.15;
      });

      dustMaterial.uniforms.uOpacity.value = palette.dustOpacity + Math.min(warp * 0.35, 0.4);

      // Streaks rush past at the camera's own speed, in whichever direction it is flying
      streakLines.visible = !reduceMotion && warp > 0.03;
      if (streakLines.visible) {
        const flow = ((camF - previousF) / Math.max(dt, 1e-3)) * GAP; // world units per second
        const pos = streakGeometry.attributes.position.array;
        streaks.forEach((s, i) => {
          s.z += flow * dt;
          if (s.z > -1.5) s.z -= 40;
          if (s.z < -42) s.z += 40;
          const tail = s.length * (1 + warp * 4);
          pos[i * 6] = s.x;
          pos[i * 6 + 1] = s.y;
          pos[i * 6 + 2] = s.z;
          pos[i * 6 + 3] = s.x;
          pos[i * 6 + 4] = s.y;
          pos[i * 6 + 5] = s.z - tail;
        });
        streakGeometry.attributes.position.needsUpdate = true;
        streakMaterial.opacity = Math.min(warp * 0.45, 0.5);
      }

      if (bloomOn()) composer.render(dt);
      else renderer.render(scene, camera);
      updateLabels();
      updateReadouts();
    };
    tick();

    return () => {
      cancelAnimationFrame(frame);
      themeObserver.disconnect();
      window.removeEventListener('resize', resize);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('click', onClick);
      window.removeEventListener(AGENT_STEP, onStep);
      document.documentElement.style.cursor = '';
      disposables.forEach((d) => d.dispose());
      if (composer) {
        bloomPass.dispose();
        composer.dispose();
      }
      renderer.dispose();
    };
  }, []);

  return (
    <>
      <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 h-full w-full animate-scene-in" />
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 hidden overflow-hidden md:block">
        {HUBS.map((name, i) => (
          <span
            key={name}
            ref={(el) => {
              labelRefs.current[i] = el;
            }}
            className="hub-label absolute left-0 top-0 whitespace-nowrap rounded border border-teal-600/30 bg-white/70 px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-teal-800 opacity-0 transition-colors dark:border-teal-400/20 dark:bg-zinc-950/60 dark:text-teal-300"
          >
            {name}
          </span>
        ))}
      </div>
    </>
  );
}
