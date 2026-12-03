/* =====================================================================
   MachineSelect - Script 01: creación de la base de datos (SQL Server 2022)
   30 tablas, 41 claves foráneas. Equipo 4 - ANCUP, UPC 2026-10
   ===================================================================== */
USE master;
GO
IF DB_ID('machineselect') IS NOT NULL
BEGIN
    ALTER DATABASE machineselect SET SINGLE_USER WITH ROLLBACK IMMEDIATE;
    DROP DATABASE machineselect;
END
GO
CREATE DATABASE machineselect;
GO
USE machineselect;
GO

-- Representa los departamentos del Perú donde se ubican las empresas y los proyectos.
CREATE TABLE dbo.departamento (
    id_departamento INT IDENTITY(1,1) NOT NULL,
    nombre VARCHAR(100) NOT NULL,
    codigo_ubigeo VARCHAR(2) NOT NULL,
    CONSTRAINT pk_departamento PRIMARY KEY (id_departamento),
    CONSTRAINT uq_departamento_codigo_ubigeo UNIQUE (codigo_ubigeo)
);
GO

-- Representa las provincias que pertenecen a cada departamento.
CREATE TABLE dbo.provincia (
    id_provincia INT IDENTITY(1,1) NOT NULL,
    id_departamento INT NOT NULL,
    nombre VARCHAR(100) NOT NULL,
    codigo_ubigeo VARCHAR(4) NOT NULL,
    CONSTRAINT pk_provincia PRIMARY KEY (id_provincia),
    CONSTRAINT uq_provincia_codigo_ubigeo UNIQUE (codigo_ubigeo),
    CONSTRAINT fk_provincia_id_departamento FOREIGN KEY (id_departamento) REFERENCES dbo.departamento (id_departamento)
);
GO

-- Representa los distritos de cada provincia; permite ubicar con precisión empresas y obras.
CREATE TABLE dbo.distrito (
    id_distrito INT IDENTITY(1,1) NOT NULL,
    id_provincia INT NOT NULL,
    nombre VARCHAR(100) NOT NULL,
    codigo_ubigeo VARCHAR(6) NOT NULL,
    altitud_msnm INT NULL,
    CONSTRAINT pk_distrito PRIMARY KEY (id_distrito),
    CONSTRAINT uq_distrito_codigo_ubigeo UNIQUE (codigo_ubigeo),
    CONSTRAINT fk_distrito_id_provincia FOREIGN KEY (id_provincia) REFERENCES dbo.provincia (id_provincia)
);
GO

-- Clasifica a las empresas según el segmento al que pertenecen: constructora, minera, de alquiler de maquinaria o contratista de movimiento de tierras.
CREATE TABLE dbo.tipo_empresa (
    id_tipo_empresa INT IDENTITY(1,1) NOT NULL,
    nombre VARCHAR(100) NOT NULL,
    descripcion VARCHAR(500) NULL,
    CONSTRAINT pk_tipo_empresa PRIMARY KEY (id_tipo_empresa)
);
GO

-- Representa a las organizaciones que usan el sistema, ya sea para evaluar maquinaria para sus proyectos o para ofrecer equipos en alquiler.
CREATE TABLE dbo.empresa (
    id_empresa INT IDENTITY(1,1) NOT NULL,
    id_tipo_empresa INT NOT NULL,
    id_distrito INT NOT NULL,
    ruc VARCHAR(11) NOT NULL,
    razon_social VARCHAR(150) NOT NULL,
    direccion VARCHAR(200) NOT NULL,
    telefono VARCHAR(15) NULL,
    correo VARCHAR(100) NOT NULL,
    fecha_registro DATE NOT NULL,
    estado VARCHAR(20) NOT NULL CONSTRAINT df_empresa_estado DEFAULT 'ACTIVA',
    CONSTRAINT pk_empresa PRIMARY KEY (id_empresa),
    CONSTRAINT uq_empresa_ruc UNIQUE (ruc),
    CONSTRAINT fk_empresa_id_tipo_empresa FOREIGN KEY (id_tipo_empresa) REFERENCES dbo.tipo_empresa (id_tipo_empresa),
    CONSTRAINT fk_empresa_id_distrito FOREIGN KEY (id_distrito) REFERENCES dbo.distrito (id_distrito),
    CONSTRAINT ck_empresa_estado CHECK (estado IN ('ACTIVA','INACTIVA')),
    CONSTRAINT ck_empresa_ruc CHECK (LEN(ruc) = 11 AND ruc NOT LIKE '%[^0-9]%')
);
GO

