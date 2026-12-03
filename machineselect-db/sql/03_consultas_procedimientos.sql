/* =====================================================================
   MachineSelect - Script 03: consultas, funciones, procedimientos
   almacenados y triggers (SQL Server 2022)
   Ejecutar después de 01_creacion_machineselect.sql y 02_carga_datos.sql.
   Cada integrante implementa tres (3) objetos o consultas.

   Integrante                          Objetos
   ----------------------------------  -----------------------------------------
   Alfonso Noain Carnero               Q01 sp_reporte_productividad_por_tipo
                                       Q02 fn_disponibilidad_mecanica
                                       Q03 trg_asignacion_control_tenencia
   Anthony Piero Albiño Pumacahua      Q04 sp_generar_ranking
                                       Q05 sp_recomendar_tenencia
                                       Q06 Consulta: costo propio vs alquilado
   Sabrina Nicole Delgadillo Herrera   Q07 sp_alerta_documentos
                                       Q08 Consulta: mantenimientos pendientes
                                       Q09 trg_tarifa_historial
   Joao Josafar Quispe Castillo        Q10 fn_total_cotizacion
                                       Q11 sp_reporte_cotizaciones_alquiler
                                       Q12 sp_aceptar_cotizacion
   Diego Anton Bustinza                Q13 sp_registrar_parte_diario
                                       Q14 trg_parte_diario_horometro
                                       Q15 Consulta: sobreconsumo de combustible
   Fabrizio Palermo Zamata Farfán      Q16 fn_partes_proyecto
                                       Q17 Consulta: incidencias por tipo
                                       Q18 sp_resumen_mensual_empresa
   ===================================================================== */
USE machineselect;
GO

/* =====================================================================
   ALFONSO NOAIN CARNERO
   ===================================================================== */

-- Q01. Productividad real por tipo de maquinaria en un proyecto.
-- Agrupa los partes diarios por tipo de equipo y muestra solo los tipos
-- cuyo rendimiento real (m3 por hora trabajada) supera un mínimo (HAVING).
-- Una subconsulta correlacionada obtiene el rendimiento de catálogo del
-- mismo tipo de equipo en los terrenos del proyecto (otra subconsulta),
-- para calcular el porcentaje de cumplimiento.
CREATE OR ALTER PROCEDURE dbo.sp_reporte_productividad_por_tipo
    @id_proyecto  INT,
    @fecha_desde  DATE,
    @fecha_hasta  DATE,
    @min_m3_h     DECIMAL(8,2) = 0
AS
BEGIN
    SET NOCOUNT ON;
    BEGIN TRY
        IF NOT EXISTS (SELECT 1 FROM dbo.proyecto WHERE id_proyecto = @id_proyecto)
            THROW 50001, 'El proyecto indicado no existe.', 1;
        IF @fecha_hasta < @fecha_desde
            THROW 50002, 'La fecha final no puede ser menor que la fecha inicial.', 1;

        SELECT  r.*,
                CAST(100.0 * r.rendimiento_real_m3_h / NULLIF(r.rendimiento_catalogo_m3_h, 0) AS DECIMAL(6,1)) AS cumplimiento_pct
        FROM (
            SELECT  tm.nombre                                        AS tipo_maquinaria,
                    COUNT(DISTINCT a.id_maquinaria)                  AS equipos,
                    SUM(pd.horometro_fin - pd.horometro_inicio)      AS horas_trabajadas,
                    SUM(pd.volumen_movido_m3)                        AS volumen_m3,
                    CAST(SUM(pd.volumen_movido_m3)
                         / NULLIF(SUM(pd.horometro_fin - pd.horometro_inicio), 0) AS DECIMAL(10,2)) AS rendimiento_real_m3_h,
                    (SELECT CAST(AVG(mt.rendimiento_m3_h) AS DECIMAL(10,2))
                     FROM dbo.modelo_terreno mt
                     JOIN dbo.modelo_maquinaria x ON x.id_modelo_maquinaria = mt.id_modelo_maquinaria
                     WHERE x.id_tipo_maquinaria = tm.id_tipo_maquinaria
                       AND mt.id_tipo_terreno IN (SELECT ap.id_tipo_terreno
                                                  FROM dbo.actividad_proyecto ap
                                                  WHERE ap.id_proyecto = @id_proyecto)) AS rendimiento_catalogo_m3_h
            FROM dbo.parte_diario pd
            JOIN dbo.asignacion_maquinaria a ON a.id_asignacion_maquinaria = pd.id_asignacion_maquinaria
            JOIN dbo.maquinaria m           ON m.id_maquinaria = a.id_maquinaria
            JOIN dbo.modelo_maquinaria mm   ON mm.id_modelo_maquinaria = m.id_modelo_maquinaria
            JOIN dbo.tipo_maquinaria tm     ON tm.id_tipo_maquinaria = mm.id_tipo_maquinaria
            WHERE a.id_proyecto = @id_proyecto
              AND pd.fecha_parte BETWEEN @fecha_desde AND @fecha_hasta
              AND pd.volumen_movido_m3 IS NOT NULL
            GROUP BY tm.id_tipo_maquinaria, tm.nombre
            HAVING SUM(pd.volumen_movido_m3) / NULLIF(SUM(pd.horometro_fin - pd.horometro_inicio), 0) >= @min_m3_h
        ) r
        ORDER BY r.rendimiento_real_m3_h DESC;
    END TRY
    BEGIN CATCH
        SELECT ERROR_NUMBER() AS codigo_error, ERROR_MESSAGE() AS mensaje;
    END CATCH
END;
GO

-- Q02. Disponibilidad mecánica de una unidad en un periodo.
-- DM = horas operativas / (horas operativas + horas en reparación) * 100.
-- Las horas en reparación salen de los mantenimientos y de las incidencias
-- de tipo FALLA_MECANICA registradas en los partes diarios.
CREATE OR ALTER FUNCTION dbo.fn_disponibilidad_mecanica
(
    @id_maquinaria INT,
    @desde         DATE,
    @hasta         DATE
)
RETURNS DECIMAL(5,2)
AS
BEGIN
    DECLARE @horas_operacion DECIMAL(10,1), @horas_reparacion DECIMAL(10,1);

    SELECT @horas_operacion = ISNULL(SUM(pd.horometro_fin - pd.horometro_inicio), 0)
    FROM dbo.parte_diario pd
    JOIN dbo.asignacion_maquinaria a ON a.id_asignacion_maquinaria = pd.id_asignacion_maquinaria
    WHERE a.id_maquinaria = @id_maquinaria
      AND pd.fecha_parte BETWEEN @desde AND @hasta;

    SELECT @horas_reparacion =
          ISNULL((SELECT SUM(horas_paralizacion) FROM dbo.mantenimiento
                  WHERE id_maquinaria = @id_maquinaria
                    AND fecha_mantenimiento BETWEEN @desde AND @hasta), 0)
        + ISNULL((SELECT SUM(i.horas_perdidas)
                  FROM dbo.incidencia i
                  JOIN dbo.parte_diario pd ON pd.id_parte_diario = i.id_parte_diario
                  JOIN dbo.asignacion_maquinaria a ON a.id_asignacion_maquinaria = pd.id_asignacion_maquinaria
                  WHERE a.id_maquinaria = @id_maquinaria
                    AND i.tipo_incidencia = 'FALLA_MECANICA'
                    AND pd.fecha_parte BETWEEN @desde AND @hasta), 0);

    IF @horas_operacion + @horas_reparacion = 0
        RETURN NULL;

    RETURN CAST(@horas_operacion * 100.0 / (@horas_operacion + @horas_reparacion) AS DECIMAL(5,2));
