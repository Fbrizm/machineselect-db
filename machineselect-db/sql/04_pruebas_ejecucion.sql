/* =====================================================================
   MachineSelect - Script 04: ejecución de prueba de las 18 consultas
   Ejecutar después del script 03. Cada bloque sirve como evidencia
   (captura de SSMS) para el informe. Las pruebas que deben fallar están
   dentro de TRY/CATCH para mostrar el mensaje de error controlado.
   Las consultas Q06, Q08, Q15 y Q17 se repiten aquí (idénticas a las del
   script 03) para que todas las capturas salgan de este script.
   ===================================================================== */
USE machineselect;
GO

/* ---------- Alfonso Noain Carnero ---------- */
-- Q01: productividad por tipo de equipo en la carretera Cusco–Huancarani (noviembre)
EXEC dbo.sp_reporte_productividad_por_tipo @id_proyecto = 1, @fecha_desde = '2026-11-01', @fecha_hasta = '2026-11-30', @min_m3_h = 20;
-- Q01 con error controlado: proyecto inexistente
EXEC dbo.sp_reporte_productividad_por_tipo @id_proyecto = 99, @fecha_desde = '2026-11-01', @fecha_hasta = '2026-11-30';
GO
-- Q02: disponibilidad mecánica de cada unidad en noviembre
SELECT m.id_maquinaria, mm.nombre_modelo, m.numero_serie,
       dbo.fn_disponibilidad_mecanica(m.id_maquinaria, '2026-11-01', '2026-11-30') AS disponibilidad_pct
FROM dbo.maquinaria m
JOIN dbo.modelo_maquinaria mm ON mm.id_modelo_maquinaria = m.id_modelo_maquinaria
WHERE dbo.fn_disponibilidad_mecanica(m.id_maquinaria, '2026-11-01', '2026-11-30') IS NOT NULL
ORDER BY disponibilidad_pct;
GO
-- Q03: prueba 1 (debe fallar). El volquete 10 es de Rentamaq; no puede figurar como PROPIO de la constructora.
BEGIN TRY
    INSERT INTO dbo.asignacion_maquinaria (id_proyecto, id_maquinaria, id_operador, id_detalle_cotizacion, fecha_inicio, fecha_fin, tipo_tenencia)
    VALUES (5, 10, 1, NULL, '2027-01-10', NULL, 'PROPIA');
END TRY
BEGIN CATCH
    SELECT ERROR_NUMBER() AS codigo_error, ERROR_MESSAGE() AS mensaje;
END CATCH;
GO
-- Q03: prueba 2 (debe fallar). La cotización 5 sigue PENDIENTE; todavía no se puede alquilar.
BEGIN TRY
    INSERT INTO dbo.asignacion_maquinaria (id_proyecto, id_maquinaria, id_operador, id_detalle_cotizacion, fecha_inicio, fecha_fin, tipo_tenencia)
    VALUES (4, 10, 6, 9, '2026-12-01', NULL, 'ALQUILADA');
END TRY
BEGIN CATCH
    SELECT ERROR_NUMBER() AS codigo_error, ERROR_MESSAGE() AS mensaje;
END CATCH;
GO
-- Q03: prueba 3 (debe fallar). La CAT 336 de la constructora tiene el seguro vencido (29/11/2026);
-- no puede asignarse a la defensa ribereña desde el 10/01/2027 hasta que se renueve.
BEGIN TRY
    INSERT INTO dbo.asignacion_maquinaria (id_proyecto, id_maquinaria, id_operador, id_detalle_cotizacion, fecha_inicio, fecha_fin, tipo_tenencia)
    VALUES (5, 3, 2, NULL, '2027-01-10', NULL, 'PROPIA');
END TRY
BEGIN CATCH
    SELECT ERROR_NUMBER() AS codigo_error, ERROR_MESSAGE() AS mensaje;
END CATCH;
GO

/* ---------- Anthony Piero Albiño Pumacahua ---------- */
-- Q04: ranking de excavadoras para la defensa ribereña (evaluación 5, en borrador)
EXEC dbo.sp_generar_ranking @id_evaluacion = 5, @id_tipo_maquinaria = 1, @precio_galon = 16.50;
GO
-- Q04 con error controlado: la evaluación 1 ya está APROBADA y su ranking no se puede regenerar
BEGIN TRY
    EXEC dbo.sp_generar_ranking @id_evaluacion = 1, @id_tipo_maquinaria = 1;
END TRY
BEGIN CATCH
    SELECT ERROR_NUMBER() AS codigo_error, ERROR_MESSAGE() AS mensaje;
END CATCH;
GO
-- Q05: ¿propia o alquilada? Se prueban tres casos:
--  a) Evaluación 5 en enero de 2027: la CAT 336 propia ya está libre, pero su seguro venció el 29/11/2026,
--     así que se descarta; se recorre el ranking y se recomienda ALQUILAR la PC200-8 de Rentamaq.
EXEC dbo.sp_recomendar_tenencia @id_evaluacion = 5, @fecha = '2027-01-10';
--  b) Mismo caso, simulando que la constructora renovó el seguro (dentro de una transacción
--     que se revierte, para no alterar los datos de prueba): ahora se recomienda la unidad PROPIA.
BEGIN TRANSACTION;
    UPDATE dbo.documento_maquinaria SET fecha_vencimiento = '2027-11-29'
    WHERE id_maquinaria = 3 AND tipo_documento = 'SEGURO';
    EXEC dbo.sp_recomendar_tenencia @id_evaluacion = 5, @fecha = '2027-01-10';