-- Define los perfiles de acceso de los usuarios dentro del sistema (administrador, jefe de proyecto, supervisor, asesor comercial).
CREATE TABLE dbo.rol (
    id_rol INT IDENTITY(1,1) NOT NULL,
    nombre VARCHAR(100) NOT NULL,
    descripcion VARCHAR(500) NULL,
    CONSTRAINT pk_rol PRIMARY KEY (id_rol)
);
GO

-- Representa a las personas que acceden al sistema en representación de una empresa.
CREATE TABLE dbo.usuario (
    id_usuario INT IDENTITY(1,1) NOT NULL,
    id_empresa INT NOT NULL,
    id_rol INT NOT NULL,
    nombres VARCHAR(100) NOT NULL,
    apellidos VARCHAR(100) NOT NULL,
    dni VARCHAR(8) NOT NULL,
    correo VARCHAR(100) NOT NULL,
    contrasena_hash VARCHAR(255) NOT NULL,
    cargo VARCHAR(80) NULL,
    telefono VARCHAR(15) NULL,
    fecha_registro DATE NOT NULL,
    estado VARCHAR(20) NOT NULL CONSTRAINT df_usuario_estado DEFAULT 'ACTIVO',
    CONSTRAINT pk_usuario PRIMARY KEY (id_usuario),
    CONSTRAINT uq_usuario_dni UNIQUE (dni),
    CONSTRAINT uq_usuario_correo UNIQUE (correo),
    CONSTRAINT fk_usuario_id_empresa FOREIGN KEY (id_empresa) REFERENCES dbo.empresa (id_empresa),
    CONSTRAINT fk_usuario_id_rol FOREIGN KEY (id_rol) REFERENCES dbo.rol (id_rol),
    CONSTRAINT ck_usuario_estado CHECK (estado IN ('ACTIVO','BLOQUEADO')),
    CONSTRAINT ck_usuario_dni CHECK (LEN(dni) = 8 AND dni NOT LIKE '%[^0-9]%')
);
GO

-- Representa cada clase de equipo pesado, por ejemplo excavadora, tractor de orugas, cargador frontal, volquete, rodillo o motoniveladora.
CREATE TABLE dbo.tipo_maquinaria (
    id_tipo_maquinaria INT IDENTITY(1,1) NOT NULL,
    nombre VARCHAR(100) NOT NULL,
    descripcion VARCHAR(500) NULL,
    CONSTRAINT pk_tipo_maquinaria PRIMARY KEY (id_tipo_maquinaria)
);
GO

-- Representa a las marcas que fabrican maquinaria pesada, como Caterpillar, Komatsu o Volvo.
CREATE TABLE dbo.fabricante (
    id_fabricante INT IDENTITY(1,1) NOT NULL,
    nombre VARCHAR(100) NOT NULL,
    pais_origen VARCHAR(60) NULL,
    CONSTRAINT pk_fabricante PRIMARY KEY (id_fabricante)
);
GO

-- Representa la ficha técnica de cada modelo comercial de maquinaria (capacidad, potencia, consumo); es la base para comparar alternativas.
CREATE TABLE dbo.modelo_maquinaria (
    id_modelo_maquinaria INT IDENTITY(1,1) NOT NULL,
    id_fabricante INT NOT NULL,
    id_tipo_maquinaria INT NOT NULL,
    nombre_modelo VARCHAR(60) NOT NULL,
    tipo_combustible VARCHAR(20) NOT NULL,
    peso_operativo_t DECIMAL(8,2) NOT NULL,
    potencia_hp DECIMAL(8,2) NOT NULL,
    capacidad_cucharon_m3 DECIMAL(6,2) NULL,
    capacidad_carga_t DECIMAL(8,2) NULL,
    consumo_combustible_gal_h DECIMAL(6,2) NOT NULL,
    altitud_referencia_msnm INT NULL,
    perdida_potencia_pct_1000m DECIMAL(5,2) NULL,
    intervalo_mantenimiento_h INT NULL,
    CONSTRAINT pk_modelo_maquinaria PRIMARY KEY (id_modelo_maquinaria),
    CONSTRAINT uq_modelo_fabricante_nombre UNIQUE (id_fabricante, nombre_modelo),
    CONSTRAINT fk_modelo_maquinaria_id_fabricante FOREIGN KEY (id_fabricante) REFERENCES dbo.fabricante (id_fabricante),
    CONSTRAINT fk_modelo_maquinaria_id_tipo_maquinaria FOREIGN KEY (id_tipo_maquinaria) REFERENCES dbo.tipo_maquinaria (id_tipo_maquinaria),
    CONSTRAINT ck_modelo_combustible CHECK (tipo_combustible IN ('DIESEL','GASOLINA','ELECTRICO')),
    CONSTRAINT ck_modelo_consumo CHECK (consumo_combustible_gal_h >= 0)
);
GO

