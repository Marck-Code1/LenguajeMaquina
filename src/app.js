import gsap from 'gsap';
import { createIcons, icons } from 'lucide';
import {
  bootThreeScenes,
  resizeAllThreeScenes,
  setCpuStep3D,
  setSynthwaveHyperdrive,
  openPack3D,
  resetPackShop3D
} from './three-scenes.js';

createIcons({ icons });

const slides = Array.from(document.querySelectorAll('.slide'));
const counterEl = document.getElementById('slideCounter');
const progressFill = document.getElementById('progressFill');
const btnPrev = document.getElementById('btnPrev');
const btnNext = document.getElementById('btnNext');
const btnFullscreen = document.getElementById('btnFullscreen');
const textScaleSlider = document.getElementById('textScaleSlider');
const textScaleReset = document.getElementById('textScaleReset');

const TEXT_SCALE_KEY = 'presentationTextScale';

function applyTextScale(rawScale) {
  const scale = Math.min(1.6, Math.max(0.9, Number(rawScale) || 1));
  document.documentElement.style.setProperty('--text-scale', String(scale));
  if (textScaleSlider) textScaleSlider.value = String(scale);
  if (textScaleReset) textScaleReset.textContent = `${Math.round(scale * 100)}%`;
  try {
    localStorage.setItem(TEXT_SCALE_KEY, String(scale));
  } catch {
    // Ignore storage errors in restricted contexts
  }
}

try {
  const savedScale = localStorage.getItem(TEXT_SCALE_KEY);
  if (savedScale !== null) applyTextScale(savedScale);
} catch {
  // Ignore storage errors in restricted contexts
}

textScaleSlider?.addEventListener('input', (e) => {
  applyTextScale(e.target.value);
});

textScaleSlider?.addEventListener('change', () => {
  textScaleSlider.blur();
});

textScaleReset?.addEventListener('click', () => {
  applyTextScale(1);
  textScaleReset.blur();
});

let current = 0;
let isTransitioning = false;

const slideGracias = document.getElementById('slideGracias');
const slidePacks = document.getElementById('slidePacks');
const synthTransitionText = document.getElementById('synthTransitionText');
const synthFadeBlack = document.getElementById('synthFadeBlack');

function commitSlideChange(index) {
  slides[current].classList.remove('active');
  current = index;
  const activeSlide = slides[current];
  activeSlide.classList.add('active');

  const num = String(current + 1).padStart(2, '0');
  const total = String(slides.length).padStart(2, '0');
  counterEl.textContent = `${num} / ${total}`;
  progressFill.style.width = `${((current + 1) / slides.length) * 100}%`;

  gsap.fromTo(
    activeSlide.querySelectorAll('.code-title-block, .card-dark, .phase-card, .route-card, .barrier-card'),
    { y: 10, opacity: 0.7 },
    { y: 0, opacity: 1, duration: 0.32, stagger: 0.03, ease: 'power2.out', clearProps: 'transform,opacity' }
  );

  requestAnimationFrame(() => resizeAllThreeScenes());
}

function runSynthwaveToActivity(targetIndex) {
  isTransitioning = true;
  slideGracias.classList.add('synth-cinema');
  setSynthwaveHyperdrive(true);

  const startResize = performance.now();
  function syncExpandResize() {
    resizeAllThreeScenes();
    if (performance.now() - startResize < 900) {
      requestAnimationFrame(syncExpandResize);
    }
  }
  requestAnimationFrame(syncExpandResize);

  synthTransitionText.classList.remove('hidden');

  const tl = gsap.timeline({
    onComplete: () => {
      isTransitioning = false;
    }
  });

  tl.fromTo(synthTransitionText, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.65, delay: 0.45, ease: 'power2.out' })
    .to(synthFadeBlack, { opacity: 1, duration: 0.7, delay: 0.85, ease: 'power2.inOut' })
    .add(() => {
      synthTransitionText.classList.add('hidden');
      synthTransitionText.style.opacity = '0';
      slideGracias.classList.remove('synth-cinema');
      setSynthwaveHyperdrive(false);
      commitSlideChange(targetIndex);
    })
    .to(synthFadeBlack, { opacity: 0, duration: 0.55, ease: 'power2.out' });
}

function showSlide(index) {
  if (isTransitioning || index < 0 || index >= slides.length) return;
  const currentSlide = slides[current];
  const nextSlide = slides[index];

  if (currentSlide === slideGracias && nextSlide === slidePacks) {
    runSynthwaveToActivity(index);
    return;
  }

  commitSlideChange(index);
}

