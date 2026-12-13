# TechStock Mini — Gestor de Inventario y Tareas (v2.0)

Aplicación web ligera para gestionar productos en inventario y tareas operativas, evolucionada mediante **Reingeniería de Software** para la **Actividad 6 — Aplicar técnicas de mantenimiento de software** de la asignatura *Mantenimiento de software* (Corporación Universitaria Iberoamericana).

## Integrantes del equipo
- **Mateo Ernesto Pimienta Insuasty** (`mpimien5@estudiante.ibero.edu.co` | ID Banner: `100162140`)
- **Estevan Zankar**

## Arquitectura modular (v2.0)
El código monolítico inicial (`app.js`) fue reestructurado en 7 módulos con responsabilidades separadas bajo `src/js/`:
- `src/js/storage.js`: Persistencia en `localStorage`, migración automática `v1 → v2` y recuperación ante JSON corrupto.
- `src/js/validator.js`: Reglas de validación de entradas y filtrado combinado.
- `src/js/audit.js`: Historial acotado de auditoría (máximo 8 eventos recientes).
- `src/js/export.js`: Generación y descarga de archivos CSV con escape seguro.
- `src/js/theme.js`: Control de tema claro/oscuro sincronizado con `<meta name="color-scheme">`.
- `src/js/ui.js`: Renderizado seguro del DOM mediante `createElement`, `textContent` y `replaceChildren()` (cero `innerHTML`).
- `src/js/main.js`: Orquestación de eventos sin manejadores `onclick` inline.

## Pruebas y análisis de complejidad
```powershell
node tests/reingenieria.test.js
node scripts/analizar_complejidad.mjs
```

## Estructura de ramas (Git Flow por entornos)
- `main`: Entorno estable de producción (`v1.0.0-base` y `v2.0.0-reingenieria`).
- `testing`: Entorno de validación e integración previa a `main`.
- `develop`: Entorno de desarrollo donde se integran mejoras.
- `reingenieria/techstock-v2`: Rama de reingeniería aplicada en la Actividad 6.
- `feature/hu1-filtro-categoria` a `feature/hu5-auditoria-respaldo`: Ramas históricas de la Actividad 4.

## Documentación técnica
- Historias de usuario: [docs/historias_usuario.md](docs/historias_usuario.md)
- Plan de reingeniería: [docs/plan_reingenieria.md](docs/plan_reingenieria.md)