END;
GO

-- Q03. Trigger de control del enfoque híbrido (propia / alquilada).
-- Reglas que no se pueden expresar con un CHECK porque involucran otras tablas:
--  1) PROPIA: la unidad debe pertenecer a la misma empresa que ejecuta el proyecto.
--  2) ALQUILADA: la línea de cotización debe ser de una cotización ACEPTADA,
--     del mismo proyecto y con una tarifa de esa misma unidad.
--  3) Una unidad no puede estar asignada a dos proyectos en fechas que se cruzan.
--  4) No se asignan unidades dadas de baja.
--  5) No se asignan unidades con documentos vencidos a la fecha de inicio
--     (SOAT, certificado de inspección o seguro), porque no pueden ingresar a la obra.
CREATE OR ALTER TRIGGER dbo.trg_asignacion_control_tenencia
ON dbo.asignacion_maquinaria
AFTER INSERT, UPDATE
AS
BEGIN
    SET NOCOUNT ON;

    IF EXISTS (SELECT 1
               FROM inserted i
               JOIN dbo.maquinaria m ON m.id_maquinaria = i.id_maquinaria
               JOIN dbo.proyecto p   ON p.id_proyecto = i.id_proyecto
               WHERE i.tipo_tenencia = 'PROPIA' AND m.id_empresa <> p.id_empresa)
    BEGIN
        ROLLBACK TRANSACTION;
        THROW 50010, 'Tenencia PROPIA no válida: la unidad pertenece a otra empresa. Regístrela como ALQUILADA con su cotización aceptada.', 1;
    END;

    IF EXISTS (SELECT 1
               FROM inserted i
               JOIN dbo.detalle_cotizacion dc ON dc.id_detalle_cotizacion = i.id_detalle_cotizacion
               JOIN dbo.cotizacion c          ON c.id_cotizacion = dc.id_cotizacion
               JOIN dbo.tarifa_alquiler t     ON t.id_tarifa_alquiler = dc.id_tarifa_alquiler
               WHERE i.tipo_tenencia = 'ALQUILADA'
                 AND (c.estado <> 'ACEPTADA' OR c.id_proyecto <> i.id_proyecto OR t.id_maquinaria <> i.id_maquinaria))
    BEGIN
        ROLLBACK TRANSACTION;
        THROW 50011, 'Tenencia ALQUILADA no válida: la cotización no está aceptada, es de otro proyecto o su tarifa corresponde a otra unidad.', 1;
    END;

    IF EXISTS (SELECT 1
               FROM inserted i
               JOIN dbo.asignacion_maquinaria a2
                    ON a2.id_maquinaria = i.id_maquinaria
                   AND a2.id_asignacion_maquinaria <> i.id_asignacion_maquinaria
               WHERE (a2.fecha_fin IS NULL OR a2.fecha_fin >= i.fecha_inicio)
                 AND (i.fecha_fin IS NULL OR i.fecha_fin >= a2.fecha_inicio))
    BEGIN
        ROLLBACK TRANSACTION;
        THROW 50012, 'La unidad ya está asignada a otro proyecto en esas fechas.', 1;
    END;

    IF EXISTS (SELECT 1 FROM inserted i
               JOIN dbo.maquinaria m ON m.id_maquinaria = i.id_maquinaria
               WHERE m.estado = 'DE_BAJA')
    BEGIN
        ROLLBACK TRANSACTION;
        THROW 50013, 'No se puede asignar una unidad dada de baja.', 1;
    END;

    IF EXISTS (SELECT 1 FROM inserted i
               JOIN dbo.documento_maquinaria d ON d.id_maquinaria = i.id_maquinaria
               WHERE d.fecha_vencimiento < i.fecha_inicio)
    BEGIN
        ROLLBACK TRANSACTION;
        THROW 50014, 'La unidad tiene documentos vencidos a la fecha de inicio de la asignación.', 1;
    END;
END;
GO

/* =====================================================================
   ANTHONY PIERO ALBIÑO PUMACAHUA
   ===================================================================== */

-- Q04. Genera el ranking de modelos para una evaluación.
-- Criterios: productividad (ajustada por altitud), costo por hora,
-- consumo y disponibilidad. Cada criterio se normaliza de 0 a 1
-- (MAX: valor / máximo; MIN: mínimo / valor) y se multiplica por su peso.
CREATE OR ALTER PROCEDURE dbo.sp_generar_ranking
    @id_evaluacion      INT,
    @id_tipo_maquinaria INT,
    @precio_galon       DECIMAL(8,2) = 16.50