btnPrev.addEventListener('click', () => showSlide(current - 1));
btnNext.addEventListener('click', () => showSlide(current + 1));

btnFullscreen.addEventListener('click', () => {
  if (!document.fullscreenElement) {
    document.documentElement.requestFullscreen?.();
  } else {
    document.exitFullscreen?.();
  }
});

document.addEventListener('keydown', (e) => {
  if (['ArrowRight', ' ', 'PageDown'].includes(e.key)) {
    e.preventDefault();
    showSlide(current + 1);
  } else if (['ArrowLeft', 'PageUp'].includes(e.key)) {
    e.preventDefault();
    showSlide(current - 1);
  } else if (e.key.toLowerCase() === 'f') {
    btnFullscreen.click();
  }
});

document.querySelectorAll('#tocList li').forEach((li) => {
  li.addEventListener('click', () => {
    const target = Number(li.dataset.goto);
    if (!Number.isNaN(target)) showSlide(target);
  });
});

/* ---------- Slide 03: Visor Binario <-> Hex + Onda Eléctrica SVG ---------- */
let byteVal = 0xB8;
const bitsHighEl = document.getElementById('bitsHigh');
const bitsLowEl = document.getElementById('bitsLow');
const hexHighEl = document.getElementById('hexHigh');
const hexLowEl = document.getElementById('hexLow');
const readHexEl = document.getElementById('readHex');
const readDecEl = document.getElementById('readDec');
const readBinEl = document.getElementById('readBin');
const signalSvg = document.getElementById('signalSvg');
const waveHexLabel = document.getElementById('waveHexLabel');

function renderSignalWave(binStr, hexStr) {
  waveHexLabel.textContent = `0x${hexStr}`;
  const stepW = 74;
  const startX = 24;
  const yHigh = 24;
  const yLow = 82;

  let pathD = '';
  let labels = '';
  for (let i = 0; i < 8; i++) {
    const bit = binStr[i] === '1';
    const x1 = startX + i * stepW;
    const x2 = x1 + stepW;
    const y = bit ? yHigh : yLow;
    pathD += i === 0 ? `M ${x1} ${y} L ${x2} ${y}` : ` L ${x1} ${y} L ${x2} ${y}`;
    labels += `<text x="${x1 + stepW / 2}" y="${bit ? 15 : 102}" fill="${bit ? '#EA7B3C' : '#9A9EAE'}" font-size="14" font-family="JetBrains Mono, monospace" text-anchor="middle">${binStr[i]}</text>`;
  }

  signalSvg.innerHTML = `
    <line x1="16" y1="${yHigh}" x2="624" y2="${yHigh}" stroke="#3E404A" stroke-dasharray="4 4" />
    <line x1="16" y1="${yLow}" x2="624" y2="${yLow}" stroke="#3E404A" stroke-dasharray="4 4" />
    <path d="${pathD}" fill="none" stroke="#26A69A" stroke-width="3.5" stroke-linejoin="miter" />
    ${labels}
  `;
}

function renderByte() {
  const bin = byteVal.toString(2).padStart(8, '0');
  const hex = byteVal.toString(16).toUpperCase().padStart(2, '0');

  hexHighEl.textContent = hex[0];
  hexLowEl.textContent = hex[1];
  readHexEl.textContent = `0x${hex}`;
  readDecEl.textContent = String(byteVal);
  readBinEl.textContent = `${bin.slice(0, 4)} ${bin.slice(4)}`;

  bitsHighEl.innerHTML = '';
  bitsLowEl.innerHTML = '';

  for (let i = 0; i < 8; i++) {
    const bitPos = 7 - i;
    const isOn = (byteVal >> bitPos) & 1;
    const btn = document.createElement('button');
    btn.className = `bit-btn ${isOn ? 'on' : ''}`;
    btn.textContent = String(isOn);
    btn.title = `Bit ${bitPos} (peso ${1 << bitPos})`;
    btn.addEventListener('click', () => {
      byteVal ^= (1 << bitPos);
      renderByte();
    });
    if (i < 4) bitsHighEl.appendChild(btn);
    else bitsLowEl.appendChild(btn);
  }

  renderSignalWave(bin, hex);
}

