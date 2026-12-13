# Plan de Reingeniería de Software — TechStock Mini (v1.0 → v2.0)

**Integrantes del equipo:**
- Mateo Ernesto Pimienta Insuasty (`mpimien5@estudiante.ibero.edu.co` | ID Banner: `100162140`)
- Estevan Zankar

**Asignatura:** Mantenimiento de Software (`ISV22370_PISV_A1_202634_C2_VI`)  
**Docente:** Ing. Rogelio Vásquez Bernal

---

## 1. Diagnóstico Inicial de Deuda Técnica (Línea Base v1.0)
Al aplicar comprensión del software e ingeniería inversa sobre `app.js` (157 líneas) e `index.html`, se identificaron cinco problemas principales:
1. **Acoplamiento monolítico:** Un solo archivo `app.js` mezcla almacenamiento (`localStorage`), validación de formularios, filtrado, tema oscuro, exportación CSV, auditoría y manipulación directa del DOM.
2. **Complejidad ciclomática concentrada:** El manejador `submit` alcanza una complejidad de McCabe de $V(G) = 8$ y la arquitectura no permite probar reglas de negocio de forma aislada.
3. **Riesgo de seguridad (XSS):** `renderItems()` y `renderAudit()` insertan texto del usuario mediante `innerHTML`, lo que permite ejecutar etiquetas HTML si un usuario ingresa caracteres especiales.
4. **Eventos acoplados al HTML:** Cada fila generada usa un atributo `onclick="deleteItem(...)"` inline.
5. **Ausencia de pruebas automatizadas:** `v1.0` cuenta con 0 pruebas automatizadas que validen regresiones tras cambios futuros.

---

## 2. Fases del Plan de Reingeniería y Criterios de Aceptación

| Fase | Responsables | Actividades clave | Criterios de aceptación |
| :--- | :--- | :--- | :--- |
| **1. Análisis y línea base** | Mateo Pimienta y Estevan Zankar | Medir `app.js` con `analizar_complejidad.mjs`, capturar `v1.0` y definir la arquitectura objetivo. | Archivo `metrics_v1.json` generado y diagrama comparativo definido. |
| **2. Refactorización modular** | Mateo Pimienta (`storage`, `validator`, `audit`, `export`) | Extraer la lógica pura en módulos independientes bajo `src/js/` con funciones pequeñas ($V(G) \le 4$) y migración segura `v1 → v2`. | 4 módulos core funcionando en navegador y Node.js sin dependencias circulares. |
| **3. Seguridad y UI accesible** | Estevan Zankar (`ui`, `theme`, `main`, `index.html`, `styles.css`) | Reemplazar `innerHTML` por `createElement` + `textContent` + `replaceChildren()`, eliminar `onclick` inline y aplicar `aria-invalid`, `<search>` y `<meta name="color-scheme">`. | `0` usos de `innerHTML`, `0` `onclick` inline y validación accesible en modo claro/oscuro. |
| **4. Pruebas y entrega Git Flow** | Mateo Pimienta y Estevan Zankar | Ejecutar `tests/reingenieria.test.js`, auditar complejidad `v2.0`, verificar `.gitignore` con `git check-ignore -v` e integrar en `develop` → `testing` → `main`. | 100% de pruebas aprobadas, reducción de $V(G)$ máximo y rama `main` actualizada con tag `v2.0.0-reingenieria`. |
