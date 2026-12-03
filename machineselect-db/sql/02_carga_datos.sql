/* =====================================================================
   MachineSelect - Script 02: carga de datos de prueba (SQL Server 2022)
   Datos ficticios con valores referenciales. Ejecutar después del script 01.
   ===================================================================== */
USE machineselect;
GO
SET NOCOUNT ON;
GO

-- departamento (5 filas)
SET IDENTITY_INSERT dbo.departamento ON;
INSERT INTO dbo.departamento (id_departamento, nombre, codigo_ubigeo) VALUES
    (1, N'Lima', N'15'),
    (2, N'Cusco', N'08'),
    (3, N'Arequipa', N'04'),
    (4, N'Junín', N'12'),
    (5, N'Áncash', N'02');
SET IDENTITY_INSERT dbo.departamento OFF;
GO

-- provincia (6 filas)
SET IDENTITY_INSERT dbo.provincia ON;
INSERT INTO dbo.provincia (id_provincia, id_departamento, nombre, codigo_ubigeo) VALUES
    (1, 1, N'Lima', N'1501'),
    (2, 2, N'Cusco', N'0801'),
    (3, 2, N'Espinar', N'0808'),
    (4, 3, N'Arequipa', N'0401'),
    (5, 4, N'Huancayo', N'1201'),
    (6, 5, N'Huaraz', N'0201');
SET IDENTITY_INSERT dbo.provincia OFF;
GO

-- distrito (8 filas)
SET IDENTITY_INSERT dbo.distrito ON;
INSERT INTO dbo.distrito (id_distrito, id_provincia, nombre, codigo_ubigeo, altitud_msnm) VALUES
    (1, 1, N'Santiago de Surco', N'150140', 100),
    (2, 1, N'Ate', N'150103', 355),
    (3, 2, N'Wanchaq', N'080108', 3366),
    (4, 2, N'Cusco', N'080101', 3399),
    (5, 3, N'Espinar', N'080801', 3927),
    (6, 4, N'Cerro Colorado', N'040103', 2406),
    (7, 5, N'Huancayo', N'120101', 3259),
    (8, 6, N'Huaraz', N'020101', 3052);
SET IDENTITY_INSERT dbo.distrito OFF;
GO

-- tipo_empresa (4 filas)
SET IDENTITY_INSERT dbo.tipo_empresa ON;
INSERT INTO dbo.tipo_empresa (id_tipo_empresa, nombre, descripcion) VALUES
    (1, N'CONSTRUCTORA', N'Ejecuta obras civiles, carreteras y edificaciones.'),
    (2, N'MINERA', N'Opera unidades mineras a tajo abierto o subterráneas.'),
    (3, N'ALQUILER', N'Alquila maquinaria pesada con o sin operador.'),
    (4, N'CONTRATISTA', N'Ejecuta trabajos de movimiento de tierras como subcontratista.');
SET IDENTITY_INSERT dbo.tipo_empresa OFF;
GO

-- empresa (6 filas)
SET IDENTITY_INSERT dbo.empresa ON;
INSERT INTO dbo.empresa (id_empresa, id_tipo_empresa, id_distrito, ruc, razon_social, direccion, telefono, correo, fecha_registro, estado) VALUES
    (1, 1, 3, N'20601234561', N'Constructora Andina Vial S.A.C.', N'Av. de la Cultura 1520, Wanchaq', N'084231450', N'contacto@andinavial.pe', '2026-08-03', N'ACTIVA'),
    (2, 2, 5, N'20456789012', N'Minera Cordillera Sur S.A.A.', N'Carretera Yauri km 4, Espinar', N'084301220', N'operaciones@cordillerasur.pe', '2026-08-05', N'ACTIVA'),
    (3, 3, 2, N'20512345673', N'Rentamaq Perú S.A.C.', N'Av. Nicolás Ayllón 4120, Ate', N'014960321', N'ventas@rentamaq.pe', '2026-08-06', N'ACTIVA'),
    (4, 3, 6, N'20498765434', N'Alquileres Pesados del Sur E.I.R.L.', N'Av. Aviación 2210, Cerro Colorado', N'054443210', N'alquiler@pesadosdelsur.pe', '2026-08-10', N'ACTIVA'),
    (5, 4, 1, N'20609876545', N'Movitierra Contratistas S.A.C.', N'Av. Caminos del Inca 1450, Surco', N'017081122', N'obras@movitierra.pe', '2026-08-12', N'ACTIVA'),
    (6, 3, 7, N'20487654326', N'Maquinarias Huanca S.R.L.', N'Av. Ferrocarril 980, Huancayo', N'064215566', N'comercial@maqhuanca.pe', '2026-08-20', N'ACTIVA');
SET IDENTITY_INSERT dbo.empresa OFF;
GO

-- rol (4 filas)
SET IDENTITY_INSERT dbo.rol ON;
INSERT INTO dbo.rol (id_rol, nombre, descripcion) VALUES
    (1, N'ADMINISTRADOR', N'Gestiona la empresa, sus usuarios y su flota.'),
    (2, N'JEFE_PROYECTO', N'Registra proyectos, crea evaluaciones y aprueba cotizaciones.'),
    (3, N'SUPERVISOR', N'Valida los partes diarios y registra incidencias en obra.'),
    (4, N'ASESOR_COMERCIAL', N'Publica tarifas y emite cotizaciones de alquiler.');
SET IDENTITY_INSERT dbo.rol OFF;
GO

-- usuario (10 filas)
SET IDENTITY_INSERT dbo.usuario ON;
INSERT INTO dbo.usuario (id_usuario, id_empresa, id_rol, nombres, apellidos, dni, correo, contrasena_hash, cargo, telefono, fecha_registro, estado) VALUES
    (1, 1, 1, N'Cristhian', N'Quispe Huamán', N'45871236', N'cquispe@andinavial.pe', N'$2b$12$Kx1', N'Administrador', N'984112233', '2026-08-03', N'ACTIVO'),
    (2, 1, 2, N'Rosa', N'Mamani Ccori', N'46123987', N'rmamani@andinavial.pe', N'$2b$12$Kx2', N'Ingeniera residente', N'984223344', '2026-08-03', N'ACTIVO'),
    (3, 1, 3, N'Luis', N'Huallpa Sutta', N'47345612', N'lhuallpa@andinavial.pe', N'$2b$12$Kx3', N'Supervisor de equipos', N'984334455', '2026-08-04', N'ACTIVO'),
    (4, 2, 2, N'Kaori', N'Pumacahua Llerena', N'44567123', N'kpumacahua@cordillerasur.pe', N'$2b$12$Kx4', N'Ingeniera de planeamiento', N'974556677', '2026-08-05', N'ACTIVO'),
    (5, 2, 3, N'Edwin', N'Condori Apaza', N'43219876', N'econdori@cordillerasur.pe', N'$2b$12$Kx5', N'Supervisor de mina', N'974667788', '2026-08-05', N'ACTIVO'),
    (6, 3, 4, N'Álvaro', N'Arones Medina', N'42876543', N'aarones@rentamaq.pe', N'$2b$12$Kx6', N'Asesor comercial', N'991223344', '2026-08-06', N'ACTIVO'),
    (7, 4, 4, N'Milagros', N'Valdivia Rojas', N'45678231', N'mvaldivia@pesadosdelsur.pe', N'$2b$12$Kx7', N'Asesora comercial', N'959112233', '2026-08-10', N'ACTIVO'),
    (8, 5, 2, N'Jorge', N'Salazar Quispe', N'41234567', N'jsalazar@movitierra.pe', N'$2b$12$Kx8', N'Jefe de proyecto', N'987445566', '2026-08-12', N'ACTIVO'),
    (9, 5, 3, N'Pedro', N'Ramos Inga', N'46987123', N'pramos@movitierra.pe', N'$2b$12$Kx9', N'Supervisor de campo', N'987556677', '2026-08-12', N'ACTIVO'),
    (10, 6, 4, N'Yolanda', N'Huamán Ccanto', N'40123987', N'yhuaman@maqhuanca.pe', N'$2b$12$Kx10', N'Jefa comercial', N'964778899', '2026-08-20', N'ACTIVO');
SET IDENTITY_INSERT dbo.usuario OFF;
GO

-- tipo_maquinaria (7 filas)
SET IDENTITY_INSERT dbo.tipo_maquinaria ON;
INSERT INTO dbo.tipo_maquinaria (id_tipo_maquinaria, nombre, descripcion) VALUES
    (1, N'EXCAVADORA', N'Excava y carga material; trabaja en cortes y zanjas.'),
    (2, N'TRACTOR_ORUGAS', N'Primer equipo en entrar: corta y empuja material.'),
    (3, N'CARGADOR_FRONTAL', N'Carga material suelto a los volquetes.'),
    (4, N'VOLQUETE', N'Transporta el material al botadero o relleno.'),
    (5, N'CAMION_MINERO', N'Acarreo de gran tonelaje en mina.'),
    (6, N'MOTONIVELADORA', N'Perfila y nivela la superficie.'),
    (7, N'RODILLO', N'Compacta capas de relleno y afirmado.');
SET IDENTITY_INSERT dbo.tipo_maquinaria OFF;
GO

-- fabricante (6 filas)
SET IDENTITY_INSERT dbo.fabricante ON;
INSERT INTO dbo.fabricante (id_fabricante, nombre, pais_origen) VALUES
    (1, N'Caterpillar', N'Estados Unidos'),
    (2, N'Komatsu', N'Japón'),
    (3, N'Volvo', N'Suecia'),
    (4, N'John Deere', N'Estados Unidos'),
    (5, N'Hyundai', N'Corea del Sur'),
    (6, N'XCMG', N'China');
SET IDENTITY_INSERT dbo.fabricante OFF;
GO

-- modelo_maquinaria (13 filas)
SET IDENTITY_INSERT dbo.modelo_maquinaria ON;
INSERT INTO dbo.modelo_maquinaria (id_modelo_maquinaria, id_fabricante, id_tipo_maquinaria, nombre_modelo, tipo_combustible, peso_operativo_t, potencia_hp, capacidad_cucharon_m3, capacidad_carga_t, consumo_combustible_gal_h, altitud_referencia_msnm, perdida_potencia_pct_1000m, intervalo_mantenimiento_h) VALUES
    (1, 1, 1, N'320 GC', N'DIESEL', 22.5, 146, 1.19, NULL, 4.2, 3000, 3, 500),
    (2, 2, 1, N'PC200-8', N'DIESEL', 20, 148, 1, NULL, 4, 2300, 3, 500),
    (3, 5, 1, N'HX220L', N'DIESEL', 22, 172, 1.07, NULL, 4.3, 2300, 3.5, 500),
    (4, 1, 1, N'336', N'DIESEL', 36.5, 311, 2, NULL, 7.6, 3000, 3, 500),
    (5, 1, 2, N'D6', N'DIESEL', 23, 215, NULL, NULL, 6.5, 3000, 2.5, 500),
    (6, 2, 2, N'D155AX-8', N'DIESEL', 41, 354, NULL, NULL, 10.5, 2300, 3, 500),
    (7, 1, 3, N'950 GC', N'DIESEL', 18.7, 225, 3.1, NULL, 4.8, 3000, 3, 500),
    (8, 3, 3, N'L120H', N'DIESEL', 20, 272, 3.4, NULL, 5, 2500, 3, 500),
    (9, 2, 3, N'WA470-8', N'DIESEL', 24, 272, 4.2, NULL, 6, 2300, 3, 500),
    (10, 3, 4, N'FMX 440 6x4', N'DIESEL', 13.5, 440, NULL, 25, 5.5, 2000, 4, 400),
    (11, 1, 5, N'777G', N'DIESEL', 67, 1025, NULL, 90, 22, 3000, 2.5, 500),
    (12, 4, 6, N'670G', N'DIESEL', 17, 215, NULL, NULL, 4, 3000, 3, 500),
    (13, 1, 7, N'CS56B', N'DIESEL', 11.6, 156, NULL, NULL, 3, 3000, 3, 500);