document.querySelectorAll('[data-byte]').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('[data-byte]').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    byteVal = parseInt(btn.dataset.byte, 16);
    renderByte();
  });
});
renderByte();

/* ---------- Slide 09: Barreras x64 Moderno ---------- */
const barrierDetails = {
  api: {
    title: '1. Pedir servicios al Sistema Operativo (API de Windows)',
    text: 'Windows bloquea el acceso directo al hardware por seguridad; usar <code>INT 21h</code> provoca un fallo inmediato. Para tareas básicas dependes de librerías del sistema (<code>kernel32.dll</code>) con funciones como:<br>• <code>WriteConsoleA</code> — solicita a Windows imprimir texto en la consola.<br>• <code>ExitProcess</code> — avisa al sistema operativo que el programa terminó correctamente.'
  },
  tools: {
    title: '2. Usar ensambladores y enlazadores modernos',
    text: 'Un <code>.exe</code> moderno exige un formato estricto, reglas exactas para pasar parámetros y protecciones de memoria. En lugar de programarlo a mano, delegas ese trabajo a las herramientas del sistema (como <strong>NASM</strong> + <strong>GCC / Link</strong>), que generan un binario compatible con Windows 11.'
  }
};

const barrierDetailEl = document.getElementById('barrierDetail');
document.querySelectorAll('[data-barrier]').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('[data-barrier]').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    const d = barrierDetails[btn.dataset.barrier];
    barrierDetailEl.innerHTML = `<h4 class="accent-orange">${d.title}</h4><p>${d.text}</p>`;
  });
});

/* ---------- Slide 10: Toggle Hex / Binario de Instrucción ---------- */
const instrSummaryContent = {
  hex: `<h4 class="accent-orange">Lectura completa: 0x10120005 → ADD R1, R2, #5</h4>
        <p>En hexadecimal lo leemos compacto; la instrucción ordena: <strong>Suma</strong> (<code>10</code>) el valor de <code>R2</code> (<code>2</code>) más la constante <code>5</code> (<code>0005</code>) y guarda el resultado en <code>R1</code> (<code>1</code>).</p>`,
  bin: `<h4 class="accent-orange">Realidad de la CPU: 00010000 0001 0010 0000000000000101</h4>
        <p>El procesador no entiende letras ni hexadecimal: solo recibe estos <strong>32 bits</strong> (pulsos de 0V y +V) repartidos exactamente en <code>8 + 4 + 4 + 16</code> bits.</p>`
};

const instrSummaryBox = document.getElementById('instrSummaryBox');
document.querySelectorAll('[data-instrmode]').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('[data-instrmode]').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    const mode = btn.dataset.instrmode;
    document.querySelectorAll('[data-hex][data-bin]').forEach((el) => {
      el.textContent = el.dataset[mode];
    });
    if (instrSummaryBox) instrSummaryBox.innerHTML = instrSummaryContent[mode];
  });
});

/* ---------- Slide 12: CPU 3D Steps ---------- */
const cpuMessages = {
  idle: '<strong>Estado:</strong> La instrucción <code>0x10120005</code> espera en RAM <code>0x0100</code>, lista para el ciclo <strong>FETCH</strong>.',
  fetch: '<strong>1. FETCH:</strong> El bus transporta los 4 bytes <code>10 12 00 05</code> desde la RAM hacia la Unidad de Control.',
  decode: '<strong>2. DECODE:</strong> La Unidad de Control parte <code>0x10120005</code>: <code>10</code> = ADD (8b), <code>1</code> = R1 dest (4b), <code>2</code> = R2 origen (4b) y <code>0005</code> = constante 5 (16b).',
  execute: '<strong>3. EXECUTE:</strong> La ALU suma <code>R2 (10) + 5</code> y escribe <code>15</code> directamente en el registro físico <code>R1</code>.'
};
const cpuStatusBox = document.getElementById('cpuStatusBox');

document.querySelectorAll('[data-cpustep]').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('[data-cpustep]').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    const step = btn.dataset.cpustep;
    cpuStatusBox.innerHTML = cpuMessages[step];
    setCpuStep3D(step);
  });
});