-- Clasifica las condiciones del suelo donde trabajará la maquinaria (roca, arcilla, arena, material suelto).
CREATE TABLE dbo.tipo_terreno (
    id_tipo_terreno INT IDENTITY(1,1) NOT NULL,
    nombre VARCHAR(100) NOT NULL,
    descripcion VARCHAR(500) NULL,
    factor_dificultad DECIMAL(4,2) NOT NULL,
    CONSTRAINT pk_tipo_terreno PRIMARY KEY (id_tipo_terreno),
    CONSTRAINT ck_terreno_factor CHECK (factor_dificultad > 0 AND factor_dificultad <= 1)
);
GO

-- Entidad asociativa que indica el rendimiento de cada modelo de maquinaria en cada tipo de terreno.
CREATE TABLE dbo.modelo_terreno (
    id_modelo_maquinaria INT NOT NULL,
    id_tipo_terreno INT NOT NULL,
    rendimiento_m3_h DECIMAL(8,2) NOT NULL,
    es_recomendado BIT NOT NULL,
    CONSTRAINT pk_modelo_terreno PRIMARY KEY (id_modelo_maquinaria, id_tipo_terreno),
    CONSTRAINT fk_modelo_terreno_id_modelo_maquinaria FOREIGN KEY (id_modelo_maquinaria) REFERENCES dbo.modelo_maquinaria (id_modelo_maquinaria),
    CONSTRAINT fk_modelo_terreno_id_tipo_terreno FOREIGN KEY (id_tipo_terreno) REFERENCES dbo.tipo_terreno (id_tipo_terreno),
    CONSTRAINT ck_modelo_terreno_rend CHECK (rendimiento_m3_h > 0)
);
GO

-- Clasifica los proyectos según su naturaleza: carretera, edificación, minería a tajo abierto, saneamiento o movimiento de tierras.
CREATE TABLE dbo.tipo_proyecto (
    id_tipo_proyecto INT IDENTITY(1,1) NOT NULL,
    nombre VARCHAR(100) NOT NULL,
    descripcion VARCHAR(500) NULL,
    CONSTRAINT pk_tipo_proyecto PRIMARY KEY (id_tipo_proyecto)
);
GO

-- Representa una obra u operación de una empresa para la cual se necesita seleccionar maquinaria.
CREATE TABLE dbo.proyecto (
    id_proyecto INT IDENTITY(1,1) NOT NULL,
    id_empresa INT NOT NULL,
    id_tipo_proyecto INT NOT NULL,
    id_distrito INT NOT NULL,
    id_usuario INT NOT NULL,
    nombre VARCHAR(100) NOT NULL,
    descripcion VARCHAR(500) NULL,
    fecha_inicio DATE NOT NULL,
    fecha_fin_estimada DATE NULL,
    presupuesto DECIMAL(14,2) NULL,
    es_zona_remota BIT NOT NULL,
    restriccion_acceso VARCHAR(500) NULL,
    permite_combustible_obra BIT NOT NULL,
    antiguedad_max_equipo_anios INT NULL,
    estado VARCHAR(20) NOT NULL,
    CONSTRAINT pk_proyecto PRIMARY KEY (id_proyecto),
    CONSTRAINT fk_proyecto_id_empresa FOREIGN KEY (id_empresa) REFERENCES dbo.empresa (id_empresa),
    CONSTRAINT fk_proyecto_id_tipo_proyecto FOREIGN KEY (id_tipo_proyecto) REFERENCES dbo.tipo_proyecto (id_tipo_proyecto),
    CONSTRAINT fk_proyecto_id_distrito FOREIGN KEY (id_distrito) REFERENCES dbo.distrito (id_distrito),
    CONSTRAINT fk_proyecto_id_usuario FOREIGN KEY (id_usuario) REFERENCES dbo.usuario (id_usuario),
    CONSTRAINT ck_proyecto_estado CHECK (estado IN ('PLANIFICACION','EN_EJECUCION','FINALIZADO')),
    CONSTRAINT ck_proyecto_fechas CHECK (fecha_fin_estimada IS NULL OR fecha_fin_estimada >= fecha_inicio),
    CONSTRAINT ck_proyecto_presupuesto CHECK (presupuesto IS NULL OR presupuesto > 0)
);
GO

