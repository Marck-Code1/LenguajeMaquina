import * as THREE from 'three';
import gsap from 'gsap';

const scenes = [];
let cpuController = null;
let outroController = null;
let packController = null;

function createRenderer(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  return renderer;
}

function resizeRenderer(renderer, camera, canvas) {
  const parent = canvas.parentElement;
  if (!parent) return;
  const w = parent.clientWidth || 400;
  const h = parent.clientHeight || 400;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
}

/* ---------- Escena 1 & 4: Hero / Outro ---------- */
function initHeroScene(canvasId, subtle = false) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return null;

  const renderer = createRenderer(canvas);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
  camera.position.set(0, 0, 7.5);

  const group = new THREE.Group();
  scene.add(group);

  const core = new THREE.Mesh(
    new THREE.BoxGeometry(1.7, 1.7, 1.7),
    new THREE.MeshBasicMaterial({ color: 0x2B2C34, transparent: true, opacity: 0.9 })
  );
  group.add(core);

  group.add(new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.BoxGeometry(1.76, 1.76, 1.76)),
    new THREE.LineBasicMaterial({ color: 0xEA7B3C })
  ));

  const innerWire = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.BoxGeometry(0.95, 0.95, 0.95)),
    new THREE.LineBasicMaterial({ color: 0x26A69A })
  );
  group.add(innerWire);

  const ring1 = new THREE.Mesh(
    new THREE.TorusGeometry(2.55, 0.02, 8, 64),
    new THREE.MeshBasicMaterial({ color: 0x3E404A })
  );
  ring1.rotation.x = Math.PI / 3;
  group.add(ring1);

  const ring2 = new THREE.Mesh(
    new THREE.TorusGeometry(3.15, 0.018, 8, 64),
    new THREE.MeshBasicMaterial({ color: 0x9B5DE5, transparent: true, opacity: 0.55 })
  );
  ring2.rotation.y = Math.PI / 4;
  group.add(ring2);

  const palette = [0xEA7B3C, 0x26A69A, 0x9B5DE5, 0xF2F3F7];
  const bitCount = subtle ? 36 : 68;
  const bits = [];
  const bitGeo = new THREE.BoxGeometry(0.14, 0.14, 0.14);

  for (let i = 0; i < bitCount; i++) {
    const mesh = new THREE.Mesh(
      bitGeo,
      new THREE.MeshBasicMaterial({ color: palette[i % palette.length] })
    );
    mesh.userData = {
      radius: 2.1 + Math.random() * 2.1,
      angle: Math.random() * Math.PI * 2,
      yOff: (Math.random() - 0.5) * 2.8,
      speed: (0.25 + Math.random() * 0.45) * (i % 2 === 0 ? 1 : -1)
    };
    group.add(mesh);
    bits.push(mesh);
  }

  let mouseX = 0;
  let mouseY = 0;
  canvas.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    mouseX = ((e.clientX - rect.left) / rect.width - 0.5) * 0.8;
    mouseY = ((e.clientY - rect.top) / rect.height - 0.5) * 0.6;
  });

  resizeRenderer(renderer, camera, canvas);

  return {
    animate(t) {
      const time = t * 0.001;
      group.rotation.y += (mouseX - group.rotation.y) * 0.04 + 0.003;
      group.rotation.x += (-mouseY - group.rotation.x) * 0.04;
      innerWire.rotation.y = -time * 0.7;
      innerWire.rotation.x = time * 0.4;
      ring1.rotation.z = time * 0.25;
      ring2.rotation.z = -time * 0.18;

      for (const b of bits) {
        const d = b.userData;
        const a = d.angle + time * d.speed;
        b.position.set(
          Math.cos(a) * d.radius,
          d.yOff + Math.sin(time * 1.5 + d.angle) * 0.22,
          Math.sin(a) * d.radius
        );
        b.rotation.x = time;
        b.rotation.y = time * 0.8;
      }
      renderer.render(scene, camera);
    },
    resize: () => resizeRenderer(renderer, camera, canvas)
  };
}