/* ---------- Slide 13: C# Tabs (TASM vs NASM x64 vs Binario) ---------- */
const csSnippets = {
  tasm: {
    code: `// Opción A: Traducir cuádruplo [Op, Arg1, Arg2, Res] a TASM 16-bit (DOSBox)
public string TraducirATasm(string op, string arg1, string arg2, string res)
{
    var asm = new StringBuilder();
    if (op == "+")
    {
        asm.AppendLine($"    MOV AX, {arg1}");   // Carga operando 1 en AX (16 bits)
        asm.AppendLine($"    ADD AX, {arg2}");   // Suma operando 2 o inmediato
        asm.AppendLine($"    MOV {res}, AX");    // Guarda resultado en memoria
    }
    return asm.ToString();
}
// Compilar: tasm prog.asm && tlink prog.obj  --> Correr en DOSBox`,
    explain: `<h4 class="accent-orange">Ruta 16-bit: TASM + DOSBox</h4>
      <ul class="bullet-list-md">
        <li>Tu compilador en C# genera un archivo <code>.asm</code> sencillo de 16 bits.</li>
        <li>No necesitas preocuparte por Shadow Space ni cabeceras PE64.</li>
        <li><strong>tasm</strong> crea el <code>.obj</code> y <strong>tlink</strong> el <code>.exe</code> para correrlo en DOSBox.</li>
      </ul>`
  },
  nasm64: {
    code: `// Opción B: Traducir a NASM x64 para correr NATIVO en Windows 11
public string GenerarNasmWin64(int valorA)
{
    return $@"default rel
extern printf, ExitProcess
section .data
    fmt db ""Resultado: %d"", 10, 0
section .text
    global main
main:
    sub rsp, 40          ; 32 bytes Shadow Space + alineación 16B
    mov eax, {valorA}
    add eax, 5           ; x = a + 5 en registro de 32/64 bits
    lea rcx, [fmt]       ; Arg 1 en RCX (Microsoft x64 ABI)
    mov edx, eax         ; Arg 2 en RDX
    call printf
    xor ecx, ecx
    call ExitProcess";
}
// Compilar nativo: nasm -f win64 prog.asm && gcc prog.obj -o prog.exe`,
    explain: `<h4 class="accent-cyan">Ruta Nativa: NASM x64 + GCC</h4>
      <ul class="bullet-list-md">
        <li>Observa el <code>sub rsp, 40</code> obligatorio por la ABI de Windows x64.</li>
        <li>Usas <code>nasm -f win64</code> para generar el <code>.obj</code> y <code>gcc</code> (MinGW) como linker.</li>
        <li>El <code>prog.exe</code> resultante corre <strong>directo en Windows 11</strong> sin emulador.</li>
      </ul>`
  },
  emit: {
    code: `// Opción C: Cómo el ensamblador empaqueta los bits internamente
public class EmisorCodigoMaquina
{
    private readonly BinaryWriter _salida;

    public void EmitirInstruccion(byte opcode, byte regDest, byte regSrc, ushort imm)
    {
        uint instruccion = ((uint)opcode << 24)
                         | ((uint)(regDest & 0x0F) << 20)
                         | ((uint)(regSrc  & 0x0F) << 16)
                         | ((uint)imm & 0xFFFF);

        _salida.Write(instruccion); // Escribe 4 bytes físicos (ej. 0x10120005)
    }
}`,
    explain: `<h4 class="accent-purple">Empaquetado binario por dentro</h4>
      <ul class="bullet-list-md">
        <li>Así es como TASM o NASM convierten cada línea en bytes reales.</li>
        <li><code>&lt;&lt; 24</code> posiciona el Opcode y <code>|</code> combina los 4 campos.</li>
        <li><code>BinaryWriter</code> escribe los 32 bits exactos al archivo objeto.</li>
      </ul>`
  }
};

const csCodeView = document.getElementById('csCodeView');
const csExplain = document.getElementById('csExplain');

function escapeHtml(str) {
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

const CS_TOKEN_RE =
  /(\/\/[^\n]*)|(\$@"(?:""|[^"])*"|\$?"(?:\\.|[^"\\])*")|\b(public|private|readonly|class|void|string|int|byte|ushort|uint|var|if|return|new)\b|\b(StringBuilder|BinaryWriter)\b|\b(0x[0-9A-Fa-f]+|\d+)\b|([&<>])/g;

function highlightCSharp(code) {
  return code.replace(CS_TOKEN_RE, (match, comment, str, kw, type, num, htmlChar) => {
    if (comment) return `<span class="hl-comment">${escapeHtml(comment)}</span>`;
    if (str) return `<span class="hl-string">${escapeHtml(str)}</span>`;
    if (kw) return `<span class="hl-keyword">${kw}</span>`;
    if (type) return `<span class="hl-type">${type}</span>`;
    if (num) return `<span class="hl-number">${num}</span>`;
    if (htmlChar) return escapeHtml(htmlChar);
    return match;
  });
}

function renderCsTab(key) {
  const tab = csSnippets[key];
  csCodeView.innerHTML = `<code>${highlightCSharp(tab.code)}</code>`;
  csExplain.innerHTML = tab.explain;
}

document.querySelectorAll('[data-cstabs]').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('[data-cstabs]').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    renderCsTab(btn.dataset.cstabs);
  });
});
renderCsTab('tasm');

