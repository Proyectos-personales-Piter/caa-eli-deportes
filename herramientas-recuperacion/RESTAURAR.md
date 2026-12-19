# Herramientas de recuperación

Este repositorio **es** el sitio completo, tal como quedó al 19-12-2026, y funciona solo con GitHub Pages:
**https://proyectos-personales-piter.github.io/caa-eli-deportes/**

Activación (una sola vez): Settings → Pages → *Deploy from a branch* → rama `main`, carpeta `/ (root)` → Save.

## Qué contiene (raíz)
- `index.html`, `app.js`, `data.js`, `engine.js`, `assets.js`, `edicion.js`, `ediciones.json`, `2027/`: **Dioses del Olimpo** (edición 2026 + selector 2027).
- `intercarrera/`: Torneo Intercarreras USM 2026 (+ `2027/`, `mascotas/`).
- `ajedrez/`: Torneo de Ajedrez CAA ELI 2026 (+ `2027/`).
- `basquetbol/`: Corto Circuito 3x3 CAAELI 2026 (+ `2027/`).
- `portada/`: portada "Deportes CAA ELI".
- `herramientas-recuperacion/`: esta carpeta.

Todo usa rutas relativas, así que funciona bajo cualquier usuario y nombre de repositorio. Si lo copias a otro, solo cambia la dirección absoluta en `ajedrez-basquetbol-fuente/build.py` (variable `ABS`) y vuelve a generar.

## Cómo seguir editando
- **Dioses:** editar `data.js` (resultados, equipos, goleadores) y subir el archivo.
- **Ajedrez / Básquetbol:** en `ajedrez-basquetbol-fuente/` editar `ajedrez.json` o `basq.json` y ejecutar `python3 build.py rel`; subir lo generado en `out_rel/` a `ajedrez/` y `basquetbol/`.
- **Intercarreras:** en `intercarrera-fuente/` editar `data.json` y ejecutar `python3 build.py`; subir el `index.html` resultante a `intercarrera/`.

## Si desaparece este repositorio también
Existe un respaldo privado comprimido: repositorio `respaldo-caa-eli` (misma cuenta), con los zips de los sitios y los Excel/PDF originales de los organizadores.

## Pendiente de la edición 2026
- Ajedrez: cargar los marcadores al mejor de 3 y las fechas de final y tercer lugar (`ajedrez.json`).
- Dioses: marcador del tercer lugar (Bokaseka vs Blackout), penales de la semifinal 2.