-- Representa cada frente de trabajo de un proyecto con sus condiciones técnicas; es el insumo principal para evaluar la maquinaria.
CREATE TABLE dbo.actividad_proyecto (
    id_actividad_proyecto INT IDENTITY(1,1) NOT NULL,
    id_proyecto INT NOT NULL,
    id_tipo_terreno INT NOT NULL,
    nombre VARCHAR(100) NOT NULL,
    tipo_actividad VARCHAR(30) NOT NULL,
    volumen_material_m3 DECIMAL(12,2) NOT NULL,
    origen_material VARCHAR(150) NULL,
    destino_material VARCHAR(150) NULL,
    distancia_acarreo_km DECIMAL(8,2) NULL,
    pendiente_porcentaje DECIMAL(5,2) NULL,
    ancho_via_m DECIMAL(6,2) NULL,
    plazo_dias INT NOT NULL,
    horas_operacion_dia DECIMAL(4,1) NOT NULL,
    CONSTRAINT pk_actividad_proyecto PRIMARY KEY (id_actividad_proyecto),
    CONSTRAINT fk_actividad_proyecto_id_proyecto FOREIGN KEY (id_proyecto) REFERENCES dbo.proyecto (id_proyecto),
    CONSTRAINT fk_actividad_proyecto_id_tipo_terreno FOREIGN KEY (id_tipo_terreno) REFERENCES dbo.tipo_terreno (id_tipo_terreno),
    CONSTRAINT ck_actividad_tipo CHECK (tipo_actividad IN ('CORTE','EXCAVACION','RELLENO','DEMOLICION','CARGUIO','ACARREO','NIVELACION','COMPACTACION')),
    CONSTRAINT ck_actividad_volumen CHECK (volumen_material_m3 > 0),
    CONSTRAINT ck_actividad_horas CHECK (horas_operacion_dia > 0 AND horas_operacion_dia <= 24)
);
GO

-- Define los criterios con que se comparan los modelos de maquinaria (productividad, costo por hora, consumo, disponibilidad).
CREATE TABLE dbo.criterio_evaluacion (
    id_criterio_evaluacion INT IDENTITY(1,1) NOT NULL,
    nombre VARCHAR(100) NOT NULL,
    descripcion VARCHAR(500) NULL,
    unidad_medida VARCHAR(20) NULL,
    sentido VARCHAR(10) NOT NULL,
    CONSTRAINT pk_criterio_evaluacion PRIMARY KEY (id_criterio_evaluacion),
    CONSTRAINT ck_criterio_sentido CHECK (sentido IN ('MAX','MIN'))
);
GO

-- Representa cada solicitud de comparación de maquinaria que realiza un usuario para una actividad de su proyecto.
CREATE TABLE dbo.evaluacion (
    id_evaluacion INT IDENTITY(1,1) NOT NULL,
    id_actividad_proyecto INT NOT NULL,
    id_usuario INT NOT NULL,
    fecha_evaluacion DATETIME NOT NULL,
    observacion VARCHAR(500) NULL,
    estado VARCHAR(20) NOT NULL CONSTRAINT df_evaluacion_estado DEFAULT 'BORRADOR',
    CONSTRAINT pk_evaluacion PRIMARY KEY (id_evaluacion),
    CONSTRAINT fk_evaluacion_id_actividad_proyecto FOREIGN KEY (id_actividad_proyecto) REFERENCES dbo.actividad_proyecto (id_actividad_proyecto),
    CONSTRAINT fk_evaluacion_id_usuario FOREIGN KEY (id_usuario) REFERENCES dbo.usuario (id_usuario),
    CONSTRAINT ck_evaluacion_estado CHECK (estado IN ('BORRADOR','COMPLETADA','APROBADA'))
);
GO

-- Entidad asociativa que guarda el peso que el usuario asigna a cada criterio dentro de una evaluación.
CREATE TABLE dbo.evaluacion_criterio (
    id_evaluacion INT NOT NULL,
    id_criterio_evaluacion INT NOT NULL,
    peso DECIMAL(5,2) NOT NULL,
    CONSTRAINT pk_evaluacion_criterio PRIMARY KEY (id_evaluacion, id_criterio_evaluacion),
    CONSTRAINT fk_evaluacion_criterio_id_evaluacion FOREIGN KEY (id_evaluacion) REFERENCES dbo.evaluacion (id_evaluacion),
    CONSTRAINT fk_evaluacion_criterio_id_criterio_evaluacion FOREIGN KEY (id_criterio_evaluacion) REFERENCES dbo.criterio_evaluacion (id_criterio_evaluacion),
    CONSTRAINT ck_eval_criterio_peso CHECK (peso > 0 AND peso <= 100)
);
GO

