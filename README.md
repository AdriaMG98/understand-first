# understand-first — investigar, acordar y después construir

**Castellano** · [English](README.en.md)

Una skill para agentes de código (Claude Code, Codex o cualquier agente que lea ficheros
`SKILL.md`) que les hace llevar los encargos grandes con cuidado, y que se niega a
construir nada hasta que quien lo pidió ha entendido de verdad lo que está aprobando.

## El problema

Pídele a un agente algo grande y ambiguo («monta las copias de seguridad de toda la
oficina», «pasa la tienda a otra pasarela de pago») y suele hacer una de dos cosas: ponerse
a programar ya con el primer enfoque que se le ocurrió, o escribir un plan larguísimo lleno
de jerga y preguntar «¿lo apruebas?». En los dos casos dices que sí a algo que no
entendiste del todo, y descubres lo que significaba cuando se rompe.

Los agentes además adoran cantar victoria: «hecho, todos los tests en verde», cuando nadie
abrió la página, o cuando el agente principal hizo todo el trabajo él solo y ahora tiene el
contexto lleno.

## La solución

Una skill, nueve fases, en orden:

| Fase | Qué pasa |
|---|---|
| 0. Encuadre rápido | Una frase: qué se pide y por qué importa. Lo trivial se salta la skill. |
| 1. Research primero | Código y documentación antes que opiniones; búsqueda web para lo que está fuera del repo; el research pesado, a un subagente. |
| 2. Lluvia de ideas | 2-3 enfoques reales, investigados con la misma profundidad, contrapartidas en palabras llanas, uno marcado «(Recomendada)». |
| **3. La persona entiende** | Explicación llana con una analogía, los riesgos reales, qué decisiones son suyas, y 2-4 preguntas cuyas respuestas **demuestran** que lo ha entendido. Respuestas vagas = volver a explicarlo. Solo se cierra cuando la persona podría explicárselo a otra. |
| 4. Plan escrito | Un fichero (`plans/<slug>.md`), con decisiones, pasos, casillas y cómo se verifica cada paso. |
| 5. Worktree aislado | Todo el trabajo ocurre en un worktree de git; la versión que funciona no se toca. |
| 6. Ejecución dirigida por subagentes | El principal dirige y revisa; los subagentes implementan, un paso cada uno. Un subagente revisor tras cada tanda. Un tope de tokens por agente. Si el principal implementa un paso, tiene que decirlo con una línea fija «REGLA INCUMPLIDA». |
| 7. Verificación de extremo a extremo | El flujo real, no solo los tests; capturas con navegador sin ventana a 360px y en escritorio si es web; un informe sin maquillar. |
| 8. Cierre | Resumen llano: qué se decidió, qué se construyó, qué se verificó, qué queda y dónde vive el plan. |

La fase 3 es la que la distingue: un agente que construye lo correcto para alguien que no
entendió lo que aprobó también ha fallado.

## Crédito: superpowers

