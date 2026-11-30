# Gracias, perro.

Un agradecimiento a Perro Sanxe. Haz clic en el perro: se le abre la cabeza, salen todas las reformas y se vuelve a cerrar.

**Web:** https://lupin72.github.io/perrosanxe/

## Stack

- [Astro](https://astro.build): página estática
- [three.js](https://threejs.org): modelo 3D (`public/models/cane.glb`), OrbitControls, confeti con `InstancedMesh`
- [GSAP](https://gsap.com) + SplitText: animaciones tipográficas
- Tipos: Bricolage Grotesque (variable, `wght` + `wdth`) e Instrument Serif

## Desarrollo

```sh
npm install
npm run dev      # http://localhost:4321/perrosanxe/
npm run build
```

- Reformas: `src/data/reforms.ts`
- Escena y secuencias: `src/scripts/main.ts`
- Estilos: `src/styles/global.css`

La cabeza abierta no es un segundo modelo: es el grupo `Testa` subido 1.05 en Y (como en `cane_aperto.glb`), animado en tiempo real.

Cada push a `main` se publica en GitHub Pages.
