# Portfolio de Borja Chacón Álvarez

Mi página web personal: proyectos, experiencia, formación y contacto.

**Verla:** https://borjachaconalvarez.github.io/portfolio-Borja-Chacon/

- Angular con páginas generadas de antemano, en español e inglés, en claro y oscuro.
- La ilustración de la portada se mueve con WebGL y los proyectos se dibujan en 3D sobre `canvas`, sin librerías.
- Respeta la opción del sistema de reducir el movimiento y se puede usar con el teclado.

## Trabajar en ella

```bash
npm install
npm start      # la abre en local
npm test       # pasa los tests
npm run build  # la compila en dist/portfolio/browser
```

Los proyectos, los trabajos y los estudios están en `src/app/core/content.ts`; los textos, en `src/app/core/texts.ts`.
Cada cambio en `main` se prueba y se publica solo (`.github/workflows/publicar.yml`).

Letras: Bricolage Grotesque y Figtree (licencias en `src/fonts`).