Esta skill toma su idea central de
[**superpowers**](https://github.com/obra/superpowers), de Jesse Vincent
([@obra](https://github.com/obra)), un marco de skills para agentes publicado con licencia
MIT. La columna vertebral — idear antes de programar, escribir un plan, trabajar en un
worktree de git, dejar que ejecuten subagentes, verificar antes de dar algo por hecho — es
el método que popularizó superpowers.

Aquí no se copia ni texto ni código de superpowers: esta skill se escribió desde cero,
primero en castellano y después traducida. Es una sola skill, no un marco. Si quieres el
método completo (desarrollo guiado por tests, depuración sistemática, flujos de revisión de
código y muchas más skills), instala [superpowers](https://github.com/obra/superpowers).
Lo que añade esta es la fase 3, escrita para quien dirige agentes sin necesariamente
programar.

## Instalación

Necesitas `bash` y `git`. Node 18 o superior solo si quieres pasar los tests.

```bash
git clone https://github.com/AdriaMG98/understand-first.git
bash understand-first/install.sh --lang es     # sin --lang, en inglés
```

`install.sh` copia un único fichero, `SKILL.md`, a `~/.claude/skills/understand-first/`. No
toca ningún fichero de configuración ni de instrucciones, y no sobrescribe un `SKILL.md`
que hayas editado salvo que le pases `--force`.

### Tu propio arnés

- **Claude Code:** la carpeta por defecto de arriba es la que lee. Abre una sesión nueva y
  la skill aparece en la lista.
- **Codex y otros agentes que leen Agent Skills** (carpetas con un `SKILL.md`): pásale con
  `--skills-dir` la carpeta que lee tu agente, por ejemplo
  `bash install.sh --lang es --skills-dir <carpeta de skills de tu agente>`. Mira en la
  documentación de tu agente cuál es.
- **Agentes sin skills:** añade una línea al fichero de instrucciones del proyecto
  (`AGENTS.md`, `CLAUDE.md`…): «Para encargos grandes, ambiguos o arriesgados, sigue
  `<ruta>/understand-first/SKILL.md`».

La skill nombra algunas ayudas **solo como opcionales**: un grafo de conocimiento del
código como graphify, una ayuda para worktrees como [wt](https://github.com/AdriaMG98/wt),
la herramienta de preguntas de tu arnés (`AskUserQuestion` en Claude Code) y la de
worktrees (`EnterWorktree`). Sin ellas se apaña con git a secas, preguntas por texto y
leyendo ficheros.

## Cómo se usa

1. Pide algo grande: «Quiero que los clientes reserven cita desde la web y reciban un
   recordatorio el día antes».
2. El agente activa la skill solo (o di «primero entender»). Investiga, te trae 2-3
   opciones y luego te explica la elegida en palabras llanas y te hace preguntas como «si
   el servicio de recordatorios se cae, ¿qué pasa con las citas de mañana?».
3. Contesta con sinceridad. Si tus respuestas son vagas, te lo vuelve a explicar. Solo
   entonces escribe el plan, abre un worktree y manda subagentes a construirlo.
4. Al final recibes un resumen que dice qué se verificó de verdad y qué no.

Para cambiar los valores por defecto (el tope de ~80.000 tokens por agente, dónde van los
planes, cuántos subagentes por tanda), edita el `SKILL.md` instalado: es Markdown a secas.

## Demostración

Una skill son instrucciones, así que la demo enseña qué se instala y que tus cambios están
a salvo. `demo/demo.sh` usa un `HOME` de usar y tirar; salida real, tal cual (los mensajes
del instalador están en inglés). La salida abrevia las rutas: el `HOME` temporal sale como
`~` y la carpeta temporal como `<tmp>`; en tu terminal verás las rutas completas. El paso 5
ejecuta el bloque de «Desinstalar» de más abajo. Ojo: `--force` sobrescribe el `SKILL.md`,
tu línea incluida.

```text
$ bash demo/demo.sh
## 1. Install (English, default folder)

$ bash install.sh
skill -> ~/.claude/skills/understand-first/SKILL.md (en)

$ sed -n 's/^name: //p' ~/.claude/skills/understand-first/SKILL.md
understand-first

$ grep -E '^### Phase' ~/.claude/skills/understand-first/SKILL.md
### Phase 0 — Quick framing
### Phase 1 — Research first
### Phase 2 — Brainstorming
### Phase 3 — The person understands (what sets this skill apart)
### Phase 4 — Written plan
### Phase 5 — Isolated worktree
### Phase 6 — Subagent-driven execution
### Phase 7 — End-to-end verification
### Phase 8 — Closing

## 2. The phase that sets it apart

$ sed -n '/^### Phase 3/,/^1\. /p' ~/.claude/skills/understand-first/SKILL.md
### Phase 3 — The person understands (what sets this skill apart)
Do not move to Phase 4 until this phase is really closed. An agent that builds the right
thing for a person who did not understand what they approved has still failed.

1. **Explain in plain language, without jargon,** what will be done and why. Use an

## 3. Your own edits are safe

$ echo '- My rule: plans go in docs/plans/.' >> ~/.claude/skills/understand-first/SKILL.md

$ tail -n 1 ~/.claude/skills/understand-first/SKILL.md
- My rule: plans go in docs/plans/.

$ bash install.sh --lang es
~/.claude/skills/understand-first/SKILL.md already exists and is different. Re-run with --force to overwrite it.
(exit code: 1)

$ bash install.sh --lang es --force
skill -> ~/.claude/skills/understand-first/SKILL.md (es)

$ grep -E '^### Fase' ~/.claude/skills/understand-first/SKILL.md
### Fase 0 — Encuadre rápido
### Fase 1 — Research primero
### Fase 2 — Lluvia de ideas
### Fase 3 — La persona entiende (lo que distingue a esta skill)
### Fase 4 — Plan escrito
### Fase 5 — Worktree aislado
### Fase 6 — Ejecución dirigida por subagentes
### Fase 7 — Verificación de extremo a extremo
### Fase 8 — Cierre

## 4. Another agent's skills folder

$ bash install.sh --skills-dir <tmp>/agents/skills
skill -> <tmp>/agents/skills/understand-first/SKILL.md (en)

## 5. Uninstall (the README block)

$ rm -r ~/.claude/skills/understand-first

$ ls -A ~/.claude/skills; echo "(exit code: $?)"
(exit code: 0)
```

Los tests: `npm test` (13 pruebas, sin dependencias). Comprueban el instalador y que las
dos versiones tienen las nueve fases, van en paralelo y no necesitan nada privado.

## Desinstalar

```bash
rm -r ~/.claude/skills/understand-first
```

(o la carpeta que pasaste con `--skills-dir`).

## Comprobar la instalación

```bash
cd understand-first && node --test test/understand-first.test.mjs 2>&1 | grep '^# pass'
# # pass 13
grep -c '^### Fase' ~/.claude/skills/understand-first/SKILL.md
# 9
```

(Si instalaste en inglés, busca `'^### Phase'`; con `--skills-dir`, usa esa carpeta).

¿Prefieres que lo instale tu agente? En [adriamartinez.es](https://adriamartinez.es) hay
una guía paso a paso para Claude Code, Codex y otros agentes (próximamente).

## Licencia

MIT © 2026 Adrià Martínez. Ver [LICENSE](LICENSE). Inspirada en
[superpowers](https://github.com/obra/superpowers) (MIT © 2025 Jesse Vincent); no incluye
código ni texto suyo.