AS
BEGIN
    SET NOCOUNT ON;
    DECLARE @id_terreno INT, @altitud INT, @fecha_ref DATE, @suma_pesos DECIMAL(6,2), @estado VARCHAR(20);

    BEGIN TRY
        SELECT @id_terreno = ap.id_tipo_terreno,
               @altitud    = ISNULL(d.altitud_msnm, 0),
               @fecha_ref  = CAST(e.fecha_evaluacion AS DATE),
               @estado     = e.estado
        FROM dbo.evaluacion e
        JOIN dbo.actividad_proyecto ap ON ap.id_actividad_proyecto = e.id_actividad_proyecto
        JOIN dbo.proyecto p            ON p.id_proyecto = ap.id_proyecto
        JOIN dbo.distrito d            ON d.id_distrito = p.id_distrito
        WHERE e.id_evaluacion = @id_evaluacion;

        IF @id_terreno IS NULL
            THROW 50020, 'La evaluación indicada no existe.', 1;

        -- Una evaluación APROBADA ya tiene un modelo elegido: regenerar el ranking
        -- borraría esa decisión, por eso se bloquea.
        IF @estado = 'APROBADA'
            THROW 50025, 'La evaluación ya fue aprobada; su ranking no se puede regenerar.', 1;

        SELECT @suma_pesos = SUM(peso) FROM dbo.evaluacion_criterio WHERE id_evaluacion = @id_evaluacion;
        IF ISNULL(@suma_pesos, 0) <> 100
            THROW 50021, 'Los pesos de los criterios de la evaluación deben sumar 100.', 1;

        IF NOT EXISTS (SELECT 1 FROM dbo.modelo_terreno mt
                       JOIN dbo.modelo_maquinaria mm ON mm.id_modelo_maquinaria = mt.id_modelo_maquinaria
                       WHERE mt.id_tipo_terreno = @id_terreno AND mm.id_tipo_maquinaria = @id_tipo_maquinaria)
            THROW 50022, 'No hay modelos de ese tipo con rendimiento registrado para el terreno de la actividad.', 1;

        BEGIN TRANSACTION;

        DELETE FROM dbo.resultado_evaluacion WHERE id_evaluacion = @id_evaluacion;

        WITH candidatos AS (
            SELECT mm.id_modelo_maquinaria,
                   mm.consumo_combustible_gal_h AS consumo,
                   CAST(mt.rendimiento_m3_h
                        * (1 - ISNULL(mm.perdida_potencia_pct_1000m, 0) / 100.0
                             * CASE WHEN @altitud > ISNULL(mm.altitud_referencia_msnm, 0)
                                    THEN (@altitud - ISNULL(mm.altitud_referencia_msnm, 0)) / 1000.0 ELSE 0 END)
                        AS DECIMAL(10,2)) AS productividad,
                   CAST(mm.consumo_combustible_gal_h * @precio_galon
                        + COALESCE(
                            -- tarifa por hora más baja de una unidad de ese modelo
                            (SELECT MIN(t.monto) FROM dbo.tarifa_alquiler t
                             JOIN dbo.maquinaria u ON u.id_maquinaria = t.id_maquinaria
                             WHERE u.id_modelo_maquinaria = mm.id_modelo_maquinaria AND t.modalidad = 'HORA'
                               AND t.fecha_inicio_vigencia <= @fecha_ref
                               AND (t.fecha_fin_vigencia IS NULL OR t.fecha_fin_vigencia >= @fecha_ref)),
                            -- si el modelo no se alquila, se usa el promedio de su tipo
                            (SELECT AVG(t.monto) FROM dbo.tarifa_alquiler t
                             JOIN dbo.maquinaria u          ON u.id_maquinaria = t.id_maquinaria
                             JOIN dbo.modelo_maquinaria m2  ON m2.id_modelo_maquinaria = u.id_modelo_maquinaria
                             WHERE m2.id_tipo_maquinaria = @id_tipo_maquinaria AND t.modalidad = 'HORA'
                               AND t.fecha_inicio_vigencia <= @fecha_ref
                               AND (t.fecha_fin_vigencia IS NULL OR t.fecha_fin_vigencia >= @fecha_ref)),
                            0) AS DECIMAL(10,2)) AS costo_hora,
                   ISNULL((SELECT CAST(100 * (1 - ISNULL(SUM(mn.horas_paralizacion), 0) / (NULLIF(COUNT(DISTINCT u.id_maquinaria), 0) * 2000.0)) AS DECIMAL(6,2))
                           FROM dbo.maquinaria u
                           LEFT JOIN dbo.mantenimiento mn ON mn.id_maquinaria = u.id_maquinaria
                                 AND mn.fecha_mantenimiento BETWEEN DATEADD(DAY, -365, @fecha_ref) AND @fecha_ref
                           WHERE u.id_modelo_maquinaria = mm.id_modelo_maquinaria
                           HAVING COUNT(DISTINCT u.id_maquinaria) > 0), 90.00) AS disponibilidad
            FROM dbo.modelo_terreno mt
            JOIN dbo.modelo_maquinaria mm ON mm.id_modelo_maquinaria = mt.id_modelo_maquinaria
            WHERE mt.id_tipo_terreno = @id_terreno
              AND mm.id_tipo_maquinaria = @id_tipo_maquinaria
        ),
        pesos AS (
            SELECT MAX(CASE WHEN c.nombre = 'PRODUCTIVIDAD'  THEN ec.peso ELSE 0 END) AS w_prod,
                   MAX(CASE WHEN c.nombre = 'COSTO_HORA'     THEN ec.peso ELSE 0 END) AS w_costo,
                   MAX(CASE WHEN c.nombre = 'CONSUMO'        THEN ec.peso ELSE 0 END) AS w_cons,
                   MAX(CASE WHEN c.nombre = 'DISPONIBILIDAD' THEN ec.peso ELSE 0 END) AS w_disp
            FROM dbo.evaluacion_criterio ec
            JOIN dbo.criterio_evaluacion c ON c.id_criterio_evaluacion = ec.id_criterio_evaluacion
            WHERE ec.id_evaluacion = @id_evaluacion
        ),
        puntajes AS (
            SELECT ca.*,
                   CAST(  p.w_prod  * ca.productividad / MAX(ca.productividad) OVER ()
                        + p.w_costo * MIN(ca.costo_hora) OVER () / ca.costo_hora
                        + p.w_cons  * MIN(ca.consumo) OVER () / ca.consumo
                        + p.w_disp  * ca.disponibilidad / MAX(ca.disponibilidad) OVER ()
                        AS DECIMAL(6,2)) AS puntaje
            FROM candidatos ca CROSS JOIN pesos p
        )
        INSERT INTO dbo.resultado_evaluacion
              (id_evaluacion, id_modelo_maquinaria, puntaje_total, posicion_ranking,
               productividad_estimada_m3_h, costo_estimado_hora, es_seleccionado)
        SELECT @id_evaluacion, id_modelo_maquinaria, puntaje,
               ROW_NUMBER() OVER (ORDER BY puntaje DESC, id_modelo_maquinaria),
               productividad, costo_hora, 0
        FROM puntajes;

        UPDATE dbo.evaluacion SET estado = 'COMPLETADA'
        WHERE id_evaluacion = @id_evaluacion AND estado = 'BORRADOR';

        COMMIT TRANSACTION;

        SELECT r.posicion_ranking, f.nombre AS fabricante, mm.nombre_modelo, r.puntaje_total,
               r.productividad_estimada_m3_h, r.costo_estimado_hora
        FROM dbo.resultado_evaluacion r
        JOIN dbo.modelo_maquinaria mm ON mm.id_modelo_maquinaria = r.id_modelo_maquinaria
        JOIN dbo.fabricante f         ON f.id_fabricante = mm.id_fabricante
        WHERE r.id_evaluacion = @id_evaluacion
        ORDER BY r.posicion_ranking;
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
        THROW;
    END CATCH
END;
GO

-- Q05. Recomienda si conviene usar un equipo PROPIO o ALQUILARLO.
-- Recorre el ranking con un cursor, desde el primer lugar:
--  - si la empresa del proyecto tiene una unidad propia libre de ese modelo -> PROPIA;
--  - si no, si otra empresa ofrece una unidad libre en alquiler -> ALQUILAR;
--  - si no hay ninguna, pasa al siguiente modelo del ranking.
-- Una unidad solo se considera "libre" si está OPERATIVA, no tiene una
-- asignación en esa fecha y no tiene documentos vencidos (regla RN-07).
CREATE OR ALTER PROCEDURE dbo.sp_recomendar_tenencia
    @id_evaluacion INT,
    @fecha         DATE = NULL