/* ---------- Slide 14: Quiz Toggle ---------- */
const btnShowAnswer = document.getElementById('btnShowAnswer');
const quizAnswer = document.getElementById('quizAnswer');
if (btnShowAnswer && quizAnswer) {
  btnShowAnswer.addEventListener('click', () => {
    quizAnswer.classList.toggle('hidden');
    btnShowAnswer.textContent = quizAnswer.classList.contains('hidden')
      ? 'Mostrar respuesta'
      : 'Ocultar respuesta';
  });
}

/* ---------- Slide 15: Tienda de Packs (10 Cartas) ---------- */
const packCardsData = [
  // 4 Comunes: palabras interesantes del alfabeto / bajo nivel
  {
    rarity: 'comun',
    rarityLabel: 'COMÚN',
    colorHex: 0x26A69A,
    category: 'Alfabeto & Hexspeak',
    title: '0xCAFE',
    body: 'Como el hexadecimal usa las letras A–F, los programadores forman palabras reales ("Hexspeak") para marcar direcciones de memoria fáciles de detectar, como 0xCAFE, 0xBABE o 0xDEAD.'
  },
  {
    rarity: 'comun',
    rarityLabel: 'COMÚN',
    colorHex: 0x26A69A,
    category: 'Alfabeto Binario',
    title: 'NIBBLE',
    body: 'Así se llama a un grupo de exactamente 4 bits (medio byte). Es la unidad perfecta porque cada dígito hexadecimal (0–F) representa justo un Nibble.'
  },
  {
    rarity: 'comun',
    rarityLabel: 'COMÚN',
    colorHex: 0x26A69A,
    category: 'Alfabeto de Máquina',
    title: 'OPCODE',
    body: 'Abreviatura de "Operation Code". Es la parte de la instrucción binaria que le indica al procesador qué acción realizar (sumar, restar, mover o saltar).'
  },
  {
    rarity: 'comun',
    rarityLabel: 'COMÚN',
    colorHex: 0x26A69A,
    category: 'Alfabeto & Texto',
    title: '0x41 = "A"',
    body: 'El procesador no conoce letras ni palabras: en memoria solo existen voltajes. La letra "A" en realidad se guarda como el byte 0x41 (0100 0001).'
  },
  {
    rarity: 'comun',
    rarityLabel: 'COMÚN',
    colorHex: 0x26A69A,
    category: 'Alfabeto & Hexspeak',
    title: '0xDEAD',
    body: 'Otro clásico del "Hexspeak": los ingenieros lo usan como marca centinela en memoria para detectar bloques vacíos o errores rápido en un volcado hex.'
  },
  {
    rarity: 'comun',
    rarityLabel: 'COMÚN',
    colorHex: 0x26A69A,
    category: 'Alfabeto Binario',
    title: 'BIT',
    body: 'Viene de "Binary Digit". Es la unidad mínima de información: literalmente un solo pulso eléctrico (0 = apagado, 1 = encendido).'
  },
  {
    rarity: 'comun',
    rarityLabel: 'COMÚN',
    colorHex: 0x26A69A,
    category: 'Alfabeto Binario',
    title: 'BYTE',
    body: 'Grupo de 8 bits juntos. Con un solo byte puedes representar cualquier número entero sin signo del 0 al 255 (de 0x00 a 0xFF).'
  },
  {
    rarity: 'comun',
    rarityLabel: 'COMÚN',
    colorHex: 0x26A69A,
    category: 'Alfabeto de Máquina',
    title: 'WORD',
    body: 'En arquitecturas de 16 bits como el 8086 (TASM), un WORD equivale a 2 bytes (16 bits): justo el tamaño del registro AX.'
  },
  {
    rarity: 'comun',
    rarityLabel: 'COMÚN',
    colorHex: 0x26A69A,
    category: 'Alfabeto & Cadenas',
    title: '0x00 (NULL)',
    body: 'El byte cero (0000 0000) sirve como señal de alto: le avisa a funciones como printf dónde termina una cadena de texto en RAM.'
  },
  {
    rarity: 'comun',
    rarityLabel: 'COMÚN',
    colorHex: 0x26A69A,
    category: 'Alfabeto de Máquina',
    title: 'NOP (0x90)',
    body: 'Significa "No Operation": es una instrucción real de máquina que le dice al procesador "no hagas nada este ciclo y pasa al siguiente".'
  },
  {
    rarity: 'comun',
    rarityLabel: 'COMÚN',
    colorHex: 0x26A69A,
    category: 'Alfabeto Hexadecimal',
    title: '0xFF',
    body: 'Todos los 8 bits encendidos al mismo tiempo (1111 1111 = 255). Es el valor máximo que cabe en 1 byte sin signo.'
  },
  {
    rarity: 'comun',
    rarityLabel: 'COMÚN',
    colorHex: 0x26A69A,
    category: 'Alfabeto Binario',
    title: 'MSB / LSB',
    body: 'En un byte, el bit más a la izquierda (Most Significant Bit) vale 128, mientras que el de la derecha (Least Significant Bit) vale 1.'
  },
  {
    rarity: 'comun',
    rarityLabel: 'COMÚN',
    colorHex: 0x26A69A,
    category: 'Alfabeto en Memoria',
    title: 'ENDIAN',
    body: 'En x86/x64 (Little-Endian), los bytes de un número grande se guardan "al revés" en la RAM: primero el byte menos significativo.'
  },
  {
    rarity: 'comun',
    rarityLabel: 'COMÚN',
    colorHex: 0x26A69A,
    category: 'Alfabeto & Texto',
    title: '0x20 (SPACE)',
    body: 'Incluso un espacio en blanco ocupa memoria real: en binario es 0010 0000 (0x20), y sin ese byte las palabras saldrían pegadas.'
  },
  // 4 Épicas: preguntas sobre la exposición
  {
    rarity: 'epica',
    rarityLabel: 'ÉPICA',
    colorHex: 0x9B5DE5,
    category: 'Pregunta · Compiladores',
    title: '¿Tu compilador en C# escribe 0 y 1 a mano?',
    body: 'Cuando terminas la fase de optimización, ¿el compilador genera los bits directamente o qué hace en realidad?',
    answer: 'No escribe 0 y 1 a mano: traduce el Código Intermedio a texto ensamblador (o bytecode) y delega el empaquetado binario al Ensamblador y Linker.'
  },
  {
    rarity: 'epica',
    rarityLabel: 'ÉPICA',
    colorHex: 0x9B5DE5,
    category: 'Pregunta · TASM vs Windows 11',
    title: '¿Por qué TASM necesita DOSBox hoy?',
    body: 'Si compilas un .EXE con TASM + TLINK, ¿por qué no abre directo con doble clic en Windows 11?',
    answer: 'Porque TASM genera código de 16 bits (Modo Real) y Windows 11 de 64 bits eliminó el subsistema NTVDM que ejecutaba programas de 16 bits.'
  },
  {
    rarity: 'epica',
    rarityLabel: 'ÉPICA',
    colorHex: 0x9B5DE5,
    category: 'Pregunta · Representación',
    title: '¿Por qué usamos Hexadecimal?',
    body: 'Si la CPU solo trabaja con pulsos de voltaje (0 y 1), ¿para qué nos sirve escribir cosas como 0xB8?',
    answer: 'Para hacerlo legible sin perder precisión: 1 dígito hexadecimal compacta exactamente 4 bits, así que 1 byte siempre son 2 dígitos hex.'
  },
  {
    rarity: 'epica',
    rarityLabel: 'ÉPICA',
    colorHex: 0x9B5DE5,
    category: 'Pregunta · Sistema Operativo',
    title: '¿Qué pasa si usas INT 21h en x64?',
    body: 'En x64 moderno, tu programa ya no controla el hardware directamente. ¿Cómo imprime texto en pantalla?',
    answer: 'Windows bloquea interrupciones directas por seguridad; el programa debe pedirle el servicio a la API del Sistema Operativo (como kernel32.dll).'
  },
  // 2 Legendarias: preguntas clave de la exposición
  {
    rarity: 'legendaria',
    rarityLabel: 'LEGENDARIA',
    colorHex: 0xEA7B3C,
    category: 'Pregunta Estrella · C#',
    title: '¿A qué traducir tu IR en C# para correr en x64?',
    body: 'Menciona una ruta práctica para que tu compilador en C# corra en una PC moderna sin programar tu propia máquina virtual.',
    answer: 'Emitir ensamblador NASM x64 (nativo en Windows), transpilar a C/LLVM, o generar bytecode para una VM ya existente como la JVM.'
  },
  {
    rarity: 'legendaria',
    rarityLabel: 'LEGENDARIA',
    colorHex: 0xEA7B3C,
    category: 'Pregunta Estrella · CPU',
    title: '¿Qué módulo de la CPU calcula 10 + 5?',
    body: 'En el ciclo FETCH → DECODE → EXECUTE, ¿qué componente físico realiza la suma final?',
    answer: 'La ALU (Unidad Aritmético-Lógica) durante la fase EXECUTE, tomando los datos de los registros.'
  }
];

