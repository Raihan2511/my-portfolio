import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { AGENT_RUN, AGENT_STEP, HUBS, emit } from '../lib/events';

// One fixed three.js scene behind the whole page.
//
// • Hero: an "agent network" — hub nodes (the agents in HUBS) and ordinary nodes linked to
//   their nearest neighbours, with message pulses travelling along the links. Clicking a hub
//   starts the simulated agent run; AGENT_STEP events fly messages between hubs.
// • Every other section: the network fades out and a particle cloud morphs into a shape for
//   that section (see SECTIONS), with a small caption naming it.
//
// Plain three.js and DOM writes through refs — no React state — so animation never
// re-renders the page. Pauses while the tab is hidden, snaps without animating for visitors
// who prefer reduced motion, and re-colours itself when the light/dark theme changes.

const SECTIONS = [
  { id: 'top', formation: 'cloud', caption: '' },
  { id: 'experience', formation: 'layers', caption: 'layers — the production stack' },
  { id: 'projects', formation: 'chain', caption: 'chain — proof of work' },
  { id: 'skills', formation: 'sphere', caption: 'sphere — the toolkit' },
  { id: 'education', formation: 'helix', caption: 'helix — the foundations' },
  { id: 'contact', formation: 'core', caption: 'core — let’s connect' },
];

const PALETTE = {
  dark: { node: 0x5eead4, hub: 0x2dd4bf, halo: 0x14b8a6, pulse: 0xccfbf1, line: 0x2dd4bf, lineOpacity: 0.16, particle: 0x5eead4, particleOpacity: 0.7, blending: THREE.AdditiveBlending },
  light: { node: 0x0f766e, hub: 0x0d9488, halo: 0x14b8a6, pulse: 0x0f766e, line: 0x0f766e, lineOpacity: 0.22, particle: 0x0d9488, particleOpacity: 0.55, blending: THREE.NormalBlending },
};

// Deterministic pseudo-random numbers, so the shapes are the same on every visit.
function seededRandom(seed) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function dotTexture() {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.35, 'rgba(255,255,255,0.85)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

// ── The hero network ───────────────────────────────────────────────────────────────────────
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
    const k = i < HUBS.length ? 6 : 3;
    nodes
      .map((q, j) => ({ j, d: p.distanceToSquared(q) }))
      .filter(({ j }) => j !== i)
      .sort((a, b) => a.d - b.d)
      .slice(0, k)
      .forEach(({ j }) => {
        const key = i < j ? `${i}-${j}` : `${j}-${i}`;
        if (!seen.has(key)) {
          seen.add(key);
          edges.push([i, j]);
        }
      });
  });
  for (let i = 0; i < HUBS.length; i += 1) edges.push([i, (i + 1) % HUBS.length]);
  return { nodes, edges };
}