AS
BEGIN
    SET NOCOUNT ON;
    DECLARE @id_empresa INT, @id_modelo INT, @posicion INT, @modelo VARCHAR(100),
            @recomendacion VARCHAR(10) = NULL, @modelo_elegido INT = NULL;
    SET @fecha = ISNULL(@fecha, CAST(GETDATE() AS DATE));

    BEGIN TRY
        SELECT @id_empresa = p.id_empresa
        FROM dbo.evaluacion ev
        JOIN dbo.actividad_proyecto ap ON ap.id_actividad_proyecto = ev.id_actividad_proyecto
        JOIN dbo.proyecto p            ON p.id_proyecto = ap.id_proyecto
        WHERE ev.id_evaluacion = @id_evaluacion;

        IF @id_empresa IS NULL
            THROW 50023, 'La evaluación indicada no existe.', 1;
        IF NOT EXISTS (SELECT 1 FROM dbo.resultado_evaluacion WHERE id_evaluacion = @id_evaluacion)
            THROW 50024, 'La evaluación no tiene ranking. Ejecute primero dbo.sp_generar_ranking.', 1;

        DECLARE cur_ranking CURSOR LOCAL FAST_FORWARD FOR
            SELECT r.id_modelo_maquinaria, r.posicion_ranking, f.nombre + ' ' + mm.nombre_modelo
            FROM dbo.resultado_evaluacion r
            JOIN dbo.modelo_maquinaria mm ON mm.id_modelo_maquinaria = r.id_modelo_maquinaria
            JOIN dbo.fabricante f         ON f.id_fabricante = mm.id_fabricante
            WHERE r.id_evaluacion = @id_evaluacion
            ORDER BY r.posicion_ranking;

        OPEN cur_ranking;
        FETCH NEXT FROM cur_ranking INTO @id_modelo, @posicion, @modelo;

        WHILE @@FETCH_STATUS = 0 AND @recomendacion IS NULL
        BEGIN
            IF EXISTS (SELECT 1 FROM dbo.maquinaria u
                       WHERE u.id_modelo_maquinaria = @id_modelo AND u.id_empresa = @id_empresa
                         AND u.estado = 'OPERATIVA'
                         AND NOT EXISTS (SELECT 1 FROM dbo.asignacion_maquinaria a
                                         WHERE a.id_maquinaria = u.id_maquinaria AND a.fecha_inicio <= @fecha
                                           AND (a.fecha_fin IS NULL OR a.fecha_fin >= @fecha))
                         AND NOT EXISTS (SELECT 1 FROM dbo.documento_maquinaria d
                                         WHERE d.id_maquinaria = u.id_maquinaria AND d.fecha_vencimiento < @fecha))
            BEGIN
                SET @recomendacion = 'PROPIA';
                SET @modelo_elegido = @id_modelo;
                PRINT CONCAT('Puesto ', @posicion, ' - ', @modelo, ': la empresa tiene una unidad propia libre. Recomendación: usar equipo PROPIO.');
            END
            ELSE IF EXISTS (SELECT 1 FROM dbo.maquinaria u
                            JOIN dbo.tarifa_alquiler t ON t.id_maquinaria = u.id_maquinaria
                            WHERE u.id_modelo_maquinaria = @id_modelo AND u.id_empresa <> @id_empresa
                              AND u.disponible_alquiler = 1 AND u.estado = 'OPERATIVA' AND t.modalidad = 'HORA'
                              AND t.fecha_inicio_vigencia <= @fecha
                              AND (t.fecha_fin_vigencia IS NULL OR t.fecha_fin_vigencia >= @fecha)
                              AND NOT EXISTS (SELECT 1 FROM dbo.asignacion_maquinaria a
                                              WHERE a.id_maquinaria = u.id_maquinaria AND a.fecha_inicio <= @fecha
                                                AND (a.fecha_fin IS NULL OR a.fecha_fin >= @fecha))
                              AND NOT EXISTS (SELECT 1 FROM dbo.documento_maquinaria d
                                              WHERE d.id_maquinaria = u.id_maquinaria AND d.fecha_vencimiento < @fecha))
            BEGIN
                SET @recomendacion = 'ALQUILAR';
                SET @modelo_elegido = @id_modelo;
                PRINT CONCAT('Puesto ', @posicion, ' - ', @modelo, ': no hay unidad propia libre, pero hay oferta de alquiler. Recomendación: ALQUILAR.');
            END
            ELSE
                PRINT CONCAT('Puesto ', @posicion, ' - ', @modelo, ': sin unidades libres con documentos vigentes (propias ni en alquiler). Se revisa el siguiente modelo.');

            FETCH NEXT FROM cur_ranking INTO @id_modelo, @posicion, @modelo;
        END;

        CLOSE cur_ranking;
        DEALLOCATE cur_ranking;

        IF @recomendacion IS NULL
        BEGIN
            PRINT 'Ningún modelo del ranking tiene unidades libres en la fecha indicada.';
            RETURN;
        END;

        IF @recomendacion = 'PROPIA'
            SELECT 'PROPIA' AS recomendacion, u.id_maquinaria, mm.nombre_modelo, u.numero_serie,
                   u.horometro_actual, NULL AS empresa_alquiler, NULL AS tarifa_hora
            FROM dbo.maquinaria u
            JOIN dbo.modelo_maquinaria mm ON mm.id_modelo_maquinaria = u.id_modelo_maquinaria
            WHERE u.id_modelo_maquinaria = @modelo_elegido AND u.id_empresa = @id_empresa AND u.estado = 'OPERATIVA'
              AND NOT EXISTS (SELECT 1 FROM dbo.asignacion_maquinaria a
                              WHERE a.id_maquinaria = u.id_maquinaria AND a.fecha_inicio <= @fecha
                                AND (a.fecha_fin IS NULL OR a.fecha_fin >= @fecha))
              AND NOT EXISTS (SELECT 1 FROM dbo.documento_maquinaria d
                              WHERE d.id_maquinaria = u.id_maquinaria AND d.fecha_vencimiento < @fecha);
        ELSE
            SELECT 'ALQUILAR' AS recomendacion, u.id_maquinaria, mm.nombre_modelo, u.numero_serie,
                   u.horometro_actual, e.razon_social AS empresa_alquiler, t.monto AS tarifa_hora
            FROM dbo.maquinaria u
            JOIN dbo.modelo_maquinaria mm ON mm.id_modelo_maquinaria = u.id_modelo_maquinaria
            JOIN dbo.empresa e            ON e.id_empresa = u.id_empresa
            JOIN dbo.tarifa_alquiler t    ON t.id_maquinaria = u.id_maquinaria AND t.modalidad = 'HORA'
            WHERE u.id_modelo_maquinaria = @modelo_elegido AND u.id_empresa <> @id_empresa
              AND u.disponible_alquiler = 1 AND u.estado = 'OPERATIVA'
              AND t.fecha_inicio_vigencia <= @fecha
              AND (t.fecha_fin_vigencia IS NULL OR t.fecha_fin_vigencia >= @fecha)
              AND NOT EXISTS (SELECT 1 FROM dbo.asignacion_maquinaria a
                              WHERE a.id_maquinaria = u.id_maquinaria AND a.fecha_inicio <= @fecha
                                AND (a.fecha_fin IS NULL OR a.fecha_fin >= @fecha))
              AND NOT EXISTS (SELECT 1 FROM dbo.documento_maquinaria d
                              WHERE d.id_maquinaria = u.id_maquinaria AND d.fecha_vencimiento < @fecha)
            ORDER BY t.monto;
    END TRY
    BEGIN CATCH
        IF CURSOR_STATUS('local', 'cur_ranking') >= 0
        BEGIN
            CLOSE cur_ranking;
            DEALLOCATE cur_ranking;
        END;
        THROW;
    END CATCH
END;
GO