SET IDENTITY_INSERT dbo.modelo_maquinaria OFF;
GO

-- tipo_terreno (5 filas)
SET IDENTITY_INSERT dbo.tipo_terreno ON;
INSERT INTO dbo.tipo_terreno (id_tipo_terreno, nombre, descripcion, factor_dificultad) VALUES
    (1, N'ROCA_FRAGMENTADA', N'Roca volada o fracturada en mina.', 0.6),
    (2, N'ROCA_SUELTA', N'Roca meteorizada que se corta sin voladura.', 0.7),
    (3, N'MATERIAL_GRANULAR', N'Arena y grava de cantera.', 0.95),
    (4, N'ARCILLA', N'Suelo arcilloso y cohesivo.', 0.8),
    (5, N'TIERRA_COMUN', N'Tierra y material suelto común.', 0.9);
SET IDENTITY_INSERT dbo.tipo_terreno OFF;
GO

-- modelo_terreno (46 filas)
INSERT INTO dbo.modelo_terreno (id_modelo_maquinaria, id_tipo_terreno, rendimiento_m3_h, es_recomendado) VALUES
    (1, 1, 52.25, 0),
    (1, 2, 66.5, 1),
    (1, 3, 95, 1),
    (1, 4, 76, 1),
    (1, 5, 87.4, 1),
    (2, 1, 48.4, 0),
    (2, 2, 61.6, 1),
    (2, 3, 88, 1),
    (2, 4, 70.4, 1),
    (2, 5, 80.96, 1),
    (3, 1, 50.6, 0),
    (3, 2, 64.4, 1),
    (3, 3, 92, 1),
    (3, 4, 73.6, 1),
    (3, 5, 84.64, 1),
    (4, 1, 104.5, 1),
    (4, 2, 133, 1),
    (4, 3, 190, 1),
    (4, 4, 152, 1),
    (4, 5, 174.8, 1),
    (5, 1, 80, 0),
    (5, 2, 112, 1),
    (5, 4, 128, 1),
    (5, 5, 152, 1),
    (6, 1, 130, 1),
    (6, 2, 182, 1),
    (6, 4, 208, 1),
    (6, 5, 247, 1),
    (7, 1, 90, 0),
    (7, 3, 150, 1),
    (7, 5, 142.5, 1),
    (8, 1, 105, 0),
    (8, 3, 175, 1),
    (8, 5, 166.25, 1),
    (9, 1, 132, 1),
    (9, 3, 220, 1),
    (9, 5, 209, 1),
    (10, 1, 35.7, 1),
    (10, 3, 42, 1),
    (10, 5, 39.9, 1),
    (11, 1, 210, 1),
    (11, 5, 189, 1),
    (12, 3, 120, 1),
    (13, 3, 140, 1),
    (12, 5, 110, 1),
    (13, 5, 125, 1);
GO

-- tipo_proyecto (5 filas)
SET IDENTITY_INSERT dbo.tipo_proyecto ON;
INSERT INTO dbo.tipo_proyecto (id_tipo_proyecto, nombre, descripcion) VALUES
    (1, N'CARRETERA', N'Construcción o mejoramiento de vías.'),
    (2, N'EDIFICACION', N'Obras de edificación y habilitación urbana.'),
    (3, N'MINERIA', N'Operaciones mineras de extracción, carguío y acarreo.'),
    (4, N'MOVIMIENTO_TIERRAS', N'Excavaciones, rellenos y nivelación de terrenos.'),
    (5, N'DEFENSA_RIBERENA', N'Encauzamiento y protección de riberas.');
SET IDENTITY_INSERT dbo.tipo_proyecto OFF;
GO

-- proyecto (5 filas)
SET IDENTITY_INSERT dbo.proyecto ON;
INSERT INTO dbo.proyecto (id_proyecto, id_empresa, id_tipo_proyecto, id_distrito, id_usuario, nombre, descripcion, fecha_inicio, fecha_fin_estimada, presupuesto, es_zona_remota, restriccion_acceso, permite_combustible_obra, antiguedad_max_equipo_anios, estado) VALUES
    (1, 1, 1, 4, 2, N'Mejoramiento vía Cusco–Huancarani', N'Mejoramiento de 13 km de carretera en zona con restos arqueológicos.', '2026-09-01', '2027-03-31', 4850000, 0, N'Supervisión arqueológica en km 6 al 8', 1, NULL, N'EN_EJECUCION'),
    (2, 2, 3, 5, 4, N'Ampliación tajo Fase 3', N'Remoción de desmonte y carguío de mineral en la fase 3 del tajo.', '2026-09-15', '2027-09-15', 12500000, 1, N'Ingreso solo con inducción de seguridad minera', 1, 8, N'EN_EJECUCION'),
    (3, 5, 4, 2, 8, N'Habilitación urbana Los Álamos', N'Corte y eliminación de material para habilitación urbana.', '2026-10-01', '2026-12-20', 980000, 0, N'Horario de 7:00 a 18:00 por zona urbana', 0, NULL, N'EN_EJECUCION'),
    (4, 5, 4, 1, 8, N'Plataforma industrial Surco Sur', N'Relleno compactado con material de cantera.', '2026-12-01', '2027-02-28', 650000, 0, NULL, 0, 10, N'PLANIFICACION'),
    (5, 1, 5, 8, 2, N'Defensa ribereña río Quillcay', N'Encauzamiento y enrocado de 1.2 km de ribera.', '2027-01-10', '2027-05-30', 1750000, 0, NULL, 1, NULL, N'PLANIFICACION');
SET IDENTITY_INSERT dbo.proyecto OFF;
GO

-- actividad_proyecto (8 filas)
SET IDENTITY_INSERT dbo.actividad_proyecto ON;
INSERT INTO dbo.actividad_proyecto (id_actividad_proyecto, id_proyecto, id_tipo_terreno, nombre, tipo_actividad, volumen_material_m3, origen_material, destino_material, distancia_acarreo_km, pendiente_porcentaje, ancho_via_m, plazo_dias, horas_operacion_dia) VALUES
    (1, 1, 2, N'Corte de talud km 0–6', N'CORTE', 48000, N'Talud km 0–6', N'Botadero km 9', 3.5, 12, 7.2, 90, 10),
    (2, 1, 5, N'Carguío de material excedente', N'CARGUIO', 48000, N'Frente de corte', N'Volquetes', NULL, NULL, NULL, 90, 10),
    (3, 1, 5, N'Acarreo a botadero autorizado', N'ACARREO', 48000, N'Frente de corte', N'Botadero km 9', 3.5, 8, 7.2, 90, 10),
    (4, 2, 1, N'Carguío de desmonte fase 3', N'CARGUIO', 350000, N'Banco 4120', N'Botadero norte', 2.8, 8, 25, 180, 20),
    (5, 2, 1, N'Acarreo de desmonte', N'ACARREO', 350000, N'Banco 4120', N'Botadero norte', 2.8, 8, 25, 180, 20),
    (6, 3, 4, N'Excavación masiva de lotes', N'EXCAVACION', 22000, N'Lotes 1–40', N'Botadero municipal Cajamarquilla', 12, 3, NULL, 60, 9),
    (7, 4, 3, N'Relleno de plataforma', N'RELLENO', 30000, N'Cantera Lurín', N'Plataforma', 18, 1, NULL, 75, 9),
    (8, 5, 3, N'Encauzamiento de cauce', N'EXCAVACION', 15000, N'Cauce río Quillcay', N'Ribera', 1, 2, NULL, 100, 8);
SET IDENTITY_INSERT dbo.actividad_proyecto OFF;
GO

-- criterio_evaluacion (4 filas)
SET IDENTITY_INSERT dbo.criterio_evaluacion ON;
INSERT INTO dbo.criterio_evaluacion (id_criterio_evaluacion, nombre, descripcion, unidad_medida, sentido) VALUES
    (1, N'PRODUCTIVIDAD', N'Metros cúbicos que mueve por hora en el terreno de la actividad.', N'm3/h', N'MAX'),
    (2, N'COSTO_HORA', N'Costo de operación por hora (combustible + alquiler).', N'S/ por h', N'MIN'),
    (3, N'CONSUMO', N'Consumo de combustible del modelo.', N'gal/h', N'MIN'),
    (4, N'DISPONIBILIDAD', N'Disponibilidad mecánica de las unidades del modelo.', N'%', N'MAX');
SET IDENTITY_INSERT dbo.criterio_evaluacion OFF;
GO

-- evaluacion (5 filas)
SET IDENTITY_INSERT dbo.evaluacion ON;
INSERT INTO dbo.evaluacion (id_evaluacion, id_actividad_proyecto, id_usuario, fecha_evaluacion, observacion, estado) VALUES
    (1, 1, 2, '2026-08-25T10:30:00', N'Corte en roca suelta a 3400 msnm.', N'APROBADA'),
    (2, 2, 2, '2026-08-25T11:00:00', N'Carguío a volquetes de 15 m3.', N'APROBADA'),
    (3, 4, 4, '2026-09-02T09:15:00', N'Carguío de desmonte en banco 4120.', N'APROBADA'),
    (4, 6, 8, '2026-09-20T16:00:00', N'Excavación masiva en arcilla.', N'APROBADA'),
    (5, 8, 2, '2026-11-18T09:00:00', N'Evaluación preliminar para la defensa ribereña.', N'BORRADOR');
SET IDENTITY_INSERT dbo.evaluacion OFF;
GO

-- evaluacion_criterio (20 filas)
INSERT INTO dbo.evaluacion_criterio (id_evaluacion, id_criterio_evaluacion, peso) VALUES
    (1, 1, 40),
    (1, 2, 30),
    (1, 3, 20),
    (1, 4, 10),
    (2, 1, 45),
    (2, 2, 25),
    (2, 3, 15),
    (2, 4, 15),
    (3, 1, 50),
    (3, 2, 20),
    (3, 3, 10),
    (3, 4, 20),
    (4, 1, 35),
    (4, 2, 35),
    (4, 3, 20),
    (4, 4, 10),
    (5, 1, 40),
    (5, 2, 40),
    (5, 3, 10),
    (5, 4, 10);
GO

-- resultado_evaluacion (14 filas)
SET IDENTITY_INSERT dbo.resultado_evaluacion ON;
INSERT INTO dbo.resultado_evaluacion (id_resultado_evaluacion, id_evaluacion, id_modelo_maquinaria, puntaje_total, posicion_ranking, productividad_estimada_m3_h, costo_estimado_hora, es_seleccionado) VALUES
    (1, 1, 4, 83.96, 1, 131.41, 340.4, 1),
    (2, 1, 2, 78.09, 2, 59.57, 266, 0),
    (3, 1, 1, 75.67, 3, 65.7, 299.3, 0),
    (4, 1, 3, 74.88, 4, 61.92, 290.95, 0),
    (5, 2, 9, 90.43, 1, 202.11, 399, 1),
    (6, 2, 7, 86.35, 2, 140.79, 294.2, 0),
    (7, 2, 8, 85.55, 3, 161.77, 340, 0),
    (8, 3, 9, 92.75, 1, 125.56, 399, 1),
    (9, 3, 8, 84.93, 2, 100.5, 340, 0),
    (10, 3, 7, 84.8, 3, 87.5, 294.2, 0),
    (11, 4, 4, 82.85, 1, 152, 340.4, 1),
    (12, 4, 2, 81.17, 2, 70.4, 266, 0),
    (13, 4, 1, 77.61, 3, 76, 299.3, 0),
    (14, 4, 3, 77.55, 4, 73.6, 290.95, 0);