// ── Particle formations, one per section ──────────────────────────────────────────────────
const FORMATIONS = {
  // Loose dust around the hero network
  cloud(n, rand, out) {
    for (let i = 0; i < n; i += 1) {
      const r = 7 + rand() * 9;
      const theta = rand() * Math.PI * 2;
      const phi = Math.acos(2 * rand() - 1);
      out[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      out[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta) * 0.6;
      out[i * 3 + 2] = r * Math.cos(phi) * 0.6 - 4;
    }
  },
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
    const corners = [
      [0, 0], [0, 1], [0, 2], [0, 3], [1, 0], [1, 1], [1, 2], [1, 3], [2, 0], [2, 1], [2, 2], [2, 3],
    ];
    for (let i = 0; i < n; i += 1) {
      const b = Math.floor(rand() * 5);
      const cx = (b - 2) * 2.5;
      const cy = (b - 2) * 0.45;
      if (rand() < 0.86) {
        // a point on one of the cube's 12 edges
        const [axis, k] = corners[Math.floor(rand() * 12)];
        const s = 0.7;
        const p = [((k & 1) ? 1 : -1) * s, ((k & 2) ? 1 : -1) * s, 0];
        const t = (rand() * 2 - 1) * s;
        const v = axis === 0 ? [t, p[0], p[1]] : axis === 1 ? [p[0], t, p[1]] : [p[0], p[1], t];
        out[i * 3] = cx + v[0];
        out[i * 3 + 1] = cy + v[1];
        out[i * 3 + 2] = v[2];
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
        const strand = i % 2;
        const t = rand();
        const a = t * Math.PI * 4 + strand * Math.PI;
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

export default function Scene() {
  const canvasRef = useRef(null);
  const labelRefs = useRef([]);
  const captionRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
    } catch {
      return undefined; // No WebGL: the page still works, just without the scene.
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
    renderer.setClearColor(0x000000, 0);

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const small = window.innerWidth < 768;
    const rand = seededRandom(42);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 100);
    camera.position.set(0, 0, 14);
    const texture = dotTexture();
    const disposables = [texture];
    const track = (x) => {
      disposables.push(x);
      return x;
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
    const lineMaterial = track(new THREE.LineBasicMaterial({ transparent: true, depthWrite: false }));
    network.add(new THREE.LineSegments(lineGeometry, lineMaterial));

    const pointsOf = (list) => {
      const g = track(new THREE.BufferGeometry());
      g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(list.flatMap((v) => v.toArray())), 3));
      return g;
    };
    const nodeMaterial = track(new THREE.PointsMaterial({ size: 0.22, map: texture, transparent: true, depthWrite: false }));
    const hubMaterial = track(new THREE.PointsMaterial({ size: 0.62, map: texture, transparent: true, depthWrite: false }));
    network.add(new THREE.Points(pointsOf(nodes.slice(HUBS.length)), nodeMaterial));
    const hubPoints = new THREE.Points(pointsOf(nodes.slice(0, HUBS.length)), hubMaterial);
    network.add(hubPoints);

    // One halo per hub, so a hub can flash when a message reaches it
    const flashes = HUBS.map(() => 0);
    const haloMaterials = HUBS.map((_, i) => {
      const m = track(new THREE.PointsMaterial({ size: 1.9, map: texture, transparent: true, depthWrite: false }));
      network.add(new THREE.Points(pointsOf([nodes[i]]), m));
      return m;
    });

    // Ambient pulses along links, biased toward links that touch a hub
    const hubEdges = edges.map((e, i) => (e[0] < HUBS.length || e[1] < HUBS.length ? i : -1)).filter((i) => i >= 0);
    const pickEdge = () => (rand() < 0.65 ? hubEdges[Math.floor(rand() * hubEdges.length)] : Math.floor(rand() * edges.length));
    const pulseCount = small ? 18 : 34;
    const pulses = Array.from({ length: pulseCount }, () => ({ edge: pickEdge(), t: rand(), speed: 0.25 + rand() * 0.45, dir: rand() < 0.5 ? 1 : -1 }));
    const pulsePositions = new Float32Array(pulseCount * 3);
    const pulseGeometry = track(new THREE.BufferGeometry());
    pulseGeometry.setAttribute('position', new THREE.BufferAttribute(pulsePositions, 3));
    const pulseMaterial = track(new THREE.PointsMaterial({ size: 0.34, map: texture, transparent: true, depthWrite: false }));
    network.add(new THREE.Points(pulseGeometry, pulseMaterial));

    // Messages between hubs during an agent run
    const MAX_MESSAGES = 18;
    const messages = [];
    const messagePositions = new Float32Array(MAX_MESSAGES * 3).fill(9999);
    const messageGeometry = track(new THREE.BufferGeometry());
    messageGeometry.setAttribute('position', new THREE.BufferAttribute(messagePositions, 3));
    const messageMaterial = track(new THREE.PointsMaterial({ size: 0.55, map: texture, transparent: true, depthWrite: false }));
    network.add(new THREE.Points(messageGeometry, messageMaterial));

    // ── Section particles ──
    const particleCount = small ? 900 : 1700;
    const formationRoot = new THREE.Group();
    const formation = new THREE.Group();
    formationRoot.add(formation);
    scene.add(formationRoot);
    const targets = {};
    Object.entries(FORMATIONS).forEach(([name, build]) => {
      targets[name] = new Float32Array(particleCount * 3);
      build(particleCount, rand, targets[name]);
    });
    const particlePositions = Float32Array.from(targets.cloud);
    const particleSpeed = Float32Array.from({ length: particleCount }, () => 1.2 + rand() * 2.4);
    const particleGeometry = track(new THREE.BufferGeometry());
    particleGeometry.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));
    const particleMaterial = track(new THREE.PointsMaterial({ size: small ? 0.075 : 0.065, map: texture, transparent: true, depthWrite: false }));
    formation.add(new THREE.Points(particleGeometry, particleMaterial));

    // ── Theme ──
    let palette = PALETTE.dark;
    const networkMaterials = [lineMaterial, nodeMaterial, hubMaterial, pulseMaterial, messageMaterial, ...haloMaterials];
    const allMaterials = [...networkMaterials, particleMaterial];
    const applyTheme = () => {
      palette = document.documentElement.classList.contains('dark') ? PALETTE.dark : PALETTE.light;
      lineMaterial.color.setHex(palette.line);
      nodeMaterial.color.setHex(palette.node);
      hubMaterial.color.setHex(palette.hub);
      haloMaterials.forEach((m) => m.color.setHex(palette.halo));
      pulseMaterial.color.setHex(palette.pulse);
      messageMaterial.color.setHex(palette.pulse);
      particleMaterial.color.setHex(palette.particle);
      allMaterials.forEach((m) => {
        m.blending = palette.blending;
        m.needsUpdate = true;
      });
      dirty = true;
    };
    let dirty = true;
    applyTheme();
    const themeObserver = new MutationObserver(applyTheme);
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });

    // ── Layout ──
    let width = 1;
    let height = 1;
    let wide = false;
    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      wide = width >= 1024;
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      networkRoot.position.set(wide ? 4.2 : 0, wide ? 0.9 : 1.6, 0);
      networkRoot.scale.setScalar(wide ? 1 : 0.85);
      formationRoot.position.set(wide ? 3.2 : 0, wide ? -0.3 : 0.5, 0);
      formationRoot.scale.setScalar(wide ? 1.3 : 0.8);
      dirty = true;
    };
    resize();
    window.addEventListener('resize', resize);

    // ── Which section is on screen ──
    let sectionIndex = 0;
    const updateSection = () => {
      const line = window.innerHeight * 0.5;
      let index = 0;
      SECTIONS.forEach(({ id }, i) => {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= line) index = i;
      });
      if (index !== sectionIndex) {
        sectionIndex = index;
        const caption = captionRef.current;
        if (caption) {
          caption.textContent = SECTIONS[index].caption;
          caption.style.opacity = SECTIONS[index].caption ? '1' : '0';
        }
      }
      dirty = true;
    };
    updateSection();
    window.addEventListener('scroll', updateSection, { passive: true });

    // ── Pointer: tilt, hub hover and click ──
    const pointer = { x: 0, y: 0 };
    const ndc = new THREE.Vector2();
    const raycaster = new THREE.Raycaster();
    raycaster.params.Points.threshold = 0.45;
    let hoveredHub = -1;
    let networkFade = 1;
    const hubAt = (e) => {
      if (networkFade < 0.5) return -1;
      ndc.set((e.clientX / width) * 2 - 1, -(e.clientY / height) * 2 + 1);
      raycaster.setFromCamera(ndc, camera);
      const hit = raycaster.intersectObject(hubPoints)[0];
      return hit ? hit.index : -1;
    };
    const onPointerMove = (e) => {
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
      if (e.pointerType === 'mouse') {
        const overUi = e.target.closest && e.target.closest('a, button, input, [role="dialog"]');
        const hub = overUi ? -1 : hubAt(e);
        if (hub !== hoveredHub) {
          hoveredHub = hub;
          document.documentElement.style.cursor = hub >= 0 ? 'pointer' : '';
        }
      }
      dirty = true;
    };
    const onClick = (e) => {
      if (e.target.closest && e.target.closest('a, button, input, [role="dialog"]')) return;
      const hub = hubAt(e);
      if (hub >= 0) emit(AGENT_RUN, { from: HUBS[hub] });
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('click', onClick);

    // ── Agent steps → messages between hubs ──
    const onStep = (e) => {
      const { from, to } = e.detail || {};
      const toIndex = HUBS.indexOf(to);
      if (toIndex < 0) return;
      const fromIndex = HUBS.indexOf(from);
      if (fromIndex < 0 || reduceMotion) {
        flashes[toIndex] = 1;
      } else {
        for (let k = 0; k < 3; k += 1) {
          if (messages.length >= MAX_MESSAGES) messages.shift();
          messages.push({ from: fromIndex, to: toIndex, t: -k * 0.12, speed: 1.6 });
        }
      }
      dirty = true;
    };
    window.addEventListener(AGENT_STEP, onStep);

    // ── Per-frame updates ──
    const hubWorld = new THREE.Vector3();
    const updateLabels = () => {
      HUBS.forEach((_, i) => {
        const el = labelRefs.current[i];
        if (!el) return;
        hubWorld.copy(nodes[i]).applyMatrix4(network.matrixWorld).project(camera);
        const x = (hubWorld.x * 0.5 + 0.5) * width;
        const y = (-hubWorld.y * 0.5 + 0.5) * height;
        el.style.transform = `translate3d(${x + 12}px, ${y - 9}px, 0)`;
        el.style.opacity = hubWorld.z < 1 ? String(networkFade) : '0';
        el.classList.toggle('is-active', flashes[i] > 0.25 || hoveredHub === i);
      });
    };

    const updatePulses = (dt) => {
      pulses.forEach((p, i) => {
        p.t += p.speed * dt;
        if (p.t >= 1) {
          p.t = 0;
          p.edge = pickEdge();
          p.dir = rand() < 0.5 ? 1 : -1;
        }
        const [a, b] = edges[p.edge];
        const from = p.dir === 1 ? nodes[a] : nodes[b];
        const to = p.dir === 1 ? nodes[b] : nodes[a];
        pulsePositions[i * 3] = from.x + (to.x - from.x) * p.t;
        pulsePositions[i * 3 + 1] = from.y + (to.y - from.y) * p.t;
        pulsePositions[i * 3 + 2] = from.z + (to.z - from.z) * p.t;
      });
      pulseGeometry.attributes.position.needsUpdate = true;

      for (let i = messages.length - 1; i >= 0; i -= 1) {
        const m = messages[i];
        m.t += m.speed * dt;
        if (m.t >= 1) {
          flashes[m.to] = 1;
          messages.splice(i, 1);
        }
      }
      messagePositions.fill(9999);
      messages.forEach((m, i) => {
        const t = Math.max(0, m.t);
        const a = nodes[m.from];
        const b = nodes[m.to];
        const lift = Math.sin(t * Math.PI) * 0.8; // arc between hubs
        messagePositions[i * 3] = a.x + (b.x - a.x) * t;
        messagePositions[i * 3 + 1] = a.y + (b.y - a.y) * t + lift;
        messagePositions[i * 3 + 2] = a.z + (b.z - a.z) * t + lift * 0.5;
      });
      messageGeometry.attributes.position.needsUpdate = true;
    };

    const morph = (dt) => {
      const target = targets[SECTIONS[sectionIndex].formation];
      const instant = reduceMotion;
      let moving = false;
      for (let i = 0; i < particleCount; i += 1) {
        const k = instant ? 1 : Math.min(1, dt * particleSpeed[i]);
        for (let c = 0; c < 3; c += 1) {
          const j = i * 3 + c;
          const d = target[j] - particlePositions[j];
          if (d > 0.001 || d < -0.001) moving = true;
          particlePositions[j] += d * k;
        }
      }
      if (moving) particleGeometry.attributes.position.needsUpdate = true;
      return moving;
    };

    const clock = new THREE.Clock();
    let frame = 0;
    const tick = () => {
      frame = requestAnimationFrame(tick);
      const dt = Math.min(clock.getDelta(), 0.05);
      if (document.hidden) return;
      const elapsed = clock.elapsedTime;

      const inHero = sectionIndex === 0;
      const fadeTarget = inHero ? 1 : 0;
      networkFade = reduceMotion ? fadeTarget : networkFade + (fadeTarget - networkFade) * Math.min(1, dt * 4);
      networkRoot.visible = networkFade > 0.01;

      let moving = morph(dt);
      for (let i = 0; i < flashes.length; i += 1) {
        if (flashes[i] > 0) {
          flashes[i] = Math.max(0, flashes[i] - dt * 1.4);
          moving = true;
        }
      }
      if (messages.length) moving = true;

      if (reduceMotion && !dirty && !moving) return; // still frame until something changes
      dirty = false;

      if (!reduceMotion) {
        network.rotation.y = elapsed * 0.06 + pointer.x * 0.35;
        network.rotation.x += (pointer.y * 0.22 - network.rotation.x) * 0.05;
        formation.rotation.y = elapsed * 0.12 + pointer.x * 0.3;
        formation.rotation.x += (pointer.y * 0.15 - formation.rotation.x) * 0.05;
        updatePulses(dt);
      } else {
        updatePulses(0);
      }

      lineMaterial.opacity = palette.lineOpacity * networkFade;
      nodeMaterial.opacity = networkFade;
      hubMaterial.opacity = networkFade;
      pulseMaterial.opacity = networkFade;
      messageMaterial.opacity = networkFade;
      haloMaterials.forEach((m, i) => {
        m.opacity = (0.18 + flashes[i] * 0.55) * networkFade;
        m.size = 1.9 + flashes[i] * 2.4;
      });
      // Dim the particles behind the hero text and section content
      particleMaterial.opacity = palette.particleOpacity * (inHero ? 0.45 : wide ? 0.85 : 0.4);

      renderer.render(scene, camera);
      updateLabels();
    };
    tick();

    return () => {
      cancelAnimationFrame(frame);
      themeObserver.disconnect();
      window.removeEventListener('resize', resize);
      window.removeEventListener('scroll', updateSection);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('click', onClick);
      window.removeEventListener(AGENT_STEP, onStep);
      document.documentElement.style.cursor = '';
      disposables.forEach((d) => d.dispose());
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
      <p
        ref={captionRef}
        aria-hidden="true"
        className="pointer-events-none fixed bottom-6 right-8 -z-10 hidden font-mono text-[11px] uppercase tracking-[0.2em] text-teal-700/80 opacity-0 transition-opacity duration-700 lg:block dark:text-teal-300/70"
      />
    </>
  );
}