-- Registra cada modelo de maquinaria considerado en una evaluación con su puntaje y posición en el ranking.
CREATE TABLE dbo.resultado_evaluacion (
    id_resultado_evaluacion INT IDENTITY(1,1) NOT NULL,
    id_evaluacion INT NOT NULL,
    id_modelo_maquinaria INT NOT NULL,
    puntaje_total DECIMAL(6,2) NOT NULL,
    posicion_ranking INT NOT NULL,
    productividad_estimada_m3_h DECIMAL(8,2) NOT NULL,
    costo_estimado_hora DECIMAL(10,2) NOT NULL,
    es_seleccionado BIT NOT NULL CONSTRAINT df_resultado_evaluacion_es_seleccionado DEFAULT 0,
    CONSTRAINT pk_resultado_evaluacion PRIMARY KEY (id_resultado_evaluacion),
    CONSTRAINT uq_resultado_eval_modelo UNIQUE (id_evaluacion, id_modelo_maquinaria),
    CONSTRAINT fk_resultado_evaluacion_id_evaluacion FOREIGN KEY (id_evaluacion) REFERENCES dbo.evaluacion (id_evaluacion),
    CONSTRAINT fk_resultado_evaluacion_id_modelo_maquinaria FOREIGN KEY (id_modelo_maquinaria) REFERENCES dbo.modelo_maquinaria (id_modelo_maquinaria)
);
GO

-- Representa cada unidad física de maquinaria que pertenece a una empresa, propia o disponible para alquiler.
CREATE TABLE dbo.maquinaria (
    id_maquinaria INT IDENTITY(1,1) NOT NULL,
    id_modelo_maquinaria INT NOT NULL,
    id_empresa INT NOT NULL,
    numero_serie VARCHAR(50) NOT NULL,
    placa VARCHAR(10) NULL,
    anio_fabricacion INT NOT NULL,
    horometro_actual DECIMAL(10,1) NOT NULL,
    fecha_adquisicion DATE NULL,
    disponible_alquiler BIT NOT NULL CONSTRAINT df_maquinaria_disponible_alquiler DEFAULT 0,
    estado VARCHAR(20) NOT NULL CONSTRAINT df_maquinaria_estado DEFAULT 'OPERATIVA',
    CONSTRAINT pk_maquinaria PRIMARY KEY (id_maquinaria),
    CONSTRAINT uq_maquinaria_numero_serie UNIQUE (numero_serie),
    CONSTRAINT fk_maquinaria_id_modelo_maquinaria FOREIGN KEY (id_modelo_maquinaria) REFERENCES dbo.modelo_maquinaria (id_modelo_maquinaria),
    CONSTRAINT fk_maquinaria_id_empresa FOREIGN KEY (id_empresa) REFERENCES dbo.empresa (id_empresa),
    CONSTRAINT ck_maquinaria_estado CHECK (estado IN ('OPERATIVA','EN_MANTENIMIENTO','DE_BAJA')),
    CONSTRAINT ck_maquinaria_horometro CHECK (horometro_actual >= 0)
);
GO

-- Registra los precios de alquiler de cada unidad según la modalidad y su periodo de vigencia.
CREATE TABLE dbo.tarifa_alquiler (
    id_tarifa_alquiler INT IDENTITY(1,1) NOT NULL,
    id_maquinaria INT NOT NULL,
    modalidad VARCHAR(10) NOT NULL,
    monto DECIMAL(10,2) NOT NULL,
    incluye_operador BIT NOT NULL,
    incluye_combustible BIT NOT NULL,
    fecha_inicio_vigencia DATE NOT NULL,
    fecha_fin_vigencia DATE NULL,
    CONSTRAINT pk_tarifa_alquiler PRIMARY KEY (id_tarifa_alquiler),
    CONSTRAINT fk_tarifa_alquiler_id_maquinaria FOREIGN KEY (id_maquinaria) REFERENCES dbo.maquinaria (id_maquinaria),
    CONSTRAINT ck_tarifa_modalidad CHECK (modalidad IN ('HORA','DIA','MES')),
    CONSTRAINT ck_tarifa_monto CHECK (monto > 0),
    CONSTRAINT ck_tarifa_vigencia CHECK (fecha_fin_vigencia IS NULL OR fecha_fin_vigencia >= fecha_inicio_vigencia)
);
GO