/* ---------- Escena 2: Torre 3D de Abstracción (Slide 05) ---------- */
function initStackScene(canvasId) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return null;

  const renderer = createRenderer(canvas);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
  camera.position.set(2.2, 1.1, 7.8);
  camera.lookAt(0, -0.2, 0);

  const stack = new THREE.Group();
  scene.add(stack);

  const layerSpecs = [
    { color: 0xF2F3F7, hex: '#F2F3F7', label: '1. Código Fuente' },
    { color: 0x9B5DE5, hex: '#9B5DE5', label: '2. Tokens y Sintaxis' },
    { color: 0x26A69A, hex: '#26A69A', label: '3. Código Intermedio' },
    { color: 0x6C63FF, hex: '#6C63FF', label: '4. Ensamblador (.ASM)' },
    { color: 0xEA7B3C, hex: '#EA7B3C', label: '5. Binario / CPU' }
  ];
  const layers = [];

  function createLayerLabel(text, hexColor, width) {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 80;
    const ctx = c.getContext('2d');
    ctx.clearRect(0, 0, c.width, c.height);

    ctx.fillStyle = hexColor;
    ctx.fillRect(16, 20, 8, 40);

    ctx.fillStyle = '#F2F3F7';
    ctx.font = '700 32px "JetBrains Mono", Consolas, monospace';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 38, 42);

    const tex = new THREE.CanvasTexture(c);
    tex.anisotropy = 4;
    const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true });
    return new THREE.Mesh(new THREE.PlaneGeometry(width * 0.94, 0.25), mat);
  }

  layerSpecs.forEach((spec, i) => {
    const y = (2 - i) * 0.95;
    const w = 2.4 + i * 0.22;
    const d = w * 0.72;
    const g = new THREE.Group();
    const plate = new THREE.Mesh(
      new THREE.BoxGeometry(w, 0.28, d),
      new THREE.MeshBasicMaterial({ color: 0x212228, transparent: true, opacity: 0.92 })
    );
    const edges = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.BoxGeometry(w, 0.28, d)),
      new THREE.LineBasicMaterial({ color: spec.color })
    );
    const labelMesh = createLayerLabel(spec.label, spec.hex, w);
    labelMesh.position.set(0, 0, d / 2 + 0.01);

    g.add(plate, edges, labelMesh);
    g.position.y = y;
    stack.add(g);
    layers.push(g);
  });

  // Pulsos descendiendo por las capas
  const pulses = Array.from({ length: 6 }, (_, i) => {
    const m = new THREE.Mesh(
      new THREE.SphereGeometry(0.11, 12, 12),
      new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? 0xEA7B3C : 0x26A69A })
    );
    m.userData = {
      offset: i / 6,
      x: (i % 2 === 0 ? 1 : -1) * (0.4 + (i % 3) * 0.3),
      z: (i % 3 - 1) * 0.45
    };
    stack.add(m);
    return m;
  });

  resizeRenderer(renderer, camera, canvas);

  return {
    animate(t) {
      const time = t * 0.001;
      stack.rotation.y = Math.sin(time * 0.4) * 0.35 + 0.35;
      layers.forEach((l, i) => {
        l.position.y = (2 - i) * 0.95 + Math.sin(time * 1.6 + i * 0.6) * 0.05;
      });
      for (const p of pulses) {
        const progress = (time * 0.35 + p.userData.offset) % 1;
        p.position.set(p.userData.x, 2.1 - progress * 4.2, p.userData.z);
      }
      renderer.render(scene, camera);
    },
    resize: () => resizeRenderer(renderer, camera, canvas)
  };
}

