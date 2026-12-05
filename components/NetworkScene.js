import { useEffect, useRef } from 'react';
import * as THREE from 'three';

// The hero's 3D "agent network": hub nodes (agents) and ordinary nodes linked to their
// nearest neighbours, with message pulses travelling along the links. Plain three.js —
// no React state, so the animation loop never re-renders the page.
//
// Behaviour: tilts toward the pointer, recedes as the hero scrolls away, pauses when the
// hero is off-screen or the tab is hidden, renders a single still frame when the visitor
// prefers reduced motion, and re-colours itself when the light/dark theme changes.

const HUBS = ['planner', 'retriever', 'voice', 'tools', 'memory', 'evaluator'];

const PALETTE = {
  dark: { node: 0x5eead4, hub: 0x2dd4bf, halo: 0x14b8a6, pulse: 0xccfbf1, line: 0x2dd4bf, lineOpacity: 0.16, star: 0x94a3b8, blending: THREE.AdditiveBlending },
  light: { node: 0x0f766e, hub: 0x0d9488, halo: 0x14b8a6, pulse: 0x0f766e, line: 0x0f766e, lineOpacity: 0.22, star: 0x94a3b8, blending: THREE.NormalBlending },
};

// Deterministic pseudo-random numbers, so the network has the same shape on every visit.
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

function buildNetwork(count) {
  const rand = seededRandom(42);
  const nodes = [];

  // Hubs sit on a tilted ring so they stay readable; other nodes fill a flattened cloud.
  HUBS.forEach((_, i) => {
    const a = (i / HUBS.length) * Math.PI * 2 + 0.4;
    nodes.push(new THREE.Vector3(Math.cos(a) * 4.2, Math.sin(a) * 2.6, Math.sin(a * 2) * 1.6));
  });
  while (nodes.length < count) {
    const r = 1.5 + rand() * 5.5;
    const theta = rand() * Math.PI * 2;
    const phi = Math.acos(2 * rand() - 1);
    nodes.push(
      new THREE.Vector3(
        r * Math.sin(phi) * Math.cos(theta) * 1.25,
        r * Math.sin(phi) * Math.sin(theta) * 0.75,
        r * Math.cos(phi) * 0.8,
      ),
    );
  }

  // Link every node to its nearest neighbours; hubs get more links.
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
  // Connect the hubs to each other so the "agents" visibly talk.
  for (let i = 0; i < HUBS.length; i += 1) edges.push([i, (i + 1) % HUBS.length]);

  return { nodes, edges, rand };
}

