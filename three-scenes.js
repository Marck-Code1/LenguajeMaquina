/**
 * Escenas 3D dinámicas con Three.js (y fallback automático en Canvas 2D si no hay red).
 */
(function () {
  const scenes = [];
  let cpuController = null;

  function hasWebGL() {
    if (typeof THREE === 'undefined') return false;
    try {
      const c = document.createElement('canvas');
      return !!(window.WebGLRenderingContext && (c.getContext('webgl') || c.getContext('experimental-webgl')));
    } catch (_) {
      return false;
    }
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

  /* ---------- Escena 1: Hero & Outro (Flujo Binario hacia Silicio) ---------- */
  function initHeroScene(canvasId, subtle) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return null;

    if (!hasWebGL()) {
      return initFallback2D(canvas, subtle ? 'outro' : 'hero');
    }

    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
    camera.position.set(0, 1.4, 7.5);

    const group = new THREE.Group();
    scene.add(group);

    // Núcleo del procesador (cubo wireframe + núcleo emisivo naranja)
    const coreGeo = new THREE.BoxGeometry(1.7, 1.7, 1.7);
    const coreMat = new THREE.MeshBasicMaterial({ color: 0x2B2C34, transparent: true, opacity: 0.9 });
    const core = new THREE.Mesh(coreGeo, coreMat);
    group.add(core);

    const wireGeo = new THREE.EdgesGeometry(new THREE.BoxGeometry(1.76, 1.76, 1.76));
    const wireMat = new THREE.LineBasicMaterial({ color: 0xEA7B3C });
    group.add(new THREE.LineSegments(wireGeo, wireMat));

    const innerWire = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.BoxGeometry(0.95, 0.95, 0.95)),
      new THREE.LineBasicMaterial({ color: 0x26A69A })
    );
    group.add(innerWire);

    // Anillos de datos orbitales
    const ringGeo = new THREE.TorusGeometry(2.55, 0.02, 8, 64);
    const ringMat = new THREE.MeshBasicMaterial({ color: 0x3E404A });
    const ring1 = new THREE.Mesh(ringGeo, ringMat);
    ring1.rotation.x = Math.PI / 3;
    group.add(ring1);

    const ring2 = new THREE.Mesh(
      new THREE.TorusGeometry(3.15, 0.018, 8, 64),
      new THREE.MeshBasicMaterial({ color: 0x9B5DE5, transparent: true, opacity: 0.55 })
    );
    ring2.rotation.y = Math.PI / 4;
    group.add(ring2);

    // Partículas de bits/bytes orbitando
    const palette = [0xEA7B3C, 0x26A69A, 0x9B5DE5, 0xF2F3F7];
    const bitCount = subtle ? 36 : 64;
    const bits = [];
    const bitGeo = new THREE.BoxGeometry(0.14, 0.14, 0.14);

    for (let i = 0; i < bitCount; i++) {
      const mat = new THREE.MeshBasicMaterial({ color: palette[i % palette.length] });
      const mesh = new THREE.Mesh(bitGeo, mat);
      const radius = 2.1 + Math.random() * 2.1;
      const angle = Math.random() * Math.PI * 2;
      const yOff = (Math.random() - 0.5) * 2.8;
      const speed = (0.25 + Math.random() * 0.45) * (i % 2 === 0 ? 1 : -1);
      mesh.userData = { radius, angle, yOff, speed };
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

    function animate(t) {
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
    }

    return {
      animate,
      resize: () => resizeRenderer(renderer, camera, canvas)
    };
  }

  /* ---------- Escena 2: Simulador 3D de la CPU (Slide 09) ---------- */
  function initCpuScene(canvasId) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return null;

    if (!hasWebGL()) {
      const fb = initFallback2D(canvas, 'cpu');
      cpuController = { setStep: () => {} };
      return fb;
    }

    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(44, 1, 0.1, 100);
    camera.position.set(0, 3.2, 8.2);
    camera.lookAt(0, 0, 0);

    const rig = new THREE.Group();
    scene.add(rig);

    function makeModule(x, y, z, w, h, d, colorHex) {
      const g = new THREE.Group();
      const box = new THREE.Mesh(
        new THREE.BoxGeometry(w, h, d),
        new THREE.MeshBasicMaterial({ color: 0x212228, transparent: true, opacity: 0.92 })
      );
      const edges = new THREE.LineSegments(
        new THREE.EdgesGeometry(new THREE.BoxGeometry(w, h, d)),
        new THREE.LineBasicMaterial({ color: colorHex })
      );
      g.add(box, edges);
      g.position.set(x, y, z);
      rig.add(g);
      return { group: g, edges };
    }

    // Módulos: RAM (izquierda), Unidad de Control (centro-arriba), Registros (centro-abajo), ALU (derecha)
    const modRam = makeModule(-2.8, 0, 0, 1.5, 2.2, 1.2, 0x9B5DE5);
    const modCU  = makeModule(0, 1.1, 0, 1.7, 1.1, 1.2, 0x26A69A);
    const modReg = makeModule(0, -1.0, 0, 1.7, 1.0, 1.2, 0xF2F3F7);
    const modAlu = makeModule(2.8, 0, 0, 1.6, 2.0, 1.2, 0xEA7B3C);

    // Bus de datos (líneas conectoras)
    const busMat = new THREE.LineBasicMaterial({ color: 0x4A4D58 });
    const busPoints = [
      new THREE.Vector3(-2.0, 0, 0), new THREE.Vector3(0, 1.1, 0),
      new THREE.Vector3(0, 1.1, 0),  new THREE.Vector3(0, -1.0, 0),
      new THREE.Vector3(0, 1.1, 0),  new THREE.Vector3(2.0, 0, 0),
      new THREE.Vector3(0, -1.0, 0), new THREE.Vector3(2.0, 0, 0)
    ];
    const busGeo = new THREE.BufferGeometry().setFromPoints(busPoints);
    rig.add(new THREE.LineSegments(busGeo, busMat));

    // Paquete de instrucción 3D que viaja por el bus
    const packet = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.28, 0),
      new THREE.MeshBasicMaterial({ color: 0xEA7B3C, wireframe: false })
    );
    packet.position.set(-2.8, 0, 0.8);
    rig.add(packet);

    let currentStep = 'idle';
    let targetPos = new THREE.Vector3(-2.8, 0, 0.85);

    cpuController = {
      setStep(step) {
        currentStep = step;
        modRam.edges.material.color.setHex(step === 'idle' || step === 'fetch' ? 0xEA7B3C : 0x9B5DE5);
        modCU.edges.material.color.setHex(step === 'decode' ? 0xEA7B3C : 0x26A69A);
        modAlu.edges.material.color.setHex(step === 'execute' ? 0xEA7B3C : 0x6C63FF);

        if (step === 'idle') targetPos.set(-2.8, 0, 0.85);
        if (step === 'fetch') targetPos.set(0, 1.1, 0.85);
        if (step === 'decode') targetPos.set(0, -0.1, 0.85);
        if (step === 'execute') targetPos.set(2.8, 0, 0.85);
      }
    };

    // Arrastrar para rotar
    let dragging = false;
    let prevX = 0;
    let rotY = -0.15;
    canvas.addEventListener('mousedown', (e) => { dragging = true; prevX = e.clientX; });
    window.addEventListener('mouseup', () => { dragging = false; });
    window.addEventListener('mousemove', (e) => {
      if (!dragging) return;
      rotY += (e.clientX - prevX) * 0.008;
      prevX = e.clientX;
    });

    resizeRenderer(renderer, camera, canvas);

    function animate(t) {
      const time = t * 0.001;
      if (!dragging) {
        rig.rotation.y += (rotY + Math.sin(time * 0.5) * 0.08 - rig.rotation.y) * 0.05;
      } else {
        rig.rotation.y = rotY;
      }
      packet.position.lerp(targetPos, 0.07);
      packet.rotation.y = time * 2.2;
      packet.rotation.x = time * 1.3;
      const scale = currentStep === 'execute' ? 1.25 + Math.sin(time * 6) * 0.15 : 1.0;
      packet.scale.setScalar(scale);

      renderer.render(scene, camera);
    }

    return {
      animate,
      resize: () => resizeRenderer(renderer, camera, canvas)
    };
  }

  /* ---------- Fallback Canvas 2D (si no hay WebGL o sin internet) ---------- */
  function initFallback2D(canvas, mode) {
    const ctx = canvas.getContext('2d');
    const nodes = Array.from({ length: 28 }, (_, i) => ({
      x: Math.random(),
      y: Math.random(),
      vx: (Math.random() - 0.5) * 0.002,
      vy: (Math.random() - 0.5) * 0.002,
      label: i % 2 === 0 ? '0' : '1',
      color: i % 3 === 0 ? '#EA7B3C' : i % 3 === 1 ? '#26A69A' : '#9B5DE5'
    }));

    function resize() {
      const p = canvas.parentElement;
      if (!p) return;
      canvas.width = p.clientWidth || 400;
      canvas.height = p.clientHeight || 400;
    }
    resize();

    function animate() {
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);
      ctx.font = 'bold 18px monospace';
      for (const n of nodes) {
        n.x = (n.x + n.vx + 1) % 1;
        n.y = (n.y + n.vy + 1) % 1;
        ctx.fillStyle = n.color;
        ctx.fillText(mode === 'cpu' ? '0x10' : n.label, n.x * w, n.y * h);
      }
    }
    return { animate, resize };
  }

  function boot() {
    const s1 = initHeroScene('threeHero', false);
    const s2 = initCpuScene('threeCpu');
    const s3 = initHeroScene('threeOutro', true);
    if (s1) scenes.push(s1);
    if (s2) scenes.push(s2);
    if (s3) scenes.push(s3);

    function loop(t) {
      for (const s of scenes) s.animate(t);
      requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);

    window.addEventListener('resize', () => {
      for (const s of scenes) s.resize();
    });
  }

  window.threeScenes = {
    boot,
    resizeAll() {
      for (const s of scenes) s.resize();
    },
    setCpuStep(step) {
      if (cpuController) cpuController.setStep(step);
    }
  };
})();