const packDeckCounter = document.getElementById('packDeckCounter');
const btnResetDeck = document.getElementById('btnResetDeck');
const btnOpenRandomPack = document.getElementById('btnOpenRandomPack');
const cardRevealOverlay = document.getElementById('cardRevealOverlay');
const revealedCard = document.getElementById('revealedCard');
const cardRarityBadge = document.getElementById('cardRarityBadge');
const cardCategoryLabel = document.getElementById('cardCategoryLabel');
const cardTitle = document.getElementById('cardTitle');
const cardBody = document.getElementById('cardBody');
const cardAnswerBox = document.getElementById('cardAnswerBox');
const btnRevealAnswer = document.getElementById('btnRevealAnswer');
const btnBackToShop = document.getElementById('btnBackToShop');

let remainingCards = [];
let isPackBusy = false;

function resetPackDeck() {
  remainingCards = [...packCardsData];
  for (let i = remainingCards.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [remainingCards[i], remainingCards[j]] = [remainingCards[j], remainingCards[i]];
  }
  updateDeckHud();
  closeCardOverlay();
}

function updateDeckHud() {
  if (packDeckCounter) {
    packDeckCounter.textContent = `Cartas restantes: ${remainingCards.length} / ${packCardsData.length}`;
  }
  const empty = remainingCards.length === 0;
  if (btnOpenRandomPack) {
    btnOpenRandomPack.disabled = empty || isPackBusy;
    btnOpenRandomPack.textContent = empty ? 'Mazo vacío' : 'Abrir pack';
  }
}