SET IDENTITY_INSERT dbo.resultado_evaluacion OFF;
GO

-- maquinaria (21 filas)
SET IDENTITY_INSERT dbo.maquinaria ON;
INSERT INTO dbo.maquinaria (id_maquinaria, id_modelo_maquinaria, id_empresa, numero_serie, placa, anio_fabricacion, horometro_actual, fecha_adquisicion, disponible_alquiler, estado) VALUES
    (1, 5, 1, N'CAT0D6XJ01234', NULL, 2019, 8574.2, '2019-06-10', 0, N'OPERATIVA'),
    (2, 7, 1, N'CAT0950GC5678', NULL, 2021, 5565.9, '2021-03-02', 0, N'OPERATIVA'),
    (3, 4, 1, N'CAT0336AVZ901', NULL, 2022, 4077.2, '2022-02-15', 0, N'OPERATIVA'),
    (4, 12, 1, N'1DW670GXK4455', NULL, 2018, 9650, '2018-09-01', 1, N'OPERATIVA'),
    (5, 11, 2, N'CAT777GTRK001', NULL, 2020, 21749.5, '2020-01-20', 0, N'OPERATIVA'),
    (6, 11, 2, N'CAT777GTRK002', NULL, 2020, 20980, '2020-01-20', 0, N'EN_MANTENIMIENTO'),
    (7, 4, 2, N'CAT0336EXC077', NULL, 2021, 11374.9, '2021-05-05', 0, N'OPERATIVA'),
    (8, 1, 3, N'CAT0320GCR111', NULL, 2023, 2310, '2023-01-12', 1, N'OPERATIVA'),
    (9, 2, 3, N'KMTPC200R2222', NULL, 2020, 8339.3, '2020-07-07', 1, N'OPERATIVA'),
    (10, 10, 3, N'YV2XTY0A1R3331', N'F4K-871', 2022, 6405.9, '2022-04-01', 1, N'OPERATIVA'),
    (11, 10, 3, N'YV2XTY0A1R3332', N'F4K-872', 2022, 6227.9, '2022-04-01', 1, N'OPERATIVA'),
    (12, 10, 3, N'YV2XTY0A1R3333', N'F4K-873', 2023, 4977.4, '2023-02-01', 1, N'OPERATIVA'),
    (13, 13, 3, N'CATCS56BR4444', NULL, 2021, 5435.4, '2021-08-09', 1, N'OPERATIVA'),
    (14, 6, 3, N'KMTD155R55555', NULL, 2019, 9870, '2019-11-20', 1, N'OPERATIVA'),
    (15, 7, 4, N'CAT950GCS6666', NULL, 2022, 4100, '2022-06-06', 1, N'OPERATIVA'),
    (16, 10, 4, N'YV2XTY0A1S7777', N'V7S-120', 2021, 7300, '2021-03-03', 1, N'OPERATIVA'),
    (17, 3, 4, N'HYDHX220S8888', NULL, 2022, 3650, '2022-10-10', 1, N'OPERATIVA'),
    (18, 4, 5, N'CAT0336MOV999', NULL, 2022, 6385.1, '2022-07-07', 0, N'OPERATIVA'),
    (19, 6, 5, N'KMTD155MOV101', NULL, 2020, 8890, '2020-05-05', 0, N'OPERATIVA'),
    (20, 9, 6, N'KMTWA470H2020', NULL, 2021, 6600, '2021-02-02', 1, N'OPERATIVA'),
    (21, 2, 6, N'KMTPC200H3030', NULL, 2019, 10120, '2019-04-04', 1, N'OPERATIVA');
SET IDENTITY_INSERT dbo.maquinaria OFF;
GO

-- tarifa_alquiler (14 filas)
SET IDENTITY_INSERT dbo.tarifa_alquiler ON;
INSERT INTO dbo.tarifa_alquiler (id_tarifa_alquiler, id_maquinaria, modalidad, monto, incluye_operador, incluye_combustible, fecha_inicio_vigencia, fecha_fin_vigencia) VALUES
    (1, 8, N'HORA', 230, 1, 0, '2026-07-01', NULL),
    (2, 9, N'HORA', 210, 1, 0, '2026-07-01', NULL),
    (3, 10, N'HORA', 180, 1, 0, '2026-07-01', NULL),
    (4, 11, N'HORA', 180, 1, 0, '2026-07-01', NULL),
    (5, 12, N'HORA', 185, 1, 0, '2026-07-01', NULL),
    (6, 13, N'HORA', 170, 1, 0, '2026-07-01', NULL),
    (7, 14, N'HORA', 420, 1, 0, '2026-07-01', NULL),
    (8, 10, N'MES', 38000, 1, 0, '2026-07-01', NULL),
    (9, 15, N'HORA', 215, 1, 0, '2026-08-01', NULL),
    (10, 16, N'HORA', 175, 1, 0, '2026-08-01', NULL),
    (11, 17, N'HORA', 220, 1, 0, '2026-08-01', NULL),
    (12, 20, N'HORA', 300, 1, 0, '2026-08-15', NULL),
    (13, 21, N'HORA', 200, 1, 0, '2026-08-15', NULL),
    (14, 4, N'DIA', 1900, 1, 0, '2026-09-01', NULL);
SET IDENTITY_INSERT dbo.tarifa_alquiler OFF;
GO

-- mantenimiento (19 filas)
SET IDENTITY_INSERT dbo.mantenimiento ON;
INSERT INTO dbo.mantenimiento (id_mantenimiento, id_maquinaria, fecha_mantenimiento, tipo_mantenimiento, horometro, horas_paralizacion, proximo_horometro, descripcion, costo) VALUES
    (1, 1, '2026-06-12', N'PREVENTIVO', 7500, 10, 8000, N'Cambio de aceite de motor y filtros (PM 500 h).', 3200),
    (2, 1, '2026-08-28', N'PREVENTIVO', 8000, 12, 8500, N'PM 500 h y revisión del tren de rodaje.', 3650),
    (3, 2, '2026-08-30', N'PREVENTIVO', 5000, 8, 5500, N'Cambio de aceite y filtros.', 2400),
    (4, 3, '2026-07-20', N'PREVENTIVO', 3500, 8, 4000, N'Cambio de aceite y filtros.', 2300),
    (5, 3, '2026-10-22', N'CORRECTIVO', 3820, 36, NULL, N'Reparación de manguera hidráulica del brazo.', 6800),
    (6, 4, '2026-05-10', N'PREVENTIVO', 9200, 8, 9700, N'Cambio de aceite y cuchilla.', 2900),
    (7, 5, '2026-09-10', N'PREVENTIVO', 21000, 24, 21500, N'PM 500 h camión minero.', 18500),
    (8, 6, '2026-11-20', N'CORRECTIVO', 20980, 120, NULL, N'Cambio de motor de tracción; equipo parado.', 96000),
    (9, 7, '2026-09-05', N'PREVENTIVO', 10600, 10, 11100, N'Cambio de aceite y filtros.', 4100),
    (10, 8, '2026-08-01', N'PREVENTIVO', 2000, 8, 2500, N'Cambio de aceite y filtros.', 2300),
    (11, 9, '2026-06-30', N'PREVENTIVO', 7500, 8, 8000, N'Cambio de aceite y filtros.', 2200),
    (12, 10, '2026-08-25', N'PREVENTIVO', 5800, 6, 6200, N'Servicio 400 h volquete.', 1800),
    (13, 11, '2026-08-25', N'PREVENTIVO', 5800, 6, 6200, N'Servicio 400 h volquete.', 1800),
    (14, 11, '2026-10-18', N'CORRECTIVO', 5950, 20, NULL, N'Cambio de llantas posteriores.', 7800),
    (15, 12, '2026-09-25', N'PREVENTIVO', 4600, 6, 5000, N'Servicio 400 h volquete.', 1800),
    (16, 13, '2026-09-20', N'PREVENTIVO', 5000, 6, 5500, N'Cambio de aceite y filtros.', 1900),
    (17, 18, '2026-09-25', N'PREVENTIVO', 6000, 10, 6500, N'Cambio de aceite y filtros.', 4000),
    (18, 20, '2026-10-05', N'PREVENTIVO', 6500, 8, 7000, N'Cambio de aceite y filtros.', 3100),
    (19, 21, '2026-04-01', N'PREVENTIVO', 9600, 8, 10100, N'Cambio de aceite y filtros.', 2200);
SET IDENTITY_INSERT dbo.mantenimiento OFF;
GO

-- operador (12 filas)
SET IDENTITY_INSERT dbo.operador ON;
INSERT INTO dbo.operador (id_operador, id_empresa, nombres, apellidos, dni, telefono, licencia_numero, licencia_categoria, anios_experiencia, fecha_ingreso, estado) VALUES
    (1, 1, N'Julio', N'Ccahuana Puma', N'42318765', N'984100200', N'Q42318765', N'A-IIIc', 12, '2018-03-01', N'ACTIVO'),
    (2, 1, N'Wilber', N'Quispe Tito', N'45129876', N'984100201', N'Q45129876', N'A-IIb', 8, '2020-05-15', N'ACTIVO'),
    (3, 1, N'Hernán', N'Sullca Mayta', N'46781234', N'984100202', N'Q46781234', N'A-IIb', 5, '2022-01-10', N'ACTIVO'),
    (4, 2, N'Rubén', N'Apaza Choque', N'43987612', N'974200300', N'Q43987612', N'A-IIIc', 15, '2017-08-01', N'ACTIVO'),
    (5, 2, N'Nilo', N'Mamani Ticona', N'44876321', N'974200301', N'Q44876321', N'A-IIIc', 10, '2019-02-01', N'ACTIVO'),
    (6, 3, N'César', N'Rojas Vílchez', N'41765432', N'991300400', N'Q41765432', N'A-IIIc', 14, '2016-06-01', N'ACTIVO'),
    (7, 3, N'Marco', N'Gutiérrez Paz', N'45612378', N'991300401', N'Q45612378', N'A-IIIb', 7, '2021-04-01', N'ACTIVO'),
    (8, 3, N'Iván', N'Torres León', N'47123498', N'991300402', N'Q47123498', N'A-IIIb', 4, '2023-01-05', N'ACTIVO'),
    (9, 3, N'Félix', N'Chávez Ríos', N'42234571', N'991300403', N'Q42234571', N'A-IIb', 9, '2019-09-01', N'ACTIVO'),
    (10, 5, N'Raúl', N'Inga Soto', N'43345982', N'987400500', N'Q43345982', N'A-IIIc', 11, '2018-11-01', N'ACTIVO'),
    (11, 5, N'Óscar', N'Lazo Huertas', N'46456093', N'987400501', N'Q46456093', N'A-IIb', 6, '2021-07-01', N'ACTIVO'),
    (12, 3, N'Elmer', N'Paucar Rivas', N'44567810', N'991300404', N'Q44567810', N'A-IIb', 8, '2020-03-01', N'ACTIVO');
