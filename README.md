# 4.3 Lenguaje Máquina — Presentación Interactiva

Presentación web interactiva sobre **Lenguaje Máquina** (Unidad 4: Generación de Código Objeto, **SCD-1016 · Lenguajes y Autómatas II**), construida con **Vite**, **Three.js**, **GSAP** y **Lucide**.

## Requisitos

- [Node.js](https://nodejs.org/) (v18 o superior recomendado)
- [pnpm](https://pnpm.io/) (recomendado, incluye `pnpm-lock.yaml`) o `npm`

## Cómo correr la presentación

1. **Instalar dependencias:**

   ```bash
   pnpm install
   ```

   *(Si usas npm: `npm install`)*

2. **Iniciar el servidor de desarrollo:**

   ```bash
   pnpm dev
   ```

   *(Si usas npm: `npm run dev`)*

3. Abre en tu navegador la URL local que muestra Vite en la terminal (por lo general `http://localhost:5173`).

## Compilar y previsualizar (producción)

Para generar la versión optimizada en la carpeta `dist/` y previsualizarla localmente:

```bash
pnpm build
pnpm preview
```

## Controles durante la presentación

- **Siguiente diapositiva:** `→`, `Espacio`, `AvPág` (`PageDown`) o botón **Siguiente**
- **Diapositiva anterior:** `←`, `RePág` (`PageUp`) o botón **Anterior**
- **Pantalla completa:** tecla `F` o botón de pantalla completa en la barra superior
- **Tamaño de texto (proyector):** control deslizante en la barra superior (90% – 160%, con botón para restablecer a `100%`)
