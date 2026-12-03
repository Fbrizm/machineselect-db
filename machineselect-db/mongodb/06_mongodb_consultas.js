// =====================================================================
// MachineSelect - Script 06: consultas de la base de datos MongoDB
// Ejecutar en mongosh después del script 05. Dos consultas por integrante.
// =====================================================================
db = db.getSiblingDB("machineselect");

// ---------------- Alfonso Noain Carnero ----------------
// M01. Excavadoras de bajo consumo recomendadas para roca suelta
// Busca en el catálogo las excavadoras que consumen 4.5 gal/h o menos y que el fabricante recomienda para ROCA_SUELTA ($elemMatch sobre el arreglo embebido, tanto en el filtro como en la proyección).
printjson(db.catalogo_modelos.find({
  "tipo": "EXCAVADORA",
  "especificaciones.consumo_gal_h": {"$lte": 4.5},
  "rendimiento_terreno": {
    "$elemMatch": {"terreno": "ROCA_SUELTA", "recomendado": true}
  }
}, {
  "_id": 1,
  "fabricante.nombre": 1,
  "nombre_modelo": 1,
  "especificaciones.consumo_gal_h": 1,
  "rendimiento_terreno": {"$elemMatch": {"terreno": "ROCA_SUELTA"}}
}).toArray());

// M02. Rendimiento promedio por tipo de equipo y terreno
// Desenrolla el arreglo de rendimientos ($unwind), calcula el promedio y el máximo por tipo de maquinaria y terreno ($group) y redondea el promedio ($round).
printjson(db.catalogo_modelos.aggregate([
  {"$unwind": "$rendimiento_terreno"},
  {
    "$group": {
      "_id": {"tipo": "$tipo", "terreno": "$rendimiento_terreno.terreno"},
      "modelos": {"$sum": 1},
      "rendimiento_promedio": {"$avg": "$rendimiento_terreno.rendimiento_m3_h"},
      "rendimiento_maximo": {"$max": "$rendimiento_terreno.rendimiento_m3_h"}
    }
  },
  {"$set": {"rendimiento_promedio": {"$round": ["$rendimiento_promedio", 2]}}},
  {"$sort": {"_id.tipo": 1, "rendimiento_promedio": -1}}
]).toArray());

// ---------------- Anthony Piero Albiño Pumacahua ----------------
// M03. Ganador del ranking de cada evaluación
// Muestra el proyecto, la actividad y el primer puesto del ranking de cada evaluación ($arrayElemAt sobre el subconjunto embebido).
printjson(db.evaluaciones.aggregate([
  {
    "$project": {
      "_id": 0,
      "evaluacion": "$id_evaluacion_sql",
      "proyecto": "$proyecto.nombre",
      "actividad": "$actividad.nombre",
      "ganador": {"$arrayElemAt": ["$ranking_top", 0]},
      "evaluados": "$total_modelos_evaluados"
    }
  },
  {"$sort": {"evaluacion": 1}}
]).toArray());

// M04. Modelos que más veces aparecen en el top 3
// Cuenta en cuántas evaluaciones aparece cada modelo dentro de los tres primeros puestos, cuántas veces ganó y su puntaje promedio.
printjson(db.evaluaciones.aggregate([
  {"$unwind": "$ranking_top"},
  {
    "$group": {
      "_id": "$ranking_top.modelo",
      "apariciones": {"$sum": 1},
      "puntaje_promedio": {"$avg": "$ranking_top.puntaje"},
      "veces_primero": {
        "$sum": {"$cond": [{"$eq": ["$ranking_top.posicion", 1]}, 1, 0]}
      }
    }
  },
  {"$set": {"puntaje_promedio": {"$round": ["$puntaje_promedio", 2]}}},
  {"$sort": {"apariciones": -1, "puntaje_promedio": -1}}
]).toArray());

// ---------------- Sabrina Nicole Delgadillo Herrera ----------------
// M05. Partes con fallas mecánicas de equipos alquilados
// Filtra los partes de equipos ALQUILADOS que registran al menos una incidencia de tipo FALLA_MECANICA (consulta sobre un campo de un arreglo embebido).
printjson(db.partes_diarios.find({"equipo.tenencia": "ALQUILADA", "incidencias.tipo": "FALLA_MECANICA"}, {
  "_id": 0,
  "fecha": 1,
  "proyecto.nombre": 1,
  "equipo.modelo": 1,
  "equipo.propietario": 1,
  "incidencias": 1
}).sort({"fecha": 1}).toArray());

// M06. Horas perdidas por tipo de incidencia y proyecto
// Desenrolla las incidencias embebidas y suma las horas perdidas y el sobrecosto por proyecto y tipo de incidencia.
printjson(db.partes_diarios.aggregate([
  {"$unwind": "$incidencias"},
  {
    "$group": {
      "_id": {"proyecto": "$proyecto.nombre", "tipo": "$incidencias.tipo"},
      "eventos": {"$sum": 1},
      "horas_perdidas": {"$sum": "$incidencias.horas_perdidas"},
      "sobrecosto": {"$sum": "$incidencias.costo_estimado"}
    }
  },
  {"$set": {"sobrecosto": {"$round": ["$sobrecosto", 2]}}},
  {"$sort": {"horas_perdidas": -1}}
]).toArray());