SET IDENTITY_INSERT dbo.operador OFF;
GO

-- cotizacion (5 filas)
SET IDENTITY_INSERT dbo.cotizacion ON;
INSERT INTO dbo.cotizacion (id_cotizacion, id_proyecto, id_empresa_alquiler, id_usuario, fecha_cotizacion, validez_dias, fecha_inicio_tentativa, duracion_dias, condicion_pago, condiciones, estado) VALUES
    (1, 1, 3, 2, '2026-08-20', 15, '2026-09-01', 90, N'QUINCENAL', N'Incluye operador; combustible a cargo del cliente; movilización ida y vuelta.', N'ACEPTADA'),
    (2, 3, 3, 8, '2026-09-22', 10, '2026-10-01', 60, N'SEMANAL', N'Incluye operador; mínimo 8 h diarias facturables.', N'ACEPTADA'),
    (3, 3, 4, 8, '2026-09-23', 10, '2026-10-01', 60, N'SEMANAL', N'Incluye operador; flete desde Arequipa.', N'RECHAZADA'),
    (4, 2, 6, 4, '2026-11-10', 20, '2026-12-01', 120, N'MENSUAL', N'Incluye operador; inducción de seguridad a cargo del cliente.', N'PENDIENTE'),
    (5, 4, 3, 8, '2026-11-20', 15, '2026-12-01', 75, N'QUINCENAL', N'Incluye operador; combustible a cargo del cliente.', N'PENDIENTE');
SET IDENTITY_INSERT dbo.cotizacion OFF;
GO

-- detalle_cotizacion (10 filas)
SET IDENTITY_INSERT dbo.detalle_cotizacion ON;
INSERT INTO dbo.detalle_cotizacion (id_detalle_cotizacion, id_cotizacion, id_tarifa_alquiler, cantidad_estimada, horas_minimas, costo_flete) VALUES
    (1, 1, 3, 900, 200, 3500),
    (2, 1, 4, 900, 200, 3500),
    (3, 1, 6, 400, 100, 3200),
    (4, 2, 5, 480, 160, 800),
    (5, 2, 2, 480, 160, 900),
    (6, 3, 10, 480, 160, 5200),
    (7, 3, 11, 480, 160, 5400),
    (8, 4, 12, 2000, 400, 6800),
    (9, 5, 3, 600, 160, 800),
    (10, 5, 6, 300, 100, 700);
SET IDENTITY_INSERT dbo.detalle_cotizacion OFF;
GO

-- asignacion_maquinaria (11 filas)
SET IDENTITY_INSERT dbo.asignacion_maquinaria ON;
INSERT INTO dbo.asignacion_maquinaria (id_asignacion_maquinaria, id_proyecto, id_maquinaria, id_operador, id_detalle_cotizacion, fecha_inicio, fecha_fin, tipo_tenencia) VALUES
    (1, 1, 1, 1, NULL, '2026-09-01', NULL, N'PROPIA'),
    (2, 1, 3, 2, NULL, '2026-09-01', '2026-12-31', N'PROPIA'),
    (3, 1, 2, 3, NULL, '2026-09-03', NULL, N'PROPIA'),
    (4, 1, 10, 6, 1, '2026-09-03', NULL, N'ALQUILADA'),
    (5, 1, 11, 7, 2, '2026-09-03', NULL, N'ALQUILADA'),
    (6, 1, 13, 9, 3, '2026-10-15', NULL, N'ALQUILADA'),
    (7, 2, 7, 4, NULL, '2026-09-15', NULL, N'PROPIA'),
    (8, 2, 5, 5, NULL, '2026-09-15', NULL, N'PROPIA'),
    (9, 3, 18, 10, NULL, '2026-10-01', NULL, N'PROPIA'),
    (10, 3, 12, 8, 4, '2026-10-01', NULL, N'ALQUILADA'),
    (11, 3, 9, 12, 5, '2026-10-01', '2026-11-15', N'ALQUILADA');
SET IDENTITY_INSERT dbo.asignacion_maquinaria OFF;
GO

-- parte_diario (278 filas)
SET IDENTITY_INSERT dbo.parte_diario ON;
INSERT INTO dbo.parte_diario (id_parte_diario, id_asignacion_maquinaria, id_usuario, fecha_parte, horometro_inicio, horometro_fin, horas_inactivas, volumen_movido_m3, combustible_galones, precio_galon, observaciones) VALUES
    (1, 1, 3, '2026-10-26', 8354, 8364, 0, 930.51, 65.5, 16.8, NULL),
    (2, 1, 3, '2026-10-27', 8364, 8371.9, 1.5, 638.27, 60.57, 16.8, NULL),
    (3, 1, 3, '2026-10-28', 8371.9, 8381.6, 0, 813.81, 69.28, 16.8, NULL),
    (4, 1, 3, '2026-10-29', 8381.6, 8390.8, 0.5, 801.22, 67.88, 16.8, NULL),
    (5, 1, 3, '2026-10-30', 8390.8, 8399, 1.5, 662.49, 53.12, 16.8, NULL),
    (6, 1, 3, '2026-10-31', 8399, 8406.5, 2, 674.45, 46.42, 16.8, NULL),
    (7, 1, 3, '2026-11-02', 8406.5, 8412.4, 4, 445.06, 44.21, 16.8, NULL),
    (8, 1, 3, '2026-11-03', 8412.4, 8417.7, 4.5, 491.12, 39.09, 16.8, NULL),
    (9, 1, 3, '2026-11-04', 8417.7, 8427.1, 0, 864.31, 63.1, 16.8, NULL),
    (10, 1, 3, '2026-11-05', 8427.1, 8437.1, 0, 764.97, 72.11, 16.8, NULL),
    (11, 1, 3, '2026-11-06', 8437.1, 8445.9, 1, 723.06, 64.43, 16.8, NULL),
    (12, 1, 3, '2026-11-07', 8445.9, 8455.3, 0, 778.46, 64.15, 16.8, NULL),
    (13, 1, 3, '2026-11-09', 8455.3, 8461.3, 3.5, 518.15, 37.35, 16.8, NULL),
    (14, 1, 3, '2026-11-10', 8461.3, 8469.4, 1.5, 635.15, 55.56, 16.8, NULL),
    (15, 1, 3, '2026-11-11', 8469.4, 8479.1, 0, 868.18, 66.26, 16.8, NULL),
    (16, 1, 3, '2026-11-12', 8479.1, 8488.2, 0.5, 796.03, 69.28, 16.8, NULL),
    (17, 1, 3, '2026-11-13', 8488.2, 8495.9, 2, 598.68, 58.16, 16.8, NULL),
    (18, 1, 3, '2026-11-14', 8495.9, 8505, 0.5, 692.87, 61.98, 16.8, NULL),
    (19, 1, 3, '2026-11-16', 8505, 8513, 2, 701.76, 60.64, 16.8, NULL),
    (20, 1, 3, '2026-11-17', 8513, 8522.4, 0.5, 808.7, 70.74, 16.8, NULL),
    (21, 1, 3, '2026-11-18', 8522.4, 8530.8, 1, 672.97, 54.31, 16.8, NULL),
    (22, 1, 3, '2026-11-19', 8530.8, 8540.4, 0, 868.35, 61.38, 16.8, NULL),
    (23, 1, 3, '2026-11-20', 8540.4, 8545.7, 4.5, 486.14, 33.46, 16.8, NULL),
    (24, 1, 3, '2026-11-21', 8545.7, 8555.1, 0.5, 769.28, 65.73, 16.8, NULL),
    (25, 1, 3, '2026-11-23', 8555.1, 8564.7, 0, 864.22, 68.04, 16.8, NULL),
    (26, 1, 3, '2026-11-24', 8564.7, 8574.2, 0.5, 726.51, 60.38, 16.8, NULL),
    (27, 2, 3, '2026-10-26', 3844, 3854, 0, 558.42, 75.45, 16.8, NULL),
    (28, 2, 3, '2026-10-27', 3854, 3862.1, 1.5, 409.06, 66.03, 16.8, NULL),
    (29, 2, 3, '2026-10-28', 3862.1, 3871.8, 0, 569.25, 76.53, 16.8, NULL),
    (30, 2, 3, '2026-10-29', 3871.8, 3879.7, 2, 389.66, 59.45, 16.8, NULL),
    (31, 2, 3, '2026-10-30', 3879.7, 3887.6, 1.5, 419.72, 70.84, 16.8, NULL),
    (32, 2, 3, '2026-10-31', 3887.6, 3896.9, 0, 538.99, 71.82, 16.8, NULL),
    (33, 2, 3, '2026-11-02', 3896.9, 3905.5, 1, 422.98, 69.9, 16.8, NULL),
    (34, 2, 3, '2026-11-03', 3905.5, 3914.8, 0, 491.63, 75.72, 16.8, NULL),
    (35, 2, 3, '2026-11-04', 3914.8, 3924.7, 0, 534.25, 76.22, 16.8, NULL),
    (36, 2, 3, '2026-11-05', 3924.7, 3934.2, 0, 456.48, 72.15, 16.8, NULL),
    (37, 2, 3, '2026-11-06', 3934.2, 3943.6, 0, 440.08, 69.4, 16.8, NULL),
    (38, 2, 3, '2026-11-07', 3943.6, 3953.1, 0, 503.44, 74.08, 16.8, NULL),
    (39, 2, 3, '2026-11-09', 3953.1, 3959.9, 3, 368.86, 59, 16.8, NULL),
    (40, 2, 3, '2026-11-10', 3959.9, 3967.3, 2, 432.07, 55.79, 16.8, NULL),
    (41, 2, 3, '2026-11-11', 3967.3, 3976.3, 0.5, 424.11, 78.3, 16.8, NULL),
    (42, 2, 3, '2026-11-12', 3976.3, 3985.9, 0, 495.22, 80.84, 16.8, NULL),
    (43, 2, 3, '2026-11-13', 3985.9, 3995.3, 0.5, 541.79, 71.43, 16.8, NULL),
    (44, 2, 3, '2026-11-14', 3995.3, 4004.7, 0, 519.69, 72.48, 16.8, NULL),
    (45, 2, 3, '2026-11-16', 4004.7, 4013.4, 1, 496.59, 73.93, 16.8, NULL),
    (46, 2, 3, '2026-11-17', 4013.4, 4021.6, 1.5, 447.6, 67.27, 16.8, NULL),
    (47, 2, 3, '2026-11-18', 4021.6, 4031.5, 0, 554.07, 73.77, 16.8, NULL),
    (48, 2, 3, '2026-11-19', 4031.5, 4041.4, 0, 569.21, 73.15, 16.8, NULL),
    (49, 2, 3, '2026-11-20', 4041.4, 4051.2, 0, 516.91, 72.57, 16.8, NULL),
    (50, 2, 3, '2026-11-21', 4051.2, 4060.9, 0, 461.53, 76.07, 16.8, NULL),
    (51, 2, 3, '2026-11-23', 4060.9, 4068.8, 2, 456.48, 65.96, 16.8, NULL),
    (52, 2, 3, '2026-11-24', 4068.8, 4077.2, 1, 404.98, 65.25, 16.8, NULL),
    (53, 3, 3, '2026-10-26', 5342, 5350.5, 1, 1009.69, 40.15, 16.8, NULL),
    (54, 3, 3, '2026-10-27', 5350.5, 5359.9, 0, 1045.84, 45.74, 16.8, NULL),
    (55, 3, 3, '2026-10-28', 5359.9, 5369.8, 0, 1248.02, 48.03, 16.8, NULL),
    (56, 3, 3, '2026-10-29', 5369.8, 5377.8, 2, 965.83, 44.82, 16.8, NULL),
    (57, 3, 3, '2026-10-30', 5377.8, 5385.4, 2, 986.43, 41.7, 16.8, NULL),
    (58, 3, 3, '2026-10-31', 5385.4, 5395.1, 0, 1246.18, 51.2, 16.8, NULL),
    (59, 3, 3, '2026-11-02', 5395.1, 5403, 2, 1119.77, 40.51, 16.8, NULL),
    (60, 3, 3, '2026-11-03', 5403, 5411.8, 1, 1048.25, 46.28, 16.8, NULL),
    (61, 3, 3, '2026-11-04', 5411.8, 5421.3, 0, 1282.71, 46.65, 16.8, NULL),
    (62, 3, 3, '2026-11-05', 5421.3, 5430.8, 0, 1252.87, 43.44, 16.8, NULL),
    (63, 3, 3, '2026-11-06', 5430.8, 5439.1, 1.5, 1181, 42.16, 16.8, NULL),
    (64, 3, 3, '2026-11-07', 5439.1, 5447.1, 2, 1136.25, 42.48, 16.8, NULL),
    (65, 3, 3, '2026-11-09', 5447.1, 5457.1, 0, 1385.18, 55.84, 16.8, NULL),
    (66, 3, 3, '2026-11-10', 5457.1, 5462.8, 4, 797.69, 28.5, 16.8, NULL),
    (67, 3, 3, '2026-11-11', 5462.8, 5472.3, 0, 1351.14, 53.29, 16.8, NULL),
    (68, 3, 3, '2026-11-12', 5472.3, 5480.7, 1.5, 991.68, 45.99, 16.8, NULL),
    (69, 3, 3, '2026-11-13', 5480.7, 5490.2, 0, 1155.86, 45.43, 16.8, NULL),
    (70, 3, 3, '2026-11-14', 5490.2, 5498.9, 1, 1062.89, 45.79, 16.8, NULL),
    (71, 3, 3, '2026-11-16', 5498.9, 5508.1, 0, 1180.69, 46.77, 16.8, NULL),
    (72, 3, 3, '2026-11-17', 5508.1, 5517.4, 0, 1266.01, 48.37, 16.8, NULL),
    (73, 3, 3, '2026-11-18', 5517.4, 5524.2, 3, 792.93, 35.72, 16.8, NULL),
    (74, 3, 3, '2026-11-19', 5524.2, 5532.3, 1.5, 935.53, 44.93, 16.8, NULL),
    (75, 3, 3, '2026-11-20', 5532.3, 5541.8, 0, 1343.2, 51.85, 16.8, NULL),
    (76, 3, 3, '2026-11-21', 5541.8, 5551.5, 0, 1335.1, 51.75, 16.8, NULL),
    (77, 3, 3, '2026-11-23', 5551.5, 5557.3, 4, 790.83, 30.54, 16.8, NULL),
    (78, 3, 3, '2026-11-24', 5557.3, 5565.9, 1, 973.84, 42.76, 16.8, NULL),
    (79, 4, 3, '2026-10-26', 6172, 6180.3, 1.5, 321.99, 48.15, 16.8, NULL),
    (80, 4, 3, '2026-10-27', 6180.3, 6189.5, 0, 348.32, 49.03, 16.8, NULL),
    (81, 4, 3, '2026-10-28', 6189.5, 6199.3, 0, 389.07, 52.29, 16.8, NULL),
    (82, 4, 3, '2026-10-29', 6199.3, 6209.3, 0, 370.01, 56.2, 16.8, NULL),
    (83, 4, 3, '2026-10-30', 6209.3, 6218.8, 0.5, 374.83, 52.35, 16.8, NULL),
    (84, 4, 3, '2026-10-31', 6218.8, 6226.3, 2, 265.41, 43.99, 16.8, NULL),
    (85, 4, 3, '2026-11-02', 6226.3, 6233.2, 3, 244.61, 43.97, 16.8, NULL),
    (86, 4, 3, '2026-11-03', 6233.2, 6242.6, 0, 368.26, 59.31, 16.8, NULL),
    (87, 4, 3, '2026-11-04', 6242.6, 6251, 1.5, 303.48, 45.77, 16.8, NULL),
    (88, 4, 3, '2026-11-05', 6251, 6260.4, 0, 375.63, 51.73, 16.8, NULL),
    (89, 4, 3, '2026-11-06', 6260.4, 6270.4, 0, 388.47, 56.66, 16.8, NULL),
    (90, 4, 3, '2026-11-07', 6270.4, 6280.1, 0, 385.85, 55.71, 16.8, NULL),
    (91, 4, 3, '2026-11-09', 6280.1, 6287.8, 2, 307.47, 43.95, 16.8, NULL),
    (92, 4, 3, '2026-11-10', 6287.8, 6297.1, 0.5, 314.03, 57.33, 16.8, NULL),
    (93, 4, 3, '2026-11-11', 6297.1, 6305.1, 2, 308.32, 43.09, 16.8, NULL),
    (94, 4, 3, '2026-11-12', 6305.1, 6314.3, 0, 320.55, 57.8, 16.8, NULL),
    (95, 4, 3, '2026-11-13', 6314.3, 6323.6, 0, 328.67, 58.49, 16.8, NULL),
    (96, 4, 3, '2026-11-14', 6323.6, 6333.5, 0, 361.57, 53.55, 16.8, NULL),
    (97, 4, 3, '2026-11-16', 6333.5, 6341.9, 1.5, 321.34, 46.38, 16.8, NULL),
    (98, 4, 3, '2026-11-17', 6341.9, 6351.3, 0, 390.44, 55.79, 16.8, NULL),
    (99, 4, 3, '2026-11-18', 6351.3, 6360.7, 0, 314.62, 52.6, 16.8, NULL),
    (100, 4, 3, '2026-11-19', 6360.7, 6370.3, 0, 351.86, 55.03, 16.8, NULL);
