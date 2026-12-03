# Cómo contribuir

## Ramas (GitFlow)
- `main`: solo versiones entregadas (TP1, TF1), cada una con su etiqueta (`v1.0-tp1`, `v2.0-tf1`).
- `develop`: integración del trabajo del equipo.
- `feature/<tema>`: una rama por tarea, creada desde `develop`, por ejemplo `feature/sql-ranking` o `feature/mongo-consultas`.
- `release/tf1`: preparación de la entrega final; se une a `main` y a `develop`.

## Mensajes de commit (Conventional Commits)
`<tipo>(<alcance>): <descripción en minúsculas>`

| Tipo | Cuándo usarlo | Ejemplo |
|---|---|---|
| `feat` | Nueva tabla, consulta, colección o sección | `feat(sql): add sp_generar_ranking` |
| `fix` | Corrección | `fix(modelo): split licencia into numero and categoria` |
| `docs` | Informe, README o diagramas | `docs(informe): add section 3.4 enfoque no relacional` |
| `refactor` | Cambio sin nueva funcionalidad | `refactor(sql): rename modalidad to tipo_tenencia` |
| `test` | Scripts de prueba | `test(sql): add trigger demos in 04_pruebas_ejecucion` |
| `chore` | Configuración del repositorio | `chore: add .gitignore` |

## Commits sugeridos por integrante
Cada integrante sube **sus propios** archivos desde su cuenta de GitHub, para que se vea su aporte:

| Integrante | Rama | Commits |
|---|---|---|
| Alfonso | `feature/sql-control-tenencia` | `feat(sql): add Q01-Q03 productividad, disponibilidad y trigger de tenencia` · `feat(mongo): add M01-M02` |
| Anthony | `feature/sql-ranking` | `feat(sql): add Q04-Q06 ranking y recomendacion de tenencia` · `feat(mongo): add M03-M04` |
| Sabrina | `feature/sql-alertas` | `feat(sql): add Q07-Q09 alertas, mantenimientos e historial de tarifas` · `feat(mongo): add M05-M06` · `docs(informe): review APA format` |
| Joao | `feature/sql-cotizaciones` | `feat(sql): add Q10-Q12 cotizaciones` · `feat(mongo): add M07-M08` |
| Diego | `feature/sql-partes` | `feat(sql): add Q13-Q15 partes diarios y horometro` · `feat(mongo): add M09-M10` |
| Fabrizio | `feature/sql-reportes` | `feat(sql): add Q16-Q18 resumen mensual e incidencias` · `feat(mongo): add M11-M12` · `chore: create repository structure` |