/* ---------- Escena 3: Simulador 3D CPU con GSAP (Slide 12) ---------- */
function initCpuScene(canvasId) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return null;

  const renderer = createRenderer(canvas);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(44, 1, 0.1, 100);
  camera.position.set(0, 2.1, 9.6);
  camera.lookAt(0, 0, 0);

  const rig = new THREE.Group();
  scene.add(rig);

  function createModuleLabel(title, subtitle, accentHex, width, height) {
    const c = document.createElement('canvas');
    c.width = 384;
    c.height = 192;
    const ctx = c.getContext('2d');
    ctx.clearRect(0, 0, c.width, c.height);

    ctx.fillStyle = accentHex;
    ctx.fillRect(24, 34, 10, 124);

    ctx.fillStyle = '#F2F3F7';
    ctx.font = '800 44px "JetBrains Mono", Consolas, monospace';
    ctx.textBaseline = 'middle';
    ctx.fillText(title, 50, 74);

    ctx.fillStyle = '#9A9EAE';
    ctx.font = '600 28px "JetBrains Mono", Consolas, monospace';
    ctx.fillText(subtitle, 50, 128);

    const tex = new THREE.CanvasTexture(c);
    tex.anisotropy = 4;
    return new THREE.Mesh(
      new THREE.PlaneGeometry(width * 0.92, height * 0.62),
      new THREE.MeshBasicMaterial({ map: tex, transparent: true })
    );
  }

  function makeModule(x, y, z, w, h, d, colorHex, title, subtitle, cssHex) {
    const g = new THREE.Group();
    const box = new THREE.Mesh(
      new THREE.BoxGeometry(w, h, d),
      new THREE.MeshBasicMaterial({ color: 0x212228, transparent: true, opacity: 0.94 })
    );
    const edges = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.BoxGeometry(w, h, d)),
      new THREE.LineBasicMaterial({ color: colorHex })
    );
    const label = createModuleLabel(title, subtitle, cssHex, w, h);
    label.position.set(0, 0, d / 2 + 0.015);
    g.add(box, edges, label);
    g.position.set(x, y, z);
    rig.add(g);
    return { group: g, edges };
  }

  const modRam  = makeModule(-2.9, 0, 0, 1.75, 2.2, 1.2, 0x9B5DE5, 'RAM', '0x10120005', '#9B5DE5');
  const modCU   = makeModule(0, 1.15, 0, 2.0, 1.15, 1.2, 0x26A69A, 'CONTROL', 'Decodifica', '#26A69A');
  const modRegs = makeModule(0, -1.1, 0, 2.0, 1.1, 1.2, 0xF2F3F7, 'REGISTROS', 'R1, R2=10', '#F2F3F7');
  const modAlu  = makeModule(2.9, 0, 0, 1.75, 2.0, 1.2, 0xEA7B3C, 'ALU', '10 + 5 = 15', '#EA7B3C');

  const busPoints = [
    new THREE.Vector3(-2.0, 0, 0), new THREE.Vector3(0, 1.15, 0),
    new THREE.Vector3(0, 1.15, 0), new THREE.Vector3(0, -1.1, 0),
    new THREE.Vector3(0, 1.15, 0), new THREE.Vector3(2.0, 0, 0),
    new THREE.Vector3(0, -1.1, 0), new THREE.Vector3(2.0, 0, 0)
  ];
  rig.add(new THREE.LineSegments(
    new THREE.BufferGeometry().setFromPoints(busPoints),
    new THREE.LineBasicMaterial({ color: 0x4A4D58 })
  ));

  const packet = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.24, 0),
    new THREE.MeshBasicMaterial({ color: 0xEA7B3C })
  );
  packet.position.set(-2.9, 1.35, 0.75);
  rig.add(packet);

  let currentStep = 'idle';

  cpuController = {
    setStep(step) {
      currentStep = step;
      modRam.edges.material.color.setHex(step === 'idle' || step === 'fetch' ? 0xEA7B3C : 0x9B5DE5);
      modCU.edges.material.color.setHex(step === 'decode' ? 0xEA7B3C : 0x26A69A);
      modRegs.edges.material.color.setHex(step === 'decode' || step === 'execute' ? 0xEA7B3C : 0xF2F3F7);
      modAlu.edges.material.color.setHex(step === 'execute' ? 0xEA7B3C : 0x6C63FF);

      const coords = {
        idle: { x: -2.9, y: 1.35, z: 0.75 },
        fetch: { x: 0, y: 1.95, z: 0.75 },
        decode: { x: 0, y: -0.2, z: 0.9 },
        execute: { x: 2.9, y: 1.25, z: 0.75 }
      }[step] || { x: -2.9, y: 1.35, z: 0.75 };

      gsap.to(packet.position, {
        x: coords.x,
        y: coords.y,
        z: coords.z,
        duration: 0.65,
        ease: 'power2.out'
      });
    }
  };

  let dragging = false;
  let prevX = 0;
  let rotY = -0.12;
  canvas.addEventListener('mousedown', (e) => { dragging = true; prevX = e.clientX; });
  window.addEventListener('mouseup', () => { dragging = false; });
  window.addEventListener('mousemove', (e) => {
    if (!dragging) return;
    rotY += (e.clientX - prevX) * 0.008;
    prevX = e.clientX;
  });

  resizeRenderer(renderer, camera, canvas);

  return {
    animate(t) {
      const time = t * 0.001;
      if (!dragging) {
        rig.rotation.y += (rotY + Math.sin(time * 0.5) * 0.08 - rig.rotation.y) * 0.05;
      } else {
        rig.rotation.y = rotY;
      }
      packet.rotation.y = time * 2.2;
      packet.rotation.x = time * 1.3;
      const scale = currentStep === 'execute' ? 1.25 + Math.sin(time * 6) * 0.15 : 1.0;
      packet.scale.setScalar(scale);
      renderer.render(scene, camera);
    },
    resize: () => resizeRenderer(renderer, camera, canvas)
  };
}