INSERT INTO dbo.parte_diario (id_parte_diario, id_asignacion_maquinaria, id_usuario, fecha_parte, horometro_inicio, horometro_fin, horas_inactivas, volumen_movido_m3, combustible_galones, precio_galon, observaciones) VALUES
    (101, 4, 3, '2026-11-20', 6370.3, 6377.7, 2, 240.55, 45.37, 16.8, NULL),
    (102, 4, 3, '2026-11-21', 6377.7, 6387.4, 0, 375.43, 54.82, 16.8, NULL),
    (103, 4, 3, '2026-11-23', 6387.4, 6397, 0, 372.02, 61.37, 16.8, NULL),
    (104, 4, 3, '2026-11-24', 6397, 6405.9, 1, 364.29, 56.04, 16.8, NULL),
    (105, 5, 3, '2026-10-26', 5998, 6005.7, 2, 264.68, 40.76, 16.8, NULL),
    (106, 5, 3, '2026-10-27', 6005.7, 6015.4, 0, 351.17, 51.47, 16.8, NULL),
    (107, 5, 3, '2026-10-28', 6015.4, 6025.2, 0, 383.76, 59.4, 16.8, NULL),
    (108, 5, 3, '2026-10-29', 6025.2, 6035, 0, 380.04, 60.7, 16.8, NULL),
    (109, 5, 3, '2026-10-30', 6035, 6044.7, 0, 340.83, 56.6, 16.8, NULL),
    (110, 5, 3, '2026-10-31', 6044.7, 6054, 0.5, 308.4, 54.59, 16.8, NULL),
    (111, 5, 3, '2026-11-02', 6054, 6061.6, 2, 283.2, 42.84, 16.8, NULL),
    (112, 5, 3, '2026-11-03', 6061.6, 6071.3, 0, 342.61, 54.85, 16.8, NULL),
    (113, 5, 3, '2026-11-04', 6071.3, 6079.3, 1.5, 272.17, 51.81, 16.8, NULL),
    (114, 5, 3, '2026-11-05', 6079.3, 6089.1, 0, 396.93, 53.37, 16.8, NULL),
    (115, 5, 3, '2026-11-06', 6089.1, 6097.8, 1, 302.29, 55.88, 16.8, NULL),
    (116, 5, 3, '2026-11-07', 6097.8, 6107.2, 0, 381.45, 55.3, 16.8, NULL),
    (117, 5, 3, '2026-11-09', 6107.2, 6112.8, 4, 201.25, 30.01, 16.8, NULL),
    (118, 5, 3, '2026-11-10', 6112.8, 6122.2, 0, 358.04, 51.67, 16.8, NULL),
    (119, 5, 3, '2026-11-11', 6122.2, 6130.2, 1.5, 293.65, 43.92, 16.8, NULL),
    (120, 5, 3, '2026-11-12', 6130.2, 6138.9, 1, 323, 51.25, 16.8, NULL),
    (121, 5, 3, '2026-11-13', 6138.9, 6147.3, 1, 312.31, 52.3, 16.8, NULL),
    (122, 5, 3, '2026-11-14', 6147.3, 6156.5, 0, 320.82, 58.24, 16.8, NULL),
    (123, 5, 3, '2026-11-16', 6156.5, 6165.5, 1, 332.47, 53.39, 16.8, NULL),
    (124, 5, 3, '2026-11-17', 6165.5, 6174.5, 0.5, 362.57, 50.73, 16.8, NULL),
    (125, 5, 3, '2026-11-18', 6174.5, 6184.1, 0, 401.02, 54.92, 16.8, NULL),
    (126, 5, 3, '2026-11-19', 6184.1, 6193.5, 0.5, 358.56, 55.53, 16.8, NULL),
    (127, 5, 3, '2026-11-20', 6193.5, 6202.8, 0, 313.82, 55.08, 16.8, NULL),
    (128, 5, 3, '2026-11-21', 6202.8, 6211.7, 0.5, 370.31, 54.71, 16.8, NULL),
    (129, 5, 3, '2026-11-23', 6211.7, 6219.3, 2, 254.96, 47.55, 16.8, NULL),
    (130, 5, 3, '2026-11-24', 6219.3, 6227.9, 1, 331.46, 45.6, 16.8, NULL),
    (131, 6, 3, '2026-10-26', 5216, 5224, 1.5, NULL, 25.34, 16.8, NULL),
    (132, 6, 3, '2026-10-27', 5224, 5233.3, 0, NULL, 28.26, 16.8, NULL),
    (133, 6, 3, '2026-10-28', 5233.3, 5243.1, 0, NULL, 30.32, 16.8, NULL),
    (134, 6, 3, '2026-10-29', 5243.1, 5252.4, 0, NULL, 32.82, 16.8, NULL),
    (135, 6, 3, '2026-10-30', 5252.4, 5262.1, 0, NULL, 28.36, 16.8, NULL),
    (136, 6, 3, '2026-10-31', 5262.1, 5271.2, 0.5, NULL, 26.84, 16.8, NULL),
    (137, 6, 3, '2026-11-02', 5271.2, 5279.7, 1, NULL, 25.53, 16.8, NULL),
    (138, 6, 3, '2026-11-03', 5279.7, 5288.4, 1, NULL, 26.95, 16.8, NULL),
    (139, 6, 3, '2026-11-04', 5288.4, 5297.4, 0.5, NULL, 27.99, 16.8, NULL),
    (140, 6, 3, '2026-11-05', 5297.4, 5305.1, 2, NULL, 25.31, 16.8, NULL),
    (141, 6, 3, '2026-11-06', 5305.1, 5311.7, 3, NULL, 19.03, 16.8, NULL),
    (142, 6, 3, '2026-11-07', 5311.7, 5321.1, 0, NULL, 31.32, 16.8, NULL),
    (143, 6, 3, '2026-11-09', 5321.1, 5325.8, 5, NULL, 15.21, 16.8, NULL),
    (144, 6, 3, '2026-11-10', 5325.8, 5333.3, 2, NULL, 25.28, 16.8, NULL),
    (145, 6, 3, '2026-11-11', 5333.3, 5342.2, 0.5, NULL, 31.31, 16.8, NULL),
    (146, 6, 3, '2026-11-12', 5342.2, 5349.8, 2, NULL, 22.07, 16.8, NULL),
    (147, 6, 3, '2026-11-13', 5349.8, 5357.3, 2, NULL, 23.8, 16.8, NULL),
    (148, 6, 3, '2026-11-14', 5357.3, 5366.9, 0, NULL, 30.98, 16.8, NULL),
    (149, 6, 3, '2026-11-16', 5366.9, 5375.2, 1, NULL, 28.22, 16.8, NULL),
    (150, 6, 3, '2026-11-17', 5375.2, 5384.5, 0, NULL, 31.77, 16.8, NULL),
    (151, 6, 3, '2026-11-18', 5384.5, 5394.2, 0, NULL, 33.98, 16.8, NULL),
    (152, 6, 3, '2026-11-19', 5394.2, 5402.1, 1.5, NULL, 26.95, 16.8, NULL),
    (153, 6, 3, '2026-11-20', 5402.1, 5410.5, 1.5, NULL, 25.66, 16.8, NULL),
    (154, 6, 3, '2026-11-21', 5410.5, 5417.8, 2.5, NULL, 21.21, 16.8, NULL),
    (155, 6, 3, '2026-11-23', 5417.8, 5425.8, 1.5, NULL, 23.03, 16.8, NULL),
    (156, 6, 3, '2026-11-24', 5425.8, 5435.4, 0, NULL, 30.86, 16.8, NULL),
    (157, 7, 5, '2026-10-26', 10906, 10924.5, 0.5, 874.12, 156.42, 15.9, NULL),
    (158, 7, 5, '2026-10-27', 10924.5, 10942.9, 1.5, 1019.81, 155.77, 15.9, NULL),
    (159, 7, 5, '2026-10-28', 10942.9, 10960.4, 1, 845.96, 140.04, 15.9, NULL),
    (160, 7, 5, '2026-10-29', 10960.4, 10977.5, 2, 956.26, 134.09, 15.9, NULL),
    (161, 7, 5, '2026-10-30', 10977.5, 10996.3, 0, 1107.07, 167.33, 15.9, NULL),
    (162, 7, 5, '2026-10-31', 10996.3, 11014.8, 0, 983.66, 164.27, 15.9, NULL),
    (163, 7, 5, '2026-11-02', 11014.8, 11033.4, 1, 1030.8, 135.42, 15.9, NULL),
    (164, 7, 5, '2026-11-03', 11033.4, 11051, 2, 1048.23, 153.5, 15.9, NULL),
    (165, 7, 5, '2026-11-04', 11051, 11069.8, 0, 928.02, 157.14, 15.9, NULL),
    (166, 7, 5, '2026-11-05', 11069.8, 11087.8, 1.5, 960.66, 139.13, 15.9, NULL),
    (167, 7, 5, '2026-11-06', 11087.8, 11107.1, 0.5, 946.95, 141.56, 15.9, NULL),
    (168, 7, 5, '2026-11-07', 11107.1, 11126.3, 0, 951.61, 148.25, 15.9, NULL),
    (169, 7, 5, '2026-11-09', 11126.3, 11144.1, 1, 990.34, 143.18, 15.9, NULL),
    (170, 7, 5, '2026-11-10', 11144.1, 11163.4, 0, 971.1, 169.22, 15.9, NULL),
    (171, 7, 5, '2026-11-11', 11163.4, 11182.1, 0.5, 1061.34, 140.49, 15.9, NULL),
    (172, 7, 5, '2026-11-12', 11182.1, 11200.6, 0, 1026.58, 152.45, 15.9, NULL),
    (173, 7, 5, '2026-11-13', 11200.6, 11219, 0.5, 920.41, 159.23, 15.9, NULL),
    (174, 7, 5, '2026-11-14', 11219, 11235.9, 2, 915.95, 128.76, 15.9, NULL),
    (175, 7, 5, '2026-11-16', 11235.9, 11254.7, 0.5, 980.49, 138.61, 15.9, NULL),
    (176, 7, 5, '2026-11-17', 11254.7, 11273.9, 0, 905.9, 152.5, 15.9, NULL),
    (177, 7, 5, '2026-11-18', 11273.9, 11289.7, 4, 859.42, 126.26, 15.9, NULL),
    (178, 7, 5, '2026-11-19', 11289.7, 11306, 3, 901.55, 122.57, 15.9, NULL),
    (179, 7, 5, '2026-11-20', 11306, 11321.8, 4, 774.41, 119.58, 15.9, NULL),
    (180, 7, 5, '2026-11-21', 11321.8, 11339.7, 0.5, 1022.97, 141.75, 15.9, NULL),
    (181, 7, 5, '2026-11-23', 11339.7, 11357, 2, 1042.74, 144.73, 15.9, NULL),
    (182, 7, 5, '2026-11-24', 11357, 11374.9, 2, 952.04, 129.83, 15.9, NULL),
    (183, 8, 5, '2026-10-26', 21276, 21294.6, 0, 5847.12, 416.64, 15.9, NULL),
    (184, 8, 5, '2026-10-27', 21294.6, 21313.3, 1, 5728.46, 406.74, 15.9, NULL),
    (185, 8, 5, '2026-10-28', 21313.3, 21331.1, 2, 5892.23, 374.78, 15.9, NULL),
    (186, 8, 5, '2026-10-29', 21331.1, 21350, 0, 5634.08, 461.86, 15.9, NULL),
    (187, 8, 5, '2026-10-30', 21350, 21368.2, 0.5, 6175.03, 450.36, 15.9, NULL),
    (188, 8, 5, '2026-10-31', 21368.2, 21386.2, 2, 5648.01, 455.22, 15.9, NULL),
    (189, 8, 5, '2026-11-02', 21386.2, 21405.2, 0.5, 6371.4, 413.05, 15.9, NULL),
    (190, 8, 5, '2026-11-03', 21405.2, 21424.2, 0, 5488.61, 434.13, 15.9, NULL),
    (191, 8, 5, '2026-11-04', 21424.2, 21441.3, 1.5, 5645.19, 413.16, 15.9, NULL),
    (192, 8, 5, '2026-11-05', 21441.3, 21460.3, 0, 5948.05, 456.36, 15.9, NULL),
    (193, 8, 5, '2026-11-06', 21460.3, 21479.7, 0, 5926.46, 458.76, 15.9, NULL),
    (194, 8, 5, '2026-11-07', 21479.7, 21498, 1, 6598.78, 446.7, 15.9, NULL),
    (195, 8, 5, '2026-11-09', 21498, 21516.4, 0, 5688.91, 470.42, 15.9, NULL),
    (196, 8, 5, '2026-11-10', 21516.4, 21536, 0, 5890.03, 460.09, 15.9, NULL),
    (197, 8, 5, '2026-11-11', 21536, 21553.2, 1.5, 4877.74, 413.54, 15.9, NULL),
    (198, 8, 5, '2026-11-12', 21553.2, 21571.6, 1.5, 5457.8, 400.37, 15.9, NULL),
    (199, 8, 5, '2026-11-13', 21571.6, 21590.5, 1, 5972.72, 450.52, 15.9, NULL),
    (200, 8, 5, '2026-11-14', 21590.5, 21606.6, 2.5, 5106.89, 367.05, 15.9, NULL);
