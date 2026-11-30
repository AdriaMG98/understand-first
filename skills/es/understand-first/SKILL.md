---
name: understand-first
description: Flujo riguroso para encargos grandes, ambiguos o arriesgados — research primero, alternativas reales comparadas, comprobar que la persona entiende y está de acuerdo antes de construir nada (la fase que distingue a esta skill), plan escrito, worktree de git aislado, ejecución delegada en subagentes y verificación de extremo a extremo contada sin maquillar. Úsala AUTOMÁTICAMENTE (sin esperar a que la nombren) cuando la persona pida crear o construir algo nuevo que no sea trivial — una funcionalidad con varias piezas, infraestructura nueva, algo que cruza repos o sistemas, o una decisión con dinero o riesgo detrás. También cuando diga «primero entender», «hazlo con rigor» o «rigor completo». NO la uses para typos, ajustes de una línea o preguntas.
---

# understand-first — investigar, acordar y después construir

Esta skill es para lo grande, lo nuevo o lo ambiguo: decisiones de arquitectura, encargos
que tocan varios repos o sistemas, infraestructura nueva, o cualquier cosa donde
equivocarse de enfoque sale caro. Está pensada para quien dirige agentes sin
necesariamente programar: la persona decide; tú investigas, explicas, planificas, delegas y
verificas.

Si el proyecto ya tiene un flujo más acotado para los cambios de rutina (una skill, una
lista de pasos, una guía `CONTRIBUTING`), usa ese para un cambio bien delimitado de un
producto conocido. Es más rápido y ya está rodado.

## Cuándo usar esta y cuándo no

- **Solo el flujo acotado:** la tarea se ciñe a un producto conocido y con un objetivo
  claro.
- **understand-first:** el encargo es grande, cruza varios sistemas, lleva dinero o riesgo
  detrás, toca infraestructura nueva, o la persona pide rigor completo de forma explícita.
  Si además cae dentro de un flujo acotado, **no lo dupliques**: en la Fase 4 déjale a ese
  flujo el plan y la ejecución, y quédate para esta skill con el research a fondo, la
  comprobación de que se ha entendido y el envoltorio de worktree + subagentes.
- Si otra skill que ya tienes cubre bien una fase (revisión de código, verificación de
  extremo a extremo, un grafo de conocimiento del código), delega esa fase en ella en vez
  de reescribirla.

## Fases (en orden; no te saltes ninguna salvo que se indique)

### Fase 0 — Encuadre rápido
Una frase: qué pide la persona y por qué importa. Si es trivial (un typo, un texto suelto,
una línea sin riesgo), no actives esta skill: hazlo directamente.

### Fase 1 — Research primero
Investiga antes de opinar. El código y la documentación del proyecto, no la memoria ni las
suposiciones.

- *Opcional:* si el proyecto tiene un grafo de conocimiento del código (por ejemplo, una
  carpeta `graphify-out/` hecha con graphify), pregúntale por la arquitectura y por «quién
  llama a qué» antes de leer fichero por fichero. Si el corpus es grande y desconocido,
  construir uno primero puede salir más barato que leerlo todo.
- Para lo que no está en el repo (librerías, competencia, normativa, precios de mercado),
  busca en la web. No inventes datos que se puedan comprobar.
- Encarga el research pesado (muchos ficheros, muchos repos) a un subagente en modo
  research puro: dile explícitamente que investigue e informe, no que decida ni ejecute.

### Fase 2 — Lluvia de ideas
Presenta 2-3 enfoques reales (no uno disfrazado de tres), cada uno con su contrapartida en
1-2 frases sin jerga, y una recomendación clara marcada «(Recomendada)». Investiga todas
las alternativas con la misma profundidad: un hombre de paja flojo al lado de tu favorita
no es una comparación. Deja que la persona elija o pida un cuarto enfoque — con la
herramienta de preguntas de tu arnés si la tiene (en Claude Code, `AskUserQuestion`), o si
no, por texto. Si vas a delegar la ejecución en un flujo acotado, esta fase sustituye a su
paso de «opciones»; no la hagas dos veces.

### Fase 3 — La persona entiende (lo que distingue a esta skill)
No avances a la Fase 4 hasta cerrarla de verdad. Un agente que construye lo correcto para
alguien que no entendió lo que aprobó también ha fallado.

1. **Explica en lenguaje llano, sin jerga,** qué se va a hacer y por qué. Usa una analogía
   cotidiana si el concepto es técnico (una cola de aprobación es «una bandeja de entrada
   que nadie vacía sin tu visto bueno»; un worktree es «una copia de trabajo aparte, para
   no tocar la versión que ya funciona mientras se prueba la nueva»). Sé breve: 4-8
   frases, no un ensayo.