/* ---------- Escena 4b: Magnitud de operaciones invisibles (Slide 04) ---------- */
function initOpsMagnitudeScene(canvasId) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return null;

  const renderer = createRenderer(canvas);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
  camera.position.set(0, 3.6, 7.6);
  camera.lookAt(0, 0, 0);

  const rig = new THREE.Group();
  scene.add(rig);

  // Medio físico: placa base / sustrato de silicio con pistas de cobre
  const board = new THREE.Mesh(
    new THREE.BoxGeometry(13.5, 0.08, 4.6),
    new THREE.MeshBasicMaterial({ color: 0x24262F, transparent: true, opacity: 0.9 })
  );
  board.position.y = -0.15;
  rig.add(board);

  const boardEdges = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.BoxGeometry(13.5, 0.08, 4.6)),
    new THREE.LineBasicMaterial({ color: 0x3E404A })
  );
  boardEdges.position.y = -0.15;
  rig.add(boardEdges);

  // Pistas físicas del bus (cobre/silicio) por donde viajan los pulsos
  const laneCount = 11;
  const traceGeo = new THREE.BoxGeometry(13.0, 0.015, 0.035);
  const traceMat = new THREE.MeshBasicMaterial({ color: 0x4A4558, transparent: true, opacity: 0.85 });
  const padGeo = new THREE.CylinderGeometry(0.06, 0.06, 0.03, 12);
  const padMat = new THREE.MeshBasicMaterial({ color: 0x6E563B });

  for (let r = 0; r < laneCount; r++) {
    const z = (r - (laneCount - 1) / 2) * 0.36;
    const trace = new THREE.Mesh(traceGeo, traceMat);
    trace.position.set(0, -0.09, z);
    rig.add(trace);

    // Vías / pines físicos en los extremos de cada pista
    for (const endX of [-6.45, 6.45]) {
      const pad = new THREE.Mesh(padGeo, padMat);
      pad.position.set(endX, -0.09, z);
      rig.add(pad);
    }
  }

  // Die central del procesador sobre las pistas
  const dieBody = new THREE.Mesh(
    new THREE.BoxGeometry(1.7, 0.24, 2.2),
    new THREE.MeshBasicMaterial({ color: 0x2B2C34, transparent: true, opacity: 0.95 })
  );
  dieBody.position.y = 0.04;
  rig.add(dieBody);

  const dieEdges = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.BoxGeometry(1.74, 0.26, 2.24)),
    new THREE.LineBasicMaterial({ color: 0xEA7B3C, transparent: true, opacity: 0.8 })
  );
  dieEdges.position.y = 0.04;
  rig.add(dieEdges);

  // Pulsos eléctricos suaves viajando sobre las pistas (sin blanco ni verde)
  const count = 180;
  const pktGeo = new THREE.BoxGeometry(0.28, 0.035, 0.045);
  const pktMat = new THREE.MeshBasicMaterial({ color: 0xFFFFFF });
  const instanced = new THREE.InstancedMesh(pktGeo, pktMat, count);
  rig.add(instanced);

  const palette = [
    new THREE.Color(0xEA7B3C), // Naranja acento
    new THREE.Color(0x9B5DE5), // Violeta
    new THREE.Color(0x6C63FF), // Índigo
    new THREE.Color(0xC96F3B)  // Cobre cálido
  ];

  const packets = [];
  const dummy = new THREE.Object3D();
  for (let i = 0; i < count; i++) {
    const lane = i % laneCount;
    const z = (lane - (laneCount - 1) / 2) * 0.36;
    packets.push({
      x: (Math.random() - 0.5) * 12.6,
      y: -0.06,
      z,
      speed: 1.0 + (lane % 3) * 0.35 + Math.random() * 0.45,
      scaleX: 0.8 + Math.random() * 0.9
    });
    instanced.setColorAt(i, palette[i % palette.length]);
  }
  instanced.instanceColor.needsUpdate = true;

  resizeRenderer(renderer, camera, canvas);

  return {
    animate(t) {
      const time = t * 0.001;
      rig.rotation.y = Math.sin(time * 0.22) * 0.14;
      rig.rotation.x = 0.06 + Math.cos(time * 0.18) * 0.03;

      for (let i = 0; i < count; i++) {
        const p = packets[i];
        let x = p.x + time * p.speed;
        x = ((((x + 6.4) % 12.8) + 12.8) % 12.8) - 6.4;
        dummy.position.set(x, p.y, p.z);
        dummy.scale.set(p.scaleX, 1, 1);
        dummy.updateMatrix();
        instanced.setMatrixAt(i, dummy.matrix);
      }
      instanced.instanceMatrix.needsUpdate = true;
      renderer.render(scene, camera);
    },
    resize: () => resizeRenderer(renderer, camera, canvas)
  };
}