INSERT INTO dbo.parte_diario (id_parte_diario, id_asignacion_maquinaria, id_usuario, fecha_parte, horometro_inicio, horometro_fin, horas_inactivas, volumen_movido_m3, combustible_galones, precio_galon, observaciones) VALUES
    (201, 8, 5, '2026-11-16', 21606.6, 21624.7, 1, 5819.04, 383.71, 15.9, NULL),
    (202, 8, 5, '2026-11-17', 21624.7, 21639.8, 4, 4618.15, 318.35, 15.9, NULL),
    (203, 8, 5, '2026-11-18', 21639.8, 21659.2, 0, 6396.6, 438.58, 15.9, NULL),
    (204, 8, 5, '2026-11-19', 21659.2, 21677.3, 0.5, 5521.96, 416.21, 15.9, NULL),
    (205, 8, 5, '2026-11-20', 21677.3, 21695, 2, 6401.77, 426.3, 15.9, NULL),
    (206, 8, 5, '2026-11-21', 21695, 21712, 2, 5518.66, 426.64, 15.9, NULL),
    (207, 8, 5, '2026-11-23', 21712, 21729.9, 2, 6418.57, 399.98, 15.9, NULL),
    (208, 8, 5, '2026-11-24', 21729.9, 21749.5, 0, 6572.83, 504.53, 15.9, NULL),
    (209, 9, 9, '2026-10-26', 6186, 6194, 1, 392.58, 69.74, 16.2, NULL),
    (210, 9, 9, '2026-10-27', 6194, 6200.6, 2, 363.23, 56.78, 16.2, NULL),
    (211, 9, 9, '2026-10-28', 6200.6, 6208.7, 0.5, 407.42, 69.83, 16.2, NULL),
    (212, 9, 9, '2026-10-29', 6208.7, 6217.6, 0, 512.25, 75.07, 16.2, NULL),
    (213, 9, 9, '2026-10-30', 6217.6, 6225.2, 1, 393.43, 64.87, 16.2, NULL),
    (214, 9, 9, '2026-10-31', 6225.2, 6232.1, 1.5, 361.52, 57.46, 16.2, NULL),
    (215, 9, 9, '2026-11-02', 6232.1, 6240.7, 0, 470.38, 71.38, 16.2, NULL),
    (216, 9, 9, '2026-11-03', 6240.7, 6249.1, 0.5, 429.56, 73.24, 16.2, NULL),
    (217, 9, 9, '2026-11-04', 6249.1, 6257.2, 0.5, 475.21, 62.88, 16.2, NULL),
    (218, 9, 9, '2026-11-05', 6257.2, 6262.8, 3, 318.91, 46.35, 16.2, NULL),
    (219, 9, 9, '2026-11-06', 6262.8, 6268.1, 3.5, 260.99, 42.15, 16.2, NULL),
    (220, 9, 9, '2026-11-07', 6268.1, 6273.3, 3.5, 245.53, 43.08, 16.2, NULL),
    (221, 9, 9, '2026-11-09', 6273.3, 6280.2, 2, 372.61, 53.32, 16.2, NULL),
    (222, 9, 9, '2026-11-10', 6280.2, 6287.5, 1.5, 415.4, 63.8, 16.2, NULL),
    (223, 9, 9, '2026-11-11', 6287.5, 6296.4, 0, 441.52, 78.76, 16.2, NULL),
    (224, 9, 9, '2026-11-12', 6296.4, 6305.1, 0, 493.79, 69.53, 16.2, NULL),
    (225, 9, 9, '2026-11-13', 6305.1, 6313, 0.5, 408.19, 64.18, 16.2, NULL),
    (226, 9, 9, '2026-11-14', 6313, 6321.4, 0, 502.73, 65.22, 16.2, NULL),
    (227, 9, 9, '2026-11-16', 6321.4, 6329.8, 0.5, 493.44, 64.27, 16.2, NULL),
    (228, 9, 9, '2026-11-17', 6329.8, 6337.4, 1, 451.19, 62.85, 16.2, NULL),
    (229, 9, 9, '2026-11-18', 6337.4, 6343.1, 3, 292.94, 44.32, 16.2, NULL),
    (230, 9, 9, '2026-11-19', 6343.1, 6351.4, 0, 493.15, 69.18, 16.2, NULL),
    (231, 9, 9, '2026-11-20', 6351.4, 6359.3, 0.5, 441.13, 62.64, 16.2, NULL),
    (232, 9, 9, '2026-11-21', 6359.3, 6367.9, 0, 452.22, 69.03, 16.2, NULL),
    (233, 9, 9, '2026-11-23', 6367.9, 6376.6, 0, 451.74, 64.43, 16.2, NULL),
    (234, 9, 9, '2026-11-24', 6376.6, 6385.1, 0, 440.93, 73.61, 16.2, NULL),
    (235, 10, 9, '2026-10-26', 4786, 4794.1, 0.5, 321.72, 50.48, 16.2, NULL),
    (236, 10, 9, '2026-10-27', 4794.1, 4802.6, 0, 309.25, 47.31, 16.2, NULL),
    (237, 10, 9, '2026-10-28', 4802.6, 4809.5, 2, 271.4, 40.63, 16.2, NULL),
    (238, 10, 9, '2026-10-29', 4809.5, 4816.2, 2, 226, 37.73, 16.2, NULL),
    (239, 10, 9, '2026-10-30', 4816.2, 4824.5, 0, 328.25, 50.61, 16.2, NULL),
    (240, 10, 9, '2026-10-31', 4824.5, 4833, 0, 277.06, 45.52, 16.2, NULL),
    (241, 10, 9, '2026-11-02', 4833, 4840.4, 1, 271.8, 39.39, 16.2, NULL),
    (242, 10, 9, '2026-11-03', 4840.4, 4849, 0, 309.72, 45.75, 16.2, NULL),
    (243, 10, 9, '2026-11-04', 4849, 4851.8, 6, 116.89, 15.93, 16.2, NULL),
    (244, 10, 9, '2026-11-05', 4851.8, 4860.1, 0, 320.92, 46.27, 16.2, NULL),
    (245, 10, 9, '2026-11-06', 4860.1, 4866.1, 3, 206.27, 33.93, 16.2, NULL),
    (246, 10, 9, '2026-11-07', 4866.1, 4873.5, 1, 245.55, 43.71, 16.2, NULL),
    (247, 10, 9, '2026-11-09', 4873.5, 4881.3, 1, 260.18, 46.12, 16.2, NULL),
    (248, 10, 9, '2026-11-10', 4881.3, 4889.7, 0, 326.36, 48.82, 16.2, NULL),
    (249, 10, 9, '2026-11-11', 4889.7, 4898, 0.5, 295.51, 51.6, 16.2, NULL),
    (250, 10, 9, '2026-11-12', 4898, 4906.9, 0, 299.11, 48.19, 16.2, NULL),
    (251, 10, 9, '2026-11-13', 4906.9, 4915.8, 0, 334.17, 54.19, 16.2, NULL),
    (252, 10, 9, '2026-11-14', 4915.8, 4922.8, 1.5, 252.06, 41.78, 16.2, NULL),
    (253, 10, 9, '2026-11-16', 4922.8, 4929.3, 2, 239.03, 35.53, 16.2, NULL),
    (254, 10, 9, '2026-11-17', 4929.3, 4936, 2, 264.79, 42.96, 16.2, NULL),
    (255, 10, 9, '2026-11-18', 4936, 4944.9, 0, 327.52, 56.74, 16.2, NULL),
    (256, 10, 9, '2026-11-19', 4944.9, 4952.8, 0.5, 299.84, 47.51, 16.2, NULL),
    (257, 10, 9, '2026-11-20', 4952.8, 4959.6, 2, 238.18, 43.97, 16.2, NULL),
    (258, 10, 9, '2026-11-21', 4959.6, 4964.1, 4.5, 168.19, 29.14, 16.2, NULL),
    (259, 10, 9, '2026-11-23', 4964.1, 4972.2, 0.5, 288.19, 51.91, 16.2, NULL),
    (260, 10, 9, '2026-11-24', 4972.2, 4977.4, 3.5, 203.47, 30.29, 16.2, NULL),
    (261, 11, 9, '2026-10-26', 8208, 8216.4, 0, 466.21, 38.77, 16.2, NULL),
    (262, 11, 9, '2026-10-27', 8216.4, 8224.8, 0.5, 483.62, 35.27, 16.2, NULL),
    (263, 11, 9, '2026-10-28', 8224.8, 8229, 4.5, 250.25, 16.16, 16.2, NULL),
    (264, 11, 9, '2026-10-29', 8229, 8235.9, 1.5, 379.35, 29.22, 16.2, NULL),
    (265, 11, 9, '2026-10-30', 8235.9, 8244.3, 0, 492.91, 35.58, 16.2, NULL),
    (266, 11, 9, '2026-10-31', 8244.3, 8251.2, 1.5, 333.99, 32.03, 16.2, NULL),
    (267, 11, 9, '2026-11-02', 8251.2, 8259.8, 0, 503.99, 40.26, 16.2, NULL),
    (268, 11, 9, '2026-11-03', 8259.8, 8268.8, 0, 453.45, 36.21, 16.2, NULL),
    (269, 11, 9, '2026-11-04', 8268.8, 8274.4, 3, 279.17, 22.35, 16.2, NULL),
    (270, 11, 9, '2026-11-05', 8274.4, 8281.4, 1.5, 422.17, 29.56, 16.2, NULL),
    (271, 11, 9, '2026-11-06', 8281.4, 8289.8, 0.5, 471.81, 32.86, 16.2, NULL),
    (272, 11, 9, '2026-11-07', 8289.8, 8297.1, 1.5, 415.55, 31.28, 16.2, NULL),
    (273, 11, 9, '2026-11-09', 8297.1, 8301.9, 4, 247.57, 19.98, 16.2, NULL),
    (274, 11, 9, '2026-11-10', 8301.9, 8310.1, 0.5, 473.84, 36.01, 16.2, NULL),
    (275, 11, 9, '2026-11-11', 8310.1, 8314.4, 4.5, 249.18, 19.11, 16.2, NULL),
    (276, 11, 9, '2026-11-12', 8314.4, 8323.4, 0, 458.07, 36.75, 16.2, NULL),
    (277, 11, 9, '2026-11-13', 8323.4, 8331, 1, 400.32, 31.83, 16.2, NULL),
    (278, 11, 9, '2026-11-14', 8331, 8339.3, 0.5, 437.8, 34.84, 16.2, NULL);