ROLLBACK TRANSACTION;
--  c) Evaluación 4 (Movitierra) el 25/11/2026: su CAT 336 está ocupada; la PC200-8 de Maquinarias
--     Huanca es la más barata pero tiene el certificado de inspección vencido -> se recomienda la de Rentamaq.
EXEC dbo.sp_recomendar_tenencia @id_evaluacion = 4, @fecha = '2026-11-25';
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

/* ---------- Sabrina Nicole Delgadillo Herrera ---------- */
-- Q07: documentos vencidos o que vencen en los próximos 30 días
EXEC dbo.sp_alerta_documentos @dias = 30, @fecha = '2026-11-25';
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
-- Q09: el cambio de precio queda en el historial
UPDATE dbo.tarifa_alquiler SET monto = 195.00 WHERE id_tarifa_alquiler = 3;
SELECT * FROM dbo.historial_tarifa ORDER BY fecha_cambio DESC;
GO

/* ---------- Joao Josafar Quispe Castillo ---------- */
-- Q10: total de cada cotización. Aunque la tarifa 3 subió a 195 (Q09), las cotizaciones 1 y 5,
-- emitidas antes del cambio, conservan su precio pactado (180).
SELECT c.id_cotizacion, c.estado, c.fecha_cotizacion, dbo.fn_total_cotizacion(c.id_cotizacion) AS total_pactado
FROM dbo.cotizacion c
ORDER BY c.id_cotizacion;
GO
-- Q11: desempeño comercial de las empresas de alquiler (agosto a noviembre)
EXEC dbo.sp_reporte_cotizaciones_alquiler @desde = '2026-08-01', @hasta = '2026-11-30', @min_cotizaciones = 1;
-- Q11 con error controlado: periodo sin cotizaciones
EXEC dbo.sp_reporte_cotizaciones_alquiler @desde = '2025-01-01', @hasta = '2025-12-31';
GO
-- Q12: a) cotización 4 vigente y con equipo libre -> se acepta
--      b) cotización 5 vigente, pero el volquete cotizado ya trabaja en otro proyecto -> error
--      c) cotización 5 consultada el 10/12/2026, después de su validez -> se marca VENCIDA
--      d) cotización 3 rechazada -> error
EXEC dbo.sp_aceptar_cotizacion @id_cotizacion = 4, @fecha = '2026-11-25';
EXEC dbo.sp_aceptar_cotizacion @id_cotizacion = 5, @fecha = '2026-11-25';
EXEC dbo.sp_aceptar_cotizacion @id_cotizacion = 5, @fecha = '2026-12-10';
EXEC dbo.sp_aceptar_cotizacion @id_cotizacion = 3, @fecha = '2026-11-25';
GO

/* ---------- Diego Anton Bustinza ---------- */
-- Q13 + Q14: registrar el parte del 25/11 del tractor D6 (asignación 1).
-- El horómetro inicial debe ser el horómetro actual de la unidad.
DECLARE @hor DECIMAL(10,1), @hor_fin DECIMAL(10,1), @id INT;
SELECT @hor = horometro_actual FROM dbo.maquinaria WHERE id_maquinaria = 1;
SET @hor_fin = @hor + 9.5;   -- EXEC no acepta expresiones como parámetro
EXEC dbo.sp_registrar_parte_diario @id_asignacion = 1, @id_usuario = 3, @fecha = '2026-11-25',
     @horometro_inicio = @hor, @horometro_fin = @hor_fin, @horas_inactivas = 0.5,
     @volumen_m3 = 1450, @galones = 64.2, @precio_galon = 16.80, @observaciones = 'Corte de talud km 5', @id_parte = @id OUTPUT;
SELECT @id AS id_parte_registrado, horometro_actual AS horometro_actualizado_por_trigger FROM dbo.maquinaria WHERE id_maquinaria = 1;
GO
-- Q13 con error controlado: horómetro final menor que el inicial
BEGIN TRY
    DECLARE @id INT;
    EXEC dbo.sp_registrar_parte_diario @id_asignacion = 2, @id_usuario = 3, @fecha = '2026-11-25',
         @horometro_inicio = 4100, @horometro_fin = 4090, @id_parte = @id OUTPUT;
END TRY
BEGIN CATCH
    SELECT ERROR_NUMBER() AS codigo_error, ERROR_MESSAGE() AS mensaje;
END CATCH;
GO
-- Q14 (debe fallar): un parte que empieza por debajo del horómetro actual
BEGIN TRY
    INSERT INTO dbo.parte_diario (id_asignacion_maquinaria, id_usuario, fecha_parte, horometro_inicio, horometro_fin, horas_inactivas)
    VALUES (2, 3, '2026-11-26', 3000, 3009, 0);
END TRY
BEGIN CATCH
    SELECT ERROR_NUMBER() AS codigo_error, ERROR_MESSAGE() AS mensaje;
END CATCH;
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

/* ---------- Fabrizio Palermo Zamata Farfán ---------- */
-- Q16: detalle de partes de la habilitación urbana Los Álamos, primera semana de noviembre
SELECT * FROM dbo.fn_partes_proyecto(3, '2026-11-02', '2026-11-07') ORDER BY fecha_parte, equipo;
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
-- Q18: resumen de noviembre de todas las empresas
EXEC dbo.sp_resumen_mensual_empresa @anio = 2026, @mes = 11;
GO