function showRevealedCard(card) {
  revealedCard.className = `revealed-card rarity-${card.rarity}`;
  cardRarityBadge.textContent = card.rarityLabel;
  cardCategoryLabel.textContent = card.category;
  cardTitle.textContent = card.title;
  cardBody.textContent = card.body;

  cardAnswerBox.classList.add('hidden');
  cardAnswerBox.textContent = card.answer || '';

  if (card.answer) {
    btnRevealAnswer.classList.remove('hidden');
  } else {
    btnRevealAnswer.classList.add('hidden');
  }

  cardRevealOverlay.classList.remove('hidden');
  gsap.fromTo(
    revealedCard,
    { scale: 0.72, y: 24, opacity: 0 },
    { scale: 1, y: 0, opacity: 1, duration: 0.38, ease: 'back.out(1.4)' }
  );
}

function closeCardOverlay() {
  isPackBusy = false;
  cardRevealOverlay?.classList.add('hidden');
  resetPackShop3D();
  updateDeckHud();
}

btnOpenRandomPack?.addEventListener('click', () => {
  if (isPackBusy || remainingCards.length === 0) return;
  isPackBusy = true;
  updateDeckHud();
  const drawn = remainingCards.pop();
  openPack3D(drawn.colorHex, () => {
    showRevealedCard(drawn);
    updateDeckHud();
  });
});

btnRevealAnswer?.addEventListener('click', () => {
  cardAnswerBox.classList.remove('hidden');
  btnRevealAnswer.classList.add('hidden');
  gsap.fromTo(cardAnswerBox, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.25 });
});

btnBackToShop?.addEventListener('click', closeCardOverlay);
btnResetDeck?.addEventListener('click', resetPackDeck);

resetPackDeck();

bootThreeScenes();