-- Q06. Costo real de equipos propios frente a equipos alquilados por proyecto.
-- Para los alquilados suma el alquiler por hora al precio pactado en la cotización
-- (si la tarifa cambió después, se toma el monto anterior guardado por el trigger Q09);
-- para todos suma el combustible.
SELECT  p.nombre                                             AS proyecto,
        a.tipo_tenencia,
        COUNT(DISTINCT a.id_maquinaria)                      AS equipos,
        SUM(pd.horometro_fin - pd.horometro_inicio)          AS horas_trabajadas,
        SUM(pd.volumen_movido_m3)                            AS volumen_m3,
        SUM(pd.combustible_galones * pd.precio_galon)        AS costo_combustible,
        SUM(CASE WHEN t.modalidad = 'HORA'
                 THEN (pd.horometro_fin - pd.horometro_inicio) * pp.precio_pactado ELSE 0 END) AS costo_alquiler,
        CAST((SUM(pd.combustible_galones * pd.precio_galon)
              + SUM(CASE WHEN t.modalidad = 'HORA' THEN (pd.horometro_fin - pd.horometro_inicio) * pp.precio_pactado ELSE 0 END))
             / NULLIF(SUM(pd.volumen_movido_m3), 0) AS DECIMAL(10,2)) AS costo_por_m3
FROM dbo.parte_diario pd
JOIN dbo.asignacion_maquinaria a     ON a.id_asignacion_maquinaria = pd.id_asignacion_maquinaria
JOIN dbo.proyecto p                  ON p.id_proyecto = a.id_proyecto
LEFT JOIN dbo.detalle_cotizacion dc  ON dc.id_detalle_cotizacion = a.id_detalle_cotizacion
LEFT JOIN dbo.cotizacion c           ON c.id_cotizacion = dc.id_cotizacion
LEFT JOIN dbo.tarifa_alquiler t      ON t.id_tarifa_alquiler = dc.id_tarifa_alquiler
OUTER APPLY (SELECT COALESCE((SELECT TOP (1) h.monto_anterior
                              FROM dbo.historial_tarifa h
                              WHERE h.id_tarifa_alquiler = t.id_tarifa_alquiler
                                AND CAST(h.fecha_cambio AS DATE) > c.fecha_cotizacion
                              ORDER BY h.fecha_cambio), t.monto) AS precio_pactado) pp
GROUP BY p.nombre, a.tipo_tenencia
ORDER BY p.nombre, a.tipo_tenencia;
GO

/* =====================================================================
   SABRINA NICOLE DELGADILLO HERRERA
   ===================================================================== */

-- Q07. Alerta de documentos vencidos o por vencer (cursor + IF-ELSE).
-- Clasifica cada documento en VENCIDO, URGENTE (7 días o menos) o POR VENCER.
CREATE OR ALTER PROCEDURE dbo.sp_alerta_documentos
    @dias       INT  = 30,
    @id_empresa INT  = NULL,
    @fecha      DATE = NULL
AS
BEGIN
    SET NOCOUNT ON;
    DECLARE @id_doc INT, @tipo VARCHAR(30), @vence DATE, @equipo VARCHAR(120), @empresa VARCHAR(150),
            @dias_restantes INT, @estado VARCHAR(12);
    DECLARE @alertas TABLE (empresa VARCHAR(150), equipo VARCHAR(120), tipo_documento VARCHAR(30),
                            fecha_vencimiento DATE, dias_restantes INT, estado VARCHAR(12));
    SET @fecha = ISNULL(@fecha, CAST(GETDATE() AS DATE));

    BEGIN TRY
        IF @dias <= 0
            THROW 50030, 'El número de días debe ser mayor que cero.', 1;

        DECLARE cur_docs CURSOR LOCAL FAST_FORWARD FOR
            SELECT d.id_documento_maquinaria, d.tipo_documento, d.fecha_vencimiento,
                   mm.nombre_modelo + ' (' + COALESCE(m.placa, m.numero_serie) + ')', e.razon_social
            FROM dbo.documento_maquinaria d
            JOIN dbo.maquinaria m         ON m.id_maquinaria = d.id_maquinaria
            JOIN dbo.modelo_maquinaria mm ON mm.id_modelo_maquinaria = m.id_modelo_maquinaria
            JOIN dbo.empresa e            ON e.id_empresa = m.id_empresa
            WHERE d.fecha_vencimiento IS NOT NULL
              AND d.fecha_vencimiento <= DATEADD(DAY, @dias, @fecha)
              AND m.estado <> 'DE_BAJA'
              AND (@id_empresa IS NULL OR m.id_empresa = @id_empresa)
            ORDER BY d.fecha_vencimiento;

        OPEN cur_docs;
        FETCH NEXT FROM cur_docs INTO @id_doc, @tipo, @vence, @equipo, @empresa;
        WHILE @@FETCH_STATUS = 0
        BEGIN
            SET @dias_restantes = DATEDIFF(DAY, @fecha, @vence);
            IF @dias_restantes < 0
                SET @estado = 'VENCIDO';
            ELSE IF @dias_restantes <= 7
                SET @estado = 'URGENTE';
            ELSE
                SET @estado = 'POR VENCER';

            PRINT CONCAT(@estado, ': ', @tipo, ' de ', @equipo, ' - ', @empresa, ' (vence el ', CONVERT(VARCHAR(10), @vence, 103), ')');
            INSERT INTO @alertas VALUES (@empresa, @equipo, @tipo, @vence, @dias_restantes, @estado);

            FETCH NEXT FROM cur_docs INTO @id_doc, @tipo, @vence, @equipo, @empresa;
        END;
        CLOSE cur_docs;
        DEALLOCATE cur_docs;

        IF NOT EXISTS (SELECT 1 FROM @alertas)
            PRINT 'No hay documentos vencidos ni por vencer en el periodo.';

        SELECT * FROM @alertas ORDER BY dias_restantes;
    END TRY
    BEGIN CATCH
        IF CURSOR_STATUS('local', 'cur_docs') >= 0
        BEGIN
            CLOSE cur_docs;
            DEALLOCATE cur_docs;
        END;
        SELECT ERROR_NUMBER() AS codigo_error, ERROR_MESSAGE() AS mensaje;
    END CATCH
END;
GO

-- Q08. Unidades con mantenimiento preventivo pendiente (subconsulta correlacionada).
-- Compara el horómetro actual con el próximo horómetro programado en su
-- último mantenimiento preventivo.
SELECT  e.razon_social                                    AS empresa,
        mm.nombre_modelo,
        m.numero_serie,
        m.horometro_actual,
        mt.fecha_mantenimiento                            AS ultimo_preventivo,
        mt.proximo_horometro,
        m.horometro_actual - mt.proximo_horometro         AS horas_de_exceso
FROM dbo.maquinaria m
JOIN dbo.empresa e            ON e.id_empresa = m.id_empresa
JOIN dbo.modelo_maquinaria mm ON mm.id_modelo_maquinaria = m.id_modelo_maquinaria
JOIN dbo.mantenimiento mt     ON mt.id_maquinaria = m.id_maquinaria
WHERE mt.tipo_mantenimiento = 'PREVENTIVO'
  AND mt.fecha_mantenimiento = (SELECT MAX(x.fecha_mantenimiento)
                                FROM dbo.mantenimiento x
                                WHERE x.id_maquinaria = m.id_maquinaria
                                  AND x.tipo_mantenimiento = 'PREVENTIVO')
  AND m.horometro_actual >= mt.proximo_horometro
  AND m.estado = 'OPERATIVA'
