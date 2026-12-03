/* =====================================================================
   MachineSelect - Script 07: medición y optimización con plan de ejecución
   Ejecutar después del script 04. No modifica las tablas del sistema:
   trabaja sobre una copia ampliada de parte_diario (parte_diario_prueba).

   Por qué una copia ampliada: con los 278 partes de prueba la tabla ocupa
   pocas páginas y SQL Server la lee completa en un instante, así que la
   diferencia entre usar o no un índice casi no se nota. Con unas 100 000
   filas (el volumen de unos cuatro años de operación de varias empresas)
   la mejora sí se puede medir.

   Pasos para la evidencia:
   1. Activar "Incluir plan de ejecución real" (Ctrl + M).
   2. Ejecutar todo el script (F5).
   3. Capturar el plan de la consulta ANTES (Clustered Index Scan) y DESPUÉS
      (Index Seek), y la pestaña Mensajes con las lecturas lógicas y el tiempo.
   4. Registrar los valores en la tabla del informe (sección 4.4.1).
   ===================================================================== */
USE machineselect;
GO

-- 1. Copia ampliada: cada parte real se repite 400 veces con fechas desplazadas
--    hacia atrás (hasta cuatro años), lo que da 100 000 partes de prueba.
IF OBJECT_ID('dbo.parte_diario_prueba') IS NOT NULL
    DROP TABLE dbo.parte_diario_prueba;

SELECT TOP (100000)
       IDENTITY(INT, 1, 1)                        AS id_parte,
       pd.id_asignacion_maquinaria,
       DATEADD(DAY, -CAST((n.k - 1) * 4 AS INT), pd.fecha_parte) AS fecha_parte,  -- ROW_NUMBER es BIGINT; DATEADD exige INT
       pd.horometro_inicio,
       pd.horometro_fin,
       pd.volumen_movido_m3,
       pd.combustible_galones
INTO dbo.parte_diario_prueba
FROM dbo.parte_diario pd
CROSS JOIN (SELECT TOP (400) ROW_NUMBER() OVER (ORDER BY (SELECT NULL)) AS k
            FROM sys.all_objects) n;

ALTER TABLE dbo.parte_diario_prueba
    ADD CONSTRAINT pk_parte_diario_prueba PRIMARY KEY CLUSTERED (id_parte);
GO

SELECT COUNT(*) AS filas_de_prueba FROM dbo.parte_diario_prueba;
GO

-- 2. ANTES: sin índice por fecha. SQL Server recorre toda la tabla (Clustered Index Scan).
SET STATISTICS IO, TIME ON;
SELECT COUNT(*) AS partes, SUM(horometro_fin - horometro_inicio) AS horas
FROM dbo.parte_diario_prueba
WHERE fecha_parte BETWEEN '2026-11-01' AND '2026-11-07';
SET STATISTICS IO, TIME OFF;
GO

-- 3. Mejora: índice por fecha que incluye los horómetros (índice de cobertura).
--    Es el mismo diseño que ix_parte_diario_fecha del script 01.
CREATE NONCLUSTERED INDEX ix_parte_diario_prueba_fecha
    ON dbo.parte_diario_prueba (fecha_parte)
    INCLUDE (horometro_inicio, horometro_fin);
GO

-- 4. DESPUÉS: la misma consulta ahora hace una búsqueda por rango (Index Seek)
--    y no necesita volver a la tabla.
SET STATISTICS IO, TIME ON;
SELECT COUNT(*) AS partes, SUM(horometro_fin - horometro_inicio) AS horas
FROM dbo.parte_diario_prueba
WHERE fecha_parte BETWEEN '2026-11-01' AND '2026-11-07';
SET STATISTICS IO, TIME OFF;
GO

-- 5. Limpieza (opcional): descomentar para borrar la tabla de prueba.
-- DROP TABLE dbo.parte_diario_prueba;