-- Registra las intervenciones de mantenimiento realizadas a cada unidad de maquinaria.
CREATE TABLE dbo.mantenimiento (
    id_mantenimiento INT IDENTITY(1,1) NOT NULL,
    id_maquinaria INT NOT NULL,
    fecha_mantenimiento DATE NOT NULL,
    tipo_mantenimiento VARCHAR(20) NOT NULL,
    horometro DECIMAL(10,1) NOT NULL,
    horas_paralizacion DECIMAL(6,1) NOT NULL,
    proximo_horometro DECIMAL(10,1) NULL,
    descripcion VARCHAR(500) NULL,
    costo DECIMAL(10,2) NOT NULL,
    CONSTRAINT pk_mantenimiento PRIMARY KEY (id_mantenimiento),
    CONSTRAINT fk_mantenimiento_id_maquinaria FOREIGN KEY (id_maquinaria) REFERENCES dbo.maquinaria (id_maquinaria),
    CONSTRAINT ck_mantenimiento_tipo CHECK (tipo_mantenimiento IN ('PREVENTIVO','CORRECTIVO')),
    CONSTRAINT ck_mantenimiento_costo CHECK (costo >= 0 AND horas_paralizacion >= 0)
);
GO

-- Representa a los operadores de maquinaria que trabajan para una empresa.
CREATE TABLE dbo.operador (
    id_operador INT IDENTITY(1,1) NOT NULL,
    id_empresa INT NOT NULL,
    nombres VARCHAR(100) NOT NULL,
    apellidos VARCHAR(100) NOT NULL,
    dni VARCHAR(8) NOT NULL,
    telefono VARCHAR(15) NULL,
    licencia_numero VARCHAR(15) NULL,
    licencia_categoria VARCHAR(10) NULL,
    anios_experiencia INT NOT NULL,
    fecha_ingreso DATE NOT NULL,
    estado VARCHAR(20) NOT NULL CONSTRAINT df_operador_estado DEFAULT 'ACTIVO',
    CONSTRAINT pk_operador PRIMARY KEY (id_operador),
    CONSTRAINT uq_operador_dni UNIQUE (dni),
    CONSTRAINT fk_operador_id_empresa FOREIGN KEY (id_empresa) REFERENCES dbo.empresa (id_empresa),
    CONSTRAINT ck_operador_estado CHECK (estado IN ('ACTIVO','INACTIVO')),
    CONSTRAINT ck_operador_experiencia CHECK (anios_experiencia >= 0)
);
GO

-- Registra las solicitudes de precio que una empresa hace a una empresa de alquiler para un proyecto.
CREATE TABLE dbo.cotizacion (
    id_cotizacion INT IDENTITY(1,1) NOT NULL,
    id_proyecto INT NOT NULL,
    id_empresa_alquiler INT NOT NULL,
    id_usuario INT NOT NULL,
    fecha_cotizacion DATE NOT NULL,
    validez_dias INT NOT NULL,
    fecha_inicio_tentativa DATE NOT NULL,
    duracion_dias INT NOT NULL,
    condicion_pago VARCHAR(20) NOT NULL,
    condiciones VARCHAR(1000) NULL,
    estado VARCHAR(20) NOT NULL CONSTRAINT df_cotizacion_estado DEFAULT 'PENDIENTE',
    CONSTRAINT pk_cotizacion PRIMARY KEY (id_cotizacion),
    CONSTRAINT fk_cotizacion_id_proyecto FOREIGN KEY (id_proyecto) REFERENCES dbo.proyecto (id_proyecto),
    CONSTRAINT fk_cotizacion_id_empresa_alquiler FOREIGN KEY (id_empresa_alquiler) REFERENCES dbo.empresa (id_empresa),
    CONSTRAINT fk_cotizacion_id_usuario FOREIGN KEY (id_usuario) REFERENCES dbo.usuario (id_usuario),
    CONSTRAINT ck_cotizacion_pago CHECK (condicion_pago IN ('SEMANAL','QUINCENAL','MENSUAL')),
    CONSTRAINT ck_cotizacion_estado CHECK (estado IN ('PENDIENTE','ACEPTADA','RECHAZADA','VENCIDA')),
    CONSTRAINT ck_cotizacion_dias CHECK (validez_dias > 0 AND duracion_dias > 0)
);
GO