ORDER BY horas_de_exceso DESC;
GO

-- Q09. Trigger histórico: guarda cada cambio de precio de una tarifa de alquiler.
CREATE OR ALTER TRIGGER dbo.trg_tarifa_historial
ON dbo.tarifa_alquiler
AFTER UPDATE
AS
BEGIN
    SET NOCOUNT ON;
    IF UPDATE(monto)
        INSERT INTO dbo.historial_tarifa (id_tarifa_alquiler, monto_anterior, monto_nuevo, fecha_cambio, usuario_bd)
        SELECT i.id_tarifa_alquiler, d.monto, i.monto, SYSDATETIME(), SUSER_SNAME()
        FROM inserted i
        JOIN deleted d ON d.id_tarifa_alquiler = i.id_tarifa_alquiler
        WHERE i.monto <> d.monto;
END;
GO

/* =====================================================================
   JOAO JOSAFAR QUISPE CASTILLO
   ===================================================================== */

-- Q10. Total de una cotización (dato derivado: no se guarda, se calcula).
-- Por cada línea: precio pactado x cantidad (respetando las horas mínimas) + flete.
-- El precio pactado es el que tenía la tarifa en la fecha de la cotización: si la
-- tarifa cambió después, se toma el monto_anterior del primer cambio posterior
-- (historial_tarifa, que llena el trigger Q09). Así el total de una cotización ya
-- emitida no cambia cuando la empresa de alquiler actualiza sus precios.
CREATE OR ALTER FUNCTION dbo.fn_total_cotizacion (@id_cotizacion INT)
RETURNS DECIMAL(14,2)
AS
BEGIN
    DECLARE @total DECIMAL(14,2);
    SELECT @total = SUM(pp.precio_pactado
                        * CASE WHEN dc.horas_minimas IS NOT NULL AND dc.cantidad_estimada < dc.horas_minimas
                               THEN dc.horas_minimas ELSE dc.cantidad_estimada END
                        + dc.costo_flete)
    FROM dbo.detalle_cotizacion dc
    JOIN dbo.cotizacion c      ON c.id_cotizacion = dc.id_cotizacion
    JOIN dbo.tarifa_alquiler t ON t.id_tarifa_alquiler = dc.id_tarifa_alquiler
    OUTER APPLY (SELECT COALESCE((SELECT TOP (1) h.monto_anterior
                                  FROM dbo.historial_tarifa h
                                  WHERE h.id_tarifa_alquiler = t.id_tarifa_alquiler
                                    AND CAST(h.fecha_cambio AS DATE) > c.fecha_cotizacion
                                  ORDER BY h.fecha_cambio), t.monto) AS precio_pactado) pp
    WHERE dc.id_cotizacion = @id_cotizacion;
    RETURN ISNULL(@total, 0);
END;
GO

-- Q11. Reporte de cotizaciones por empresa de alquiler (GROUP BY + HAVING + subconsulta).
-- Muestra cuántas cotizaciones emitió cada empresa, cuántas fueron aceptadas,
-- la tasa de aceptación, los montos cotizados y su participación en el total
-- cotizado del periodo (subconsulta). El HAVING deja solo a las empresas con un
-- mínimo de cotizaciones.
CREATE OR ALTER PROCEDURE dbo.sp_reporte_cotizaciones_alquiler
    @desde            DATE,
    @hasta            DATE,
    @min_cotizaciones INT = 1
AS
BEGIN
    SET NOCOUNT ON;
    BEGIN TRY
        IF @hasta < @desde
            THROW 50040, 'La fecha final no puede ser menor que la fecha inicial.', 1;
        IF NOT EXISTS (SELECT 1 FROM dbo.cotizacion WHERE fecha_cotizacion BETWEEN @desde AND @hasta)
            THROW 50043, 'No hay cotizaciones en el periodo indicado.', 1;

        SELECT  e.razon_social                                                   AS empresa_alquiler,
                COUNT(*)                                                         AS cotizaciones,
                SUM(CASE WHEN c.estado = 'ACEPTADA' THEN 1 ELSE 0 END)           AS aceptadas,
                CAST(100.0 * SUM(CASE WHEN c.estado = 'ACEPTADA' THEN 1 ELSE 0 END) / COUNT(*) AS DECIMAL(5,1)) AS tasa_aceptacion_pct,
                SUM(dbo.fn_total_cotizacion(c.id_cotizacion))                    AS monto_cotizado,
                SUM(CASE WHEN c.estado = 'ACEPTADA' THEN dbo.fn_total_cotizacion(c.id_cotizacion) ELSE 0 END) AS monto_aceptado,
                CAST(100.0 * SUM(dbo.fn_total_cotizacion(c.id_cotizacion))
                     / (SELECT SUM(dbo.fn_total_cotizacion(c2.id_cotizacion))
                        FROM dbo.cotizacion c2
                        WHERE c2.fecha_cotizacion BETWEEN @desde AND @hasta) AS DECIMAL(5,1)) AS participacion_pct
        FROM dbo.cotizacion c
        JOIN dbo.empresa e ON e.id_empresa = c.id_empresa_alquiler
        WHERE c.fecha_cotizacion BETWEEN @desde AND @hasta
        GROUP BY e.razon_social
        HAVING COUNT(*) >= @min_cotizaciones
        ORDER BY monto_aceptado DESC;
    END TRY
    BEGIN CATCH
        SELECT ERROR_NUMBER() AS codigo_error, ERROR_MESSAGE() AS mensaje;
    END CATCH
END;
GO

-- Q12. Acepta una cotización controlando su estado, su vigencia y que los
-- equipos cotizados estén libres en el periodo del alquiler (IF-ELSE + transacción).
CREATE OR ALTER PROCEDURE dbo.sp_aceptar_cotizacion
    @id_cotizacion INT,
    @fecha         DATE = NULL
