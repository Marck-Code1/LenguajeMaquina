/**
 * Lógica interactiva de la presentación: navegación, visor binario/hex,
 * traductor 3-Direcciones / Código P -> TASM, anatomía de bits y ejemplos C#.
 */
(function () {
  const slides = Array.from(document.querySelectorAll('.slide'));
  const counterEl = document.getElementById('slideCounter');
  const progressFill = document.getElementById('progressFill');
  const btnPrev = document.getElementById('btnPrev');
  const btnNext = document.getElementById('btnNext');
  const btnFullscreen = document.getElementById('btnFullscreen');

  let current = 0;

  function showSlide(index) {
    if (index < 0 || index >= slides.length) return;
    slides[current].classList.remove('active');
    current = index;
    slides[current].classList.add('active');

    const num = String(current + 1).padStart(2, '0');
    const total = String(slides.length).padStart(2, '0');
    counterEl.textContent = `${num} / ${total}`;
    progressFill.style.width = `${((current + 1) / slides.length) * 100}%`;

    if (window.threeScenes) {
      setTimeout(() => window.threeScenes.resizeAll(), 40);
    }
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

  // Índice interactivo (Slide 02)
  document.querySelectorAll('#tocList li').forEach((li) => {
    li.addEventListener('click', () => {
      const target = Number(li.dataset.goto);
      if (!Number.isNaN(target)) showSlide(target);
    });
  });

  /* ---------- Slide 03: Visor Interactivo Binario <-> Hex ---------- */
  let byteVal = 0xB8;
  const bitsHighEl = document.getElementById('bitsHigh');
  const bitsLowEl = document.getElementById('bitsLow');
  const hexHighEl = document.getElementById('hexHigh');
  const hexLowEl = document.getElementById('hexLow');
  const readHexEl = document.getElementById('readHex');
  const readDecEl = document.getElementById('readDec');
  const readBinEl = document.getElementById('readBin');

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
      btn.title = `Bit ${bitPos} (valor ${1 << bitPos})`;
      btn.addEventListener('click', () => {
        byteVal ^= (1 << bitPos);
        renderByte();
      });
      if (i < 4) bitsHighEl.appendChild(btn);
      else bitsLowEl.appendChild(btn);
    }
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

  /* ---------- Slide 06: Traductor Intermedio -> TASM ---------- */
  const translationExamples = {
    sum: [
      {
        title: '1. Código de 3 Direcciones',
        color: 'c-purple',
        code: `// Cuádruplos generados:\n[ +,  a,  5,  t1 ]\n[ =,  t1, _,  x  ]`,
        note: 'Cada instrucción tiene máximo un operador y un destino temporal.'
      },
      {
        title: '2. Código P (Pila)',
        color: 'c-cyan',
        code: `LOD a     ; Apila valor de 'a'\nLDC 5     ; Apila constante 5\nADI       ; Suma tope de pila\nSTO x     ; Guarda en 'x'`,
        note: 'Usa una pila implícita en lugar de variables temporales.'
      },
      {
        title: '3. Ensamblador TASM (.asm)',
        color: 'c-orange',
        code: `MOV AX, [a]  ; Carga 'a' en AX\nADD AX, 5    ; Suma inmediata\nMOV [x], AX  ; Escribe en RAM\n; Hex x86: A1.. 05 05 00 A3..`,
        note: 'TASM traduce cada mnemónico a su opcode exacto en bytes.'
      }
    ],
    if: [
      {
        title: '1. Código de 3 Direcciones',
        color: 'c-purple',
        code: `[ >,    a,  5,  t1 ]\n[ JZ,   t1, _,  L1 ]\n[ =,    1,  _,  x  ]\nL1:`,
        note: 'Las estructuras if/while se vuelven saltos condicionales a etiquetas.'
      },
      {
        title: '2. Código P (Pila)',
        color: 'c-cyan',
        code: `LOD a\nLDC 5\nGRT       ; Compara >\nFJP L1    ; Salta si falso\nLDC 1\nSTO x\nLAB L1`,
        note: 'FJP (False Jump) controla el flujo según el resultado en la pila.'
      },
      {
        title: '3. Ensamblador TASM (.asm)',
        color: 'c-orange',
        code: `MOV AX, [a]\nCMP AX, 5    ; Resta flags\nJLE L1       ; Salto si <= 5\nMOV [x], 1\nL1:`,
        note: 'TLINK resuelve la dirección numérica real de la etiqueta L1.'
      }
    ]
  };

  const transGrid = document.getElementById('translationGrid');
  function renderTranslation(key) {
    const items = translationExamples[key];
    transGrid.innerHTML = items.map((item) => `
      <div class="trans-card">
        <h4 class="${item.color}">${item.title}</h4>
        <pre class="trans-code"><code>${item.code}</code></pre>
        <p class="trans-note">${item.note}</p>
      </div>
    `).join('');
  }

  document.querySelectorAll('[data-example]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-example]').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      renderTranslation(btn.dataset.example);
    });
  });
  renderTranslation('sum');

  /* ---------- Slide 08: Anatomía de 32 bits ---------- */
  const fieldDetails = {
    opcode: {
      title: 'OPCODE — Código de Operación (Bits 31-24)',
      text: 'Indica a la Unidad de Control qué circuito activar: 0x10 = Suma (ADD), 0x20 = Resta (SUB), 0x30 = Salto (JMP).'
    },
    dest: {
      title: 'REG_DEST — Registro Destino (Bits 23-20)',
      text: 'En lenguaje máquina no existe el nombre "x". Se codifica con 4 bits el número de registro físico: 0001 = R1.'
    },
    src: {
      title: 'REG_SRC — Registro Origen (Bits 19-16)',
      text: 'Indica de qué registro leer el primer operando ("a" fue asignado a R2 = 0010).'
    },
    imm: {
      title: 'INMEDIATO / OFFSET (Bits 15-0)',
      text: 'Almacena constantes numéricas incrustadas (0x0005 = 5) o desplazamientos de memoria para saltos y arreglos.'
    }
  };

  const fieldDetailEl = document.getElementById('fieldDetail');
  document.querySelectorAll('[data-field]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-field]').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      const d = fieldDetails[btn.dataset.field];
      fieldDetailEl.innerHTML = `<h4 class="accent-orange">${d.title}</h4><p>${d.text}</p>`;
    });
  });

  /* ---------- Slide 09: CPU 3D Steps ---------- */
  const cpuMessages = {
    idle: '<strong>Estado:</strong> La instrucción <code>0x10120005</code> espera en la dirección de RAM <code>0x0100</code>. Haz clic en <strong>1. FETCH</strong>.',
    fetch: '<strong>1. FETCH:</strong> El bus transporta los 4 bytes <code>10 12 00 05</code> desde la RAM hacia la Unidad de Control.',
    decode: '<strong>2. DECODE:</strong> La Unidad de Control separa el Opcode <code>0x10</code> (ADD), destino <code>R1</code>, origen <code>R2</code> y constante <code>5</code>.',
    execute: '<strong>3. EXECUTE:</strong> La ALU suma <code>R2 (10) + 5</code> y escribe <code>15</code> directamente en el registro físico <code>R1</code>.'
  };
  const cpuStatusBox = document.getElementById('cpuStatusBox');

  document.querySelectorAll('[data-cpustep]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-cpustep]').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      const step = btn.dataset.cpustep;
      cpuStatusBox.innerHTML = cpuMessages[step];
      if (window.threeScenes) window.threeScenes.setCpuStep(step);
    });
  });

  /* ---------- Slide 10: C# Tabs ---------- */
  const csSnippets = {
    tasm: {
      code: `// Traduce un cuádruplo [Op, Arg1, Arg2, Res] a ensamblador x86 para TASM
public string TraducirCuadruploATasm(string op, string arg1, string arg2, string res)
{
    var asm = new StringBuilder();
    if (op == "+")
    {
        asm.AppendLine($"    MOV AX, {arg1}");   // Carga operando 1 en AX
        asm.AppendLine($"    ADD AX, {arg2}");   // Suma operando 2 o inmediato
        asm.AppendLine($"    MOV {res}, AX");    // Guarda resultado en destino
    }
    return asm.ToString();
}`,
      explain: `<h4 class="accent-orange">¿Por qué usar esta estrategia en C#?</h4>
        <ul class="bullet-list-md">
          <li>Tu compilador en C# solo genera texto <code>.asm</code> limpio y legible.</li>
          <li>Luego invocas <code>tasm.exe</code> y <code>tlink.exe</code> (o DOSBox) para obtener el <code>.exe</code> real.</li>
          <li>Cambia a la pestaña <strong>Opción B</strong> para ver cómo TASM empaqueta los bits por dentro.</li>
        </ul>`
    },
    emit: {
      code: `// Emite directamente una instrucción binaria de 32 bits (0x10120005)
public class EmisorCodigoMaquina
{
    private readonly BinaryWriter _salida;

    public void EmitirInstruccion(byte opcode, byte regDest, byte regSrc, ushort imm)
    {
        uint instruccion = ((uint)opcode << 24)
                         | ((uint)(regDest & 0x0F) << 20)
                         | ((uint)(regSrc  & 0x0F) << 16)
                         | ((uint)imm & 0xFFFF);

        _salida.Write(instruccion); // Escribe 4 bytes físicos en el archivo objeto
    }
}`,
      explain: `<h4 class="accent-cyan">Empaquetado de bits en C#</h4>
        <ul class="bullet-list-md">
          <li><code>&lt;&lt; 24</code> coloca el Opcode en el byte más significativo.</li>
          <li><code>&amp; 0x0F</code> asegura que cada registro ocupe exactamente 4 bits.</li>
          <li><code>|</code> une los cuatro campos en un entero de 32 bits listo para disco.</li>
        </ul>`
    }
  };

  const csCodeView = document.getElementById('csCodeView');
  const csExplain = document.getElementById('csExplain');
  document.querySelectorAll('[data-cstabs]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-cstabs]').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      const tab = csSnippets[btn.dataset.cstabs];
      csCodeView.innerHTML = `<code>${tab.code.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</code>`;
      csExplain.innerHTML = tab.explain;
    });
  });

  /* ---------- Slide 11: Quiz Toggle ---------- */
  const btnShowAnswer = document.getElementById('btnShowAnswer');
  const quizAnswer = document.getElementById('quizAnswer');
  btnShowAnswer.addEventListener('click', () => {
    quizAnswer.classList.toggle('hidden');
    btnShowAnswer.textContent = quizAnswer.classList.contains('hidden')
      ? 'Mostrar respuesta'
      : 'Ocultar respuesta';
  });

  // Inicializar Three.js
  if (window.threeScenes) {
    window.threeScenes.boot();
  }
})();