-- Detalla cada unidad de maquinaria incluida en una cotización con su tarifa y cantidad.
CREATE TABLE dbo.detalle_cotizacion (
    id_detalle_cotizacion INT IDENTITY(1,1) NOT NULL,
    id_cotizacion INT NOT NULL,
    id_tarifa_alquiler INT NOT NULL,
    cantidad_estimada DECIMAL(8,2) NOT NULL,
    horas_minimas DECIMAL(8,2) NULL,
    costo_flete DECIMAL(10,2) NOT NULL,
    CONSTRAINT pk_detalle_cotizacion PRIMARY KEY (id_detalle_cotizacion),
    CONSTRAINT fk_detalle_cotizacion_id_cotizacion FOREIGN KEY (id_cotizacion) REFERENCES dbo.cotizacion (id_cotizacion),
    CONSTRAINT fk_detalle_cotizacion_id_tarifa_alquiler FOREIGN KEY (id_tarifa_alquiler) REFERENCES dbo.tarifa_alquiler (id_tarifa_alquiler),
    CONSTRAINT ck_detalle_cantidad CHECK (cantidad_estimada > 0 AND costo_flete >= 0)
);
GO

-- Registra qué unidad y qué operador trabajan en un proyecto durante un periodo, sea equipo propio o alquilado.
CREATE TABLE dbo.asignacion_maquinaria (
    id_asignacion_maquinaria INT IDENTITY(1,1) NOT NULL,
    id_proyecto INT NOT NULL,
    id_maquinaria INT NOT NULL,
    id_operador INT NOT NULL,
    id_detalle_cotizacion INT NULL,
    fecha_inicio DATE NOT NULL,
    fecha_fin DATE NULL,
    tipo_tenencia VARCHAR(10) NOT NULL,
    CONSTRAINT pk_asignacion_maquinaria PRIMARY KEY (id_asignacion_maquinaria),
    CONSTRAINT fk_asignacion_maquinaria_id_proyecto FOREIGN KEY (id_proyecto) REFERENCES dbo.proyecto (id_proyecto),
    CONSTRAINT fk_asignacion_maquinaria_id_maquinaria FOREIGN KEY (id_maquinaria) REFERENCES dbo.maquinaria (id_maquinaria),
    CONSTRAINT fk_asignacion_maquinaria_id_operador FOREIGN KEY (id_operador) REFERENCES dbo.operador (id_operador),
    CONSTRAINT fk_asignacion_maquinaria_id_detalle_cotizacion FOREIGN KEY (id_detalle_cotizacion) REFERENCES dbo.detalle_cotizacion (id_detalle_cotizacion),
    CONSTRAINT ck_asignacion_tenencia CHECK (tipo_tenencia IN ('PROPIA','ALQUILADA')),
    CONSTRAINT ck_asignacion_origen CHECK ((tipo_tenencia = 'PROPIA' AND id_detalle_cotizacion IS NULL) OR (tipo_tenencia = 'ALQUILADA' AND id_detalle_cotizacion IS NOT NULL)),
    CONSTRAINT ck_asignacion_fechas CHECK (fecha_fin IS NULL OR fecha_fin >= fecha_inicio)
);
GO

-- Registra el trabajo diario de cada equipo asignado: horómetro, horas inactivas, volumen movido y combustible cargado.
CREATE TABLE dbo.parte_diario (
    id_parte_diario INT IDENTITY(1,1) NOT NULL,
    id_asignacion_maquinaria INT NOT NULL,
    id_usuario INT NOT NULL,
    fecha_parte DATE NOT NULL,
    horometro_inicio DECIMAL(10,1) NOT NULL,
    horometro_fin DECIMAL(10,1) NOT NULL,
    horas_inactivas DECIMAL(4,1) NOT NULL CONSTRAINT df_parte_diario_horas_inactivas DEFAULT 0,
    volumen_movido_m3 DECIMAL(10,2) NULL,
    combustible_galones DECIMAL(8,2) NULL,
    precio_galon DECIMAL(8,2) NULL,
    observaciones VARCHAR(500) NULL,
    CONSTRAINT pk_parte_diario PRIMARY KEY (id_parte_diario),
    CONSTRAINT uq_parte_diario_asig_fecha UNIQUE (id_asignacion_maquinaria, fecha_parte),
    CONSTRAINT fk_parte_diario_id_asignacion_maquinaria FOREIGN KEY (id_asignacion_maquinaria) REFERENCES dbo.asignacion_maquinaria (id_asignacion_maquinaria),
    CONSTRAINT fk_parte_diario_id_usuario FOREIGN KEY (id_usuario) REFERENCES dbo.usuario (id_usuario),
    CONSTRAINT ck_parte_horometro CHECK (horometro_fin >= horometro_inicio),
    CONSTRAINT ck_parte_inactivas CHECK (horas_inactivas >= 0 AND horas_inactivas <= 24)
);
GO