AS
BEGIN
    SET NOCOUNT ON;
    DECLARE @estado VARCHAR(20), @vence DATE, @inicio DATE, @fin DATE;
    SET @fecha = ISNULL(@fecha, CAST(GETDATE() AS DATE));

    BEGIN TRY
        SELECT @estado = estado,
               @vence  = DATEADD(DAY, validez_dias, fecha_cotizacion),
               @inicio = fecha_inicio_tentativa,
               @fin    = DATEADD(DAY, duracion_dias, fecha_inicio_tentativa)
        FROM dbo.cotizacion WHERE id_cotizacion = @id_cotizacion;

        IF @estado IS NULL
            THROW 50041, 'La cotización indicada no existe.', 1;

        IF @estado <> 'PENDIENTE'
        BEGIN
            DECLARE @msg NVARCHAR(200) = CONCAT('La cotización no se puede aceptar porque está en estado ', @estado, '.');
            THROW 50042, @msg, 1;
        END
        ELSE IF @fecha > @vence
        BEGIN
            UPDATE dbo.cotizacion SET estado = 'VENCIDA' WHERE id_cotizacion = @id_cotizacion;
            PRINT CONCAT('La cotización venció el ', CONVERT(VARCHAR(10), @vence, 103), '. Se marcó como VENCIDA.');
        END
        ELSE IF EXISTS (SELECT 1
                        FROM dbo.detalle_cotizacion dc
                        JOIN dbo.tarifa_alquiler t       ON t.id_tarifa_alquiler = dc.id_tarifa_alquiler
                        JOIN dbo.asignacion_maquinaria a ON a.id_maquinaria = t.id_maquinaria
                        WHERE dc.id_cotizacion = @id_cotizacion
                          AND a.fecha_inicio <= @fin
                          AND (a.fecha_fin IS NULL OR a.fecha_fin >= @inicio))
            THROW 50044, 'Uno o más equipos de la cotización ya están asignados a otro proyecto en el periodo del alquiler.', 1;
        ELSE
        BEGIN
            BEGIN TRANSACTION;
            UPDATE dbo.cotizacion SET estado = 'ACEPTADA' WHERE id_cotizacion = @id_cotizacion;
            COMMIT TRANSACTION;
            PRINT 'Cotización aceptada. Ya se pueden registrar las asignaciones ALQUILADAS de sus equipos.';
        END;

        SELECT c.id_cotizacion, p.nombre AS proyecto, e.razon_social AS empresa_alquiler, c.estado,
               dbo.fn_total_cotizacion(c.id_cotizacion) AS total_cotizado
        FROM dbo.cotizacion c
        JOIN dbo.proyecto p ON p.id_proyecto = c.id_proyecto
        JOIN dbo.empresa e  ON e.id_empresa = c.id_empresa_alquiler
        WHERE c.id_cotizacion = @id_cotizacion;
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
        SELECT ERROR_NUMBER() AS codigo_error, ERROR_MESSAGE() AS mensaje;
    END CATCH
END;
GO

/* =====================================================================
   DIEGO ANTON BUSTINZA
   ===================================================================== */

-- Q13. Registra un parte diario validando los datos (TRY/CATCH + transacción).
CREATE OR ALTER PROCEDURE dbo.sp_registrar_parte_diario
    @id_asignacion    INT,
    @id_usuario       INT,
    @fecha            DATE,
    @horometro_inicio DECIMAL(10,1),
    @horometro_fin    DECIMAL(10,1),
    @horas_inactivas  DECIMAL(4,1) = 0,
    @volumen_m3       DECIMAL(10,2) = NULL,
    @galones          DECIMAL(8,2) = NULL,
    @precio_galon     DECIMAL(8,2) = NULL,
    @observaciones    VARCHAR(500) = NULL,
    @id_parte         INT OUTPUT
AS
BEGIN
    SET NOCOUNT ON;
    BEGIN TRY
        IF NOT EXISTS (SELECT 1 FROM dbo.asignacion_maquinaria
                       WHERE id_asignacion_maquinaria = @id_asignacion
                         AND fecha_inicio <= @fecha AND (fecha_fin IS NULL OR fecha_fin >= @fecha))
            THROW 50050, 'La asignación no existe o no está vigente en la fecha del parte.', 1;

        IF @horometro_fin <= @horometro_inicio
            THROW 50051, 'El horómetro final debe ser mayor que el inicial.', 1;

        IF (@horometro_fin - @horometro_inicio) + @horas_inactivas > 24
            THROW 50052, 'Las horas trabajadas más las inactivas no pueden superar 24 horas.', 1;

        IF EXISTS (SELECT 1 FROM dbo.parte_diario WHERE id_asignacion_maquinaria = @id_asignacion AND fecha_parte = @fecha)
            THROW 50053, 'Ya existe un parte diario para esa asignación y fecha.', 1;

        BEGIN TRANSACTION;
        INSERT INTO dbo.parte_diario (id_asignacion_maquinaria, id_usuario, fecha_parte, horometro_inicio, horometro_fin,
                                      horas_inactivas, volumen_movido_m3, combustible_galones, precio_galon, observaciones)
        VALUES (@id_asignacion, @id_usuario, @fecha, @horometro_inicio, @horometro_fin,
                @horas_inactivas, @volumen_m3, @galones, @precio_galon, @observaciones);
        SET @id_parte = SCOPE_IDENTITY();
        COMMIT TRANSACTION;

        PRINT CONCAT('Parte diario ', @id_parte, ' registrado: ', @horometro_fin - @horometro_inicio, ' horas trabajadas.');
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
        SET @id_parte = NULL;
        THROW;
    END CATCH
END;
GO

-- Q14. Trigger de control del horómetro.
-- Un parte nuevo debe empezar donde terminó el anterior (no puede ser menor
-- que el horómetro actual de la unidad). Si es válido, actualiza el horómetro.
CREATE OR ALTER TRIGGER dbo.trg_parte_diario_horometro
ON dbo.parte_diario
AFTER INSERT
AS
BEGIN
    SET NOCOUNT ON;

    IF EXISTS (SELECT 1
               FROM inserted i
               JOIN dbo.asignacion_maquinaria a ON a.id_asignacion_maquinaria = i.id_asignacion_maquinaria
               JOIN dbo.maquinaria m           ON m.id_maquinaria = a.id_maquinaria
               WHERE i.horometro_inicio < m.horometro_actual)
    BEGIN
        ROLLBACK TRANSACTION;
        THROW 50054, 'El horómetro inicial es menor que el horómetro actual de la unidad. Revise la lectura.', 1;
    END;

    UPDATE m
    SET m.horometro_actual = x.horometro_max
    FROM dbo.maquinaria m
    JOIN (SELECT a.id_maquinaria, MAX(i.horometro_fin) AS horometro_max
          FROM inserted i
          JOIN dbo.asignacion_maquinaria a ON a.id_asignacion_maquinaria = i.id_asignacion_maquinaria
          GROUP BY a.id_maquinaria) x ON x.id_maquinaria = m.id_maquinaria
    WHERE x.horometro_max > m.horometro_actual;
END;
GO

-- Q15. Modelos con sobreconsumo de combustible frente a su ficha técnica.
-- Galones por hora real (partes diarios) vs. consumo declarado por el fabricante.
DECLARE @tolerancia DECIMAL(4,2) = 1.05;   -- 5 % sobre la ficha técnica
SELECT  f.nombre + ' ' + mm.nombre_modelo                                         AS modelo,
        COUNT(DISTINCT a.id_maquinaria)                                          AS unidades,
        SUM(pd.horometro_fin - pd.horometro_inicio)                              AS horas_trabajadas,
        mm.consumo_combustible_gal_h                                             AS consumo_ficha_gal_h,
        CAST(SUM(pd.combustible_galones) / NULLIF(SUM(pd.horometro_fin - pd.horometro_inicio), 0) AS DECIMAL(6,2)) AS consumo_real_gal_h,
        CAST(100.0 * (SUM(pd.combustible_galones) / NULLIF(SUM(pd.horometro_fin - pd.horometro_inicio), 0)
             / mm.consumo_combustible_gal_h - 1) AS DECIMAL(5,1))               AS desviacion_pct