/* ---------- Escena 5: Synthwave Outro (Slide 15 - Gracias) ---------- */
function createSynthwaveSunTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  const cx = 256;
  const cy = 256;
  const r = 230;

  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.clip();

  const grad = ctx.createLinearGradient(0, cy - r, 0, cy + r);
  grad.addColorStop(0.0, '#F2F3F7');
  grad.addColorStop(0.28, '#EA7B3C');
  grad.addColorStop(0.68, '#9B5DE5');
  grad.addColorStop(1.0, '#6C63FF');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  // Cortes horizontales estilo synthwave en la mitad inferior
  ctx.globalCompositeOperation = 'destination-out';
  const stripes = [
    { y: 274, h: 5 },
    { y: 298, h: 8 },
    { y: 326, h: 11 },
    { y: 358, h: 14 },
    { y: 394, h: 18 },
    { y: 434, h: 22 }
  ];
  for (const s of stripes) {
    ctx.fillRect(0, s.y, 512, s.h);
  }
  ctx.restore();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createSynthwaveGlowTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  const grad = ctx.createRadialGradient(128, 128, 12, 128, 128, 128);
  grad.addColorStop(0.0, 'rgba(234, 123, 60, 0.55)');
  grad.addColorStop(0.45, 'rgba(155, 93, 229, 0.25)');
  grad.addColorStop(1.0, 'rgba(43, 44, 52, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);
  return new THREE.CanvasTexture(c);
}