SET IDENTITY_INSERT dbo.parte_diario OFF;
GO

-- incidencia (38 filas)
SET IDENTITY_INSERT dbo.incidencia ON;
INSERT INTO dbo.incidencia (id_incidencia, id_parte_diario, tipo_incidencia, descripcion, horas_perdidas, costo_estimado) VALUES
    (1, 7, N'CLIMA', N'Lluvia intensa; se suspendió el trabajo por seguridad.', 3, 867.6),
    (2, 8, N'FALLA_MECANICA', N'Falla en el sistema hidráulico; se esperó al mecánico.', 4, 1156.8),
    (3, 13, N'BLOQUEO_VIA', N'Bloqueo de vía de acceso por manifestación.', 3, 867.6),
    (4, 23, N'CLIMA', N'Lluvia intensa; se suspendió el trabajo por seguridad.', 3, 867.6),
    (5, 39, N'FALLA_MECANICA', N'Falla en el sistema hidráulico; se esperó al mecánico.', 3, 923.04),
    (6, 51, N'BLOQUEO_VIA', N'Bloqueo de vía de acceso por manifestación.', 2, 615.36),
    (7, 57, N'CLIMA', N'Lluvia intensa; se suspendió el trabajo por seguridad.', 2, 521.28),
    (8, 66, N'FALLA_MECANICA', N'Falla en el sistema hidráulico; se esperó al mecánico.', 4, 1042.56),
    (9, 73, N'BLOQUEO_VIA', N'Bloqueo de vía de acceso por manifestación.', 3, 781.92),
    (10, 77, N'BLOQUEO_VIA', N'Bloqueo de vía de acceso por manifestación.', 2, 521.28),
    (11, 85, N'CLIMA', N'Lluvia intensa; se suspendió el trabajo por seguridad.', 2, 544.8),
    (12, 117, N'FALLA_MECANICA', N'Falla en el sistema hidráulico; se esperó al mecánico.', 2, 544.8),
    (13, 140, N'BLOQUEO_VIA', N'Bloqueo de vía de acceso por manifestación.', 2, 460.8),
    (14, 141, N'CLIMA', N'Lluvia intensa; se suspendió el trabajo por seguridad.', 3, 691.2),
    (15, 143, N'CLIMA', N'Lluvia intensa; se suspendió el trabajo por seguridad.', 3, 691.2),
    (16, 154, N'FALLA_MECANICA', N'Falla en el sistema hidráulico; se esperó al mecánico.', 2, 460.8),
    (17, 160, N'BLOQUEO_VIA', N'Bloqueo de vía de acceso por manifestación.', 2, 601.68),
    (18, 177, N'BLOQUEO_VIA', N'Bloqueo de vía de acceso por manifestación.', 3, 902.52),
    (19, 178, N'FALLA_MECANICA', N'Falla en el sistema hidráulico; se esperó al mecánico.', 2, 601.68),
    (20, 179, N'BLOQUEO_VIA', N'Bloqueo de vía de acceso por manifestación.', 2, 601.68),
    (21, 181, N'FALLA_MECANICA', N'Falla en el sistema hidráulico; se esperó al mecánico.', 2, 601.68),
    (22, 182, N'CLIMA', N'Lluvia intensa; se suspendió el trabajo por seguridad.', 2, 601.68),
    (23, 200, N'BLOQUEO_VIA', N'Bloqueo de vía de acceso por manifestación.', 2, 1059.6),
    (24, 202, N'FALLA_MECANICA', N'Falla en el sistema hidráulico; se esperó al mecánico.', 4, 2119.2),
    (25, 218, N'CLIMA', N'Lluvia intensa; se suspendió el trabajo por seguridad.', 2, 606.24),
    (26, 219, N'BLOQUEO_VIA', N'Bloqueo de vía de acceso por manifestación.', 3, 909.36),
    (27, 220, N'CLIMA', N'Lluvia intensa; se suspendió el trabajo por seguridad.', 2, 606.24),
    (28, 221, N'CLIMA', N'Lluvia intensa; se suspendió el trabajo por seguridad.', 2, 606.24),
    (29, 229, N'CLIMA', N'Lluvia intensa; se suspendió el trabajo por seguridad.', 3, 909.36),
    (30, 243, N'FALTA_DOCUMENTOS', N'El volquete no pudo ingresar: certificado de inspección no presentado.', 4, 1076.4),
    (31, 245, N'FALLA_MECANICA', N'Falla en el sistema hidráulico; se esperó al mecánico.', 3, 807.3),
    (32, 257, N'BLOQUEO_VIA', N'Bloqueo de vía de acceso por manifestación.', 2, 538.2),
    (33, 258, N'FALLA_MECANICA', N'Falla en el sistema hidráulico; se esperó al mecánico.', 3, 807.3),
    (34, 260, N'BLOQUEO_VIA', N'Bloqueo de vía de acceso por manifestación.', 2, 538.2),
    (35, 263, N'CLIMA', N'Lluvia intensa; se suspendió el trabajo por seguridad.', 3, 734.4),
    (36, 269, N'FALLA_MECANICA', N'Falla en el sistema hidráulico; se esperó al mecánico.', 3, 734.4),
    (37, 273, N'FALLA_MECANICA', N'Falla en el sistema hidráulico; se esperó al mecánico.', 4, 979.2),
    (38, 275, N'FALLA_MECANICA', N'Falla en el sistema hidráulico; se esperó al mecánico.', 4, 979.2);