-- Registra los eventos ocurridos durante una jornada que generan tiempos muertos o sobrecostos.
CREATE TABLE dbo.incidencia (
    id_incidencia INT IDENTITY(1,1) NOT NULL,
    id_parte_diario INT NOT NULL,
    tipo_incidencia VARCHAR(50) NOT NULL,
    descripcion VARCHAR(500) NULL,
    horas_perdidas DECIMAL(4,1) NOT NULL,
    costo_estimado DECIMAL(10,2) NULL,
    CONSTRAINT pk_incidencia PRIMARY KEY (id_incidencia),
    CONSTRAINT fk_incidencia_id_parte_diario FOREIGN KEY (id_parte_diario) REFERENCES dbo.parte_diario (id_parte_diario),
    CONSTRAINT ck_incidencia_tipo CHECK (tipo_incidencia IN ('FALLA_MECANICA','FALTA_DOCUMENTOS','CLIMA','BLOQUEO_VIA','OTRO')),
    CONSTRAINT ck_incidencia_horas CHECK (horas_perdidas >= 0)
);
GO

-- Registra los documentos de cada unidad (SOAT, certificado de inspección, tarjeta de propiedad) con su fecha de vencimiento.
CREATE TABLE dbo.documento_maquinaria (
    id_documento_maquinaria INT IDENTITY(1,1) NOT NULL,
    id_maquinaria INT NOT NULL,
    tipo_documento VARCHAR(30) NOT NULL,
    numero_documento VARCHAR(50) NOT NULL,
    entidad_emisora VARCHAR(150) NULL,
    fecha_emision DATE NOT NULL,
    fecha_vencimiento DATE NULL,
    CONSTRAINT pk_documento_maquinaria PRIMARY KEY (id_documento_maquinaria),
    CONSTRAINT fk_documento_maquinaria_id_maquinaria FOREIGN KEY (id_maquinaria) REFERENCES dbo.maquinaria (id_maquinaria),
    CONSTRAINT ck_documento_tipo CHECK (tipo_documento IN ('SOAT','CERT_INSPECCION','TARJETA_PROPIEDAD','SEGURO')),
    CONSTRAINT ck_documento_fechas CHECK (fecha_vencimiento IS NULL OR fecha_vencimiento > fecha_emision)
);
GO

-- Historial de cambios de precio de las tarifas de alquiler (lo llena un trigger).
CREATE TABLE dbo.historial_tarifa (
    id_historial_tarifa INT IDENTITY(1,1) NOT NULL,
    id_tarifa_alquiler INT NOT NULL,
    monto_anterior DECIMAL(10,2) NOT NULL,
    monto_nuevo DECIMAL(10,2) NOT NULL,
    fecha_cambio DATETIME NOT NULL CONSTRAINT df_historial_tarifa_fecha_cambio DEFAULT SYSDATETIME(),
    usuario_bd VARCHAR(100) NOT NULL CONSTRAINT df_historial_tarifa_usuario_bd DEFAULT SUSER_SNAME(),
    CONSTRAINT pk_historial_tarifa PRIMARY KEY (id_historial_tarifa),
    CONSTRAINT fk_historial_tarifa_id_tarifa_alquiler FOREIGN KEY (id_tarifa_alquiler) REFERENCES dbo.tarifa_alquiler (id_tarifa_alquiler)
);
GO

-- placa: única solo cuando tiene valor (los equipos de obra no siempre tienen placa)
CREATE UNIQUE NONCLUSTERED INDEX uq_maquinaria_placa ON dbo.maquinaria (placa) WHERE placa IS NOT NULL;
GO

-- Índices de apoyo a las consultas más frecuentes
CREATE NONCLUSTERED INDEX ix_parte_diario_fecha ON dbo.parte_diario (fecha_parte) INCLUDE (horometro_inicio, horometro_fin);  -- Reportes por rango de fechas (resumen mensual, consumo).
CREATE NONCLUSTERED INDEX ix_asignacion_proyecto ON dbo.asignacion_maquinaria (id_proyecto);  -- Consultas de equipos por proyecto.
CREATE NONCLUSTERED INDEX ix_asignacion_maquinaria ON dbo.asignacion_maquinaria (id_maquinaria);  -- Validación de disponibilidad de una unidad.
CREATE NONCLUSTERED INDEX ix_documento_vencimiento ON dbo.documento_maquinaria (fecha_vencimiento);  -- Alertas de documentos por vencer.
CREATE NONCLUSTERED INDEX ix_mantenimiento_maquinaria ON dbo.mantenimiento (id_maquinaria, fecha_mantenimiento);  -- Último mantenimiento de cada unidad.
CREATE NONCLUSTERED INDEX ix_resultado_evaluacion ON dbo.resultado_evaluacion (id_evaluacion, posicion_ranking);  -- Lectura del ranking ordenado.
GO