// ---------------- Joao Josafar Quispe Castillo ----------------
// M07. Registrar el rendimiento de un modelo en un terreno nuevo
// Agrega al tractor CAT D6 su rendimiento en MATERIAL_GRANULAR ($push) y actualiza la fecha de la ficha ($set). El filtro con $ne evita duplicar el terreno y el validador de esquema revisa el nuevo elemento.
printjson(db.catalogo_modelos.updateOne({"_id": "CAT-D6", "rendimiento_terreno.terreno": {"$ne": "MATERIAL_GRANULAR"}}, {
  "$push": {
    "rendimiento_terreno": {
      "terreno": "MATERIAL_GRANULAR",
      "rendimiento_m3_h": 150.0,
      "recomendado": true
    }
  },
  "$set": {"actualizado_en": ISODate("2026-11-25T00:00:00Z")}
}));

// M08. Modelos de Caterpillar o Komatsu ordenados por potencia
// Usa $in para filtrar por fabricante (dato de una referencia extendida) y ordena por potencia de mayor a menor.
printjson(db.catalogo_modelos.find({"fabricante.nombre": {"$in": ["Caterpillar", "Komatsu"]}}, {
  "_id": 1,
  "tipo": 1,
  "nombre_modelo": 1,
  "especificaciones.potencia_hp": 1,
  "especificaciones.peso_operativo_t": 1
}).sort({"especificaciones.potencia_hp": -1}).toArray());

// ---------------- Diego Anton Bustinza ----------------
// M09. Producción y consumo por proyecto en noviembre
// Filtra los partes de noviembre y suma horas trabajadas, volumen movido y costo de combustible por proyecto.
printjson(db.partes_diarios.aggregate([
  {
    "$match": {
      "fecha": {
        "$gte": ISODate("2026-11-01T00:00:00Z"),
        "$lt": ISODate("2026-12-01T00:00:00Z")
      }
    }
  },
  {
    "$group": {
      "_id": "$proyecto.nombre",
      "partes": {"$sum": 1},
      "horas_trabajadas": {"$sum": "$horas_trabajadas"},
      "volumen_m3": {"$sum": "$volumen_m3"},
      "costo_combustible": {
        "$sum": {"$multiply": ["$combustible.galones", "$combustible.precio_galon"]}
      }
    }
  },
  {
    "$set": {
      "horas_trabajadas": {"$round": ["$horas_trabajadas", 1]},
      "volumen_m3": {"$round": ["$volumen_m3", 2]},
      "costo_combustible": {"$round": ["$costo_combustible", 2]}
    }
  },
  {"$sort": {"horas_trabajadas": -1}}
]).toArray());

// M10. Equipos propios frente a alquilados por proyecto
// Compara, por proyecto, las horas y el volumen de los equipos PROPIOS y ALQUILADOS (enfoque híbrido); $addToSet cuenta las unidades distintas.
printjson(db.partes_diarios.aggregate([
  {
    "$group": {
      "_id": {"proyecto": "$proyecto.nombre", "tenencia": "$equipo.tenencia"},
      "equipos": {"$addToSet": "$equipo.id_maquinaria"},
      "horas": {"$sum": "$horas_trabajadas"},
      "volumen_m3": {"$sum": "$volumen_m3"}
    }
  },
  {
    "$project": {
      "_id": 0,
      "proyecto": "$_id.proyecto",
      "tenencia": "$_id.tenencia",
      "equipos": {"$size": "$equipos"},
      "horas": {"$round": ["$horas", 1]},
      "volumen_m3": {"$round": ["$volumen_m3", 2]}
    }
  },
  {"$sort": {"proyecto": 1, "tenencia": 1}}
]).toArray());

// ---------------- Fabrizio Palermo Zamata Farfán ----------------
// M11. Consumo real frente a la ficha técnica ($lookup)
// Une los partes con la ficha del catálogo ($lookup) y lista los modelos cuyo consumo real promedio supera en más de 5 % lo declarado por el fabricante.
printjson(db.partes_diarios.aggregate([
  {"$match": {"horas_trabajadas": {"$gt": 0}}},
  {
    "$group": {
      "_id": "$equipo.id_modelo",
      "galones": {"$sum": "$combustible.galones"},
      "horas": {"$sum": "$horas_trabajadas"}
    }
  },
  {
    "$lookup": {
      "from": "catalogo_modelos",
      "localField": "_id",
      "foreignField": "_id",
      "as": "ficha"
    }
  },
  {"$unwind": "$ficha"},
  {
    "$project": {
      "modelo": {
        "$concat": ["$ficha.fabricante.nombre", " ", "$ficha.nombre_modelo"]
      },
      "consumo_real": {"$round": [{"$divide": ["$galones", "$horas"]}, 2]},
      "consumo_ficha": "$ficha.especificaciones.consumo_gal_h"
    }
  },
  {
    "$match": {
      "$expr": {"$gt": ["$consumo_real", {"$multiply": ["$consumo_ficha", 1.05]}]}
    }
  },
  {"$sort": {"consumo_real": -1}}
]).toArray());

// M12. Últimos partes con mayor tiempo inactivo
// Lista los cinco partes de la última semana con más horas inactivas, con rango de fechas, orden y límite.
printjson(db.partes_diarios.find({
  "fecha": {
    "$gte": ISODate("2026-11-18T00:00:00Z"),
    "$lte": ISODate("2026-11-24T00:00:00Z")
  },
  "horas_inactivas": {"$gt": 0}
}, {
  "_id": 0,
  "fecha": 1,
  "proyecto.nombre": 1,
  "equipo.modelo": 1,
  "horas_trabajadas": 1,
  "horas_inactivas": 1
}).sort({"horas_inactivas": -1, "fecha": -1}).limit(5).toArray());