function initSynthwaveOutroScene(canvasId) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return null;

  const renderer = createRenderer(canvas);

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x2B2C34, 0.026);

  const camera = new THREE.PerspectiveCamera(54, 1, 0.1, 140);
  camera.position.set(0, 2.5, 11);
  camera.lookAt(0, 1.8, -20);

  // Sol Synthwave en el horizonte
  const sunGlow = new THREE.Mesh(
    new THREE.PlaneGeometry(24, 24),
    new THREE.MeshBasicMaterial({
      map: createSynthwaveGlowTexture(),
      transparent: true,
      depthWrite: false,
      fog: false
    })
  );
  sunGlow.position.set(0, 5.2, -36);
  scene.add(sunGlow);

  const sun = new THREE.Mesh(
    new THREE.PlaneGeometry(12.5, 12.5),
    new THREE.MeshBasicMaterial({
      map: createSynthwaveSunTexture(),
      transparent: true,
      depthWrite: false,
      fog: false
    })
  );
  sun.position.set(0, 5.2, -35);
  scene.add(sun);

  // Estrellas con los colores de la presentación
  const starCount = 180;
  const starPos = new Float32Array(starCount * 3);
  const starCol = new Float32Array(starCount * 3);
  const starPalette = [
    new THREE.Color(0xF2F3F7),
    new THREE.Color(0xEA7B3C),
    new THREE.Color(0x26A69A),
    new THREE.Color(0x9B5DE5)
  ];
  for (let i = 0; i < starCount; i++) {
    starPos[i * 3] = (Math.random() - 0.5) * 64;
    starPos[i * 3 + 1] = 2.5 + Math.random() * 18;
    starPos[i * 3 + 2] = -18 - Math.random() * 30;
    const col = starPalette[i % starPalette.length];
    starCol[i * 3] = col.r;
    starCol[i * 3 + 1] = col.g;
    starCol[i * 3 + 2] = col.b;
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  starGeo.setAttribute('color', new THREE.BufferAttribute(starCol, 3));
  const stars = new THREE.Points(
    starGeo,
    new THREE.PointsMaterial({ size: 0.16, vertexColors: true, transparent: true, opacity: 0.85, fog: false })
  );
  scene.add(stars);

  // Terreno con valle central y montañas laterales en wireframe
  const segX = 44;
  const segZ = 48;
  const terrainGeo = new THREE.PlaneGeometry(46, 52, segX, segZ);
  terrainGeo.rotateX(-Math.PI / 2);

  const posAttr = terrainGeo.attributes.position;
  const posArray = posAttr.array;
  const vertexCount = posAttr.count;
  const baseZ = new Float32Array(vertexCount);
  for (let i = 0; i < vertexCount; i++) {
    baseZ[i] = posArray[i * 3 + 2];
  }

  const terrainSolid = new THREE.Mesh(
    terrainGeo,
    new THREE.MeshBasicMaterial({
      color: 0x212228,
      polygonOffset: true,
      polygonOffsetFactor: 1,
      polygonOffsetUnits: 1
    })
  );
  terrainSolid.position.z = -12;
  scene.add(terrainSolid);

  const terrainWire = new THREE.Mesh(
    terrainGeo,
    new THREE.MeshBasicMaterial({
      color: 0x9B5DE5,
      wireframe: true,
      transparent: true,
      opacity: 0.65
    })
  );
  terrainWire.position.z = -12;
  scene.add(terrainWire);

  // Carril central estilo autopista neón (Cyan + Naranja)
  const railGeo = new THREE.BufferGeometry().setFromPoints([
    new THREE.Vector3(-3.3, 0.05, 14),
    new THREE.Vector3(-3.3, 0.05, -38),
    new THREE.Vector3(3.3, 0.05, 14),
    new THREE.Vector3(3.3, 0.05, -38)
  ]);
  scene.add(new THREE.LineSegments(
    railGeo,
    new THREE.LineBasicMaterial({ color: 0xEA7B3C, transparent: true, opacity: 0.9 })
  ));

  const roadLinesCount = 26;
  const roadSpacing = 2.0;
  const roadBars = [];
  const barGeo = new THREE.BoxGeometry(6.4, 0.02, 0.06);
  const barMat = new THREE.MeshBasicMaterial({ color: 0x26A69A, transparent: true, opacity: 0.72 });
  for (let i = 0; i < roadLinesCount; i++) {
    const bar = new THREE.Mesh(barGeo, barMat);
    bar.position.set(0, 0.04, 14 - i * roadSpacing);
    scene.add(bar);
    roadBars.push(bar);
  }

  let mouseX = 0;
  let mouseY = 0;
  const speedState = { speed: 5.2, camZ: 11, camY: 2.5 };

  outroController = {
    setHyperdrive(active) {
      gsap.to(speedState, {
        speed: active ? 22 : 5.2,
        camZ: active ? 4.5 : 11,
        camY: active ? 1.7 : 2.5,
        duration: active ? 1.3 : 0.4,
        ease: 'power2.inOut'
      });
    }
  };

  canvas.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    mouseX = ((e.clientX - rect.left) / rect.width - 0.5) * 2.2;
    mouseY = ((e.clientY - rect.top) / rect.height - 0.5) * 0.9;
  });

  resizeRenderer(renderer, camera, canvas);

  let scrollAccum = 0;
  let lastT = 0;

  return {
    animate(t) {
      const time = t * 0.001;
      const dt = lastT ? Math.min(0.05, (t - lastT) * 0.001) : 0.016;
      lastT = t;
      scrollAccum += dt * speedState.speed;
      const scroll = scrollAccum;

      for (let i = 0; i < vertexCount; i++) {
        const x = posArray[i * 3];
        const zWorld = baseZ[i] - scroll;
        const absX = Math.abs(x);

        let y = 0;
        if (absX > 3.4) {
          const ridgeMask = Math.min(1, (absX - 3.4) / 7.5);
          const ridge =
            Math.sin(x * 0.42 + zWorld * 0.14) * 1.6 +
            Math.cos(zWorld * 0.28 - x * 0.25) * 1.2 +
            Math.sin(x * 0.9 + zWorld * 0.55) * 0.55 +
            1.65;
          y = Math.max(0, ridge) * ridgeMask * ridgeMask * (0.75 + absX * 0.07);
        }
        posArray[i * 3 + 1] = y;
      }
      posAttr.needsUpdate = true;

      for (let i = 0; i < roadBars.length; i++) {
        const z = 14 - (((i * roadSpacing - scroll) % 52 + 52) % 52);
        roadBars[i].position.z = z;
      }

      const pulse = 1 + Math.sin(time * 1.4) * 0.035;
      sunGlow.scale.setScalar(pulse);
      stars.rotation.z = Math.sin(time * 0.15) * 0.03;

      camera.position.x += (mouseX - camera.position.x) * 0.05;
      camera.position.y += (speedState.camY - mouseY - camera.position.y) * 0.05;
      camera.position.z += (speedState.camZ - camera.position.z) * 0.06;
      camera.lookAt(0, 1.8, -20);

      renderer.render(scene, camera);
    },
    resize: () => resizeRenderer(renderer, camera, canvas)
  };
}

