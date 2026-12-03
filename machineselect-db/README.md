# MachineSelect – Base de datos

Proyecto del curso **Base de Datos (1ASI0787)**, UPC 2026-10, NRC 15652.
Equipo 4 · **ANCUP**.

MachineSelect ayuda a constructoras, mineras y contratistas a elegir la maquinaria pesada adecuada para cada proyecto. Genera un ranking de modelos según criterios con peso y recomienda si conviene usar un equipo **propio** o **alquilarlo**.

## Estructura

| Carpeta | Contenido |
|---|---|
| `modelos/` | Modelo lógico en notación de Chen (`.drawio`) y modelo físico de ERD Editor (`.erd.json`): 30 tablas y 41 claves foráneas |
| `sql/` | Scripts de SQL Server 2022: creación, carga de datos, 18 consultas y procedimientos, y pruebas |
| `mongodb/` | Scripts de MongoDB: colecciones con `$jsonSchema`, carga de datos y 12 consultas |
| `docs/` | Informe, keynote e informe de participación de cada entrega |

## Cómo ejecutar

### SQL Server (SSMS)
1. `sql/01_creacion_machineselect.sql`
2. `sql/02_carga_datos.sql`
3. `sql/03_consultas_procedimientos.sql`
4. `sql/04_pruebas_ejecucion.sql` (ejecuta cada consulta como evidencia)
5. `sql/07_plan_ejecucion.sql` (mide la mejora del índice; activar Ctrl + M)

### MongoDB (mongosh)
```bash
mongosh "mongodb://localhost:27017" mongodb/05_mongodb_creacion_carga.js
mongosh "mongodb://localhost:27017" mongodb/06_mongodb_consultas.js
```

## Equipo

| Integrante | Carrera | Consultas SQL | Consultas MongoDB |
|---|---|---|---|
| Alfonso Noain Carnero | Ing. de Ciberseguridad | Q01–Q03 | M01–M02 |
| Anthony Piero Albiño Pumacahua | Ing. de Sistemas de Información | Q04–Q06 | M03–M04 |
| Sabrina Nicole Delgadillo Herrera | Ing. de Ciberseguridad | Q07–Q09 | M05–M06 |
| Joao Josafar Quispe Castillo | Ing. de Software | Q10–Q12 | M07–M08 |
| Diego Anton Bustinza | Ing. de Ciberseguridad | Q13–Q15 | M09–M10 |
| Fabrizio Palermo Zamata Farfán | Ing. de Ciberseguridad | Q16–Q18 | M11–M12 |

## Flujo de trabajo

El repositorio usa **GitFlow** y **Conventional Commits**. Ver [CONTRIBUTING.md](CONTRIBUTING.md).