SET IDENTITY_INSERT dbo.incidencia OFF;
GO

-- documento_maquinaria (64 filas)
SET IDENTITY_INSERT dbo.documento_maquinaria ON;
INSERT INTO dbo.documento_maquinaria (id_documento_maquinaria, id_maquinaria, tipo_documento, numero_documento, entidad_emisora, fecha_emision, fecha_vencimiento) VALUES
    (1, 1, N'TARJETA_PROPIEDAD', N'TAR-2026-00001', N'SUNARP', '2026-01-18', NULL),
    (2, 1, N'SEGURO', N'SEG-2026-00002', N'Rímac Seguros', '2026-01-23', '2027-01-23'),
    (3, 1, N'CERT_INSPECCION', N'CER-2026-00003', N'Inspecciones Técnicas del Perú', '2026-01-28', '2027-01-28'),
    (4, 2, N'TARJETA_PROPIEDAD', N'TAR-2026-00004', N'SUNARP', '2026-02-19', NULL),
    (5, 2, N'SEGURO', N'SEG-2026-00005', N'Rímac Seguros', '2026-02-24', '2027-02-24'),
    (6, 2, N'CERT_INSPECCION', N'CER-2026-00006', N'Inspecciones Técnicas del Perú', '2026-03-01', '2027-03-01'),
    (7, 3, N'TARJETA_PROPIEDAD', N'TAR-2026-00007', N'SUNARP', '2026-03-23', NULL),
    (8, 3, N'SEGURO', N'SEG-2026-00008', N'Rímac Seguros', '2025-11-29', '2026-11-29'),
    (9, 3, N'CERT_INSPECCION', N'CER-2026-00009', N'Inspecciones Técnicas del Perú', '2026-04-02', '2027-04-02'),
    (10, 4, N'TARJETA_PROPIEDAD', N'TAR-2026-00010', N'SUNARP', '2026-04-24', NULL),
    (11, 4, N'SEGURO', N'SEG-2026-00011', N'Rímac Seguros', '2026-04-29', '2027-04-29'),
    (12, 4, N'CERT_INSPECCION', N'CER-2026-00012', N'Inspecciones Técnicas del Perú', '2026-05-04', '2027-05-04'),
    (13, 5, N'TARJETA_PROPIEDAD', N'TAR-2026-00013', N'SUNARP', '2026-05-26', NULL),
    (14, 5, N'SEGURO', N'SEG-2026-00014', N'Rímac Seguros', '2026-05-31', '2027-05-31'),
    (15, 6, N'TARJETA_PROPIEDAD', N'TAR-2026-00015', N'SUNARP', '2026-06-22', NULL),
    (16, 6, N'SEGURO', N'SEG-2026-00016', N'Rímac Seguros', '2026-06-27', '2027-06-27'),
    (17, 7, N'TARJETA_PROPIEDAD', N'TAR-2026-00017', N'SUNARP', '2026-07-19', NULL),
    (18, 7, N'SEGURO', N'SEG-2026-00018', N'Rímac Seguros', '2026-07-24', '2027-07-24'),
    (19, 8, N'TARJETA_PROPIEDAD', N'TAR-2026-00019', N'SUNARP', '2026-08-15', NULL),
    (20, 8, N'SEGURO', N'SEG-2026-00020', N'Rímac Seguros', '2026-08-20', '2027-08-20'),
    (21, 8, N'CERT_INSPECCION', N'CER-2026-00021', N'Inspecciones Técnicas del Perú', '2026-08-25', '2027-08-25'),
    (22, 9, N'TARJETA_PROPIEDAD', N'TAR-2026-00022', N'SUNARP', '2026-09-16', NULL),
    (23, 9, N'SEGURO', N'SEG-2026-00023', N'Rímac Seguros', '2026-09-21', '2027-09-21'),
    (24, 9, N'CERT_INSPECCION', N'CER-2026-00024', N'Inspecciones Técnicas del Perú', '2026-09-26', '2027-09-26'),
    (25, 10, N'TARJETA_PROPIEDAD', N'TAR-2026-00025', N'SUNARP', '2026-10-18', NULL),
    (26, 10, N'SEGURO', N'SEG-2026-00026', N'Rímac Seguros', '2026-10-23', '2027-10-23'),
    (27, 10, N'SOAT', N'SOA-2026-00027', N'La Positiva', '2026-01-01', '2027-01-01'),
    (28, 10, N'CERT_INSPECCION', N'CER-2026-00028', N'Inspecciones Técnicas del Perú', '2025-12-20', '2026-12-20'),
    (29, 11, N'TARJETA_PROPIEDAD', N'TAR-2026-00029', N'SUNARP', '2026-01-28', NULL),
    (30, 11, N'SEGURO', N'SEG-2026-00030', N'Rímac Seguros', '2026-02-02', '2027-02-02'),
    (31, 11, N'SOAT', N'SOA-2026-00031', N'La Positiva', '2025-12-21', '2026-12-21'),
    (32, 11, N'CERT_INSPECCION', N'CER-2026-00032', N'Inspecciones Técnicas del Perú', '2026-02-12', '2027-02-12'),
    (33, 12, N'TARJETA_PROPIEDAD', N'TAR-2026-00033', N'SUNARP', '2026-03-06', NULL),
    (34, 12, N'SEGURO', N'SEG-2026-00034', N'Rímac Seguros', '2026-03-11', '2027-03-11'),
    (35, 12, N'SOAT', N'SOA-2026-00035', N'La Positiva', '2026-03-16', '2027-03-16'),
    (36, 12, N'CERT_INSPECCION', N'CER-2026-00036', N'Inspecciones Técnicas del Perú', '2026-03-21', '2027-03-21'),
    (37, 13, N'TARJETA_PROPIEDAD', N'TAR-2026-00037', N'SUNARP', '2026-04-12', NULL),
    (38, 13, N'SEGURO', N'SEG-2026-00038', N'Rímac Seguros', '2026-04-17', '2027-04-17'),
    (39, 13, N'CERT_INSPECCION', N'CER-2026-00039', N'Inspecciones Técnicas del Perú', '2026-04-22', '2027-04-22'),
    (40, 14, N'TARJETA_PROPIEDAD', N'TAR-2026-00040', N'SUNARP', '2026-05-14', NULL),
    (41, 14, N'SEGURO', N'SEG-2026-00041', N'Rímac Seguros', '2026-05-19', '2027-05-19'),
    (42, 14, N'CERT_INSPECCION', N'CER-2026-00042', N'Inspecciones Técnicas del Perú', '2026-05-24', '2027-05-24'),
    (43, 15, N'TARJETA_PROPIEDAD', N'TAR-2026-00043', N'SUNARP', '2026-06-15', NULL),
    (44, 15, N'SEGURO', N'SEG-2026-00044', N'Rímac Seguros', '2026-06-20', '2027-06-20'),
    (45, 15, N'CERT_INSPECCION', N'CER-2026-00045', N'Inspecciones Técnicas del Perú', '2026-06-25', '2027-06-25'),
    (46, 16, N'TARJETA_PROPIEDAD', N'TAR-2026-00046', N'SUNARP', '2026-07-17', NULL),
    (47, 16, N'SEGURO', N'SEG-2026-00047', N'Rímac Seguros', '2026-07-22', '2027-07-22'),
    (48, 16, N'SOAT', N'SOA-2026-00048', N'La Positiva', '2026-07-27', '2027-07-27'),
    (49, 16, N'CERT_INSPECCION', N'CER-2026-00049', N'Inspecciones Técnicas del Perú', '2026-08-01', '2027-08-01'),
    (50, 17, N'TARJETA_PROPIEDAD', N'TAR-2026-00050', N'SUNARP', '2026-08-23', NULL),
    (51, 17, N'SEGURO', N'SEG-2026-00051', N'Rímac Seguros', '2026-08-28', '2027-08-28'),
    (52, 17, N'CERT_INSPECCION', N'CER-2026-00052', N'Inspecciones Técnicas del Perú', '2026-09-02', '2027-09-02'),
    (53, 18, N'TARJETA_PROPIEDAD', N'TAR-2026-00053', N'SUNARP', '2026-09-24', NULL),
    (54, 18, N'SEGURO', N'SEG-2026-00054', N'Rímac Seguros', '2026-09-29', '2027-09-29'),
    (55, 18, N'CERT_INSPECCION', N'CER-2026-00055', N'Inspecciones Técnicas del Perú', '2026-10-04', '2027-10-04'),
    (56, 19, N'TARJETA_PROPIEDAD', N'TAR-2026-00056', N'SUNARP', '2026-10-26', NULL),
    (57, 19, N'SEGURO', N'SEG-2026-00057', N'Rímac Seguros', '2026-01-04', '2027-01-04'),
    (58, 19, N'CERT_INSPECCION', N'CER-2026-00058', N'Inspecciones Técnicas del Perú', '2026-01-09', '2027-01-09'),
    (59, 20, N'TARJETA_PROPIEDAD', N'TAR-2026-00059', N'SUNARP', '2026-01-31', NULL),
    (60, 20, N'SEGURO', N'SEG-2026-00060', N'Rímac Seguros', '2026-02-05', '2027-02-05'),
    (61, 20, N'CERT_INSPECCION', N'CER-2026-00061', N'Inspecciones Técnicas del Perú', '2026-02-10', '2027-02-10'),
    (62, 21, N'TARJETA_PROPIEDAD', N'TAR-2026-00062', N'SUNARP', '2026-03-04', NULL),
    (63, 21, N'SEGURO', N'SEG-2026-00063', N'Rímac Seguros', '2026-03-09', '2027-03-09'),
    (64, 21, N'CERT_INSPECCION', N'CER-2026-00064', N'Inspecciones Técnicas del Perú', '2025-09-01', '2026-09-01');
SET IDENTITY_INSERT dbo.documento_maquinaria OFF;
GO

-- historial_tarifa (2 filas)
SET IDENTITY_INSERT dbo.historial_tarifa ON;
INSERT INTO dbo.historial_tarifa (id_historial_tarifa, id_tarifa_alquiler, monto_anterior, monto_nuevo, fecha_cambio, usuario_bd) VALUES
    (1, 3, 175, 180, '2026-07-01T08:00:00', N'admin_rentamaq'),
    (2, 4, 175, 180, '2026-07-01T08:00:00', N'admin_rentamaq');
SET IDENTITY_INSERT dbo.historial_tarifa OFF;
GO

-- Verificación rápida de la carga
SELECT t.name AS tabla, SUM(p.rows) AS filas FROM sys.tables t JOIN sys.partitions p ON p.object_id = t.object_id AND p.index_id IN (0,1) GROUP BY t.name ORDER BY t.name;
GO