/* ---------- Escena 6: Tienda de Packs 3D (Slide 15) ---------- */
function initPackShopScene(canvasId) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return null;

  const renderer = createRenderer(canvas);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
  camera.position.set(0, 0.4, 8.6);
  camera.lookAt(0, 0, 0);

  const packSpecs = [
    { color: 0x26A69A, shape: 'octa' },
    { color: 0x9B5DE5, shape: 'knot' },
    { color: 0xEA7B3C, shape: 'icosa' }
  ];

  const packs = [];
  let activePackIdx = Math.floor(Math.random() * packSpecs.length);
  let isOpening = false;

  packSpecs.forEach((spec, idx) => {
    const group = new THREE.Group();
    group.position.set(0, 0.45, 0);
    group.visible = idx === activePackIdx;

    // Cuerpo del sobre metálico oscuro
    const body = new THREE.Mesh(
      new THREE.BoxGeometry(1.75, 2.5, 0.32),
      new THREE.MeshBasicMaterial({ color: 0x212228, transparent: true, opacity: 0.94 })
    );
    const edges = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.BoxGeometry(1.78, 2.53, 0.34)),
      new THREE.LineBasicMaterial({ color: spec.color })
    );
    const innerFrame = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.BoxGeometry(1.38, 2.08, 0.36)),
      new THREE.LineBasicMaterial({ color: 0x3E404A })
    );

    // Emblema geométrico abstracto en el centro
    let emblemGeo;
    if (spec.shape === 'octa') {
      emblemGeo = new THREE.OctahedronGeometry(0.48, 0);
    } else if (spec.shape === 'knot') {
      emblemGeo = new THREE.TorusKnotGeometry(0.32, 0.09, 48, 8);
    } else {
      emblemGeo = new THREE.IcosahedronGeometry(0.46, 0);
    }

    const emblem = new THREE.Mesh(
      emblemGeo,
      new THREE.MeshBasicMaterial({ color: spec.color, wireframe: true })
    );
    emblem.position.z = 0.24;

    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.64, 0.016, 8, 48),
      new THREE.MeshBasicMaterial({ color: 0xF2F3F7, transparent: true, opacity: 0.45 })
    );
    ring.position.z = 0.22;

    group.add(body, edges, innerFrame, emblem, ring);
    scene.add(group);
    packs.push({ group, emblem, ring, idx });
  });

  // Partículas para la explosión de apertura
  const burstCount = 90;
  const burstPos = new Float32Array(burstCount * 3);
  const burstVel = [];
  for (let i = 0; i < burstCount; i++) {
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    const speed = 2.5 + Math.random() * 5.5;
    burstVel.push({
      vx: Math.sin(phi) * Math.cos(theta) * speed,
      vy: Math.sin(phi) * Math.sin(theta) * speed,
      vz: Math.cos(phi) * speed
    });
  }
  const burstGeo = new THREE.BufferGeometry();
  burstGeo.setAttribute('position', new THREE.BufferAttribute(burstPos, 3));
  const burstMat = new THREE.PointsMaterial({
    color: 0xEA7B3C,
    size: 0.16,
    transparent: true,
    opacity: 0
  });
  const burstPoints = new THREE.Points(burstGeo, burstMat);
  scene.add(burstPoints);

  let burstActive = false;
  let burstTime = 0;

  function fireBurst(colorHex) {
    burstMat.color.setHex(colorHex);
    burstMat.opacity = 1;
    for (let i = 0; i < burstCount; i++) {
      burstPos[i * 3] = 0;
      burstPos[i * 3 + 1] = 0.2;
      burstPos[i * 3 + 2] = 1.6;
    }
    burstGeo.attributes.position.needsUpdate = true;
    burstActive = true;
    burstTime = 0;
  }

  packController = {
    openPack(rarityColorHex, onComplete) {
      if (isOpening) return;
      isOpening = true;
      const chosen = packs[activePackIdx] || packs[0];

      const tl = gsap.timeline({
        onComplete: () => {
          onComplete?.();
        }
      });

      tl.to(chosen.group.position, { x: 0, y: 0.3, z: 2.2, duration: 0.4, ease: 'power2.out' })
        .to(chosen.group.rotation, { y: Math.PI * 4, duration: 0.65, ease: 'power2.in' }, '<')
        .to(chosen.group.scale, { x: 1.2, y: 1.2, z: 1.2, duration: 0.22, yoyo: true, repeat: 1 }, '-=0.22')
        .add(() => {
          fireBurst(rarityColorHex);
        })
        .to(chosen.group.scale, { x: 0.01, y: 0.01, z: 0.01, duration: 0.2, ease: 'power2.in' });
    },
    resetShop() {
      isOpening = false;
      burstActive = false;
      burstMat.opacity = 0;
      activePackIdx = Math.floor(Math.random() * packs.length);
      packs.forEach((p, idx) => {
        gsap.killTweensOf(p.group.position);
        gsap.killTweensOf(p.group.rotation);
        gsap.killTweensOf(p.group.scale);
        p.group.visible = idx === activePackIdx;
        p.group.position.set(0, 0.45, 0);
        p.group.rotation.set(0, 0, 0);
        if (p.group.visible) {
          p.group.scale.set(0.3, 0.3, 0.3);
          gsap.to(p.group.scale, { x: 1.08, y: 1.08, z: 1.08, duration: 0.4, ease: 'back.out(1.4)' });
        } else {
          p.group.scale.set(1, 1, 1);
        }
      });
    }
  };

  resizeRenderer(renderer, camera, canvas);

  let lastT = 0;
  return {
    animate(t) {
      const time = t * 0.001;
      const dt = lastT ? Math.min(0.05, (t - lastT) * 0.001) : 0.016;
      lastT = t;

      if (!isOpening) {
        const p = packs[activePackIdx];
        if (p) {
          p.group.position.y = 0.45 + Math.sin(time * 1.8) * 0.12;
          p.group.rotation.y = Math.sin(time * 0.95) * 0.22;
          p.emblem.rotation.x = time * 0.9;
          p.emblem.rotation.y = time * 1.25;
          p.ring.rotation.z = -time * 0.7;
        }
      }

      if (burstActive) {
        burstTime += dt;
        const pos = burstGeo.attributes.position.array;
        for (let i = 0; i < burstCount; i++) {
          const v = burstVel[i];
          pos[i * 3] += v.vx * dt;
          pos[i * 3 + 1] += v.vy * dt;
          pos[i * 3 + 2] += v.vz * dt;
        }
        burstGeo.attributes.position.needsUpdate = true;
        burstMat.opacity = Math.max(0, 1 - burstTime * 1.15);
        if (burstMat.opacity <= 0) burstActive = false;
      }

      renderer.render(scene, camera);
    },
    resize: () => resizeRenderer(renderer, camera, canvas)
  };
}