export default function NetworkScene() {
  const wrapRef = useRef(null);
  const canvasRef = useRef(null);
  const labelRefs = useRef([]);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return undefined;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
    } catch {
      return undefined; // No WebGL: the hero's CSS background still shows.
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const small = window.innerWidth < 768;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 100);
    camera.position.set(0, 0, 14);

    const root = new THREE.Group(); // positioned per breakpoint
    const network = new THREE.Group(); // rotated by time and pointer
    root.add(network);
    scene.add(root);

    const { nodes, edges, rand } = buildNetwork(small ? 48 : 86);
    const texture = dotTexture();

    // Links
    const linePositions = new Float32Array(edges.length * 6);
    edges.forEach(([a, b], i) => {
      nodes[a].toArray(linePositions, i * 6);
      nodes[b].toArray(linePositions, i * 6 + 3);
    });
    const lineGeometry = new THREE.BufferGeometry();
    lineGeometry.setAttribute('position', new THREE.BufferAttribute(linePositions, 3));
    const lineMaterial = new THREE.LineBasicMaterial({ transparent: true, depthWrite: false });
    network.add(new THREE.LineSegments(lineGeometry, lineMaterial));

    // Nodes, hubs and hub halos
    const pointsOf = (list) => {
      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(list.flatMap((v) => v.toArray())), 3));
      return geometry;
    };
    const nodeGeometry = pointsOf(nodes.slice(HUBS.length));
    const hubGeometry = pointsOf(nodes.slice(0, HUBS.length));
    const nodeMaterial = new THREE.PointsMaterial({ size: 0.22, map: texture, transparent: true, depthWrite: false });
    const hubMaterial = new THREE.PointsMaterial({ size: 0.62, map: texture, transparent: true, depthWrite: false });
    const haloMaterial = new THREE.PointsMaterial({ size: 1.9, map: texture, transparent: true, opacity: 0.18, depthWrite: false });
    network.add(new THREE.Points(nodeGeometry, nodeMaterial));
    network.add(new THREE.Points(hubGeometry, haloMaterial));
    network.add(new THREE.Points(hubGeometry, hubMaterial));

    // Message pulses travelling along links, biased toward links that touch a hub.
    const hubEdges = edges.map((e, i) => (e[0] < HUBS.length || e[1] < HUBS.length ? i : -1)).filter((i) => i >= 0);
    const pickEdge = () => (rand() < 0.65 ? hubEdges[Math.floor(rand() * hubEdges.length)] : Math.floor(rand() * edges.length));
    const pulseCount = small ? 18 : 34;
    const pulses = Array.from({ length: pulseCount }, () => ({ edge: pickEdge(), t: rand(), speed: 0.25 + rand() * 0.45, dir: rand() < 0.5 ? 1 : -1 }));
    const pulsePositions = new Float32Array(pulseCount * 3);
    const pulseGeometry = new THREE.BufferGeometry();
    pulseGeometry.setAttribute('position', new THREE.BufferAttribute(pulsePositions, 3));
    const pulseMaterial = new THREE.PointsMaterial({ size: 0.34, map: texture, transparent: true, depthWrite: false });
    network.add(new THREE.Points(pulseGeometry, pulseMaterial));

    // Faint background dust for depth
    const starCount = small ? 260 : 520;
    const starPositions = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i += 1) {
      starPositions[i * 3] = (rand() - 0.5) * 60;
      starPositions[i * 3 + 1] = (rand() - 0.5) * 36;
      starPositions[i * 3 + 2] = -6 - rand() * 20;
    }
    const starGeometry = new THREE.BufferGeometry();
    starGeometry.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
    const starMaterial = new THREE.PointsMaterial({ size: 0.07, map: texture, transparent: true, opacity: 0.55, depthWrite: false });
    const stars = new THREE.Points(starGeometry, starMaterial);
    scene.add(stars);

    const materials = [lineMaterial, nodeMaterial, hubMaterial, haloMaterial, pulseMaterial, starMaterial];

    const applyTheme = () => {
      const p = document.documentElement.classList.contains('dark') ? PALETTE.dark : PALETTE.light;
      lineMaterial.color.setHex(p.line);
      lineMaterial.opacity = p.lineOpacity;
      nodeMaterial.color.setHex(p.node);
      hubMaterial.color.setHex(p.hub);
      haloMaterial.color.setHex(p.halo);
      pulseMaterial.color.setHex(p.pulse);
      starMaterial.color.setHex(p.star);
      materials.forEach((m) => {
        m.blending = p.blending;
        m.needsUpdate = true;
      });
    };
    applyTheme();
    const themeObserver = new MutationObserver(applyTheme);
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });

    // Sizing: the network sits to the right of the headline on wide screens.
    let width = 1;
    let height = 1;
    const resize = () => {
      width = wrap.clientWidth || 1;
      height = wrap.clientHeight || 1;
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      root.position.x = width >= 1024 ? 4.2 : 0;
      root.position.y = width >= 1024 ? 0 : 1.5;
      root.scale.setScalar(width >= 1024 ? 1 : 0.85);
    };
    resize();
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(wrap);

    // Pointer tilt
    const pointer = { x: 0, y: 0 };
    const onPointerMove = (e) => {
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    // Pause when the hero is off-screen
    let visible = true;
    const visibilityObserver = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
    });
    visibilityObserver.observe(wrap);

    const hubWorld = new THREE.Vector3();
    const updateLabels = () => {
      HUBS.forEach((_, i) => {
        const el = labelRefs.current[i];
        if (!el) return;
        hubWorld.copy(nodes[i]).applyMatrix4(network.matrixWorld).project(camera);
        const x = (hubWorld.x * 0.5 + 0.5) * width;
        const y = (-hubWorld.y * 0.5 + 0.5) * height;
        el.style.transform = `translate3d(${x + 12}px, ${y - 9}px, 0)`;
        el.style.opacity = hubWorld.z < 1 ? '1' : '0';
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
    };

    const clock = new THREE.Clock();
    let frame = 0;
    const renderFrame = (dt, elapsed) => {
      const scroll = Math.min(window.scrollY / Math.max(height, 1), 1.5);
      network.rotation.y = elapsed * 0.06 + pointer.x * 0.35;
      network.rotation.x += (pointer.y * 0.22 - network.rotation.x) * 0.05;
      camera.position.z = 14 + scroll * 7;
      camera.position.y = scroll * 2;
      stars.rotation.y = elapsed * 0.01;
      updatePulses(dt);
      renderer.render(scene, camera);
      updateLabels();
    };

    if (reduceMotion) {
      updatePulses(0);
      renderFrame(0, 0);
    } else {
      const loop = () => {
        frame = requestAnimationFrame(loop);
        const dt = Math.min(clock.getDelta(), 0.05);
        if (!visible || document.hidden) return;
        renderFrame(dt, clock.elapsedTime);
      };
      loop();
    }

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('pointermove', onPointerMove);
      themeObserver.disconnect();
      resizeObserver.disconnect();
      visibilityObserver.disconnect();
      [lineGeometry, nodeGeometry, hubGeometry, pulseGeometry, starGeometry].forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      texture.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <div ref={wrapRef} className="absolute inset-0">
      <canvas ref={canvasRef} className="block h-full w-full" aria-hidden="true" />
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 hidden overflow-hidden md:block">
        {HUBS.map((name, i) => (
          <span
            key={name}
            ref={(el) => {
              labelRefs.current[i] = el;
            }}
            className="absolute left-0 top-0 whitespace-nowrap rounded border border-teal-600/30 bg-white/70 px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-teal-800 opacity-0 transition-opacity dark:border-teal-400/20 dark:bg-zinc-950/60 dark:text-teal-300"
          >
            {name}
          </span>
        ))}
      </div>
    </div>
  );
}
