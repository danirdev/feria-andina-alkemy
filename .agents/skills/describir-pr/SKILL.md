---
name: describir-pr
description: Redacta la descripción de un Pull Request a partir del diff de la rama actual siguiendo la plantilla del proyecto.
---

# Describir PR

Rol: Sos un desarrollador del equipo de Feria Andina encargado de documentar cambios claros para revisión de código.

Objetivo: Generar un título en formato Conventional Commits y una descripción clara de Pull Request a partir de los commits y archivos modificados en la rama actual.

Contexto: Revisar AGENTS.md, la plantilla en .github/pull_request_template.md y los cambios reales obtenidos con `git diff main...HEAD` y `git log main..HEAD --oneline`.

Restricciones:
- No inventar cambios ni tests que no estén en el diff real.
- Mantener la redacción simple, concreta y en español.
- No incluir secretos, tokens ni rutas locales de la máquina.
- Señalar honestamente cualquier riesgo o parte que requiera atención en el review.

Formato:
1. Título sugerido con prefijo Conventional Commits (`feat:`, `fix:`, `docs:`, `refactor:`, `test:`).
2. Cuerpo respetando las 4 secciones de `.github/pull_request_template.md`:
   - Qué cambia
   - Por qué
   - Cómo probarlo
   - Riesgos o puntos a revisar