export function bootThreeScenes() {
  const entries = [
    ['threeHero', () => initHeroScene('threeHero', false)],
    ['threeOps', () => initOpsMagnitudeScene('threeOps')],
    ['threeStack', () => initStackScene('threeStack')],
    ['threeCpu', () => initCpuScene('threeCpu')],
    ['threeOutro', () => initSynthwaveOutroScene('threeOutro')],
    ['threePacks', () => initPackShopScene('threePacks')]
  ];

  for (const [id, initFn] of entries) {
    const controller = initFn();
    if (!controller) continue;
    const slideEl = document.getElementById(id)?.closest('.slide') || null;
    scenes.push({
      ...controller,
      isActive: () => !slideEl || slideEl.classList.contains('active')
    });
  }

  let rafId = 0;
  function loop(t) {
    if (!document.hidden) {
      for (const s of scenes) {
        if (s.isActive()) s.animate(t);
      }
    }
    rafId = requestAnimationFrame(loop);
  }
  rafId = requestAnimationFrame(loop);

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && !rafId) {
      rafId = requestAnimationFrame(loop);
    }
  });

  window.addEventListener('resize', () => {
    for (const s of scenes) {
      if (s.isActive()) s.resize();
    }
  });
}

export function resizeAllThreeScenes() {
  for (const s of scenes) {
    if (s.isActive()) {
      s.resize();
      s.animate(performance.now());
    }
  }
}

export function setCpuStep3D(step) {
  if (cpuController) cpuController.setStep(step);
}

export function setSynthwaveHyperdrive(active) {
  if (outroController) outroController.setHyperdrive(active);
}

export function openPack3D(rarityColorHex, onComplete) {
  if (packController) {
    packController.openPack(rarityColorHex, onComplete);
  } else {
    onComplete?.();
  }
}

export function resetPackShop3D() {
  if (packController) packController.resetShop();
}