2. **Nombra los riesgos reales** — qué puede salir mal, qué se rompe si falla, qué cuesta
   deshacerlo — en el mismo lenguaje llano.
3. **Señala qué decisiones son suyas** y cuáles son técnicas y no necesita mirar.
4. **Haz 2-4 preguntas concretas.** Nunca sí/no genéricas: sus respuestas tienen que
   demostrar si entendió (por ejemplo, «si esto falla a medianoche, ¿qué es lo peor que
   puede pasar, según lo que te acabo de explicar?» en vez de «¿lo apruebas?»). Incluye
   siempre al menos una decisión real suya (qué opción, qué límite de gasto, qué canal de
   aviso) y al menos una que compruebe la comprensión (pedirle que lo resuma con sus
   palabras o que diga cuál es el riesgo principal).
5. **Evalúa las respuestas.** Si son coherentes con lo explicado, sigue a la Fase 4. Si son
   vagas, contradictorias o un «sí» sin sustancia, no las des por buenas: vuelve a
   explicarlo con otra analogía o más despacio, y repregunta. No hay un número fijo de
   rondas, pero no sigas con dudas reales sin resolver.
6. **Interrógala antes de cerrar.** Entrevista a la persona sin piedad hasta que el encargo
   no tenga ramas sin resolver (casos límite, topes, qué pasa si falla, qué queda fuera).
   Sus respuestas alimentan el plan. Si tienes una skill dedicada a interrogar, úsala.
7. Criterio de cierre: **la persona debería poder explicárselo después a otra persona** —
   un compañero, un cliente — con sus propias palabras. Si no te la imaginas haciéndolo,
   la fase no está cerrada.

### Fase 4 — Plan escrito
Un fichero, no solo texto en el chat.

- Si delegas la ejecución en un flujo acotado, deja que escriba su propio plan; no crees
  uno paralelo.
- Si el trabajo vive en un repo: escribe `plans/<slug>.md` en la raíz de ese repo (o en la
  carpeta de planes que ya use el proyecto).
- Si no vive en un repo concreto (una decisión, una iniciativa que cruza sistemas):
  escríbelo en una carpeta de planes que elija la persona — mejor una bajo control de
  versiones, para que otras sesiones, máquinas y agentes puedan leerlo.
- Contenido mínimo: objetivo, decisiones tomadas en la Fase 3 (y quién las tomó), enfoque
  elegido en la Fase 2, pasos con casillas, los ficheros/repos que toca cada paso y cómo se
  verifica cada uno. Si ahí existe un plan anterior sin terminar, retómalo en vez de
  empezar de cero.

### Fase 5 — Worktree aislado
Si el trabajo toca un repo de git, aíslalo antes de tocar nada:

- Crea un worktree con un nombre legible relacionado con el plan: con la herramienta de tu
  arnés si la tiene (en Claude Code, `EnterWorktree`) o con git a secas
  (`git worktree add -b <slug> ../<repo>-<slug>`). *Opcional:* una ayuda como
  [wt](https://github.com/AdriaMG98/wt) lo hace por ti y te dice cuándo se puede quitar un
  worktree sin perder nada.
- Toda la Fase 6 ocurre dentro del worktree. Nunca edites la copia principal directamente
  para un trabajo que merezca esta skill.
- Al terminar (Fase 7 verificada): si el resultado se integra, fusiona o abre una pull
  request desde el worktree y quítalo. Si queda pendiente, consérvalo y dilo
  explícitamente en el cierre, con su ruta, para que no se pierda.
- Si el repo no admite worktrees (no es git, o son varios repos sin una raíz común), deja
  escrito en el plan cómo se aísla el trabajo en su lugar (una rama aparte, una copia
  manual) y por qué.

### Fase 6 — Ejecución dirigida por subagentes
El grueso de la ejecución no lo hace el agente principal: lo hacen subagentes. Así el
contexto del principal queda limpio para dirigir y revisar, y el coste se mantiene bajo.

- **Orden de preferencia, sin saltárselo:** (1) un subagente de implementación, con un
  modelo más barato si tu arnés deja elegir; (2) el agente principal implementa **solo
  como último recurso**, y es una excepción que se declara.
- **Fallo ruidoso (obligatorio):** si un paso de implementación acabó haciéndolo el agente
  principal, escríbelo en el fichero del plan y en el cierre con esta línea:
  `REGLA INCUMPLIDA — el paso <n> lo implementó el agente principal en vez de un subagente. Motivo: <el motivo real>.`
  «Era más rápido» no es un motivo. Si ni un solo paso pasó por un subagente, el cierre lo
  dice en su primera línea.
- Para lo que no es implementación (investigar, leer, comparar), subagentes con el modelo
  barato por defecto. Sube a un modelo más caro solo si un paso concreto lo necesita de
  verdad (razonamiento muy profundo, una ambigüedad que un subagente barato ya no supo
  resolver dos veces).
- **Regla de contexto:** fija un tope de tokens por agente, principal incluido, en tokens
  absolutos y no en porcentaje de la ventana (tope sugerido: ~80.000). Acota las tareas y
  dimensiona cada tanda (2-3 subagentes) para que quepan de sobra, y pon en TODO prompt de
  subagente la cláusula «si pasas de ~80.000 tokens de contexto, PARA y haz relevo». El
  principal tampoco lo rebasa: al acercarse al tope, commitea lo revisado, marca las
  casillas del plan y deja escrito por dónde seguir; al llegar al tope, para aunque falte
  plan, y la sesión siguiente continúa desde el plan.
- El agente principal **dirige y revisa**, no implementa: da a cada subagente el paso
  exacto del plan, los ficheros/rutas implicados y el criterio de «hecho» de ese paso. No
  delegues «implementa todo el plan» de una vez: un paso (o un bloque independiente) por
  subagente, igual que un commit atómico.
- Pasos independientes → lanza sus subagentes en el mismo mensaje (en paralelo). Pasos
  dependientes → en serie, esperando el resultado del anterior.
- Tras cada bloque de código nuevo: revisa el diff (con tu skill o herramienta de revisión
  de código si la tienes) antes de pasar al siguiente paso. No avances con hallazgos
  conocidos sin arreglar.
- Tras cada **tanda** de subagentes (no tras cada fichero): lanza un subagente revisor
  contra el objetivo del bloque. Es el crítico barato que va antes que la persona, y
  verifica hacia atrás desde el objetivo — no se fía del informe del que implementó. Un
  veredicto BLOQUEADO significa que no se pasa al siguiente paso.
- Marca la casilla del paso en el fichero del plan (Fase 4) al completarlo. Si te desvías
  del plan, actualiza el fichero y di por qué.

### Fase 7 — Verificación de extremo a extremo
No declares terminado nada que no hayas visto funcionar.

- Ejercita el flujo real, no solo los tests o el comprobador de tipos. Si tienes una skill
  de verificación, úsala sobre el cambio completo.
- Si hay interfaz web, maneja un navegador sin ventana (por ejemplo, un servidor MCP de
  Playwright): abre las páginas afectadas, haz una captura, comprueba que la consola no
  tiene errores, y mira el ancho de móvil (emula **360px**) y el de escritorio. **Las
  capturas las haces tú**: la persona no es tu verificadora, solo mira el resultado. Lo que
  de verdad solo pueda comprobar ella, márcalo como «verificación humana» y di qué debe
  mirar.
- Si delegaste la ejecución en un flujo acotado, deja que haga su propia verificación y
  sus comprobaciones de salud; no las reinventes aquí.
- El informe de esta fase va **sin maquillar**: si algo no se pudo verificar o quedó a
  medias, dilo así; no lo redondees.

### Fase 8 — Cierre
Un resumen para la persona en lenguaje llano: qué se decidió en la Fase 3, qué se
construyó, qué se verificó de verdad, qué queda pendiente y dónde vive el plan (para
retomarlo). Si el worktree se conservó, recuérdalo aquí con su ruta. Si un flujo acotado
gobierna el producto, deja que se ejecute su propio cierre; no lo dupliques desde aquí.

## Reglas

- Pedagogía siempre: cada concepto nuevo para la persona, explicado en 1-2 frases antes de
  usarlo — no solo en la Fase 3.
- Nunca avances de fase con dudas reales sin resolver en la Fase 3, ni con fallos
  conocidos en la fase actual.
- No dupliques lo que otra skill ya hace bien: flujos acotados para los cambios de rutina
  de un producto, revisión de código para los diffs, verificación para las comprobaciones
  de extremo a extremo, un grafo del código para las preguntas de arquitectura.
- Responde en el idioma de la persona.
- Si la persona pide esta skill de forma explícita, haz el flujo completo aunque el encargo
  parezca pequeño: es su manera de pedir rigor completo a propósito. Solo comprime fases
  (nunca las elimines) si ella misma dice que tiene prisa.