FROM dbo.parte_diario pd
JOIN dbo.asignacion_maquinaria a ON a.id_asignacion_maquinaria = pd.id_asignacion_maquinaria
JOIN dbo.maquinaria m           ON m.id_maquinaria = a.id_maquinaria
JOIN dbo.modelo_maquinaria mm   ON mm.id_modelo_maquinaria = m.id_modelo_maquinaria
JOIN dbo.fabricante f           ON f.id_fabricante = mm.id_fabricante
WHERE pd.combustible_galones IS NOT NULL
GROUP BY f.nombre, mm.nombre_modelo, mm.consumo_combustible_gal_h
HAVING SUM(pd.combustible_galones) / NULLIF(SUM(pd.horometro_fin - pd.horometro_inicio), 0)
       > mm.consumo_combustible_gal_h * @tolerancia
ORDER BY desviacion_pct DESC;
GO

/* =====================================================================
   FABRIZIO PALERMO ZAMATA FARFÁN
   ===================================================================== */

-- Q16. Función de tabla con el detalle de partes diarios de un proyecto.
-- Calcula los datos derivados que no se guardan: horas trabajadas y costo de combustible.
CREATE OR ALTER FUNCTION dbo.fn_partes_proyecto
(
    @id_proyecto INT,
    @desde       DATE,
    @hasta       DATE
)
RETURNS TABLE
AS
RETURN
(
    SELECT  pd.id_parte_diario,
            pd.fecha_parte,
            tm.nombre                                       AS tipo_maquinaria,
            mm.nombre_modelo,
            COALESCE(m.placa, m.numero_serie)               AS equipo,
            a.tipo_tenencia,
            o.nombres + ' ' + o.apellidos                   AS operador,
            pd.horometro_fin - pd.horometro_inicio          AS horas_trabajadas,
            pd.horas_inactivas,
            pd.volumen_movido_m3,
            pd.combustible_galones,
            CAST(pd.combustible_galones * pd.precio_galon AS DECIMAL(12,2)) AS costo_combustible
    FROM dbo.parte_diario pd
    JOIN dbo.asignacion_maquinaria a ON a.id_asignacion_maquinaria = pd.id_asignacion_maquinaria
    JOIN dbo.maquinaria m           ON m.id_maquinaria = a.id_maquinaria
    JOIN dbo.modelo_maquinaria mm   ON mm.id_modelo_maquinaria = m.id_modelo_maquinaria
    JOIN dbo.tipo_maquinaria tm     ON tm.id_tipo_maquinaria = mm.id_tipo_maquinaria
    JOIN dbo.operador o             ON o.id_operador = a.id_operador
    WHERE a.id_proyecto = @id_proyecto
      AND pd.fecha_parte BETWEEN @desde AND @hasta
);
GO

-- Q17. Incidencias por tipo y su peso en el total de horas perdidas (HAVING + subconsulta).
SELECT  i.tipo_incidencia,
        COUNT(*)                                             AS cantidad,
        SUM(i.horas_perdidas)                                AS horas_perdidas,
        CAST(100.0 * SUM(i.horas_perdidas)
             / (SELECT SUM(horas_perdidas) FROM dbo.incidencia) AS DECIMAL(5,1)) AS porcentaje_del_total,
        SUM(i.costo_estimado)                                AS sobrecosto_estimado
FROM dbo.incidencia i
GROUP BY i.tipo_incidencia
HAVING SUM(i.horas_perdidas) >= 5
ORDER BY horas_perdidas DESC;
GO

-- Q18. Resumen mensual de operación por proyecto (cursor + IF-ELSE + TRY/CATCH).
CREATE OR ALTER PROCEDURE dbo.sp_resumen_mensual_empresa
    @anio       INT,
    @mes        INT,
    @id_empresa INT = NULL
AS
BEGIN
    SET NOCOUNT ON;
    DECLARE @desde DATE, @hasta DATE, @id_proyecto INT, @proyecto VARCHAR(100), @empresa VARCHAR(150),
            @horas DECIMAL(10,1), @volumen DECIMAL(12,2), @combustible DECIMAL(12,2), @incidencias INT, @horas_perdidas DECIMAL(8,1);
    DECLARE @resumen TABLE (empresa VARCHAR(150), proyecto VARCHAR(100), horas_trabajadas DECIMAL(10,1), volumen_m3 DECIMAL(12,2),
                            costo_combustible DECIMAL(12,2), incidencias INT, horas_perdidas DECIMAL(8,1), observacion VARCHAR(60));
    BEGIN TRY
        IF @mes NOT BETWEEN 1 AND 12
            THROW 50060, 'El mes debe estar entre 1 y 12.', 1;
        SET @desde = DATEFROMPARTS(@anio, @mes, 1);
        SET @hasta = EOMONTH(@desde);

        DECLARE cur_proyectos CURSOR LOCAL FAST_FORWARD FOR
            SELECT p.id_proyecto, p.nombre, e.razon_social
            FROM dbo.proyecto p
            JOIN dbo.empresa e ON e.id_empresa = p.id_empresa
            WHERE (@id_empresa IS NULL OR p.id_empresa = @id_empresa)
              AND p.fecha_inicio <= @hasta
            ORDER BY e.razon_social, p.nombre;

        OPEN cur_proyectos;
        FETCH NEXT FROM cur_proyectos INTO @id_proyecto, @proyecto, @empresa;
        WHILE @@FETCH_STATUS = 0
        BEGIN
            SELECT @horas       = ISNULL(SUM(horas_trabajadas), 0),
                   @volumen     = ISNULL(SUM(volumen_movido_m3), 0),
                   @combustible = ISNULL(SUM(costo_combustible), 0)
            FROM dbo.fn_partes_proyecto(@id_proyecto, @desde, @hasta);

            SELECT @incidencias = COUNT(*), @horas_perdidas = ISNULL(SUM(i.horas_perdidas), 0)
            FROM dbo.incidencia i
            JOIN dbo.parte_diario pd         ON pd.id_parte_diario = i.id_parte_diario
            JOIN dbo.asignacion_maquinaria a ON a.id_asignacion_maquinaria = pd.id_asignacion_maquinaria
            WHERE a.id_proyecto = @id_proyecto AND pd.fecha_parte BETWEEN @desde AND @hasta;

            IF @horas = 0
                INSERT INTO @resumen VALUES (@empresa, @proyecto, 0, 0, 0, 0, 0, 'Sin partes diarios en el mes');
            ELSE IF @horas_perdidas > @horas * 0.05
                INSERT INTO @resumen VALUES (@empresa, @proyecto, @horas, @volumen, @combustible, @incidencias, @horas_perdidas, 'Revisar: horas perdidas > 5 %');
            ELSE
                INSERT INTO @resumen VALUES (@empresa, @proyecto, @horas, @volumen, @combustible, @incidencias, @horas_perdidas, 'Operación normal');

            FETCH NEXT FROM cur_proyectos INTO @id_proyecto, @proyecto, @empresa;
        END;
        CLOSE cur_proyectos;
        DEALLOCATE cur_proyectos;

        SELECT * FROM @resumen;
    END TRY
    BEGIN CATCH
        IF CURSOR_STATUS('local', 'cur_proyectos') >= 0
        BEGIN
            CLOSE cur_proyectos;
            DEALLOCATE cur_proyectos;
        END;
        SELECT ERROR_NUMBER() AS codigo_error, ERROR_MESSAGE() AS mensaje;
    END CATCH
END;
GO
