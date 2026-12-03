// =====================================================================
// MachineSelect - Script 05: creación y carga de la base de datos MongoDB
// Ejecutar en mongosh:  mongosh "mongodb://localhost:27017" 05_mongodb_creacion_carga.js
// =====================================================================
db = db.getSiblingDB("machineselect");

// Se eliminan las colecciones si ya existen para poder volver a ejecutar el script
["catalogo_modelos", "partes_diarios", "evaluaciones"].forEach(c => db.getCollection(c).drop());

// ---------- Colección catalogo_modelos con validación de esquema ----------
db.createCollection("catalogo_modelos", {
  validator: { $jsonSchema: {
  "bsonType": "object",
  "title": "Ficha técnica de un modelo de maquinaria",
  "required": [
    "_id",
    "fabricante",
    "tipo",
    "nombre_modelo",
    "combustible",
    "especificaciones",
    "rendimiento_terreno"
  ],
  "properties": {
    "_id": {
      "bsonType": "string",
      "description": "Código del modelo: marca-modelo",
      "pattern": "^[A-Z]{3}-[A-Z0-9]+$"
    },
    "id_modelo_sql": {
      "bsonType": "int",
      "minimum": 1,
      "description": "Id del modelo en SQL Server"
    },
    "fabricante": {
      "bsonType": "object",
      "required": [
        "nombre"
      ],
      "properties": {
        "nombre": {
          "bsonType": "string"
        },
        "pais": {
          "bsonType": "string"
        }
      }
    },
    "tipo": {
      "enum": [
        "EXCAVADORA",
        "TRACTOR_ORUGAS",
        "CARGADOR_FRONTAL",
        "VOLQUETE",
        "CAMION_MINERO",
        "MOTONIVELADORA",
        "RODILLO"
      ],
      "description": "Tipo de maquinaria"
    },
    "nombre_modelo": {
      "bsonType": "string",
      "minLength": 1,
      "maxLength": 60
    },
    "combustible": {
      "enum": [
        "DIESEL",
        "GASOLINA",
        "ELECTRICO"
      ]
    },
    "especificaciones": {
      "bsonType": "object",
      "required": [
        "peso_operativo_t",
        "potencia_hp",
        "consumo_gal_h"
      ],
      "description": "Campos comunes obligatorios; los demás dependen del tipo de equipo",
      "properties": {
        "peso_operativo_t": {
          "bsonType": [
            "double",
            "int",
            "decimal"
          ],
          "minimum": 0.5,
          "maximum": 500
        },
        "potencia_hp": {
          "bsonType": [
            "double",
            "int",
            "decimal"
          ],
          "minimum": 10,
          "maximum": 5000
        },
        "consumo_gal_h": {
          "bsonType": [
            "double",
            "int",
            "decimal"
          ],
          "minimum": 0,
          "maximum": 100
        },
        "capacidad_cucharon_m3": {
          "bsonType": [
            "double",
            "int",
            "decimal"
          ],
          "minimum": 0.1,
          "maximum": 50
        },
        "capacidad_carga_t": {
          "bsonType": [
            "double",
            "int",
            "decimal"
          ],
          "minimum": 1,
          "maximum": 400
        },
        "ancho_hoja_m": {
          "bsonType": [
            "double",
            "int",
            "decimal"
          ],
          "minimum": 1,
          "maximum": 10
        },
        "ancho_tambor_m": {
          "bsonType": [
            "double",
            "int",
            "decimal"
          ],
          "minimum": 0.5,
          "maximum": 5
        }
      }
    },
    "altitud": {
      "bsonType": "object",
      "properties": {
        "referencia_msnm": {
          "bsonType": [
            "int",
            "null"
          ],
          "minimum": 0,
          "maximum": 6000
        },
        "perdida_pct_1000m": {
          "bsonType": [
            "double",
            "int",
            "null"
          ],
          "minimum": 0,
          "maximum": 30
        }
      }
    },
    "intervalo_mantenimiento_h": {
      "bsonType": "int",
      "minimum": 50,
      "maximum": 5000
    },
    "rendimiento_terreno": {
      "bsonType": "array",
      "minItems": 1,
      "items": {
        "bsonType": "object",
        "required": [
          "terreno",
          "rendimiento_m3_h",
          "recomendado"
        ],
        "properties": {
          "terreno": {
            "enum": [
              "ROCA_FRAGMENTADA",
              "ROCA_SUELTA",
              "MATERIAL_GRANULAR",
              "ARCILLA",
              "TIERRA_COMUN"
            ]
          },
          "rendimiento_m3_h": {
            "bsonType": [
              "double",
              "int",
              "decimal"
            ],
            "minimum": 0.1,
            "maximum": 2000
          },
          "recomendado": {
            "bsonType": "bool"
          }
        }
      }
    },
    "actualizado_en": {
      "bsonType": "date"
    }
  }
} },
  validationLevel: "strict",
  validationAction: "error"
});

// ---------- Colección partes_diarios con validación de esquema ----------
db.createCollection("partes_diarios", {
  validator: { $jsonSchema: {
  "bsonType": "object",
  "title": "Parte diario de un equipo en obra",
  "required": [
    "id_parte_sql",
    "fecha",
    "proyecto",
    "equipo",
    "operador",
    "horometro",
    "horas_trabajadas",
    "horas_inactivas",
    "incidencias"
  ],
  "properties": {
    "id_parte_sql": {
      "bsonType": "int",
      "minimum": 1
    },
    "fecha": {
      "bsonType": "date"
    },
    "proyecto": {
      "bsonType": "object",
      "required": [
        "id_proyecto",
        "nombre"
      ],
      "properties": {
        "id_proyecto": {
          "bsonType": "int"
        },
        "nombre": {
          "bsonType": "string"
        },
        "empresa": {
          "bsonType": "string"
        }
      }
    },
    "equipo": {
      "bsonType": "object",
      "required": [
        "id_maquinaria",
        "id_modelo",
        "tipo",
        "tenencia"
      ],
      "properties": {
        "id_maquinaria": {
          "bsonType": "int"
        },
        "id_modelo": {
          "bsonType": "string",
          "pattern": "^[A-Z]{3}-[A-Z0-9]+$"
        },
        "modelo": {
          "bsonType": "string"
        },
        "tipo": {
          "enum": [
            "EXCAVADORA",
            "TRACTOR_ORUGAS",
            "CARGADOR_FRONTAL",
            "VOLQUETE",
            "CAMION_MINERO",
            "MOTONIVELADORA",
            "RODILLO"
          ]
        },
        "serie": {
          "bsonType": "string"
        },
        "placa": {
          "bsonType": "string",
          "pattern": "^[A-Z0-9]{3}-[0-9]{3}$"
        },
        "tenencia": {
          "enum": [
            "PROPIA",
            "ALQUILADA"
          ]
        },
        "propietario": {
          "bsonType": "string"
        }
      }
    },
    "operador": {
      "bsonType": "object",
      "required": [
        "id_operador",
        "nombre"
      ],
      "properties": {
        "id_operador": {
          "bsonType": "int"
        },
        "nombre": {
          "bsonType": "string"
        }
      }
    },
    "horometro": {
      "bsonType": "object",
      "required": [
        "inicio",
        "fin"
      ],
      "properties": {
        "inicio": {
          "bsonType": [
            "double",
            "int",
            "decimal"
          ],
          "minimum": 0
        },
        "fin": {
          "bsonType": [
            "double",
            "int",
            "decimal"
          ],
          "minimum": 0
        }
      }
    },
    "horas_trabajadas": {
      "bsonType": [
        "double",
        "int",
        "decimal"
      ],
      "minimum": 0,
      "maximum": 24,
      "description": "Calculado al registrar: fin - inicio"
    },
    "horas_inactivas": {
      "bsonType": [
        "double",
        "int",
        "decimal"
      ],
      "minimum": 0,
      "maximum": 24
    },
    "volumen_m3": {
      "bsonType": [
        "double",
        "int",
        "decimal"
      ],
      "minimum": 0
    },
    "combustible": {
      "bsonType": "object",
      "properties": {
        "galones": {
          "bsonType": [
            "double",
            "int",
            "decimal"
          ],
          "minimum": 0,
          "maximum": 2000
        },
        "precio_galon": {
          "bsonType": [
            "double",
            "int",
            "decimal"
          ],
          "minimum": 0,
          "maximum": 100
        }
      }
    },
    "incidencias": {
      "bsonType": "array",
      "items": {
        "bsonType": "object",
        "required": [
          "tipo",
          "horas_perdidas"
        ],
        "properties": {
          "tipo": {
            "enum": [
              "FALLA_MECANICA",
              "FALTA_DOCUMENTOS",
              "CLIMA",
              "BLOQUEO_VIA",
              "OTRO"
            ]
          },
          "descripcion": {
            "bsonType": "string",
            "maxLength": 500
          },
          "horas_perdidas": {
            "bsonType": [
              "double",
              "int",
              "decimal"
            ],
            "minimum": 0,
            "maximum": 24
          },
          "costo_estimado": {
            "bsonType": [
              "double",
              "int",
              "decimal"
            ],
            "minimum": 0
          }
        }
      }
    },
    "validado_por": {
      "bsonType": "string"
    }
  }
} },
  validationLevel: "strict",
  validationAction: "error"
});

// ---------- Colección evaluaciones con validación de esquema ----------
db.createCollection("evaluaciones", {
  validator: { $jsonSchema: {
  "bsonType": "object",
  "title": "Resultado de una evaluación de maquinaria",
  "required": [
    "id_evaluacion_sql",
    "fecha",
    "estado",
    "proyecto",
    "actividad",
    "criterios",
    "ranking_top",
    "modelo_seleccionado"
  ],
  "properties": {
    "id_evaluacion_sql": {
      "bsonType": "int",
      "minimum": 1
    },
    "fecha": {
      "bsonType": "date"
    },
    "estado": {
      "enum": [
        "BORRADOR",
        "COMPLETADA",
        "APROBADA"
      ]
    },
    "proyecto": {
      "bsonType": "object",
      "required": [
        "id_proyecto",
        "nombre"
      ],
      "properties": {
        "id_proyecto": {
          "bsonType": "int"
        },
        "nombre": {
          "bsonType": "string"
        },
        "empresa": {
          "bsonType": "string"
        }
      }
    },
    "actividad": {
      "bsonType": "object",
      "required": [
        "nombre",
        "tipo",
        "terreno",
        "volumen_m3"
      ],
      "properties": {
        "nombre": {
          "bsonType": "string"
        },
        "tipo": {
          "bsonType": "string"
        },
        "terreno": {
          "enum": [
            "ROCA_FRAGMENTADA",
            "ROCA_SUELTA",
            "MATERIAL_GRANULAR",
            "ARCILLA",
            "TIERRA_COMUN"
          ]
        },
        "volumen_m3": {
          "bsonType": [
            "double",
            "int",
            "decimal"
          ],
          "minimum": 1
        },
        "altitud_msnm": {
          "bsonType": "int"
        },
        "distancia_acarreo_km": {
          "bsonType": [
            "double",
            "int",
            "decimal"
          ],
          "minimum": 0
        }
      }
    },
    "tipo_maquinaria": {
      "enum": [
        "EXCAVADORA",
        "TRACTOR_ORUGAS",
        "CARGADOR_FRONTAL",
        "VOLQUETE",
        "CAMION_MINERO",
        "MOTONIVELADORA",
        "RODILLO"
      ]
    },
    "criterios": {
      "bsonType": "array",
      "minItems": 1,
      "items": {
        "bsonType": "object",
        "required": [
          "nombre",
          "peso",
          "sentido"
        ],
        "properties": {
          "nombre": {
            "bsonType": "string"
          },
          "peso": {
            "bsonType": [
              "double",
              "int",
              "decimal"
            ],
            "minimum": 0,
            "maximum": 100
          },
          "sentido": {
            "enum": [
              "MAX",
              "MIN"
            ]
          }
        }
      }
    },
    "ranking_top": {
      "bsonType": "array",
      "minItems": 1,
      "maxItems": 3,
      "description": "Patrón subconjunto: solo los 3 primeros puestos",
      "items": {
        "bsonType": "object",
        "required": [
          "posicion",
          "id_modelo",
          "puntaje"
        ],
        "properties": {
          "posicion": {
            "bsonType": "int",
            "minimum": 1
          },
          "id_modelo": {
            "bsonType": "string"
          },
          "modelo": {
            "bsonType": "string"
          },
          "puntaje": {
            "bsonType": [
              "double",
              "int",
              "decimal"
            ],
            "minimum": 0,
            "maximum": 100
          },
          "productividad_m3_h": {
            "bsonType": [
              "double",
              "int",
              "decimal"
            ],
            "minimum": 0
          },
          "costo_hora": {
            "bsonType": [
              "double",
              "int",
              "decimal"
            ],
            "minimum": 0
          }
        }
      }
    },
    "total_modelos_evaluados": {
      "bsonType": "int",
      "minimum": 1
    },
    "modelo_seleccionado": {
      "bsonType": "string"
    },
    "realizado_por": {
      "bsonType": "string"
    }
  }
} },
  validationLevel: "strict",
  validationAction: "error"
});

// ---------- Índices ----------
db.catalogo_modelos.createIndex({ tipo: 1, "especificaciones.consumo_gal_h": 1 });
db.partes_diarios.createIndex({ id_parte_sql: 1 }, { unique: true });
db.partes_diarios.createIndex({ "proyecto.id_proyecto": 1, fecha: 1 });
db.partes_diarios.createIndex({ "incidencias.tipo": 1 });
db.evaluaciones.createIndex({ id_evaluacion_sql: 1 }, { unique: true });

// ---------- Carga: catalogo_modelos (13 documentos) ----------
db.catalogo_modelos.insertMany([
 {
  "_id": "CAT-320GC",
  "id_modelo_sql": 1,
  "fabricante": {
   "nombre": "Caterpillar",
   "pais": "Estados Unidos"
  },
  "tipo": "EXCAVADORA",
  "nombre_modelo": "320 GC",
  "combustible": "DIESEL",
  "especificaciones": {
   "peso_operativo_t": 22.5,
   "potencia_hp": 146.0,
   "consumo_gal_h": 4.2,
   "capacidad_cucharon_m3": 1.19
  },
  "altitud": {
   "referencia_msnm": 3000,
   "perdida_pct_1000m": 3.0
  },
  "intervalo_mantenimiento_h": 500,
  "rendimiento_terreno": [
   {
    "terreno": "ROCA_FRAGMENTADA",
    "rendimiento_m3_h": 52.25,
    "recomendado": false
   },
   {
    "terreno": "ROCA_SUELTA",
    "rendimiento_m3_h": 66.5,
    "recomendado": true
   },
   {
    "terreno": "MATERIAL_GRANULAR",
    "rendimiento_m3_h": 95.0,
    "recomendado": true
   },
   {
    "terreno": "ARCILLA",
    "rendimiento_m3_h": 76.0,
    "recomendado": true
   },
   {
    "terreno": "TIERRA_COMUN",
    "rendimiento_m3_h": 87.4,
    "recomendado": true
   }
  ],
  "actualizado_en": ISODate("2026-11-01T00:00:00Z")
 },
 {
  "_id": "KOM-PC2008",
  "id_modelo_sql": 2,
  "fabricante": {
   "nombre": "Komatsu",
   "pais": "Japón"
  },
  "tipo": "EXCAVADORA",
  "nombre_modelo": "PC200-8",
  "combustible": "DIESEL",
  "especificaciones": {
   "peso_operativo_t": 20.0,
   "potencia_hp": 148.0,
   "consumo_gal_h": 4.0,
   "capacidad_cucharon_m3": 1.0
  },
  "altitud": {
   "referencia_msnm": 2300,
   "perdida_pct_1000m": 3.0
  },
  "intervalo_mantenimiento_h": 500,
  "rendimiento_terreno": [
   {
    "terreno": "ROCA_FRAGMENTADA",
    "rendimiento_m3_h": 48.4,
    "recomendado": false
   },
   {
    "terreno": "ROCA_SUELTA",
    "rendimiento_m3_h": 61.6,
    "recomendado": true
   },
   {
    "terreno": "MATERIAL_GRANULAR",
    "rendimiento_m3_h": 88.0,
    "recomendado": true
   },
   {
    "terreno": "ARCILLA",
    "rendimiento_m3_h": 70.4,
    "recomendado": true
   },
   {
    "terreno": "TIERRA_COMUN",
    "rendimiento_m3_h": 80.96,
    "recomendado": true
   }
  ],
  "actualizado_en": ISODate("2026-11-01T00:00:00Z")
 },
 {
  "_id": "HYU-HX220L",
  "id_modelo_sql": 3,
  "fabricante": {
   "nombre": "Hyundai",
   "pais": "Corea del Sur"
  },
  "tipo": "EXCAVADORA",
  "nombre_modelo": "HX220L",
  "combustible": "DIESEL",
  "especificaciones": {
   "peso_operativo_t": 22.0,
   "potencia_hp": 172.0,
   "consumo_gal_h": 4.3,
   "capacidad_cucharon_m3": 1.07
  },
  "altitud": {
   "referencia_msnm": 2300,
   "perdida_pct_1000m": 3.5
  },
  "intervalo_mantenimiento_h": 500,
  "rendimiento_terreno": [
   {
    "terreno": "ROCA_FRAGMENTADA",
    "rendimiento_m3_h": 50.6,
    "recomendado": false
   },
   {
    "terreno": "ROCA_SUELTA",
    "rendimiento_m3_h": 64.4,
    "recomendado": true
   },
   {
    "terreno": "MATERIAL_GRANULAR",
    "rendimiento_m3_h": 92.0,
    "recomendado": true
   },
   {
    "terreno": "ARCILLA",
    "rendimiento_m3_h": 73.6,
    "recomendado": true
   },
   {
    "terreno": "TIERRA_COMUN",
    "rendimiento_m3_h": 84.64,
    "recomendado": true
   }
  ],
  "actualizado_en": ISODate("2026-11-01T00:00:00Z")
 },
 {
  "_id": "CAT-336",
  "id_modelo_sql": 4,
  "fabricante": {
   "nombre": "Caterpillar",
   "pais": "Estados Unidos"
  },
  "tipo": "EXCAVADORA",
  "nombre_modelo": "336",
  "combustible": "DIESEL",
  "especificaciones": {
   "peso_operativo_t": 36.5,
   "potencia_hp": 311.0,
   "consumo_gal_h": 7.6,
   "capacidad_cucharon_m3": 2.0
  },
  "altitud": {
   "referencia_msnm": 3000,
   "perdida_pct_1000m": 3.0
  },
  "intervalo_mantenimiento_h": 500,
  "rendimiento_terreno": [
   {
    "terreno": "ROCA_FRAGMENTADA",
    "rendimiento_m3_h": 104.5,
    "recomendado": true
   },
   {
    "terreno": "ROCA_SUELTA",
    "rendimiento_m3_h": 133.0,
    "recomendado": true
   },
   {
    "terreno": "MATERIAL_GRANULAR",
    "rendimiento_m3_h": 190.0,
    "recomendado": true
   },
   {
    "terreno": "ARCILLA",
    "rendimiento_m3_h": 152.0,
    "recomendado": true
   },
   {
    "terreno": "TIERRA_COMUN",
    "rendimiento_m3_h": 174.8,
    "recomendado": true
   }
  ],
  "actualizado_en": ISODate("2026-11-01T00:00:00Z")
 },
 {
  "_id": "CAT-D6",
  "id_modelo_sql": 5,
  "fabricante": {
   "nombre": "Caterpillar",
   "pais": "Estados Unidos"
  },
  "tipo": "TRACTOR_ORUGAS",
  "nombre_modelo": "D6",
  "combustible": "DIESEL",
  "especificaciones": {
   "peso_operativo_t": 23.0,
   "potencia_hp": 215.0,
   "consumo_gal_h": 6.5,
   "ancho_hoja_m": 3.4
  },
  "altitud": {
   "referencia_msnm": 3000,
   "perdida_pct_1000m": 2.5
  },
  "intervalo_mantenimiento_h": 500,
  "rendimiento_terreno": [
   {
    "terreno": "ROCA_FRAGMENTADA",
    "rendimiento_m3_h": 80.0,
    "recomendado": false
   },
   {
    "terreno": "ROCA_SUELTA",
    "rendimiento_m3_h": 112.0,
    "recomendado": true
   },
   {
    "terreno": "ARCILLA",
    "rendimiento_m3_h": 128.0,
    "recomendado": true
   },
   {
    "terreno": "TIERRA_COMUN",
    "rendimiento_m3_h": 152.0,
    "recomendado": true
   }
  ],
  "actualizado_en": ISODate("2026-11-01T00:00:00Z")
 },
 {
  "_id": "KOM-D155AX8",
  "id_modelo_sql": 6,
  "fabricante": {
   "nombre": "Komatsu",
   "pais": "Japón"
  },
  "tipo": "TRACTOR_ORUGAS",
  "nombre_modelo": "D155AX-8",
  "combustible": "DIESEL",
  "especificaciones": {
   "peso_operativo_t": 41.0,
   "potencia_hp": 354.0,
   "consumo_gal_h": 10.5,
   "ancho_hoja_m": 4.2
  },
  "altitud": {
   "referencia_msnm": 2300,
   "perdida_pct_1000m": 3.0
  },
  "intervalo_mantenimiento_h": 500,
  "rendimiento_terreno": [
   {
    "terreno": "ROCA_FRAGMENTADA",
    "rendimiento_m3_h": 130.0,
    "recomendado": true
   },
   {
    "terreno": "ROCA_SUELTA",
    "rendimiento_m3_h": 182.0,
    "recomendado": true
   },
   {
    "terreno": "ARCILLA",
    "rendimiento_m3_h": 208.0,
    "recomendado": true
   },
   {
    "terreno": "TIERRA_COMUN",
    "rendimiento_m3_h": 247.0,
    "recomendado": true
   }
  ],
  "actualizado_en": ISODate("2026-11-01T00:00:00Z")
 },
 {
  "_id": "CAT-950GC",
  "id_modelo_sql": 7,
  "fabricante": {
   "nombre": "Caterpillar",
   "pais": "Estados Unidos"
  },
  "tipo": "CARGADOR_FRONTAL",
  "nombre_modelo": "950 GC",
  "combustible": "DIESEL",
  "especificaciones": {
   "peso_operativo_t": 18.7,
   "potencia_hp": 225.0,
   "consumo_gal_h": 4.8,
   "capacidad_cucharon_m3": 3.1
  },
  "altitud": {
   "referencia_msnm": 3000,
   "perdida_pct_1000m": 3.0
  },
  "intervalo_mantenimiento_h": 500,
  "rendimiento_terreno": [
   {
    "terreno": "ROCA_FRAGMENTADA",
    "rendimiento_m3_h": 90.0,
    "recomendado": false
   },
   {
    "terreno": "MATERIAL_GRANULAR",
    "rendimiento_m3_h": 150.0,
    "recomendado": true
   },
   {
    "terreno": "TIERRA_COMUN",
    "rendimiento_m3_h": 142.5,
    "recomendado": true
   }
  ],
  "actualizado_en": ISODate("2026-11-01T00:00:00Z")
 },
 {
  "_id": "VOL-L120H",
  "id_modelo_sql": 8,
  "fabricante": {
   "nombre": "Volvo",
   "pais": "Suecia"
  },
  "tipo": "CARGADOR_FRONTAL",
  "nombre_modelo": "L120H",
  "combustible": "DIESEL",
  "especificaciones": {
   "peso_operativo_t": 20.0,
   "potencia_hp": 272.0,
   "consumo_gal_h": 5.0,
   "capacidad_cucharon_m3": 3.4
  },
  "altitud": {
   "referencia_msnm": 2500,
   "perdida_pct_1000m": 3.0
  },
  "intervalo_mantenimiento_h": 500,
  "rendimiento_terreno": [
   {
    "terreno": "ROCA_FRAGMENTADA",
    "rendimiento_m3_h": 105.0,
    "recomendado": false
   },
   {
    "terreno": "MATERIAL_GRANULAR",
    "rendimiento_m3_h": 175.0,
    "recomendado": true
   },
   {
    "terreno": "TIERRA_COMUN",
    "rendimiento_m3_h": 166.25,
    "recomendado": true
   }
  ],
  "actualizado_en": ISODate("2026-11-01T00:00:00Z")
 },
 {
  "_id": "KOM-WA4708",
  "id_modelo_sql": 9,
  "fabricante": {
   "nombre": "Komatsu",
   "pais": "Japón"
  },
  "tipo": "CARGADOR_FRONTAL",
  "nombre_modelo": "WA470-8",
  "combustible": "DIESEL",
  "especificaciones": {
   "peso_operativo_t": 24.0,
   "potencia_hp": 272.0,
   "consumo_gal_h": 6.0,
   "capacidad_cucharon_m3": 4.2
  },
  "altitud": {
   "referencia_msnm": 2300,
   "perdida_pct_1000m": 3.0
  },
  "intervalo_mantenimiento_h": 500,
  "rendimiento_terreno": [
   {
    "terreno": "ROCA_FRAGMENTADA",
    "rendimiento_m3_h": 132.0,
    "recomendado": true
   },
   {
    "terreno": "MATERIAL_GRANULAR",
    "rendimiento_m3_h": 220.0,
    "recomendado": true
   },
   {
    "terreno": "TIERRA_COMUN",
    "rendimiento_m3_h": 209.0,
    "recomendado": true
   }
  ],
  "actualizado_en": ISODate("2026-11-01T00:00:00Z")
 },
 {
  "_id": "VOL-FMX4406X4",
  "id_modelo_sql": 10,
  "fabricante": {
   "nombre": "Volvo",
   "pais": "Suecia"
  },
  "tipo": "VOLQUETE",
  "nombre_modelo": "FMX 440 6x4",
  "combustible": "DIESEL",
  "especificaciones": {
   "peso_operativo_t": 13.5,
   "potencia_hp": 440.0,
   "consumo_gal_h": 5.5,
   "capacidad_carga_t": 25.0
  },
  "altitud": {
   "referencia_msnm": 2000,
   "perdida_pct_1000m": 4.0
  },
  "intervalo_mantenimiento_h": 400,
  "rendimiento_terreno": [
   {
    "terreno": "ROCA_FRAGMENTADA",
    "rendimiento_m3_h": 35.7,
    "recomendado": true
   },
   {
    "terreno": "MATERIAL_GRANULAR",
    "rendimiento_m3_h": 42.0,
    "recomendado": true
   },
   {
    "terreno": "TIERRA_COMUN",
    "rendimiento_m3_h": 39.9,
    "recomendado": true
   }
  ],
  "actualizado_en": ISODate("2026-11-01T00:00:00Z")
 },
 {
  "_id": "CAT-777G",
  "id_modelo_sql": 11,
  "fabricante": {
   "nombre": "Caterpillar",
   "pais": "Estados Unidos"
  },
  "tipo": "CAMION_MINERO",
  "nombre_modelo": "777G",
  "combustible": "DIESEL",
  "especificaciones": {
   "peso_operativo_t": 67.0,
   "potencia_hp": 1025.0,
   "consumo_gal_h": 22.0,
   "capacidad_carga_t": 90.0
  },
  "altitud": {
   "referencia_msnm": 3000,
   "perdida_pct_1000m": 2.5
  },
  "intervalo_mantenimiento_h": 500,
  "rendimiento_terreno": [
   {
    "terreno": "ROCA_FRAGMENTADA",
    "rendimiento_m3_h": 210.0,
    "recomendado": true
   },
   {
    "terreno": "TIERRA_COMUN",
    "rendimiento_m3_h": 189.0,
    "recomendado": true
   }
  ],
  "actualizado_en": ISODate("2026-11-01T00:00:00Z")
 },
 {
  "_id": "JOH-670G",
  "id_modelo_sql": 12,
  "fabricante": {
   "nombre": "John Deere",
   "pais": "Estados Unidos"
  },
  "tipo": "MOTONIVELADORA",
  "nombre_modelo": "670G",
  "combustible": "DIESEL",
  "especificaciones": {
   "peso_operativo_t": 17.0,
   "potencia_hp": 215.0,
   "consumo_gal_h": 4.0,
   "ancho_hoja_m": 4.3
  },
  "altitud": {
   "referencia_msnm": 3000,
   "perdida_pct_1000m": 3.0
  },
  "intervalo_mantenimiento_h": 500,
  "rendimiento_terreno": [
   {
    "terreno": "MATERIAL_GRANULAR",
    "rendimiento_m3_h": 120,
    "recomendado": true
   },
   {
    "terreno": "TIERRA_COMUN",
    "rendimiento_m3_h": 110,
    "recomendado": true
   }
  ],
  "actualizado_en": ISODate("2026-11-01T00:00:00Z")
 },
 {
  "_id": "CAT-CS56B",
  "id_modelo_sql": 13,
  "fabricante": {
   "nombre": "Caterpillar",
   "pais": "Estados Unidos"
  },
  "tipo": "RODILLO",
  "nombre_modelo": "CS56B",
  "combustible": "DIESEL",
  "especificaciones": {
   "peso_operativo_t": 11.6,
   "potencia_hp": 156.0,
   "consumo_gal_h": 3.0,
   "ancho_tambor_m": 2.13
  },
  "altitud": {
   "referencia_msnm": 3000,
   "perdida_pct_1000m": 3.0
  },
  "intervalo_mantenimiento_h": 500,
  "rendimiento_terreno": [
   {
    "terreno": "MATERIAL_GRANULAR",
    "rendimiento_m3_h": 140,
    "recomendado": true
   },
   {
    "terreno": "TIERRA_COMUN",
    "rendimiento_m3_h": 125,
    "recomendado": true
   }
  ],
  "actualizado_en": ISODate("2026-11-01T00:00:00Z")
 }
]);

// ---------- Carga: partes_diarios (278 documentos) ----------
db.partes_diarios.insertMany([
 {
  "id_parte_sql": 1,
  "fecha": ISODate("2026-10-26T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 1,
   "nombre": "Mejoramiento vía Cusco–Huancarani",
   "empresa": "Constructora Andina Vial S.A.C."
  },
  "equipo": {
   "id_maquinaria": 1,
   "id_modelo": "CAT-D6",
   "modelo": "Caterpillar D6",
   "tipo": "TRACTOR_ORUGAS",
   "serie": "CAT0D6XJ01234",
   "tenencia": "PROPIA",
   "propietario": "Constructora Andina Vial S.A.C."
  },
  "operador": {
   "id_operador": 1,
   "nombre": "Julio Ccahuana Puma"
  },
  "horometro": {
   "inicio": 8354.0,
   "fin": 8364.0
  },
  "horas_trabajadas": 10.0,
  "horas_inactivas": 0.0,
  "combustible": {
   "galones": 65.5,
   "precio_galon": 16.8
  },
  "incidencias": [],
  "validado_por": "Luis Huallpa Sutta",
  "volumen_m3": 930.51
 },
 {
  "id_parte_sql": 2,
  "fecha": ISODate("2026-10-27T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 1,
   "nombre": "Mejoramiento vía Cusco–Huancarani",
   "empresa": "Constructora Andina Vial S.A.C."
  },
  "equipo": {
   "id_maquinaria": 1,
   "id_modelo": "CAT-D6",
   "modelo": "Caterpillar D6",
   "tipo": "TRACTOR_ORUGAS",
   "serie": "CAT0D6XJ01234",
   "tenencia": "PROPIA",
   "propietario": "Constructora Andina Vial S.A.C."
  },
  "operador": {
   "id_operador": 1,
   "nombre": "Julio Ccahuana Puma"
  },
  "horometro": {
   "inicio": 8364.0,
   "fin": 8371.9
  },
  "horas_trabajadas": 7.9,
  "horas_inactivas": 1.5,
  "combustible": {
   "galones": 60.57,
   "precio_galon": 16.8
  },
  "incidencias": [],
  "validado_por": "Luis Huallpa Sutta",
  "volumen_m3": 638.27
 },
 {
  "id_parte_sql": 3,
  "fecha": ISODate("2026-10-28T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 1,
   "nombre": "Mejoramiento vía Cusco–Huancarani",
   "empresa": "Constructora Andina Vial S.A.C."
  },
  "equipo": {
   "id_maquinaria": 1,
   "id_modelo": "CAT-D6",
   "modelo": "Caterpillar D6",
   "tipo": "TRACTOR_ORUGAS",
   "serie": "CAT0D6XJ01234",
   "tenencia": "PROPIA",
   "propietario": "Constructora Andina Vial S.A.C."
  },
  "operador": {
   "id_operador": 1,
   "nombre": "Julio Ccahuana Puma"
  },
  "horometro": {
   "inicio": 8371.9,
   "fin": 8381.6
  },
  "horas_trabajadas": 9.7,
  "horas_inactivas": 0.0,
  "combustible": {
   "galones": 69.28,
   "precio_galon": 16.8
  },
  "incidencias": [],
  "validado_por": "Luis Huallpa Sutta",
  "volumen_m3": 813.81
 },
 {
  "id_parte_sql": 4,
  "fecha": ISODate("2026-10-29T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 1,
   "nombre": "Mejoramiento vía Cusco–Huancarani",
   "empresa": "Constructora Andina Vial S.A.C."
  },
  "equipo": {
   "id_maquinaria": 1,
   "id_modelo": "CAT-D6",
   "modelo": "Caterpillar D6",
   "tipo": "TRACTOR_ORUGAS",
   "serie": "CAT0D6XJ01234",
   "tenencia": "PROPIA",
   "propietario": "Constructora Andina Vial S.A.C."
  },
  "operador": {
   "id_operador": 1,
   "nombre": "Julio Ccahuana Puma"
  },
  "horometro": {
   "inicio": 8381.6,
   "fin": 8390.8
  },
  "horas_trabajadas": 9.2,
  "horas_inactivas": 0.5,
  "combustible": {
   "galones": 67.88,
   "precio_galon": 16.8
  },
  "incidencias": [],
  "validado_por": "Luis Huallpa Sutta",
  "volumen_m3": 801.22
 },
 {
  "id_parte_sql": 5,
  "fecha": ISODate("2026-10-30T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 1,
   "nombre": "Mejoramiento vía Cusco–Huancarani",
   "empresa": "Constructora Andina Vial S.A.C."
  },
  "equipo": {
   "id_maquinaria": 1,
   "id_modelo": "CAT-D6",
   "modelo": "Caterpillar D6",
   "tipo": "TRACTOR_ORUGAS",
   "serie": "CAT0D6XJ01234",
   "tenencia": "PROPIA",
   "propietario": "Constructora Andina Vial S.A.C."
  },
  "operador": {
   "id_operador": 1,
   "nombre": "Julio Ccahuana Puma"
  },
  "horometro": {
   "inicio": 8390.8,
   "fin": 8399.0
  },
  "horas_trabajadas": 8.2,
  "horas_inactivas": 1.5,
  "combustible": {
   "galones": 53.12,
   "precio_galon": 16.8
  },
  "incidencias": [],
  "validado_por": "Luis Huallpa Sutta",
  "volumen_m3": 662.49
 },
 {
  "id_parte_sql": 6,
  "fecha": ISODate("2026-10-31T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 1,
   "nombre": "Mejoramiento vía Cusco–Huancarani",
   "empresa": "Constructora Andina Vial S.A.C."
  },
  "equipo": {
   "id_maquinaria": 1,
   "id_modelo": "CAT-D6",
   "modelo": "Caterpillar D6",
   "tipo": "TRACTOR_ORUGAS",
   "serie": "CAT0D6XJ01234",
   "tenencia": "PROPIA",
   "propietario": "Constructora Andina Vial S.A.C."
  },
  "operador": {
   "id_operador": 1,
   "nombre": "Julio Ccahuana Puma"
  },
  "horometro": {
   "inicio": 8399.0,
   "fin": 8406.5
  },
  "horas_trabajadas": 7.5,
  "horas_inactivas": 2.0,
  "combustible": {
   "galones": 46.42,
   "precio_galon": 16.8
  },
  "incidencias": [],
  "validado_por": "Luis Huallpa Sutta",
  "volumen_m3": 674.45
 },
 {
  "id_parte_sql": 7,
  "fecha": ISODate("2026-11-02T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 1,
   "nombre": "Mejoramiento vía Cusco–Huancarani",
   "empresa": "Constructora Andina Vial S.A.C."
  },
  "equipo": {
   "id_maquinaria": 1,
   "id_modelo": "CAT-D6",
   "modelo": "Caterpillar D6",
   "tipo": "TRACTOR_ORUGAS",
   "serie": "CAT0D6XJ01234",
   "tenencia": "PROPIA",
   "propietario": "Constructora Andina Vial S.A.C."
  },
  "operador": {
   "id_operador": 1,
   "nombre": "Julio Ccahuana Puma"
  },
  "horometro": {
   "inicio": 8406.5,
   "fin": 8412.4
  },
  "horas_trabajadas": 5.9,
  "horas_inactivas": 4.0,
  "combustible": {
   "galones": 44.21,
   "precio_galon": 16.8
  },
  "incidencias": [
   {
    "tipo": "CLIMA",
    "descripcion": "Lluvia intensa; se suspendió el trabajo por seguridad.",
    "horas_perdidas": 3.0,
    "costo_estimado": 867.6
   }
  ],
  "validado_por": "Luis Huallpa Sutta",
  "volumen_m3": 445.06
 },
 {
  "id_parte_sql": 8,
  "fecha": ISODate("2026-11-03T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 1,
   "nombre": "Mejoramiento vía Cusco–Huancarani",
   "empresa": "Constructora Andina Vial S.A.C."
  },
  "equipo": {
   "id_maquinaria": 1,
   "id_modelo": "CAT-D6",
   "modelo": "Caterpillar D6",
   "tipo": "TRACTOR_ORUGAS",
   "serie": "CAT0D6XJ01234",
   "tenencia": "PROPIA",
   "propietario": "Constructora Andina Vial S.A.C."
  },
  "operador": {
   "id_operador": 1,
   "nombre": "Julio Ccahuana Puma"
  },
  "horometro": {
   "inicio": 8412.4,
   "fin": 8417.7
  },
  "horas_trabajadas": 5.3,
  "horas_inactivas": 4.5,
  "combustible": {
   "galones": 39.09,
   "precio_galon": 16.8
  },
  "incidencias": [
   {
    "tipo": "FALLA_MECANICA",
    "descripcion": "Falla en el sistema hidráulico; se esperó al mecánico.",
    "horas_perdidas": 4.0,
    "costo_estimado": 1156.8
   }
  ],
  "validado_por": "Luis Huallpa Sutta",
  "volumen_m3": 491.12
 },
 {
  "id_parte_sql": 9,
  "fecha": ISODate("2026-11-04T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 1,
   "nombre": "Mejoramiento vía Cusco–Huancarani",
   "empresa": "Constructora Andina Vial S.A.C."
  },
  "equipo": {
   "id_maquinaria": 1,
   "id_modelo": "CAT-D6",
   "modelo": "Caterpillar D6",
   "tipo": "TRACTOR_ORUGAS",
   "serie": "CAT0D6XJ01234",
   "tenencia": "PROPIA",
   "propietario": "Constructora Andina Vial S.A.C."
  },
  "operador": {
   "id_operador": 1,
   "nombre": "Julio Ccahuana Puma"
  },
  "horometro": {
   "inicio": 8417.7,
   "fin": 8427.1
  },
  "horas_trabajadas": 9.4,
  "horas_inactivas": 0.0,
  "combustible": {
   "galones": 63.1,
   "precio_galon": 16.8
  },
  "incidencias": [],
  "validado_por": "Luis Huallpa Sutta",
  "volumen_m3": 864.31
 },
 {
  "id_parte_sql": 10,
  "fecha": ISODate("2026-11-05T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 1,
   "nombre": "Mejoramiento vía Cusco–Huancarani",
   "empresa": "Constructora Andina Vial S.A.C."
  },
  "equipo": {
   "id_maquinaria": 1,
   "id_modelo": "CAT-D6",
   "modelo": "Caterpillar D6",
   "tipo": "TRACTOR_ORUGAS",
   "serie": "CAT0D6XJ01234",
   "tenencia": "PROPIA",
   "propietario": "Constructora Andina Vial S.A.C."
  },
  "operador": {
   "id_operador": 1,
   "nombre": "Julio Ccahuana Puma"
  },
  "horometro": {
   "inicio": 8427.1,
   "fin": 8437.1
  },
  "horas_trabajadas": 10.0,
  "horas_inactivas": 0.0,
  "combustible": {
   "galones": 72.11,
   "precio_galon": 16.8
  },
  "incidencias": [],
  "validado_por": "Luis Huallpa Sutta",
  "volumen_m3": 764.97
 },
 {
  "id_parte_sql": 11,
  "fecha": ISODate("2026-11-06T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 1,
   "nombre": "Mejoramiento vía Cusco–Huancarani",
   "empresa": "Constructora Andina Vial S.A.C."
  },
  "equipo": {
   "id_maquinaria": 1,
   "id_modelo": "CAT-D6",
   "modelo": "Caterpillar D6",
   "tipo": "TRACTOR_ORUGAS",
   "serie": "CAT0D6XJ01234",
   "tenencia": "PROPIA",
   "propietario": "Constructora Andina Vial S.A.C."
  },
  "operador": {
   "id_operador": 1,
   "nombre": "Julio Ccahuana Puma"
  },
  "horometro": {
   "inicio": 8437.1,
   "fin": 8445.9
  },
  "horas_trabajadas": 8.8,
  "horas_inactivas": 1.0,
  "combustible": {
   "galones": 64.43,
   "precio_galon": 16.8
  },
  "incidencias": [],
  "validado_por": "Luis Huallpa Sutta",
  "volumen_m3": 723.06
 },
 {
  "id_parte_sql": 12,
  "fecha": ISODate("2026-11-07T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 1,
   "nombre": "Mejoramiento vía Cusco–Huancarani",
   "empresa": "Constructora Andina Vial S.A.C."
  },
  "equipo": {
   "id_maquinaria": 1,
   "id_modelo": "CAT-D6",
   "modelo": "Caterpillar D6",
   "tipo": "TRACTOR_ORUGAS",
   "serie": "CAT0D6XJ01234",
   "tenencia": "PROPIA",
   "propietario": "Constructora Andina Vial S.A.C."
  },
  "operador": {
   "id_operador": 1,
   "nombre": "Julio Ccahuana Puma"
  },
  "horometro": {
   "inicio": 8445.9,
   "fin": 8455.3
  },
  "horas_trabajadas": 9.4,
  "horas_inactivas": 0.0,
  "combustible": {
   "galones": 64.15,
   "precio_galon": 16.8
  },
  "incidencias": [],
  "validado_por": "Luis Huallpa Sutta",
  "volumen_m3": 778.46
 },
 {
  "id_parte_sql": 13,
  "fecha": ISODate("2026-11-09T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 1,
   "nombre": "Mejoramiento vía Cusco–Huancarani",
   "empresa": "Constructora Andina Vial S.A.C."
  },
  "equipo": {
   "id_maquinaria": 1,
   "id_modelo": "CAT-D6",
   "modelo": "Caterpillar D6",
   "tipo": "TRACTOR_ORUGAS",
   "serie": "CAT0D6XJ01234",
   "tenencia": "PROPIA",
   "propietario": "Constructora Andina Vial S.A.C."
  },
  "operador": {
   "id_operador": 1,
   "nombre": "Julio Ccahuana Puma"
  },
  "horometro": {
   "inicio": 8455.3,
   "fin": 8461.3
  },
  "horas_trabajadas": 6.0,
  "horas_inactivas": 3.5,
  "combustible": {
   "galones": 37.35,
   "precio_galon": 16.8
  },
  "incidencias": [
   {
    "tipo": "BLOQUEO_VIA",
    "descripcion": "Bloqueo de vía de acceso por manifestación.",
    "horas_perdidas": 3.0,
    "costo_estimado": 867.6
   }
  ],
  "validado_por": "Luis Huallpa Sutta",
  "volumen_m3": 518.15
 },
 {
  "id_parte_sql": 14,
  "fecha": ISODate("2026-11-10T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 1,
   "nombre": "Mejoramiento vía Cusco–Huancarani",
   "empresa": "Constructora Andina Vial S.A.C."
  },
  "equipo": {
   "id_maquinaria": 1,
   "id_modelo": "CAT-D6",
   "modelo": "Caterpillar D6",
   "tipo": "TRACTOR_ORUGAS",
   "serie": "CAT0D6XJ01234",
   "tenencia": "PROPIA",
   "propietario": "Constructora Andina Vial S.A.C."
  },
  "operador": {
   "id_operador": 1,
   "nombre": "Julio Ccahuana Puma"
  },
  "horometro": {
   "inicio": 8461.3,
   "fin": 8469.4
  },
  "horas_trabajadas": 8.1,
  "horas_inactivas": 1.5,
  "combustible": {
   "galones": 55.56,
   "precio_galon": 16.8
  },
  "incidencias": [],
  "validado_por": "Luis Huallpa Sutta",
  "volumen_m3": 635.15
 },
 {
  "id_parte_sql": 15,
  "fecha": ISODate("2026-11-11T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 1,
   "nombre": "Mejoramiento vía Cusco–Huancarani",
   "empresa": "Constructora Andina Vial S.A.C."
  },
  "equipo": {
   "id_maquinaria": 1,
   "id_modelo": "CAT-D6",
   "modelo": "Caterpillar D6",
   "tipo": "TRACTOR_ORUGAS",
   "serie": "CAT0D6XJ01234",
   "tenencia": "PROPIA",
   "propietario": "Constructora Andina Vial S.A.C."
  },
  "operador": {
   "id_operador": 1,
   "nombre": "Julio Ccahuana Puma"
  },
  "horometro": {
   "inicio": 8469.4,
   "fin": 8479.1
  },
  "horas_trabajadas": 9.7,
  "horas_inactivas": 0.0,
  "combustible": {
   "galones": 66.26,
   "precio_galon": 16.8
  },
  "incidencias": [],
  "validado_por": "Luis Huallpa Sutta",
  "volumen_m3": 868.18
 },
 {
  "id_parte_sql": 16,
  "fecha": ISODate("2026-11-12T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 1,
   "nombre": "Mejoramiento vía Cusco–Huancarani",
   "empresa": "Constructora Andina Vial S.A.C."
  },
  "equipo": {
   "id_maquinaria": 1,
   "id_modelo": "CAT-D6",
   "modelo": "Caterpillar D6",
   "tipo": "TRACTOR_ORUGAS",
   "serie": "CAT0D6XJ01234",
   "tenencia": "PROPIA",
   "propietario": "Constructora Andina Vial S.A.C."
  },
  "operador": {
   "id_operador": 1,
   "nombre": "Julio Ccahuana Puma"
  },
  "horometro": {
   "inicio": 8479.1,
   "fin": 8488.2
  },
  "horas_trabajadas": 9.1,
  "horas_inactivas": 0.5,
  "combustible": {
   "galones": 69.28,
   "precio_galon": 16.8
  },
  "incidencias": [],
  "validado_por": "Luis Huallpa Sutta",
  "volumen_m3": 796.03
 },
 {
  "id_parte_sql": 17,
  "fecha": ISODate("2026-11-13T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 1,
   "nombre": "Mejoramiento vía Cusco–Huancarani",
   "empresa": "Constructora Andina Vial S.A.C."
  },
  "equipo": {
   "id_maquinaria": 1,
   "id_modelo": "CAT-D6",
   "modelo": "Caterpillar D6",
   "tipo": "TRACTOR_ORUGAS",
   "serie": "CAT0D6XJ01234",
   "tenencia": "PROPIA",
   "propietario": "Constructora Andina Vial S.A.C."
  },
  "operador": {
   "id_operador": 1,
   "nombre": "Julio Ccahuana Puma"
  },
  "horometro": {
   "inicio": 8488.2,
   "fin": 8495.9
  },
  "horas_trabajadas": 7.7,
  "horas_inactivas": 2.0,
  "combustible": {
   "galones": 58.16,
   "precio_galon": 16.8
  },
  "incidencias": [],
  "validado_por": "Luis Huallpa Sutta",
  "volumen_m3": 598.68
 },
 {
  "id_parte_sql": 18,
  "fecha": ISODate("2026-11-14T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 1,
   "nombre": "Mejoramiento vía Cusco–Huancarani",
   "empresa": "Constructora Andina Vial S.A.C."
  },
  "equipo": {
   "id_maquinaria": 1,
   "id_modelo": "CAT-D6",
   "modelo": "Caterpillar D6",
   "tipo": "TRACTOR_ORUGAS",
   "serie": "CAT0D6XJ01234",
   "tenencia": "PROPIA",
   "propietario": "Constructora Andina Vial S.A.C."
  },
  "operador": {
   "id_operador": 1,
   "nombre": "Julio Ccahuana Puma"
  },
  "horometro": {
   "inicio": 8495.9,
   "fin": 8505.0
  },
  "horas_trabajadas": 9.1,
  "horas_inactivas": 0.5,
  "combustible": {
   "galones": 61.98,
   "precio_galon": 16.8
  },
  "incidencias": [],
  "validado_por": "Luis Huallpa Sutta",
  "volumen_m3": 692.87
 },
 {
  "id_parte_sql": 19,
  "fecha": ISODate("2026-11-16T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 1,
   "nombre": "Mejoramiento vía Cusco–Huancarani",
   "empresa": "Constructora Andina Vial S.A.C."
  },
  "equipo": {
   "id_maquinaria": 1,
   "id_modelo": "CAT-D6",
   "modelo": "Caterpillar D6",
   "tipo": "TRACTOR_ORUGAS",
   "serie": "CAT0D6XJ01234",
   "tenencia": "PROPIA",
   "propietario": "Constructora Andina Vial S.A.C."
  },
  "operador": {
   "id_operador": 1,
   "nombre": "Julio Ccahuana Puma"
  },
  "horometro": {
   "inicio": 8505.0,
   "fin": 8513.0
  },
  "horas_trabajadas": 8.0,
  "horas_inactivas": 2.0,
  "combustible": {
   "galones": 60.64,
   "precio_galon": 16.8
  },
  "incidencias": [],
  "validado_por": "Luis Huallpa Sutta",
  "volumen_m3": 701.76
 },
 {
  "id_parte_sql": 20,
  "fecha": ISODate("2026-11-17T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 1,
   "nombre": "Mejoramiento vía Cusco–Huancarani",
   "empresa": "Constructora Andina Vial S.A.C."
  },
  "equipo": {
   "id_maquinaria": 1,
   "id_modelo": "CAT-D6",
   "modelo": "Caterpillar D6",
   "tipo": "TRACTOR_ORUGAS",
   "serie": "CAT0D6XJ01234",
   "tenencia": "PROPIA",
   "propietario": "Constructora Andina Vial S.A.C."
  },
  "operador": {
   "id_operador": 1,
   "nombre": "Julio Ccahuana Puma"
  },
  "horometro": {
   "inicio": 8513.0,
   "fin": 8522.4
  },
  "horas_trabajadas": 9.4,
  "horas_inactivas": 0.5,
  "combustible": {
   "galones": 70.74,
   "precio_galon": 16.8
  },
  "incidencias": [],
  "validado_por": "Luis Huallpa Sutta",
  "volumen_m3": 808.7
 },
 {
  "id_parte_sql": 21,
  "fecha": ISODate("2026-11-18T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 1,
   "nombre": "Mejoramiento vía Cusco–Huancarani",
   "empresa": "Constructora Andina Vial S.A.C."
  },
  "equipo": {
   "id_maquinaria": 1,
   "id_modelo": "CAT-D6",
   "modelo": "Caterpillar D6",
   "tipo": "TRACTOR_ORUGAS",
   "serie": "CAT0D6XJ01234",
   "tenencia": "PROPIA",
   "propietario": "Constructora Andina Vial S.A.C."
  },
  "operador": {
   "id_operador": 1,
   "nombre": "Julio Ccahuana Puma"
  },
  "horometro": {
   "inicio": 8522.4,
   "fin": 8530.8
  },
  "horas_trabajadas": 8.4,
  "horas_inactivas": 1.0,
  "combustible": {
   "galones": 54.31,
   "precio_galon": 16.8
  },
  "incidencias": [],
  "validado_por": "Luis Huallpa Sutta",
  "volumen_m3": 672.97
 },
 {
  "id_parte_sql": 22,
  "fecha": ISODate("2026-11-19T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 1,
   "nombre": "Mejoramiento vía Cusco–Huancarani",
   "empresa": "Constructora Andina Vial S.A.C."
  },
  "equipo": {
   "id_maquinaria": 1,
   "id_modelo": "CAT-D6",
   "modelo": "Caterpillar D6",
   "tipo": "TRACTOR_ORUGAS",
   "serie": "CAT0D6XJ01234",
   "tenencia": "PROPIA",
   "propietario": "Constructora Andina Vial S.A.C."
  },
  "operador": {
   "id_operador": 1,
   "nombre": "Julio Ccahuana Puma"
  },
  "horometro": {
   "inicio": 8530.8,
   "fin": 8540.4
  },
  "horas_trabajadas": 9.6,
  "horas_inactivas": 0.0,
  "combustible": {
   "galones": 61.38,
   "precio_galon": 16.8
  },
  "incidencias": [],
  "validado_por": "Luis Huallpa Sutta",
  "volumen_m3": 868.35
 },
 {
  "id_parte_sql": 23,
  "fecha": ISODate("2026-11-20T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 1,
   "nombre": "Mejoramiento vía Cusco–Huancarani",
   "empresa": "Constructora Andina Vial S.A.C."
  },
  "equipo": {
   "id_maquinaria": 1,
   "id_modelo": "CAT-D6",
   "modelo": "Caterpillar D6",
   "tipo": "TRACTOR_ORUGAS",
   "serie": "CAT0D6XJ01234",
   "tenencia": "PROPIA",
   "propietario": "Constructora Andina Vial S.A.C."
  },
  "operador": {
   "id_operador": 1,
   "nombre": "Julio Ccahuana Puma"
  },
  "horometro": {
   "inicio": 8540.4,
   "fin": 8545.7
  },
  "horas_trabajadas": 5.3,
  "horas_inactivas": 4.5,
  "combustible": {
   "galones": 33.46,
   "precio_galon": 16.8
  },
  "incidencias": [
   {
    "tipo": "CLIMA",
    "descripcion": "Lluvia intensa; se suspendió el trabajo por seguridad.",
    "horas_perdidas": 3.0,
    "costo_estimado": 867.6
   }
  ],
  "validado_por": "Luis Huallpa Sutta",
  "volumen_m3": 486.14
 },
 {
  "id_parte_sql": 24,
  "fecha": ISODate("2026-11-21T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 1,
   "nombre": "Mejoramiento vía Cusco–Huancarani",
   "empresa": "Constructora Andina Vial S.A.C."
  },
  "equipo": {
   "id_maquinaria": 1,
   "id_modelo": "CAT-D6",
   "modelo": "Caterpillar D6",
   "tipo": "TRACTOR_ORUGAS",
   "serie": "CAT0D6XJ01234",
   "tenencia": "PROPIA",
   "propietario": "Constructora Andina Vial S.A.C."
  },
  "operador": {
   "id_operador": 1,
   "nombre": "Julio Ccahuana Puma"
  },
  "horometro": {
   "inicio": 8545.7,
   "fin": 8555.1
  },
  "horas_trabajadas": 9.4,
  "horas_inactivas": 0.5,
  "combustible": {
   "galones": 65.73,
   "precio_galon": 16.8
  },
  "incidencias": [],
  "validado_por": "Luis Huallpa Sutta",
  "volumen_m3": 769.28
 },
 {
  "id_parte_sql": 25,
  "fecha": ISODate("2026-11-23T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 1,
   "nombre": "Mejoramiento vía Cusco–Huancarani",
   "empresa": "Constructora Andina Vial S.A.C."
  },
  "equipo": {
   "id_maquinaria": 1,
   "id_modelo": "CAT-D6",
   "modelo": "Caterpillar D6",
   "tipo": "TRACTOR_ORUGAS",
   "serie": "CAT0D6XJ01234",
   "tenencia": "PROPIA",
   "propietario": "Constructora Andina Vial S.A.C."
  },
  "operador": {
   "id_operador": 1,
   "nombre": "Julio Ccahuana Puma"
  },
  "horometro": {
   "inicio": 8555.1,
   "fin": 8564.7
  },
  "horas_trabajadas": 9.6,
  "horas_inactivas": 0.0,
  "combustible": {
   "galones": 68.04,
   "precio_galon": 16.8
  },
  "incidencias": [],
  "validado_por": "Luis Huallpa Sutta",
  "volumen_m3": 864.22
 },
 {
  "id_parte_sql": 26,
  "fecha": ISODate("2026-11-24T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 1,
   "nombre": "Mejoramiento vía Cusco–Huancarani",
   "empresa": "Constructora Andina Vial S.A.C."
  },
  "equipo": {
   "id_maquinaria": 1,
   "id_modelo": "CAT-D6",
   "modelo": "Caterpillar D6",
   "tipo": "TRACTOR_ORUGAS",
   "serie": "CAT0D6XJ01234",
   "tenencia": "PROPIA",
   "propietario": "Constructora Andina Vial S.A.C."
  },
  "operador": {
   "id_operador": 1,
   "nombre": "Julio Ccahuana Puma"
  },
  "horometro": {
   "inicio": 8564.7,
   "fin": 8574.2
  },
  "horas_trabajadas": 9.5,
  "horas_inactivas": 0.5,
  "combustible": {
   "galones": 60.38,
   "precio_galon": 16.8
  },
  "incidencias": [],
  "validado_por": "Luis Huallpa Sutta",
  "volumen_m3": 726.51
 },
 {
  "id_parte_sql": 27,
  "fecha": ISODate("2026-10-26T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 1,
   "nombre": "Mejoramiento vía Cusco–Huancarani",
   "empresa": "Constructora Andina Vial S.A.C."
  },
  "equipo": {
   "id_maquinaria": 3,
   "id_modelo": "CAT-336",
   "modelo": "Caterpillar 336",
   "tipo": "EXCAVADORA",
   "serie": "CAT0336AVZ901",
   "tenencia": "PROPIA",
   "propietario": "Constructora Andina Vial S.A.C."
  },
  "operador": {
   "id_operador": 2,
   "nombre": "Wilber Quispe Tito"
  },
  "horometro": {
   "inicio": 3844.0,
   "fin": 3854.0
  },
  "horas_trabajadas": 10.0,
  "horas_inactivas": 0.0,
  "combustible": {
   "galones": 75.45,
   "precio_galon": 16.8
  },
  "incidencias": [],
  "validado_por": "Luis Huallpa Sutta",
  "volumen_m3": 558.42
 },
 {
  "id_parte_sql": 28,
  "fecha": ISODate("2026-10-27T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 1,
   "nombre": "Mejoramiento vía Cusco–Huancarani",
   "empresa": "Constructora Andina Vial S.A.C."
  },
  "equipo": {
   "id_maquinaria": 3,
   "id_modelo": "CAT-336",
   "modelo": "Caterpillar 336",
   "tipo": "EXCAVADORA",
   "serie": "CAT0336AVZ901",
   "tenencia": "PROPIA",
   "propietario": "Constructora Andina Vial S.A.C."
  },
  "operador": {
   "id_operador": 2,
   "nombre": "Wilber Quispe Tito"
  },
  "horometro": {
   "inicio": 3854.0,
   "fin": 3862.1
  },
  "horas_trabajadas": 8.1,
  "horas_inactivas": 1.5,
  "combustible": {
   "galones": 66.03,
   "precio_galon": 16.8
  },
  "incidencias": [],
  "validado_por": "Luis Huallpa Sutta",
  "volumen_m3": 409.06
 },
 {
  "id_parte_sql": 29,
  "fecha": ISODate("2026-10-28T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 1,
   "nombre": "Mejoramiento vía Cusco–Huancarani",
   "empresa": "Constructora Andina Vial S.A.C."
  },
  "equipo": {
   "id_maquinaria": 3,
   "id_modelo": "CAT-336",
   "modelo": "Caterpillar 336",
   "tipo": "EXCAVADORA",
   "serie": "CAT0336AVZ901",
   "tenencia": "PROPIA",
   "propietario": "Constructora Andina Vial S.A.C."
  },
  "operador": {
   "id_operador": 2,
   "nombre": "Wilber Quispe Tito"
  },
  "horometro": {
   "inicio": 3862.1,
   "fin": 3871.8
  },
  "horas_trabajadas": 9.7,
  "horas_inactivas": 0.0,
  "combustible": {
   "galones": 76.53,
   "precio_galon": 16.8
  },
  "incidencias": [],
  "validado_por": "Luis Huallpa Sutta",
  "volumen_m3": 569.25
 },
 {
  "id_parte_sql": 30,
  "fecha": ISODate("2026-10-29T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 1,
   "nombre": "Mejoramiento vía Cusco–Huancarani",
   "empresa": "Constructora Andina Vial S.A.C."
  },
  "equipo": {
   "id_maquinaria": 3,
   "id_modelo": "CAT-336",
   "modelo": "Caterpillar 336",
   "tipo": "EXCAVADORA",
   "serie": "CAT0336AVZ901",
   "tenencia": "PROPIA",
   "propietario": "Constructora Andina Vial S.A.C."
  },
  "operador": {
   "id_operador": 2,
   "nombre": "Wilber Quispe Tito"
  },
  "horometro": {
   "inicio": 3871.8,
   "fin": 3879.7
  },
  "horas_trabajadas": 7.9,
  "horas_inactivas": 2.0,
  "combustible": {
   "galones": 59.45,
   "precio_galon": 16.8
  },
  "incidencias": [],
  "validado_por": "Luis Huallpa Sutta",
  "volumen_m3": 389.66
 },
 {
  "id_parte_sql": 31,
  "fecha": ISODate("2026-10-30T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 1,
   "nombre": "Mejoramiento vía Cusco–Huancarani",
   "empresa": "Constructora Andina Vial S.A.C."
  },
  "equipo": {
   "id_maquinaria": 3,
   "id_modelo": "CAT-336",
   "modelo": "Caterpillar 336",
   "tipo": "EXCAVADORA",
   "serie": "CAT0336AVZ901",
   "tenencia": "PROPIA",
   "propietario": "Constructora Andina Vial S.A.C."
  },
  "operador": {
   "id_operador": 2,
   "nombre": "Wilber Quispe Tito"
  },
  "horometro": {
   "inicio": 3879.7,
   "fin": 3887.6
  },
  "horas_trabajadas": 7.9,
  "horas_inactivas": 1.5,
  "combustible": {
   "galones": 70.84,
   "precio_galon": 16.8
  },
  "incidencias": [],
  "validado_por": "Luis Huallpa Sutta",
  "volumen_m3": 419.72
 },
 {
  "id_parte_sql": 32,
  "fecha": ISODate("2026-10-31T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 1,
   "nombre": "Mejoramiento vía Cusco–Huancarani",
   "empresa": "Constructora Andina Vial S.A.C."
  },
  "equipo": {
   "id_maquinaria": 3,
   "id_modelo": "CAT-336",
   "modelo": "Caterpillar 336",
   "tipo": "EXCAVADORA",
   "serie": "CAT0336AVZ901",
   "tenencia": "PROPIA",
   "propietario": "Constructora Andina Vial S.A.C."
  },
  "operador": {
   "id_operador": 2,
   "nombre": "Wilber Quispe Tito"
  },
  "horometro": {
   "inicio": 3887.6,
   "fin": 3896.9
  },
  "horas_trabajadas": 9.3,
  "horas_inactivas": 0.0,
  "combustible": {
   "galones": 71.82,
   "precio_galon": 16.8
  },
  "incidencias": [],
  "validado_por": "Luis Huallpa Sutta",
  "volumen_m3": 538.99
 },
 {
  "id_parte_sql": 33,
  "fecha": ISODate("2026-11-02T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 1,
   "nombre": "Mejoramiento vía Cusco–Huancarani",
   "empresa": "Constructora Andina Vial S.A.C."
  },
  "equipo": {
   "id_maquinaria": 3,
   "id_modelo": "CAT-336",
   "modelo": "Caterpillar 336",
   "tipo": "EXCAVADORA",
   "serie": "CAT0336AVZ901",
   "tenencia": "PROPIA",
   "propietario": "Constructora Andina Vial S.A.C."
  },
  "operador": {
   "id_operador": 2,
   "nombre": "Wilber Quispe Tito"
  },
  "horometro": {
   "inicio": 3896.9,
   "fin": 3905.5
  },
  "horas_trabajadas": 8.6,
  "horas_inactivas": 1.0,
  "combustible": {
   "galones": 69.9,
   "precio_galon": 16.8
  },
  "incidencias": [],
  "validado_por": "Luis Huallpa Sutta",
  "volumen_m3": 422.98
 },
 {
  "id_parte_sql": 34,
  "fecha": ISODate("2026-11-03T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 1,
   "nombre": "Mejoramiento vía Cusco–Huancarani",
   "empresa": "Constructora Andina Vial S.A.C."
  },
  "equipo": {
   "id_maquinaria": 3,
   "id_modelo": "CAT-336",
   "modelo": "Caterpillar 336",
   "tipo": "EXCAVADORA",
   "serie": "CAT0336AVZ901",
   "tenencia": "PROPIA",
   "propietario": "Constructora Andina Vial S.A.C."
  },
  "operador": {
   "id_operador": 2,
   "nombre": "Wilber Quispe Tito"
  },
  "horometro": {
   "inicio": 3905.5,
   "fin": 3914.8
  },
  "horas_trabajadas": 9.3,
  "horas_inactivas": 0.0,
  "combustible": {
   "galones": 75.72,
   "precio_galon": 16.8
  },
  "incidencias": [],
  "validado_por": "Luis Huallpa Sutta",
  "volumen_m3": 491.63
 },
 {
  "id_parte_sql": 35,
  "fecha": ISODate("2026-11-04T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 1,
   "nombre": "Mejoramiento vía Cusco–Huancarani",
   "empresa": "Constructora Andina Vial S.A.C."
  },
  "equipo": {
   "id_maquinaria": 3,
   "id_modelo": "CAT-336",
   "modelo": "Caterpillar 336",
   "tipo": "EXCAVADORA",
   "serie": "CAT0336AVZ901",
   "tenencia": "PROPIA",
   "propietario": "Constructora Andina Vial S.A.C."
  },
  "operador": {
   "id_operador": 2,
   "nombre": "Wilber Quispe Tito"
  },
  "horometro": {
   "inicio": 3914.8,
   "fin": 3924.7
  },
  "horas_trabajadas": 9.9,
  "horas_inactivas": 0.0,
  "combustible": {
   "galones": 76.22,
   "precio_galon": 16.8
  },
  "incidencias": [],
  "validado_por": "Luis Huallpa Sutta",
  "volumen_m3": 534.25
 },
 {
  "id_parte_sql": 36,
  "fecha": ISODate("2026-11-05T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 1,
   "nombre": "Mejoramiento vía Cusco–Huancarani",
   "empresa": "Constructora Andina Vial S.A.C."
  },
  "equipo": {
   "id_maquinaria": 3,
   "id_modelo": "CAT-336",
   "modelo": "Caterpillar 336",
   "tipo": "EXCAVADORA",
   "serie": "CAT0336AVZ901",
   "tenencia": "PROPIA",
   "propietario": "Constructora Andina Vial S.A.C."
  },
  "operador": {
   "id_operador": 2,
   "nombre": "Wilber Quispe Tito"
  },
  "horometro": {
   "inicio": 3924.7,
   "fin": 3934.2
  },
  "horas_trabajadas": 9.5,
  "horas_inactivas": 0.0,
  "combustible": {
   "galones": 72.15,
   "precio_galon": 16.8
  },
  "incidencias": [],
  "validado_por": "Luis Huallpa Sutta",
  "volumen_m3": 456.48
 },
 {
  "id_parte_sql": 37,
  "fecha": ISODate("2026-11-06T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 1,
   "nombre": "Mejoramiento vía Cusco–Huancarani",
   "empresa": "Constructora Andina Vial S.A.C."
  },
  "equipo": {
   "id_maquinaria": 3,
   "id_modelo": "CAT-336",
   "modelo": "Caterpillar 336",
   "tipo": "EXCAVADORA",
   "serie": "CAT0336AVZ901",
   "tenencia": "PROPIA",
   "propietario": "Constructora Andina Vial S.A.C."
  },
  "operador": {
   "id_operador": 2,
   "nombre": "Wilber Quispe Tito"
  },
  "horometro": {
   "inicio": 3934.2,
   "fin": 3943.6
  },
  "horas_trabajadas": 9.4,
  "horas_inactivas": 0.0,
  "combustible": {
   "galones": 69.4,
   "precio_galon": 16.8
  },
  "incidencias": [],
  "validado_por": "Luis Huallpa Sutta",
  "volumen_m3": 440.08
 },
 {
  "id_parte_sql": 38,
  "fecha": ISODate("2026-11-07T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 1,
   "nombre": "Mejoramiento vía Cusco–Huancarani",
   "empresa": "Constructora Andina Vial S.A.C."
  },
  "equipo": {
   "id_maquinaria": 3,
   "id_modelo": "CAT-336",
   "modelo": "Caterpillar 336",
   "tipo": "EXCAVADORA",
   "serie": "CAT0336AVZ901",
   "tenencia": "PROPIA",
   "propietario": "Constructora Andina Vial S.A.C."
  },
  "operador": {
   "id_operador": 2,
   "nombre": "Wilber Quispe Tito"
  },
  "horometro": {
   "inicio": 3943.6,
   "fin": 3953.1
  },
  "horas_trabajadas": 9.5,
  "horas_inactivas": 0.0,
  "combustible": {
   "galones": 74.08,
   "precio_galon": 16.8
  },
  "incidencias": [],
  "validado_por": "Luis Huallpa Sutta",
  "volumen_m3": 503.44
 },
 {
  "id_parte_sql": 39,
  "fecha": ISODate("2026-11-09T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 1,
   "nombre": "Mejoramiento vía Cusco–Huancarani",
   "empresa": "Constructora Andina Vial S.A.C."
  },
  "equipo": {
   "id_maquinaria": 3,
   "id_modelo": "CAT-336",
   "modelo": "Caterpillar 336",
   "tipo": "EXCAVADORA",
   "serie": "CAT0336AVZ901",
   "tenencia": "PROPIA",
   "propietario": "Constructora Andina Vial S.A.C."
  },
  "operador": {
   "id_operador": 2,
   "nombre": "Wilber Quispe Tito"
  },
  "horometro": {
   "inicio": 3953.1,
   "fin": 3959.9
  },
  "horas_trabajadas": 6.8,
  "horas_inactivas": 3.0,
  "combustible": {
   "galones": 59.0,
   "precio_galon": 16.8
  },
  "incidencias": [
   {
    "tipo": "FALLA_MECANICA",
    "descripcion": "Falla en el sistema hidráulico; se esperó al mecánico.",
    "horas_perdidas": 3.0,
    "costo_estimado": 923.04
   }
  ],
  "validado_por": "Luis Huallpa Sutta",
  "volumen_m3": 368.86
 },
 {
  "id_parte_sql": 40,
  "fecha": ISODate("2026-11-10T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 1,
   "nombre": "Mejoramiento vía Cusco–Huancarani",
   "empresa": "Constructora Andina Vial S.A.C."
  },
  "equipo": {
   "id_maquinaria": 3,
   "id_modelo": "CAT-336",
   "modelo": "Caterpillar 336",
   "tipo": "EXCAVADORA",
   "serie": "CAT0336AVZ901",
   "tenencia": "PROPIA",
   "propietario": "Constructora Andina Vial S.A.C."
  },
  "operador": {
   "id_operador": 2,
   "nombre": "Wilber Quispe Tito"
  },
  "horometro": {
   "inicio": 3959.9,
   "fin": 3967.3
  },
  "horas_trabajadas": 7.4,
  "horas_inactivas": 2.0,
  "combustible": {
   "galones": 55.79,
   "precio_galon": 16.8
  },
  "incidencias": [],
  "validado_por": "Luis Huallpa Sutta",
  "volumen_m3": 432.07
 },
 {
  "id_parte_sql": 41,
  "fecha": ISODate("2026-11-11T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 1,
   "nombre": "Mejoramiento vía Cusco–Huancarani",
   "empresa": "Constructora Andina Vial S.A.C."
  },
  "equipo": {
   "id_maquinaria": 3,
   "id_modelo": "CAT-336",
   "modelo": "Caterpillar 336",
   "tipo": "EXCAVADORA",
   "serie": "CAT0336AVZ901",
   "tenencia": "PROPIA",
   "propietario": "Constructora Andina Vial S.A.C."
  },
  "operador": {
   "id_operador": 2,
   "nombre": "Wilber Quispe Tito"
  },
  "horometro": {
   "inicio": 3967.3,
   "fin": 3976.3
  },
  "horas_trabajadas": 9.0,
  "horas_inactivas": 0.5,
  "combustible": {
   "galones": 78.3,
   "precio_galon": 16.8
  },
  "incidencias": [],
  "validado_por": "Luis Huallpa Sutta",
  "volumen_m3": 424.11
 },
 {
  "id_parte_sql": 42,
  "fecha": ISODate("2026-11-12T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 1,
   "nombre": "Mejoramiento vía Cusco–Huancarani",
   "empresa": "Constructora Andina Vial S.A.C."
  },
  "equipo": {
   "id_maquinaria": 3,
   "id_modelo": "CAT-336",
   "modelo": "Caterpillar 336",
   "tipo": "EXCAVADORA",
   "serie": "CAT0336AVZ901",
   "tenencia": "PROPIA",
   "propietario": "Constructora Andina Vial S.A.C."
  },
  "operador": {
   "id_operador": 2,
   "nombre": "Wilber Quispe Tito"
  },
  "horometro": {
   "inicio": 3976.3,
   "fin": 3985.9
  },
  "horas_trabajadas": 9.6,
  "horas_inactivas": 0.0,
  "combustible": {
   "galones": 80.84,
   "precio_galon": 16.8
  },
  "incidencias": [],
  "validado_por": "Luis Huallpa Sutta",
  "volumen_m3": 495.22
 },
 {
  "id_parte_sql": 43,
  "fecha": ISODate("2026-11-13T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 1,
   "nombre": "Mejoramiento vía Cusco–Huancarani",
   "empresa": "Constructora Andina Vial S.A.C."
  },
  "equipo": {
   "id_maquinaria": 3,
   "id_modelo": "CAT-336",
   "modelo": "Caterpillar 336",
   "tipo": "EXCAVADORA",
   "serie": "CAT0336AVZ901",
   "tenencia": "PROPIA",
   "propietario": "Constructora Andina Vial S.A.C."
  },
  "operador": {
   "id_operador": 2,
   "nombre": "Wilber Quispe Tito"
  },
  "horometro": {
   "inicio": 3985.9,
   "fin": 3995.3
  },
  "horas_trabajadas": 9.4,
  "horas_inactivas": 0.5,
  "combustible": {
   "galones": 71.43,
   "precio_galon": 16.8
  },
  "incidencias": [],
  "validado_por": "Luis Huallpa Sutta",
  "volumen_m3": 541.79
 },
 {
  "id_parte_sql": 44,
  "fecha": ISODate("2026-11-14T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 1,
   "nombre": "Mejoramiento vía Cusco–Huancarani",
   "empresa": "Constructora Andina Vial S.A.C."
  },
  "equipo": {
   "id_maquinaria": 3,
   "id_modelo": "CAT-336",
   "modelo": "Caterpillar 336",
   "tipo": "EXCAVADORA",
   "serie": "CAT0336AVZ901",
   "tenencia": "PROPIA",
   "propietario": "Constructora Andina Vial S.A.C."
  },
  "operador": {
   "id_operador": 2,
   "nombre": "Wilber Quispe Tito"
  },
  "horometro": {
   "inicio": 3995.3,
   "fin": 4004.7
  },
  "horas_trabajadas": 9.4,
  "horas_inactivas": 0.0,
  "combustible": {
   "galones": 72.48,
   "precio_galon": 16.8
  },
  "incidencias": [],
  "validado_por": "Luis Huallpa Sutta",
  "volumen_m3": 519.69
 },
 {
  "id_parte_sql": 45,
  "fecha": ISODate("2026-11-16T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 1,
   "nombre": "Mejoramiento vía Cusco–Huancarani",
   "empresa": "Constructora Andina Vial S.A.C."
  },
  "equipo": {
   "id_maquinaria": 3,
   "id_modelo": "CAT-336",
   "modelo": "Caterpillar 336",
   "tipo": "EXCAVADORA",
   "serie": "CAT0336AVZ901",
   "tenencia": "PROPIA",
   "propietario": "Constructora Andina Vial S.A.C."
  },
  "operador": {
   "id_operador": 2,
   "nombre": "Wilber Quispe Tito"
  },
  "horometro": {
   "inicio": 4004.7,
   "fin": 4013.4
  },
  "horas_trabajadas": 8.7,
  "horas_inactivas": 1.0,
  "combustible": {
   "galones": 73.93,
   "precio_galon": 16.8
  },
  "incidencias": [],
  "validado_por": "Luis Huallpa Sutta",
  "volumen_m3": 496.59
 },
 {
  "id_parte_sql": 46,
  "fecha": ISODate("2026-11-17T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 1,
   "nombre": "Mejoramiento vía Cusco–Huancarani",
   "empresa": "Constructora Andina Vial S.A.C."
  },
  "equipo": {
   "id_maquinaria": 3,
   "id_modelo": "CAT-336",
   "modelo": "Caterpillar 336",
   "tipo": "EXCAVADORA",
   "serie": "CAT0336AVZ901",
   "tenencia": "PROPIA",
   "propietario": "Constructora Andina Vial S.A.C."
  },
  "operador": {
   "id_operador": 2,
   "nombre": "Wilber Quispe Tito"
  },
  "horometro": {
   "inicio": 4013.4,
   "fin": 4021.6
  },
  "horas_trabajadas": 8.2,
  "horas_inactivas": 1.5,
  "combustible": {
   "galones": 67.27,
   "precio_galon": 16.8
  },
  "incidencias": [],
  "validado_por": "Luis Huallpa Sutta",
  "volumen_m3": 447.6
 },
 {
  "id_parte_sql": 47,
  "fecha": ISODate("2026-11-18T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 1,
   "nombre": "Mejoramiento vía Cusco–Huancarani",
   "empresa": "Constructora Andina Vial S.A.C."
  },
  "equipo": {
   "id_maquinaria": 3,
   "id_modelo": "CAT-336",
   "modelo": "Caterpillar 336",
   "tipo": "EXCAVADORA",
   "serie": "CAT0336AVZ901",
   "tenencia": "PROPIA",
   "propietario": "Constructora Andina Vial S.A.C."
  },
  "operador": {
   "id_operador": 2,
   "nombre": "Wilber Quispe Tito"
  },
  "horometro": {
   "inicio": 4021.6,
   "fin": 4031.5
  },
  "horas_trabajadas": 9.9,
  "horas_inactivas": 0.0,
  "combustible": {
   "galones": 73.77,
   "precio_galon": 16.8
  },
  "incidencias": [],
  "validado_por": "Luis Huallpa Sutta",
  "volumen_m3": 554.07
 },
 {
  "id_parte_sql": 48,
  "fecha": ISODate("2026-11-19T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 1,
   "nombre": "Mejoramiento vía Cusco–Huancarani",
   "empresa": "Constructora Andina Vial S.A.C."
  },
  "equipo": {
   "id_maquinaria": 3,
   "id_modelo": "CAT-336",
   "modelo": "Caterpillar 336",
   "tipo": "EXCAVADORA",
   "serie": "CAT0336AVZ901",
   "tenencia": "PROPIA",
   "propietario": "Constructora Andina Vial S.A.C."
  },
  "operador": {
   "id_operador": 2,
   "nombre": "Wilber Quispe Tito"
  },
  "horometro": {
   "inicio": 4031.5,
   "fin": 4041.4
  },
  "horas_trabajadas": 9.9,
  "horas_inactivas": 0.0,
  "combustible": {
   "galones": 73.15,
   "precio_galon": 16.8
  },
  "incidencias": [],
  "validado_por": "Luis Huallpa Sutta",
  "volumen_m3": 569.21
 },
 {
  "id_parte_sql": 49,
  "fecha": ISODate("2026-11-20T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 1,
   "nombre": "Mejoramiento vía Cusco–Huancarani",
   "empresa": "Constructora Andina Vial S.A.C."
  },
  "equipo": {
   "id_maquinaria": 3,
   "id_modelo": "CAT-336",
   "modelo": "Caterpillar 336",
   "tipo": "EXCAVADORA",
   "serie": "CAT0336AVZ901",
   "tenencia": "PROPIA",
   "propietario": "Constructora Andina Vial S.A.C."
  },
  "operador": {
   "id_operador": 2,
   "nombre": "Wilber Quispe Tito"
  },
  "horometro": {
   "inicio": 4041.4,
   "fin": 4051.2
  },
  "horas_trabajadas": 9.8,
  "horas_inactivas": 0.0,
  "combustible": {
   "galones": 72.57,
   "precio_galon": 16.8
  },
  "incidencias": [],
  "validado_por": "Luis Huallpa Sutta",
  "volumen_m3": 516.91
 },
 {
  "id_parte_sql": 50,
  "fecha": ISODate("2026-11-21T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 1,
   "nombre": "Mejoramiento vía Cusco–Huancarani",
   "empresa": "Constructora Andina Vial S.A.C."
  },
  "equipo": {
   "id_maquinaria": 3,
   "id_modelo": "CAT-336",
   "modelo": "Caterpillar 336",
   "tipo": "EXCAVADORA",
   "serie": "CAT0336AVZ901",
   "tenencia": "PROPIA",
   "propietario": "Constructora Andina Vial S.A.C."
  },
  "operador": {
   "id_operador": 2,
   "nombre": "Wilber Quispe Tito"
  },
  "horometro": {
   "inicio": 4051.2,
   "fin": 4060.9
  },
  "horas_trabajadas": 9.7,
  "horas_inactivas": 0.0,
  "combustible": {
   "galones": 76.07,
   "precio_galon": 16.8
  },
  "incidencias": [],
  "validado_por": "Luis Huallpa Sutta",
  "volumen_m3": 461.53
 },
 {
  "id_parte_sql": 51,
  "fecha": ISODate("2026-11-23T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 1,
   "nombre": "Mejoramiento vía Cusco–Huancarani",
   "empresa": "Constructora Andina Vial S.A.C."
  },
  "equipo": {
   "id_maquinaria": 3,
   "id_modelo": "CAT-336",
   "modelo": "Caterpillar 336",
   "tipo": "EXCAVADORA",
   "serie": "CAT0336AVZ901",
   "tenencia": "PROPIA",
   "propietario": "Constructora Andina Vial S.A.C."
  },
  "operador": {
   "id_operador": 2,
   "nombre": "Wilber Quispe Tito"
  },
  "horometro": {
   "inicio": 4060.9,
   "fin": 4068.8
  },
  "horas_trabajadas": 7.9,
  "horas_inactivas": 2.0,
  "combustible": {
   "galones": 65.96,
   "precio_galon": 16.8
  },
  "incidencias": [
   {
    "tipo": "BLOQUEO_VIA",
    "descripcion": "Bloqueo de vía de acceso por manifestación.",
    "horas_perdidas": 2.0,
    "costo_estimado": 615.36
   }
  ],
  "validado_por": "Luis Huallpa Sutta",
  "volumen_m3": 456.48
 },
 {
  "id_parte_sql": 52,
  "fecha": ISODate("2026-11-24T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 1,
   "nombre": "Mejoramiento vía Cusco–Huancarani",
   "empresa": "Constructora Andina Vial S.A.C."
  },
  "equipo": {
   "id_maquinaria": 3,
   "id_modelo": "CAT-336",
   "modelo": "Caterpillar 336",
   "tipo": "EXCAVADORA",
   "serie": "CAT0336AVZ901",
   "tenencia": "PROPIA",
   "propietario": "Constructora Andina Vial S.A.C."
  },
  "operador": {
   "id_operador": 2,
   "nombre": "Wilber Quispe Tito"
  },
  "horometro": {
   "inicio": 4068.8,
   "fin": 4077.2
  },
  "horas_trabajadas": 8.4,
  "horas_inactivas": 1.0,
  "combustible": {
   "galones": 65.25,
   "precio_galon": 16.8
  },
  "incidencias": [],
  "validado_por": "Luis Huallpa Sutta",
  "volumen_m3": 404.98
 },
 {
  "id_parte_sql": 53,
  "fecha": ISODate("2026-10-26T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 1,
   "nombre": "Mejoramiento vía Cusco–Huancarani",
   "empresa": "Constructora Andina Vial S.A.C."
  },
  "equipo": {
   "id_maquinaria": 2,
   "id_modelo": "CAT-950GC",
   "modelo": "Caterpillar 950 GC",
   "tipo": "CARGADOR_FRONTAL",
   "serie": "CAT0950GC5678",
   "tenencia": "PROPIA",
   "propietario": "Constructora Andina Vial S.A.C."
  },
  "operador": {
   "id_operador": 3,
   "nombre": "Hernán Sullca Mayta"
  },
  "horometro": {
   "inicio": 5342.0,
   "fin": 5350.5
  },
  "horas_trabajadas": 8.5,
  "horas_inactivas": 1.0,
  "combustible": {
   "galones": 40.15,
   "precio_galon": 16.8
  },
  "incidencias": [],
  "validado_por": "Luis Huallpa Sutta",
  "volumen_m3": 1009.69
 },
 {
  "id_parte_sql": 54,
  "fecha": ISODate("2026-10-27T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 1,
   "nombre": "Mejoramiento vía Cusco–Huancarani",
   "empresa": "Constructora Andina Vial S.A.C."
  },
  "equipo": {
   "id_maquinaria": 2,
   "id_modelo": "CAT-950GC",
   "modelo": "Caterpillar 950 GC",
   "tipo": "CARGADOR_FRONTAL",
   "serie": "CAT0950GC5678",
   "tenencia": "PROPIA",
   "propietario": "Constructora Andina Vial S.A.C."
  },
  "operador": {
   "id_operador": 3,
   "nombre": "Hernán Sullca Mayta"
  },
  "horometro": {
   "inicio": 5350.5,
   "fin": 5359.9
  },
  "horas_trabajadas": 9.4,
  "horas_inactivas": 0.0,
  "combustible": {
   "galones": 45.74,
   "precio_galon": 16.8
  },
  "incidencias": [],
  "validado_por": "Luis Huallpa Sutta",
  "volumen_m3": 1045.84
 },
 {
  "id_parte_sql": 55,
  "fecha": ISODate("2026-10-28T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 1,
   "nombre": "Mejoramiento vía Cusco–Huancarani",
   "empresa": "Constructora Andina Vial S.A.C."
  },
  "equipo": {
   "id_maquinaria": 2,
   "id_modelo": "CAT-950GC",
   "modelo": "Caterpillar 950 GC",
   "tipo": "CARGADOR_FRONTAL",
   "serie": "CAT0950GC5678",
   "tenencia": "PROPIA",
   "propietario": "Constructora Andina Vial S.A.C."
  },
  "operador": {
   "id_operador": 3,
   "nombre": "Hernán Sullca Mayta"
  },
  "horometro": {
   "inicio": 5359.9,
   "fin": 5369.8
  },
  "horas_trabajadas": 9.9,
  "horas_inactivas": 0.0,
  "combustible": {
   "galones": 48.03,
   "precio_galon": 16.8
  },
  "incidencias": [],
  "validado_por": "Luis Huallpa Sutta",
  "volumen_m3": 1248.02
 },
 {
  "id_parte_sql": 56,
  "fecha": ISODate("2026-10-29T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 1,
   "nombre": "Mejoramiento vía Cusco–Huancarani",
   "empresa": "Constructora Andina Vial S.A.C."
  },
  "equipo": {
   "id_maquinaria": 2,
   "id_modelo": "CAT-950GC",
   "modelo": "Caterpillar 950 GC",
   "tipo": "CARGADOR_FRONTAL",
   "serie": "CAT0950GC5678",
   "tenencia": "PROPIA",
   "propietario": "Constructora Andina Vial S.A.C."
  },
  "operador": {
   "id_operador": 3,
   "nombre": "Hernán Sullca Mayta"
  },
  "horometro": {
   "inicio": 5369.8,
   "fin": 5377.8
  },
  "horas_trabajadas": 8.0,
  "horas_inactivas": 2.0,
  "combustible": {
   "galones": 44.82,
   "precio_galon": 16.8
  },
  "incidencias": [],
  "validado_por": "Luis Huallpa Sutta",
  "volumen_m3": 965.83
 },
 {
  "id_parte_sql": 57,
  "fecha": ISODate("2026-10-30T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 1,
   "nombre": "Mejoramiento vía Cusco–Huancarani",
   "empresa": "Constructora Andina Vial S.A.C."
  },
  "equipo": {
   "id_maquinaria": 2,
   "id_modelo": "CAT-950GC",
   "modelo": "Caterpillar 950 GC",
   "tipo": "CARGADOR_FRONTAL",
   "serie": "CAT0950GC5678",
   "tenencia": "PROPIA",
   "propietario": "Constructora Andina Vial S.A.C."
  },
  "operador": {
   "id_operador": 3,
   "nombre": "Hernán Sullca Mayta"
  },
  "horometro": {
   "inicio": 5377.8,
   "fin": 5385.4
  },
  "horas_trabajadas": 7.6,
  "horas_inactivas": 2.0,
  "combustible": {
   "galones": 41.7,
   "precio_galon": 16.8
  },
  "incidencias": [
   {
    "tipo": "CLIMA",
    "descripcion": "Lluvia intensa; se suspendió el trabajo por seguridad.",
    "horas_perdidas": 2.0,
    "costo_estimado": 521.28
   }
  ],
  "validado_por": "Luis Huallpa Sutta",
  "volumen_m3": 986.43
 },
 {
  "id_parte_sql": 58,
  "fecha": ISODate("2026-10-31T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 1,
   "nombre": "Mejoramiento vía Cusco–Huancarani",
   "empresa": "Constructora Andina Vial S.A.C."
  },
  "equipo": {
   "id_maquinaria": 2,
   "id_modelo": "CAT-950GC",
   "modelo": "Caterpillar 950 GC",
   "tipo": "CARGADOR_FRONTAL",
   "serie": "CAT0950GC5678",
   "tenencia": "PROPIA",
   "propietario": "Constructora Andina Vial S.A.C."
  },
  "operador": {
   "id_operador": 3,
   "nombre": "Hernán Sullca Mayta"
  },
  "horometro": {
   "inicio": 5385.4,
   "fin": 5395.1
  },
  "horas_trabajadas": 9.7,
  "horas_inactivas": 0.0,
  "combustible": {
   "galones": 51.2,
   "precio_galon": 16.8
  },
  "incidencias": [],
  "validado_por": "Luis Huallpa Sutta",
  "volumen_m3": 1246.18
 },
 {
  "id_parte_sql": 59,
  "fecha": ISODate("2026-11-02T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 1,
   "nombre": "Mejoramiento vía Cusco–Huancarani",
   "empresa": "Constructora Andina Vial S.A.C."
  },
  "equipo": {
   "id_maquinaria": 2,
   "id_modelo": "CAT-950GC",
   "modelo": "Caterpillar 950 GC",
   "tipo": "CARGADOR_FRONTAL",
   "serie": "CAT0950GC5678",
   "tenencia": "PROPIA",
   "propietario": "Constructora Andina Vial S.A.C."
  },
  "operador": {
   "id_operador": 3,
   "nombre": "Hernán Sullca Mayta"
  },
  "horometro": {
   "inicio": 5395.1,
   "fin": 5403.0
  },
  "horas_trabajadas": 7.9,
  "horas_inactivas": 2.0,
  "combustible": {
   "galones": 40.51,
   "precio_galon": 16.8
  },
  "incidencias": [],
  "validado_por": "Luis Huallpa Sutta",
  "volumen_m3": 1119.77
 },
 {
  "id_parte_sql": 60,
  "fecha": ISODate("2026-11-03T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 1,
   "nombre": "Mejoramiento vía Cusco–Huancarani",
   "empresa": "Constructora Andina Vial S.A.C."
  },
  "equipo": {
   "id_maquinaria": 2,
   "id_modelo": "CAT-950GC",
   "modelo": "Caterpillar 950 GC",
   "tipo": "CARGADOR_FRONTAL",
   "serie": "CAT0950GC5678",
   "tenencia": "PROPIA",
   "propietario": "Constructora Andina Vial S.A.C."
  },
  "operador": {
   "id_operador": 3,
   "nombre": "Hernán Sullca Mayta"
  },
  "horometro": {
   "inicio": 5403.0,
   "fin": 5411.8
  },
  "horas_trabajadas": 8.8,
  "horas_inactivas": 1.0,
  "combustible": {
   "galones": 46.28,
   "precio_galon": 16.8
  },
  "incidencias": [],
  "validado_por": "Luis Huallpa Sutta",
  "volumen_m3": 1048.25
 },
 {
  "id_parte_sql": 61,
  "fecha": ISODate("2026-11-04T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 1,
   "nombre": "Mejoramiento vía Cusco–Huancarani",
   "empresa": "Constructora Andina Vial S.A.C."
  },
  "equipo": {
   "id_maquinaria": 2,
   "id_modelo": "CAT-950GC",
   "modelo": "Caterpillar 950 GC",
   "tipo": "CARGADOR_FRONTAL",
   "serie": "CAT0950GC5678",
   "tenencia": "PROPIA",
   "propietario": "Constructora Andina Vial S.A.C."
  },
  "operador": {
   "id_operador": 3,
   "nombre": "Hernán Sullca Mayta"
  },
  "horometro": {
   "inicio": 5411.8,
   "fin": 5421.3
  },
  "horas_trabajadas": 9.5,
  "horas_inactivas": 0.0,
  "combustible": {
   "galones": 46.65,
   "precio_galon": 16.8
  },
  "incidencias": [],
  "validado_por": "Luis Huallpa Sutta",
  "volumen_m3": 1282.71
 },
 {
  "id_parte_sql": 62,
  "fecha": ISODate("2026-11-05T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 1,
   "nombre": "Mejoramiento vía Cusco–Huancarani",
   "empresa": "Constructora Andina Vial S.A.C."
  },
  "equipo": {
   "id_maquinaria": 2,
   "id_modelo": "CAT-950GC",
   "modelo": "Caterpillar 950 GC",
   "tipo": "CARGADOR_FRONTAL",
   "serie": "CAT0950GC5678",
   "tenencia": "PROPIA",
   "propietario": "Constructora Andina Vial S.A.C."
  },
  "operador": {
   "id_operador": 3,
   "nombre": "Hernán Sullca Mayta"
  },
  "horometro": {
   "inicio": 5421.3,
   "fin": 5430.8
  },
  "horas_trabajadas": 9.5,
  "horas_inactivas": 0.0,
  "combustible": {
   "galones": 43.44,
   "precio_galon": 16.8
  },
  "incidencias": [],
  "validado_por": "Luis Huallpa Sutta",
  "volumen_m3": 1252.87
 },
 {
  "id_parte_sql": 63,
  "fecha": ISODate("2026-11-06T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 1,
   "nombre": "Mejoramiento vía Cusco–Huancarani",
   "empresa": "Constructora Andina Vial S.A.C."
  },
  "equipo": {
   "id_maquinaria": 2,
   "id_modelo": "CAT-950GC",
   "modelo": "Caterpillar 950 GC",
   "tipo": "CARGADOR_FRONTAL",
   "serie": "CAT0950GC5678",
   "tenencia": "PROPIA",
   "propietario": "Constructora Andina Vial S.A.C."
  },
  "operador": {
   "id_operador": 3,
   "nombre": "Hernán Sullca Mayta"
  },
  "horometro": {
   "inicio": 5430.8,
   "fin": 5439.1
  },
  "horas_trabajadas": 8.3,
  "horas_inactivas": 1.5,
  "combustible": {
   "galones": 42.16,
   "precio_galon": 16.8
  },
  "incidencias": [],
  "validado_por": "Luis Huallpa Sutta",
  "volumen_m3": 1181.0
 },
 {
  "id_parte_sql": 64,
  "fecha": ISODate("2026-11-07T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 1,
   "nombre": "Mejoramiento vía Cusco–Huancarani",
   "empresa": "Constructora Andina Vial S.A.C."
  },
  "equipo": {
   "id_maquinaria": 2,
   "id_modelo": "CAT-950GC",
   "modelo": "Caterpillar 950 GC",
   "tipo": "CARGADOR_FRONTAL",
   "serie": "CAT0950GC5678",
   "tenencia": "PROPIA",
   "propietario": "Constructora Andina Vial S.A.C."
  },
  "operador": {
   "id_operador": 3,
   "nombre": "Hernán Sullca Mayta"
  },
  "horometro": {
   "inicio": 5439.1,
   "fin": 5447.1
  },
  "horas_trabajadas": 8.0,
  "horas_inactivas": 2.0,
  "combustible": {
   "galones": 42.48,
   "precio_galon": 16.8
  },
  "incidencias": [],
  "validado_por": "Luis Huallpa Sutta",
  "volumen_m3": 1136.25
 },
 {
  "id_parte_sql": 65,
  "fecha": ISODate("2026-11-09T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 1,
   "nombre": "Mejoramiento vía Cusco–Huancarani",
   "empresa": "Constructora Andina Vial S.A.C."
  },
  "equipo": {
   "id_maquinaria": 2,
   "id_modelo": "CAT-950GC",
   "modelo": "Caterpillar 950 GC",
   "tipo": "CARGADOR_FRONTAL",
   "serie": "CAT0950GC5678",
   "tenencia": "PROPIA",
   "propietario": "Constructora Andina Vial S.A.C."
  },
  "operador": {
   "id_operador": 3,
   "nombre": "Hernán Sullca Mayta"
  },
  "horometro": {
   "inicio": 5447.1,
   "fin": 5457.1
  },
  "horas_trabajadas": 10.0,
  "horas_inactivas": 0.0,
  "combustible": {
   "galones": 55.84,
   "precio_galon": 16.8
  },
  "incidencias": [],
  "validado_por": "Luis Huallpa Sutta",
  "volumen_m3": 1385.18
 },
 {
  "id_parte_sql": 66,
  "fecha": ISODate("2026-11-10T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 1,
   "nombre": "Mejoramiento vía Cusco–Huancarani",
   "empresa": "Constructora Andina Vial S.A.C."
  },
  "equipo": {
   "id_maquinaria": 2,
   "id_modelo": "CAT-950GC",
   "modelo": "Caterpillar 950 GC",
   "tipo": "CARGADOR_FRONTAL",
   "serie": "CAT0950GC5678",
   "tenencia": "PROPIA",
   "propietario": "Constructora Andina Vial S.A.C."
  },
  "operador": {
   "id_operador": 3,
   "nombre": "Hernán Sullca Mayta"
  },
  "horometro": {
   "inicio": 5457.1,
   "fin": 5462.8
  },
  "horas_trabajadas": 5.7,
  "horas_inactivas": 4.0,
  "combustible": {
   "galones": 28.5,
   "precio_galon": 16.8
  },
  "incidencias": [
   {
    "tipo": "FALLA_MECANICA",
    "descripcion": "Falla en el sistema hidráulico; se esperó al mecánico.",
    "horas_perdidas": 4.0,
    "costo_estimado": 1042.56
   }
  ],
  "validado_por": "Luis Huallpa Sutta",
  "volumen_m3": 797.69
 },
 {
  "id_parte_sql": 67,
  "fecha": ISODate("2026-11-11T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 1,
   "nombre": "Mejoramiento vía Cusco–Huancarani",
   "empresa": "Constructora Andina Vial S.A.C."
  },
  "equipo": {
   "id_maquinaria": 2,
   "id_modelo": "CAT-950GC",
   "modelo": "Caterpillar 950 GC",
   "tipo": "CARGADOR_FRONTAL",
   "serie": "CAT0950GC5678",
   "tenencia": "PROPIA",
   "propietario": "Constructora Andina Vial S.A.C."
  },
  "operador": {
   "id_operador": 3,
   "nombre": "Hernán Sullca Mayta"
  },
  "horometro": {
   "inicio": 5462.8,
   "fin": 5472.3
  },
  "horas_trabajadas": 9.5,
  "horas_inactivas": 0.0,
  "combustible": {
   "galones": 53.29,
   "precio_galon": 16.8
  },
  "incidencias": [],
  "validado_por": "Luis Huallpa Sutta",
  "volumen_m3": 1351.14
 },
 {
  "id_parte_sql": 68,
  "fecha": ISODate("2026-11-12T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 1,
   "nombre": "Mejoramiento vía Cusco–Huancarani",
   "empresa": "Constructora Andina Vial S.A.C."
  },
  "equipo": {
   "id_maquinaria": 2,
   "id_modelo": "CAT-950GC",
   "modelo": "Caterpillar 950 GC",
   "tipo": "CARGADOR_FRONTAL",
   "serie": "CAT0950GC5678",
   "tenencia": "PROPIA",
   "propietario": "Constructora Andina Vial S.A.C."
  },
  "operador": {
   "id_operador": 3,
   "nombre": "Hernán Sullca Mayta"
  },
  "horometro": {
   "inicio": 5472.3,
   "fin": 5480.7
  },
  "horas_trabajadas": 8.4,
  "horas_inactivas": 1.5,
  "combustible": {
   "galones": 45.99,
   "precio_galon": 16.8
  },
  "incidencias": [],
  "validado_por": "Luis Huallpa Sutta",
  "volumen_m3": 991.68
 },
 {
  "id_parte_sql": 69,
  "fecha": ISODate("2026-11-13T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 1,
   "nombre": "Mejoramiento vía Cusco–Huancarani",
   "empresa": "Constructora Andina Vial S.A.C."
  },
  "equipo": {
   "id_maquinaria": 2,
   "id_modelo": "CAT-950GC",
   "modelo": "Caterpillar 950 GC",
   "tipo": "CARGADOR_FRONTAL",
   "serie": "CAT0950GC5678",
   "tenencia": "PROPIA",
   "propietario": "Constructora Andina Vial S.A.C."
  },
  "operador": {
   "id_operador": 3,
   "nombre": "Hernán Sullca Mayta"
  },
  "horometro": {
   "inicio": 5480.7,
   "fin": 5490.2
  },
  "horas_trabajadas": 9.5,
  "horas_inactivas": 0.0,
  "combustible": {
   "galones": 45.43,
   "precio_galon": 16.8
  },
  "incidencias": [],
  "validado_por": "Luis Huallpa Sutta",
  "volumen_m3": 1155.86
 },
 {
  "id_parte_sql": 70,
  "fecha": ISODate("2026-11-14T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 1,
   "nombre": "Mejoramiento vía Cusco–Huancarani",
   "empresa": "Constructora Andina Vial S.A.C."
  },
  "equipo": {
   "id_maquinaria": 2,
   "id_modelo": "CAT-950GC",
   "modelo": "Caterpillar 950 GC",
   "tipo": "CARGADOR_FRONTAL",
   "serie": "CAT0950GC5678",
   "tenencia": "PROPIA",
   "propietario": "Constructora Andina Vial S.A.C."
  },
  "operador": {
   "id_operador": 3,
   "nombre": "Hernán Sullca Mayta"
  },
  "horometro": {
   "inicio": 5490.2,
   "fin": 5498.9
  },
  "horas_trabajadas": 8.7,
  "horas_inactivas": 1.0,
  "combustible": {
   "galones": 45.79,
   "precio_galon": 16.8
  },
  "incidencias": [],
  "validado_por": "Luis Huallpa Sutta",
  "volumen_m3": 1062.89
 },
 {
  "id_parte_sql": 71,
  "fecha": ISODate("2026-11-16T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 1,
   "nombre": "Mejoramiento vía Cusco–Huancarani",
   "empresa": "Constructora Andina Vial S.A.C."
  },
  "equipo": {
   "id_maquinaria": 2,
   "id_modelo": "CAT-950GC",
   "modelo": "Caterpillar 950 GC",
   "tipo": "CARGADOR_FRONTAL",
   "serie": "CAT0950GC5678",
   "tenencia": "PROPIA",
   "propietario": "Constructora Andina Vial S.A.C."
  },
  "operador": {
   "id_operador": 3,
   "nombre": "Hernán Sullca Mayta"
  },
  "horometro": {
   "inicio": 5498.9,
   "fin": 5508.1
  },
  "horas_trabajadas": 9.2,
  "horas_inactivas": 0.0,
  "combustible": {
   "galones": 46.77,
   "precio_galon": 16.8
  },
  "incidencias": [],
  "validado_por": "Luis Huallpa Sutta",
  "volumen_m3": 1180.69
 },
 {
  "id_parte_sql": 72,
  "fecha": ISODate("2026-11-17T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 1,
   "nombre": "Mejoramiento vía Cusco–Huancarani",
   "empresa": "Constructora Andina Vial S.A.C."
  },
  "equipo": {
   "id_maquinaria": 2,
   "id_modelo": "CAT-950GC",
   "modelo": "Caterpillar 950 GC",
   "tipo": "CARGADOR_FRONTAL",
   "serie": "CAT0950GC5678",
   "tenencia": "PROPIA",
   "propietario": "Constructora Andina Vial S.A.C."
  },
  "operador": {
   "id_operador": 3,
   "nombre": "Hernán Sullca Mayta"
  },
  "horometro": {
   "inicio": 5508.1,
   "fin": 5517.4
  },
  "horas_trabajadas": 9.3,
  "horas_inactivas": 0.0,
  "combustible": {
   "galones": 48.37,
   "precio_galon": 16.8
  },
  "incidencias": [],
  "validado_por": "Luis Huallpa Sutta",
  "volumen_m3": 1266.01
 },
 {
  "id_parte_sql": 73,
  "fecha": ISODate("2026-11-18T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 1,
   "nombre": "Mejoramiento vía Cusco–Huancarani",
   "empresa": "Constructora Andina Vial S.A.C."
  },
  "equipo": {
   "id_maquinaria": 2,
   "id_modelo": "CAT-950GC",
   "modelo": "Caterpillar 950 GC",
   "tipo": "CARGADOR_FRONTAL",
   "serie": "CAT0950GC5678",
   "tenencia": "PROPIA",
   "propietario": "Constructora Andina Vial S.A.C."
  },
  "operador": {
   "id_operador": 3,
   "nombre": "Hernán Sullca Mayta"
  },
  "horometro": {
   "inicio": 5517.4,
   "fin": 5524.2
  },
  "horas_trabajadas": 6.8,
  "horas_inactivas": 3.0,
  "combustible": {
   "galones": 35.72,
   "precio_galon": 16.8
  },
  "incidencias": [
   {
    "tipo": "BLOQUEO_VIA",
    "descripcion": "Bloqueo de vía de acceso por manifestación.",
    "horas_perdidas": 3.0,
    "costo_estimado": 781.92
   }
  ],
  "validado_por": "Luis Huallpa Sutta",
  "volumen_m3": 792.93
 },
 {
  "id_parte_sql": 74,
  "fecha": ISODate("2026-11-19T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 1,
   "nombre": "Mejoramiento vía Cusco–Huancarani",
   "empresa": "Constructora Andina Vial S.A.C."
  },
  "equipo": {
   "id_maquinaria": 2,
   "id_modelo": "CAT-950GC",
   "modelo": "Caterpillar 950 GC",
   "tipo": "CARGADOR_FRONTAL",
   "serie": "CAT0950GC5678",
   "tenencia": "PROPIA",
   "propietario": "Constructora Andina Vial S.A.C."
  },
  "operador": {
   "id_operador": 3,
   "nombre": "Hernán Sullca Mayta"
  },
  "horometro": {
   "inicio": 5524.2,
   "fin": 5532.3
  },
  "horas_trabajadas": 8.1,
  "horas_inactivas": 1.5,
  "combustible": {
   "galones": 44.93,
   "precio_galon": 16.8
  },
  "incidencias": [],
  "validado_por": "Luis Huallpa Sutta",
  "volumen_m3": 935.53
 },
 {
  "id_parte_sql": 75,
  "fecha": ISODate("2026-11-20T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 1,
   "nombre": "Mejoramiento vía Cusco–Huancarani",
   "empresa": "Constructora Andina Vial S.A.C."
  },
  "equipo": {
   "id_maquinaria": 2,
   "id_modelo": "CAT-950GC",
   "modelo": "Caterpillar 950 GC",
   "tipo": "CARGADOR_FRONTAL",
   "serie": "CAT0950GC5678",
   "tenencia": "PROPIA",
   "propietario": "Constructora Andina Vial S.A.C."
  },
  "operador": {
   "id_operador": 3,
   "nombre": "Hernán Sullca Mayta"
  },
  "horometro": {
   "inicio": 5532.3,
   "fin": 5541.8
  },
  "horas_trabajadas": 9.5,
  "horas_inactivas": 0.0,
  "combustible": {
   "galones": 51.85,
   "precio_galon": 16.8
  },
  "incidencias": [],
  "validado_por": "Luis Huallpa Sutta",
  "volumen_m3": 1343.2
 },
 {
  "id_parte_sql": 76,
  "fecha": ISODate("2026-11-21T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 1,
   "nombre": "Mejoramiento vía Cusco–Huancarani",
   "empresa": "Constructora Andina Vial S.A.C."
  },
  "equipo": {
   "id_maquinaria": 2,
   "id_modelo": "CAT-950GC",
   "modelo": "Caterpillar 950 GC",
   "tipo": "CARGADOR_FRONTAL",
   "serie": "CAT0950GC5678",
   "tenencia": "PROPIA",
   "propietario": "Constructora Andina Vial S.A.C."
  },
  "operador": {
   "id_operador": 3,
   "nombre": "Hernán Sullca Mayta"
  },
  "horometro": {
   "inicio": 5541.8,
   "fin": 5551.5
  },
  "horas_trabajadas": 9.7,
  "horas_inactivas": 0.0,
  "combustible": {
   "galones": 51.75,
   "precio_galon": 16.8
  },
  "incidencias": [],
  "validado_por": "Luis Huallpa Sutta",
  "volumen_m3": 1335.1
 },
 {
  "id_parte_sql": 77,
  "fecha": ISODate("2026-11-23T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 1,
   "nombre": "Mejoramiento vía Cusco–Huancarani",
   "empresa": "Constructora Andina Vial S.A.C."
  },
  "equipo": {
   "id_maquinaria": 2,
   "id_modelo": "CAT-950GC",
   "modelo": "Caterpillar 950 GC",
   "tipo": "CARGADOR_FRONTAL",
   "serie": "CAT0950GC5678",
   "tenencia": "PROPIA",
   "propietario": "Constructora Andina Vial S.A.C."
  },
  "operador": {
   "id_operador": 3,
   "nombre": "Hernán Sullca Mayta"
  },
  "horometro": {
   "inicio": 5551.5,
   "fin": 5557.3
  },
  "horas_trabajadas": 5.8,
  "horas_inactivas": 4.0,
  "combustible": {
   "galones": 30.54,
   "precio_galon": 16.8
  },
  "incidencias": [
   {
    "tipo": "BLOQUEO_VIA",
    "descripcion": "Bloqueo de vía de acceso por manifestación.",
    "horas_perdidas": 2.0,
    "costo_estimado": 521.28
   }
  ],
  "validado_por": "Luis Huallpa Sutta",
  "volumen_m3": 790.83
 },
 {
  "id_parte_sql": 78,
  "fecha": ISODate("2026-11-24T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 1,
   "nombre": "Mejoramiento vía Cusco–Huancarani",
   "empresa": "Constructora Andina Vial S.A.C."
  },
  "equipo": {
   "id_maquinaria": 2,
   "id_modelo": "CAT-950GC",
   "modelo": "Caterpillar 950 GC",
   "tipo": "CARGADOR_FRONTAL",
   "serie": "CAT0950GC5678",
   "tenencia": "PROPIA",
   "propietario": "Constructora Andina Vial S.A.C."
  },
  "operador": {
   "id_operador": 3,
   "nombre": "Hernán Sullca Mayta"
  },
  "horometro": {
   "inicio": 5557.3,
   "fin": 5565.9
  },
  "horas_trabajadas": 8.6,
  "horas_inactivas": 1.0,
  "combustible": {
   "galones": 42.76,
   "precio_galon": 16.8
  },
  "incidencias": [],
  "validado_por": "Luis Huallpa Sutta",
  "volumen_m3": 973.84
 },
 {
  "id_parte_sql": 79,
  "fecha": ISODate("2026-10-26T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 1,
   "nombre": "Mejoramiento vía Cusco–Huancarani",
   "empresa": "Constructora Andina Vial S.A.C."
  },
  "equipo": {
   "id_maquinaria": 10,
   "id_modelo": "VOL-FMX4406X4",
   "modelo": "Volvo FMX 440 6x4",
   "tipo": "VOLQUETE",
   "serie": "YV2XTY0A1R3331",
   "tenencia": "ALQUILADA",
   "propietario": "Rentamaq Perú S.A.C.",
   "placa": "F4K-871"
  },
  "operador": {
   "id_operador": 6,
   "nombre": "César Rojas Vílchez"
  },
  "horometro": {
   "inicio": 6172.0,
   "fin": 6180.3
  },
  "horas_trabajadas": 8.3,
  "horas_inactivas": 1.5,
  "combustible": {
   "galones": 48.15,
   "precio_galon": 16.8
  },
  "incidencias": [],
  "validado_por": "Luis Huallpa Sutta",
  "volumen_m3": 321.99
 },
 {
  "id_parte_sql": 80,
  "fecha": ISODate("2026-10-27T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 1,
   "nombre": "Mejoramiento vía Cusco–Huancarani",
   "empresa": "Constructora Andina Vial S.A.C."
  },
  "equipo": {
   "id_maquinaria": 10,
   "id_modelo": "VOL-FMX4406X4",
   "modelo": "Volvo FMX 440 6x4",
   "tipo": "VOLQUETE",
   "serie": "YV2XTY0A1R3331",
   "tenencia": "ALQUILADA",
   "propietario": "Rentamaq Perú S.A.C.",
   "placa": "F4K-871"
  },
  "operador": {
   "id_operador": 6,
   "nombre": "César Rojas Vílchez"
  },
  "horometro": {
   "inicio": 6180.3,
   "fin": 6189.5
  },
  "horas_trabajadas": 9.2,
  "horas_inactivas": 0.0,
  "combustible": {
   "galones": 49.03,
   "precio_galon": 16.8
  },
  "incidencias": [],
  "validado_por": "Luis Huallpa Sutta",
  "volumen_m3": 348.32
 },
 {
  "id_parte_sql": 81,
  "fecha": ISODate("2026-10-28T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 1,
   "nombre": "Mejoramiento vía Cusco–Huancarani",
   "empresa": "Constructora Andina Vial S.A.C."
  },
  "equipo": {
   "id_maquinaria": 10,
   "id_modelo": "VOL-FMX4406X4",
   "modelo": "Volvo FMX 440 6x4",
   "tipo": "VOLQUETE",
   "serie": "YV2XTY0A1R3331",
   "tenencia": "ALQUILADA",
   "propietario": "Rentamaq Perú S.A.C.",
   "placa": "F4K-871"
  },
  "operador": {
   "id_operador": 6,
   "nombre": "César Rojas Vílchez"
  },
  "horometro": {
   "inicio": 6189.5,
   "fin": 6199.3
  },
  "horas_trabajadas": 9.8,
  "horas_inactivas": 0.0,
  "combustible": {
   "galones": 52.29,
   "precio_galon": 16.8
  },
  "incidencias": [],
  "validado_por": "Luis Huallpa Sutta",
  "volumen_m3": 389.07
 },
 {
  "id_parte_sql": 82,
  "fecha": ISODate("2026-10-29T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 1,
   "nombre": "Mejoramiento vía Cusco–Huancarani",
   "empresa": "Constructora Andina Vial S.A.C."
  },
  "equipo": {
   "id_maquinaria": 10,
   "id_modelo": "VOL-FMX4406X4",
   "modelo": "Volvo FMX 440 6x4",
   "tipo": "VOLQUETE",
   "serie": "YV2XTY0A1R3331",
   "tenencia": "ALQUILADA",
   "propietario": "Rentamaq Perú S.A.C.",
   "placa": "F4K-871"
  },
  "operador": {
   "id_operador": 6,
   "nombre": "César Rojas Vílchez"
  },
  "horometro": {
   "inicio": 6199.3,
   "fin": 6209.3
  },
  "horas_trabajadas": 10.0,
  "horas_inactivas": 0.0,
  "combustible": {
   "galones": 56.2,
   "precio_galon": 16.8
  },
  "incidencias": [],
  "validado_por": "Luis Huallpa Sutta",
  "volumen_m3": 370.01
 },
 {
  "id_parte_sql": 83,
  "fecha": ISODate("2026-10-30T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 1,
   "nombre": "Mejoramiento vía Cusco–Huancarani",
   "empresa": "Constructora Andina Vial S.A.C."
  },
  "equipo": {
   "id_maquinaria": 10,
   "id_modelo": "VOL-FMX4406X4",
   "modelo": "Volvo FMX 440 6x4",
   "tipo": "VOLQUETE",
   "serie": "YV2XTY0A1R3331",
   "tenencia": "ALQUILADA",
   "propietario": "Rentamaq Perú S.A.C.",
   "placa": "F4K-871"
  },
  "operador": {
   "id_operador": 6,
   "nombre": "César Rojas Vílchez"
  },
  "horometro": {
   "inicio": 6209.3,
   "fin": 6218.8
  },
  "horas_trabajadas": 9.5,
  "horas_inactivas": 0.5,
  "combustible": {
   "galones": 52.35,
   "precio_galon": 16.8
  },
  "incidencias": [],
  "validado_por": "Luis Huallpa Sutta",
  "volumen_m3": 374.83
 },
 {
  "id_parte_sql": 84,
  "fecha": ISODate("2026-10-31T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 1,
   "nombre": "Mejoramiento vía Cusco–Huancarani",
   "empresa": "Constructora Andina Vial S.A.C."
  },
  "equipo": {
   "id_maquinaria": 10,
   "id_modelo": "VOL-FMX4406X4",
   "modelo": "Volvo FMX 440 6x4",
   "tipo": "VOLQUETE",
   "serie": "YV2XTY0A1R3331",
   "tenencia": "ALQUILADA",
   "propietario": "Rentamaq Perú S.A.C.",
   "placa": "F4K-871"
  },
  "operador": {
   "id_operador": 6,
   "nombre": "César Rojas Vílchez"
  },
  "horometro": {
   "inicio": 6218.8,
   "fin": 6226.3
  },
  "horas_trabajadas": 7.5,
  "horas_inactivas": 2.0,
  "combustible": {
   "galones": 43.99,
   "precio_galon": 16.8
  },
  "incidencias": [],
  "validado_por": "Luis Huallpa Sutta",
  "volumen_m3": 265.41
 },
 {
  "id_parte_sql": 85,
  "fecha": ISODate("2026-11-02T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 1,
   "nombre": "Mejoramiento vía Cusco–Huancarani",
   "empresa": "Constructora Andina Vial S.A.C."
  },
  "equipo": {
   "id_maquinaria": 10,
   "id_modelo": "VOL-FMX4406X4",
   "modelo": "Volvo FMX 440 6x4",
   "tipo": "VOLQUETE",
   "serie": "YV2XTY0A1R3331",
   "tenencia": "ALQUILADA",
   "propietario": "Rentamaq Perú S.A.C.",
   "placa": "F4K-871"
  },
  "operador": {
   "id_operador": 6,
   "nombre": "César Rojas Vílchez"
  },
  "horometro": {
   "inicio": 6226.3,
   "fin": 6233.2
  },
  "horas_trabajadas": 6.9,
  "horas_inactivas": 3.0,
  "combustible": {
   "galones": 43.97,
   "precio_galon": 16.8
  },
  "incidencias": [
   {
    "tipo": "CLIMA",
    "descripcion": "Lluvia intensa; se suspendió el trabajo por seguridad.",
    "horas_perdidas": 2.0,
    "costo_estimado": 544.8
   }
  ],
  "validado_por": "Luis Huallpa Sutta",
  "volumen_m3": 244.61
 },
 {
  "id_parte_sql": 86,
  "fecha": ISODate("2026-11-03T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 1,
   "nombre": "Mejoramiento vía Cusco–Huancarani",
   "empresa": "Constructora Andina Vial S.A.C."
  },
  "equipo": {
   "id_maquinaria": 10,
   "id_modelo": "VOL-FMX4406X4",
   "modelo": "Volvo FMX 440 6x4",
   "tipo": "VOLQUETE",
   "serie": "YV2XTY0A1R3331",
   "tenencia": "ALQUILADA",
   "propietario": "Rentamaq Perú S.A.C.",
   "placa": "F4K-871"
  },
  "operador": {
   "id_operador": 6,
   "nombre": "César Rojas Vílchez"
  },
  "horometro": {
   "inicio": 6233.2,
   "fin": 6242.6
  },
  "horas_trabajadas": 9.4,
  "horas_inactivas": 0.0,
  "combustible": {
   "galones": 59.31,
   "precio_galon": 16.8
  },
  "incidencias": [],
  "validado_por": "Luis Huallpa Sutta",
  "volumen_m3": 368.26
 },
 {
  "id_parte_sql": 87,
  "fecha": ISODate("2026-11-04T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 1,
   "nombre": "Mejoramiento vía Cusco–Huancarani",
   "empresa": "Constructora Andina Vial S.A.C."
  },
  "equipo": {
   "id_maquinaria": 10,
   "id_modelo": "VOL-FMX4406X4",
   "modelo": "Volvo FMX 440 6x4",
   "tipo": "VOLQUETE",
   "serie": "YV2XTY0A1R3331",
   "tenencia": "ALQUILADA",
   "propietario": "Rentamaq Perú S.A.C.",
   "placa": "F4K-871"
  },
  "operador": {
   "id_operador": 6,
   "nombre": "César Rojas Vílchez"
  },
  "horometro": {
   "inicio": 6242.6,
   "fin": 6251.0
  },
  "horas_trabajadas": 8.4,
  "horas_inactivas": 1.5,
  "combustible": {
   "galones": 45.77,
   "precio_galon": 16.8
  },
  "incidencias": [],
  "validado_por": "Luis Huallpa Sutta",
  "volumen_m3": 303.48
 },
 {
  "id_parte_sql": 88,
  "fecha": ISODate("2026-11-05T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 1,
   "nombre": "Mejoramiento vía Cusco–Huancarani",
   "empresa": "Constructora Andina Vial S.A.C."
  },
  "equipo": {
   "id_maquinaria": 10,
   "id_modelo": "VOL-FMX4406X4",
   "modelo": "Volvo FMX 440 6x4",
   "tipo": "VOLQUETE",
   "serie": "YV2XTY0A1R3331",
   "tenencia": "ALQUILADA",
   "propietario": "Rentamaq Perú S.A.C.",
   "placa": "F4K-871"
  },
  "operador": {
   "id_operador": 6,
   "nombre": "César Rojas Vílchez"
  },
  "horometro": {
   "inicio": 6251.0,
   "fin": 6260.4
  },
  "horas_trabajadas": 9.4,
  "horas_inactivas": 0.0,
  "combustible": {
   "galones": 51.73,
   "precio_galon": 16.8
  },
  "incidencias": [],
  "validado_por": "Luis Huallpa Sutta",
  "volumen_m3": 375.63
 },
 {
  "id_parte_sql": 89,
  "fecha": ISODate("2026-11-06T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 1,
   "nombre": "Mejoramiento vía Cusco–Huancarani",
   "empresa": "Constructora Andina Vial S.A.C."
  },
  "equipo": {
   "id_maquinaria": 10,
   "id_modelo": "VOL-FMX4406X4",
   "modelo": "Volvo FMX 440 6x4",
   "tipo": "VOLQUETE",
   "serie": "YV2XTY0A1R3331",
   "tenencia": "ALQUILADA",
   "propietario": "Rentamaq Perú S.A.C.",
   "placa": "F4K-871"
  },
  "operador": {
   "id_operador": 6,
   "nombre": "César Rojas Vílchez"
  },
  "horometro": {
   "inicio": 6260.4,
   "fin": 6270.4
  },
  "horas_trabajadas": 10.0,
  "horas_inactivas": 0.0,
  "combustible": {
   "galones": 56.66,
   "precio_galon": 16.8
  },
  "incidencias": [],
  "validado_por": "Luis Huallpa Sutta",
  "volumen_m3": 388.47
 },
 {
  "id_parte_sql": 90,
  "fecha": ISODate("2026-11-07T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 1,
   "nombre": "Mejoramiento vía Cusco–Huancarani",
   "empresa": "Constructora Andina Vial S.A.C."
  },
  "equipo": {
   "id_maquinaria": 10,
   "id_modelo": "VOL-FMX4406X4",
   "modelo": "Volvo FMX 440 6x4",
   "tipo": "VOLQUETE",
   "serie": "YV2XTY0A1R3331",
   "tenencia": "ALQUILADA",
   "propietario": "Rentamaq Perú S.A.C.",
   "placa": "F4K-871"
  },
  "operador": {
   "id_operador": 6,
   "nombre": "César Rojas Vílchez"
  },
  "horometro": {
   "inicio": 6270.4,
   "fin": 6280.1
  },
  "horas_trabajadas": 9.7,
  "horas_inactivas": 0.0,
  "combustible": {
   "galones": 55.71,
   "precio_galon": 16.8
  },
  "incidencias": [],
  "validado_por": "Luis Huallpa Sutta",
  "volumen_m3": 385.85
 },
 {
  "id_parte_sql": 91,
  "fecha": ISODate("2026-11-09T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 1,
   "nombre": "Mejoramiento vía Cusco–Huancarani",
   "empresa": "Constructora Andina Vial S.A.C."
  },
  "equipo": {
   "id_maquinaria": 10,
   "id_modelo": "VOL-FMX4406X4",
   "modelo": "Volvo FMX 440 6x4",
   "tipo": "VOLQUETE",
   "serie": "YV2XTY0A1R3331",
   "tenencia": "ALQUILADA",
   "propietario": "Rentamaq Perú S.A.C.",
   "placa": "F4K-871"
  },
  "operador": {
   "id_operador": 6,
   "nombre": "César Rojas Vílchez"
  },
  "horometro": {
   "inicio": 6280.1,
   "fin": 6287.8
  },
  "horas_trabajadas": 7.7,
  "horas_inactivas": 2.0,
  "combustible": {
   "galones": 43.95,
   "precio_galon": 16.8
  },
  "incidencias": [],
  "validado_por": "Luis Huallpa Sutta",
  "volumen_m3": 307.47
 },
 {
  "id_parte_sql": 92,
  "fecha": ISODate("2026-11-10T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 1,
   "nombre": "Mejoramiento vía Cusco–Huancarani",
   "empresa": "Constructora Andina Vial S.A.C."
  },
  "equipo": {
   "id_maquinaria": 10,
   "id_modelo": "VOL-FMX4406X4",
   "modelo": "Volvo FMX 440 6x4",
   "tipo": "VOLQUETE",
   "serie": "YV2XTY0A1R3331",
   "tenencia": "ALQUILADA",
   "propietario": "Rentamaq Perú S.A.C.",
   "placa": "F4K-871"
  },
  "operador": {
   "id_operador": 6,
   "nombre": "César Rojas Vílchez"
  },
  "horometro": {
   "inicio": 6287.8,
   "fin": 6297.1
  },
  "horas_trabajadas": 9.3,
  "horas_inactivas": 0.5,
  "combustible": {
   "galones": 57.33,
   "precio_galon": 16.8
  },
  "incidencias": [],
  "validado_por": "Luis Huallpa Sutta",
  "volumen_m3": 314.03
 },
 {
  "id_parte_sql": 93,
  "fecha": ISODate("2026-11-11T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 1,
   "nombre": "Mejoramiento vía Cusco–Huancarani",
   "empresa": "Constructora Andina Vial S.A.C."
  },
  "equipo": {
   "id_maquinaria": 10,
   "id_modelo": "VOL-FMX4406X4",
   "modelo": "Volvo FMX 440 6x4",
   "tipo": "VOLQUETE",
   "serie": "YV2XTY0A1R3331",
   "tenencia": "ALQUILADA",
   "propietario": "Rentamaq Perú S.A.C.",
   "placa": "F4K-871"
  },
  "operador": {
   "id_operador": 6,
   "nombre": "César Rojas Vílchez"
  },
  "horometro": {
   "inicio": 6297.1,
   "fin": 6305.1
  },
  "horas_trabajadas": 8.0,
  "horas_inactivas": 2.0,
  "combustible": {
   "galones": 43.09,
   "precio_galon": 16.8
  },
  "incidencias": [],
  "validado_por": "Luis Huallpa Sutta",
  "volumen_m3": 308.32
 },
 {
  "id_parte_sql": 94,
  "fecha": ISODate("2026-11-12T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 1,
   "nombre": "Mejoramiento vía Cusco–Huancarani",
   "empresa": "Constructora Andina Vial S.A.C."
  },
  "equipo": {
   "id_maquinaria": 10,
   "id_modelo": "VOL-FMX4406X4",
   "modelo": "Volvo FMX 440 6x4",
   "tipo": "VOLQUETE",
   "serie": "YV2XTY0A1R3331",
   "tenencia": "ALQUILADA",
   "propietario": "Rentamaq Perú S.A.C.",
   "placa": "F4K-871"
  },
  "operador": {
   "id_operador": 6,
   "nombre": "César Rojas Vílchez"
  },
  "horometro": {
   "inicio": 6305.1,
   "fin": 6314.3
  },
  "horas_trabajadas": 9.2,
  "horas_inactivas": 0.0,
  "combustible": {
   "galones": 57.8,
   "precio_galon": 16.8
  },
  "incidencias": [],
  "validado_por": "Luis Huallpa Sutta",
  "volumen_m3": 320.55
 },
 {
  "id_parte_sql": 95,
  "fecha": ISODate("2026-11-13T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 1,
   "nombre": "Mejoramiento vía Cusco–Huancarani",
   "empresa": "Constructora Andina Vial S.A.C."
  },
  "equipo": {
   "id_maquinaria": 10,
   "id_modelo": "VOL-FMX4406X4",
   "modelo": "Volvo FMX 440 6x4",
   "tipo": "VOLQUETE",
   "serie": "YV2XTY0A1R3331",
   "tenencia": "ALQUILADA",
   "propietario": "Rentamaq Perú S.A.C.",
   "placa": "F4K-871"
  },
  "operador": {
   "id_operador": 6,
   "nombre": "César Rojas Vílchez"
  },
  "horometro": {
   "inicio": 6314.3,
   "fin": 6323.6
  },
  "horas_trabajadas": 9.3,
  "horas_inactivas": 0.0,
  "combustible": {
   "galones": 58.49,
   "precio_galon": 16.8
  },
  "incidencias": [],
  "validado_por": "Luis Huallpa Sutta",
  "volumen_m3": 328.67
 },
 {
  "id_parte_sql": 96,
  "fecha": ISODate("2026-11-14T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 1,
   "nombre": "Mejoramiento vía Cusco–Huancarani",
   "empresa": "Constructora Andina Vial S.A.C."
  },
  "equipo": {
   "id_maquinaria": 10,
   "id_modelo": "VOL-FMX4406X4",
   "modelo": "Volvo FMX 440 6x4",
   "tipo": "VOLQUETE",
   "serie": "YV2XTY0A1R3331",
   "tenencia": "ALQUILADA",
   "propietario": "Rentamaq Perú S.A.C.",
   "placa": "F4K-871"
  },
  "operador": {
   "id_operador": 6,
   "nombre": "César Rojas Vílchez"
  },
  "horometro": {
   "inicio": 6323.6,
   "fin": 6333.5
  },
  "horas_trabajadas": 9.9,
  "horas_inactivas": 0.0,
  "combustible": {
   "galones": 53.55,
   "precio_galon": 16.8
  },
  "incidencias": [],
  "validado_por": "Luis Huallpa Sutta",
  "volumen_m3": 361.57
 },
 {
  "id_parte_sql": 97,
  "fecha": ISODate("2026-11-16T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 1,
   "nombre": "Mejoramiento vía Cusco–Huancarani",
   "empresa": "Constructora Andina Vial S.A.C."
  },
  "equipo": {
   "id_maquinaria": 10,
   "id_modelo": "VOL-FMX4406X4",
   "modelo": "Volvo FMX 440 6x4",
   "tipo": "VOLQUETE",
   "serie": "YV2XTY0A1R3331",
   "tenencia": "ALQUILADA",
   "propietario": "Rentamaq Perú S.A.C.",
   "placa": "F4K-871"
  },
  "operador": {
   "id_operador": 6,
   "nombre": "César Rojas Vílchez"
  },
  "horometro": {
   "inicio": 6333.5,
   "fin": 6341.9
  },
  "horas_trabajadas": 8.4,
  "horas_inactivas": 1.5,
  "combustible": {
   "galones": 46.38,
   "precio_galon": 16.8
  },
  "incidencias": [],
  "validado_por": "Luis Huallpa Sutta",
  "volumen_m3": 321.34
 },
 {
  "id_parte_sql": 98,
  "fecha": ISODate("2026-11-17T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 1,
   "nombre": "Mejoramiento vía Cusco–Huancarani",
   "empresa": "Constructora Andina Vial S.A.C."
  },
  "equipo": {
   "id_maquinaria": 10,
   "id_modelo": "VOL-FMX4406X4",
   "modelo": "Volvo FMX 440 6x4",
   "tipo": "VOLQUETE",
   "serie": "YV2XTY0A1R3331",
   "tenencia": "ALQUILADA",
   "propietario": "Rentamaq Perú S.A.C.",
   "placa": "F4K-871"
  },
  "operador": {
   "id_operador": 6,
   "nombre": "César Rojas Vílchez"
  },
  "horometro": {
   "inicio": 6341.9,
   "fin": 6351.3
  },
  "horas_trabajadas": 9.4,
  "horas_inactivas": 0.0,
  "combustible": {
   "galones": 55.79,
   "precio_galon": 16.8
  },
  "incidencias": [],
  "validado_por": "Luis Huallpa Sutta",
  "volumen_m3": 390.44
 },
 {
  "id_parte_sql": 99,
  "fecha": ISODate("2026-11-18T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 1,
   "nombre": "Mejoramiento vía Cusco–Huancarani",
   "empresa": "Constructora Andina Vial S.A.C."
  },
  "equipo": {
   "id_maquinaria": 10,
   "id_modelo": "VOL-FMX4406X4",
   "modelo": "Volvo FMX 440 6x4",
   "tipo": "VOLQUETE",
   "serie": "YV2XTY0A1R3331",
   "tenencia": "ALQUILADA",
   "propietario": "Rentamaq Perú S.A.C.",
   "placa": "F4K-871"
  },
  "operador": {
   "id_operador": 6,
   "nombre": "César Rojas Vílchez"
  },
  "horometro": {
   "inicio": 6351.3,
   "fin": 6360.7
  },
  "horas_trabajadas": 9.4,
  "horas_inactivas": 0.0,
  "combustible": {
   "galones": 52.6,
   "precio_galon": 16.8
  },
  "incidencias": [],
  "validado_por": "Luis Huallpa Sutta",
  "volumen_m3": 314.62
 },
 {
  "id_parte_sql": 100,
  "fecha": ISODate("2026-11-19T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 1,
   "nombre": "Mejoramiento vía Cusco–Huancarani",
   "empresa": "Constructora Andina Vial S.A.C."
  },
  "equipo": {
   "id_maquinaria": 10,
   "id_modelo": "VOL-FMX4406X4",
   "modelo": "Volvo FMX 440 6x4",
   "tipo": "VOLQUETE",
   "serie": "YV2XTY0A1R3331",
   "tenencia": "ALQUILADA",
   "propietario": "Rentamaq Perú S.A.C.",
   "placa": "F4K-871"
  },
  "operador": {
   "id_operador": 6,
   "nombre": "César Rojas Vílchez"
  },
  "horometro": {
   "inicio": 6360.7,
   "fin": 6370.3
  },
  "horas_trabajadas": 9.6,
  "horas_inactivas": 0.0,
  "combustible": {
   "galones": 55.03,
   "precio_galon": 16.8
  },
  "incidencias": [],
  "validado_por": "Luis Huallpa Sutta",
  "volumen_m3": 351.86
 },
 {
  "id_parte_sql": 101,
  "fecha": ISODate("2026-11-20T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 1,
   "nombre": "Mejoramiento vía Cusco–Huancarani",
   "empresa": "Constructora Andina Vial S.A.C."
  },
  "equipo": {
   "id_maquinaria": 10,
   "id_modelo": "VOL-FMX4406X4",
   "modelo": "Volvo FMX 440 6x4",
   "tipo": "VOLQUETE",
   "serie": "YV2XTY0A1R3331",
   "tenencia": "ALQUILADA",
   "propietario": "Rentamaq Perú S.A.C.",
   "placa": "F4K-871"
  },
  "operador": {
   "id_operador": 6,
   "nombre": "César Rojas Vílchez"
  },
  "horometro": {
   "inicio": 6370.3,
   "fin": 6377.7
  },
  "horas_trabajadas": 7.4,
  "horas_inactivas": 2.0,
  "combustible": {
   "galones": 45.37,
   "precio_galon": 16.8
  },
  "incidencias": [],
  "validado_por": "Luis Huallpa Sutta",
  "volumen_m3": 240.55
 },
 {
  "id_parte_sql": 102,
  "fecha": ISODate("2026-11-21T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 1,
   "nombre": "Mejoramiento vía Cusco–Huancarani",
   "empresa": "Constructora Andina Vial S.A.C."
  },
  "equipo": {
   "id_maquinaria": 10,
   "id_modelo": "VOL-FMX4406X4",
   "modelo": "Volvo FMX 440 6x4",
   "tipo": "VOLQUETE",
   "serie": "YV2XTY0A1R3331",
   "tenencia": "ALQUILADA",
   "propietario": "Rentamaq Perú S.A.C.",
   "placa": "F4K-871"
  },
  "operador": {
   "id_operador": 6,
   "nombre": "César Rojas Vílchez"
  },
  "horometro": {
   "inicio": 6377.7,
   "fin": 6387.4
  },
  "horas_trabajadas": 9.7,
  "horas_inactivas": 0.0,
  "combustible": {
   "galones": 54.82,
   "precio_galon": 16.8
  },
  "incidencias": [],
  "validado_por": "Luis Huallpa Sutta",
  "volumen_m3": 375.43
 },
 {
  "id_parte_sql": 103,
  "fecha": ISODate("2026-11-23T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 1,
   "nombre": "Mejoramiento vía Cusco–Huancarani",
   "empresa": "Constructora Andina Vial S.A.C."
  },
  "equipo": {
   "id_maquinaria": 10,
   "id_modelo": "VOL-FMX4406X4",
   "modelo": "Volvo FMX 440 6x4",
   "tipo": "VOLQUETE",
   "serie": "YV2XTY0A1R3331",
   "tenencia": "ALQUILADA",
   "propietario": "Rentamaq Perú S.A.C.",
   "placa": "F4K-871"
  },
  "operador": {
   "id_operador": 6,
   "nombre": "César Rojas Vílchez"
  },
  "horometro": {
   "inicio": 6387.4,
   "fin": 6397.0
  },
  "horas_trabajadas": 9.6,
  "horas_inactivas": 0.0,
  "combustible": {
   "galones": 61.37,
   "precio_galon": 16.8
  },
  "incidencias": [],
  "validado_por": "Luis Huallpa Sutta",
  "volumen_m3": 372.02
 },
 {
  "id_parte_sql": 104,
  "fecha": ISODate("2026-11-24T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 1,
   "nombre": "Mejoramiento vía Cusco–Huancarani",
   "empresa": "Constructora Andina Vial S.A.C."
  },
  "equipo": {
   "id_maquinaria": 10,
   "id_modelo": "VOL-FMX4406X4",
   "modelo": "Volvo FMX 440 6x4",
   "tipo": "VOLQUETE",
   "serie": "YV2XTY0A1R3331",
   "tenencia": "ALQUILADA",
   "propietario": "Rentamaq Perú S.A.C.",
   "placa": "F4K-871"
  },
  "operador": {
   "id_operador": 6,
   "nombre": "César Rojas Vílchez"
  },
  "horometro": {
   "inicio": 6397.0,
   "fin": 6405.9
  },
  "horas_trabajadas": 8.9,
  "horas_inactivas": 1.0,
  "combustible": {
   "galones": 56.04,
   "precio_galon": 16.8
  },
  "incidencias": [],
  "validado_por": "Luis Huallpa Sutta",
  "volumen_m3": 364.29
 },
 {
  "id_parte_sql": 105,
  "fecha": ISODate("2026-10-26T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 1,
   "nombre": "Mejoramiento vía Cusco–Huancarani",
   "empresa": "Constructora Andina Vial S.A.C."
  },
  "equipo": {
   "id_maquinaria": 11,
   "id_modelo": "VOL-FMX4406X4",
   "modelo": "Volvo FMX 440 6x4",
   "tipo": "VOLQUETE",
   "serie": "YV2XTY0A1R3332",
   "tenencia": "ALQUILADA",
   "propietario": "Rentamaq Perú S.A.C.",
   "placa": "F4K-872"
  },
  "operador": {
   "id_operador": 7,
   "nombre": "Marco Gutiérrez Paz"
  },
  "horometro": {
   "inicio": 5998.0,
   "fin": 6005.7
  },
  "horas_trabajadas": 7.7,
  "horas_inactivas": 2.0,
  "combustible": {
   "galones": 40.76,
   "precio_galon": 16.8
  },
  "incidencias": [],
  "validado_por": "Luis Huallpa Sutta",
  "volumen_m3": 264.68
 },
 {
  "id_parte_sql": 106,
  "fecha": ISODate("2026-10-27T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 1,
   "nombre": "Mejoramiento vía Cusco–Huancarani",
   "empresa": "Constructora Andina Vial S.A.C."
  },
  "equipo": {
   "id_maquinaria": 11,
   "id_modelo": "VOL-FMX4406X4",
   "modelo": "Volvo FMX 440 6x4",
   "tipo": "VOLQUETE",
   "serie": "YV2XTY0A1R3332",
   "tenencia": "ALQUILADA",
   "propietario": "Rentamaq Perú S.A.C.",
   "placa": "F4K-872"
  },
  "operador": {
   "id_operador": 7,
   "nombre": "Marco Gutiérrez Paz"
  },
  "horometro": {
   "inicio": 6005.7,
   "fin": 6015.4
  },
  "horas_trabajadas": 9.7,
  "horas_inactivas": 0.0,
  "combustible": {
   "galones": 51.47,
   "precio_galon": 16.8
  },
  "incidencias": [],
  "validado_por": "Luis Huallpa Sutta",
  "volumen_m3": 351.17
 },
 {
  "id_parte_sql": 107,
  "fecha": ISODate("2026-10-28T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 1,
   "nombre": "Mejoramiento vía Cusco–Huancarani",
   "empresa": "Constructora Andina Vial S.A.C."
  },
  "equipo": {
   "id_maquinaria": 11,
   "id_modelo": "VOL-FMX4406X4",
   "modelo": "Volvo FMX 440 6x4",
   "tipo": "VOLQUETE",
   "serie": "YV2XTY0A1R3332",
   "tenencia": "ALQUILADA",
   "propietario": "Rentamaq Perú S.A.C.",
   "placa": "F4K-872"
  },
  "operador": {
   "id_operador": 7,
   "nombre": "Marco Gutiérrez Paz"
  },
  "horometro": {
   "inicio": 6015.4,
   "fin": 6025.2
  },
  "horas_trabajadas": 9.8,
  "horas_inactivas": 0.0,
  "combustible": {
   "galones": 59.4,
   "precio_galon": 16.8
  },
  "incidencias": [],
  "validado_por": "Luis Huallpa Sutta",
  "volumen_m3": 383.76
 },
 {
  "id_parte_sql": 108,
  "fecha": ISODate("2026-10-29T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 1,
   "nombre": "Mejoramiento vía Cusco–Huancarani",
   "empresa": "Constructora Andina Vial S.A.C."
  },
  "equipo": {
   "id_maquinaria": 11,
   "id_modelo": "VOL-FMX4406X4",
   "modelo": "Volvo FMX 440 6x4",
   "tipo": "VOLQUETE",
   "serie": "YV2XTY0A1R3332",
   "tenencia": "ALQUILADA",
   "propietario": "Rentamaq Perú S.A.C.",
   "placa": "F4K-872"
  },
  "operador": {
   "id_operador": 7,
   "nombre": "Marco Gutiérrez Paz"
  },
  "horometro": {
   "inicio": 6025.2,
   "fin": 6035.0
  },
  "horas_trabajadas": 9.8,
  "horas_inactivas": 0.0,
  "combustible": {
   "galones": 60.7,
   "precio_galon": 16.8
  },
  "incidencias": [],
  "validado_por": "Luis Huallpa Sutta",
  "volumen_m3": 380.04
 },
 {
  "id_parte_sql": 109,
  "fecha": ISODate("2026-10-30T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 1,
   "nombre": "Mejoramiento vía Cusco–Huancarani",
   "empresa": "Constructora Andina Vial S.A.C."
  },
  "equipo": {
   "id_maquinaria": 11,
   "id_modelo": "VOL-FMX4406X4",
   "modelo": "Volvo FMX 440 6x4",
   "tipo": "VOLQUETE",
   "serie": "YV2XTY0A1R3332",
   "tenencia": "ALQUILADA",
   "propietario": "Rentamaq Perú S.A.C.",
   "placa": "F4K-872"
  },
  "operador": {
   "id_operador": 7,
   "nombre": "Marco Gutiérrez Paz"
  },
  "horometro": {
   "inicio": 6035.0,
   "fin": 6044.7
  },
  "horas_trabajadas": 9.7,
  "horas_inactivas": 0.0,
  "combustible": {
   "galones": 56.6,
   "precio_galon": 16.8
  },
  "incidencias": [],
  "validado_por": "Luis Huallpa Sutta",
  "volumen_m3": 340.83
 },
 {
  "id_parte_sql": 110,
  "fecha": ISODate("2026-10-31T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 1,
   "nombre": "Mejoramiento vía Cusco–Huancarani",
   "empresa": "Constructora Andina Vial S.A.C."
  },
  "equipo": {
   "id_maquinaria": 11,
   "id_modelo": "VOL-FMX4406X4",
   "modelo": "Volvo FMX 440 6x4",
   "tipo": "VOLQUETE",
   "serie": "YV2XTY0A1R3332",
   "tenencia": "ALQUILADA",
   "propietario": "Rentamaq Perú S.A.C.",
   "placa": "F4K-872"
  },
  "operador": {
   "id_operador": 7,
   "nombre": "Marco Gutiérrez Paz"
  },
  "horometro": {
   "inicio": 6044.7,
   "fin": 6054.0
  },
  "horas_trabajadas": 9.3,
  "horas_inactivas": 0.5,
  "combustible": {
   "galones": 54.59,
   "precio_galon": 16.8
  },
  "incidencias": [],
  "validado_por": "Luis Huallpa Sutta",
  "volumen_m3": 308.4
 },
 {
  "id_parte_sql": 111,
  "fecha": ISODate("2026-11-02T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 1,
   "nombre": "Mejoramiento vía Cusco–Huancarani",
   "empresa": "Constructora Andina Vial S.A.C."
  },
  "equipo": {
   "id_maquinaria": 11,
   "id_modelo": "VOL-FMX4406X4",
   "modelo": "Volvo FMX 440 6x4",
   "tipo": "VOLQUETE",
   "serie": "YV2XTY0A1R3332",
   "tenencia": "ALQUILADA",
   "propietario": "Rentamaq Perú S.A.C.",
   "placa": "F4K-872"
  },
  "operador": {
   "id_operador": 7,
   "nombre": "Marco Gutiérrez Paz"
  },
  "horometro": {
   "inicio": 6054.0,
   "fin": 6061.6
  },
  "horas_trabajadas": 7.6,
  "horas_inactivas": 2.0,
  "combustible": {
   "galones": 42.84,
   "precio_galon": 16.8
  },
  "incidencias": [],
  "validado_por": "Luis Huallpa Sutta",
  "volumen_m3": 283.2
 },
 {
  "id_parte_sql": 112,
  "fecha": ISODate("2026-11-03T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 1,
   "nombre": "Mejoramiento vía Cusco–Huancarani",
   "empresa": "Constructora Andina Vial S.A.C."
  },
  "equipo": {
   "id_maquinaria": 11,
   "id_modelo": "VOL-FMX4406X4",
   "modelo": "Volvo FMX 440 6x4",
   "tipo": "VOLQUETE",
   "serie": "YV2XTY0A1R3332",
   "tenencia": "ALQUILADA",
   "propietario": "Rentamaq Perú S.A.C.",
   "placa": "F4K-872"
  },
  "operador": {
   "id_operador": 7,
   "nombre": "Marco Gutiérrez Paz"
  },
  "horometro": {
   "inicio": 6061.6,
   "fin": 6071.3
  },
  "horas_trabajadas": 9.7,
  "horas_inactivas": 0.0,
  "combustible": {
   "galones": 54.85,
   "precio_galon": 16.8
  },
  "incidencias": [],
  "validado_por": "Luis Huallpa Sutta",
  "volumen_m3": 342.61
 },
 {
  "id_parte_sql": 113,
  "fecha": ISODate("2026-11-04T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 1,
   "nombre": "Mejoramiento vía Cusco–Huancarani",
   "empresa": "Constructora Andina Vial S.A.C."
  },
  "equipo": {
   "id_maquinaria": 11,
   "id_modelo": "VOL-FMX4406X4",
   "modelo": "Volvo FMX 440 6x4",
   "tipo": "VOLQUETE",
   "serie": "YV2XTY0A1R3332",
   "tenencia": "ALQUILADA",
   "propietario": "Rentamaq Perú S.A.C.",
   "placa": "F4K-872"
  },
  "operador": {
   "id_operador": 7,
   "nombre": "Marco Gutiérrez Paz"
  },
  "horometro": {
   "inicio": 6071.3,
   "fin": 6079.3
  },
  "horas_trabajadas": 8.0,
  "horas_inactivas": 1.5,
  "combustible": {
   "galones": 51.81,
   "precio_galon": 16.8
  },
  "incidencias": [],
  "validado_por": "Luis Huallpa Sutta",
  "volumen_m3": 272.17
 },
 {
  "id_parte_sql": 114,
  "fecha": ISODate("2026-11-05T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 1,
   "nombre": "Mejoramiento vía Cusco–Huancarani",
   "empresa": "Constructora Andina Vial S.A.C."
  },
  "equipo": {
   "id_maquinaria": 11,
   "id_modelo": "VOL-FMX4406X4",
   "modelo": "Volvo FMX 440 6x4",
   "tipo": "VOLQUETE",
   "serie": "YV2XTY0A1R3332",
   "tenencia": "ALQUILADA",
   "propietario": "Rentamaq Perú S.A.C.",
   "placa": "F4K-872"
  },
  "operador": {
   "id_operador": 7,
   "nombre": "Marco Gutiérrez Paz"
  },
  "horometro": {
   "inicio": 6079.3,
   "fin": 6089.1
  },
  "horas_trabajadas": 9.8,
  "horas_inactivas": 0.0,
  "combustible": {
   "galones": 53.37,
   "precio_galon": 16.8
  },
  "incidencias": [],
  "validado_por": "Luis Huallpa Sutta",
  "volumen_m3": 396.93
 },
 {
  "id_parte_sql": 115,
  "fecha": ISODate("2026-11-06T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 1,
   "nombre": "Mejoramiento vía Cusco–Huancarani",
   "empresa": "Constructora Andina Vial S.A.C."
  },
  "equipo": {
   "id_maquinaria": 11,
   "id_modelo": "VOL-FMX4406X4",
   "modelo": "Volvo FMX 440 6x4",
   "tipo": "VOLQUETE",
   "serie": "YV2XTY0A1R3332",
   "tenencia": "ALQUILADA",
   "propietario": "Rentamaq Perú S.A.C.",
   "placa": "F4K-872"
  },
  "operador": {
   "id_operador": 7,
   "nombre": "Marco Gutiérrez Paz"
  },
  "horometro": {
   "inicio": 6089.1,
   "fin": 6097.8
  },
  "horas_trabajadas": 8.7,
  "horas_inactivas": 1.0,
  "combustible": {
   "galones": 55.88,
   "precio_galon": 16.8
  },
  "incidencias": [],
  "validado_por": "Luis Huallpa Sutta",
  "volumen_m3": 302.29
 },
 {
  "id_parte_sql": 116,
  "fecha": ISODate("2026-11-07T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 1,
   "nombre": "Mejoramiento vía Cusco–Huancarani",
   "empresa": "Constructora Andina Vial S.A.C."
  },
  "equipo": {
   "id_maquinaria": 11,
   "id_modelo": "VOL-FMX4406X4",
   "modelo": "Volvo FMX 440 6x4",
   "tipo": "VOLQUETE",
   "serie": "YV2XTY0A1R3332",
   "tenencia": "ALQUILADA",
   "propietario": "Rentamaq Perú S.A.C.",
   "placa": "F4K-872"
  },
  "operador": {
   "id_operador": 7,
   "nombre": "Marco Gutiérrez Paz"
  },
  "horometro": {
   "inicio": 6097.8,
   "fin": 6107.2
  },
  "horas_trabajadas": 9.4,
  "horas_inactivas": 0.0,
  "combustible": {
   "galones": 55.3,
   "precio_galon": 16.8
  },
  "incidencias": [],
  "validado_por": "Luis Huallpa Sutta",
  "volumen_m3": 381.45
 },
 {
  "id_parte_sql": 117,
  "fecha": ISODate("2026-11-09T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 1,
   "nombre": "Mejoramiento vía Cusco–Huancarani",
   "empresa": "Constructora Andina Vial S.A.C."
  },
  "equipo": {
   "id_maquinaria": 11,
   "id_modelo": "VOL-FMX4406X4",
   "modelo": "Volvo FMX 440 6x4",
   "tipo": "VOLQUETE",
   "serie": "YV2XTY0A1R3332",
   "tenencia": "ALQUILADA",
   "propietario": "Rentamaq Perú S.A.C.",
   "placa": "F4K-872"
  },
  "operador": {
   "id_operador": 7,
   "nombre": "Marco Gutiérrez Paz"
  },
  "horometro": {
   "inicio": 6107.2,
   "fin": 6112.8
  },
  "horas_trabajadas": 5.6,
  "horas_inactivas": 4.0,
  "combustible": {
   "galones": 30.01,
   "precio_galon": 16.8
  },
  "incidencias": [
   {
    "tipo": "FALLA_MECANICA",
    "descripcion": "Falla en el sistema hidráulico; se esperó al mecánico.",
    "horas_perdidas": 2.0,
    "costo_estimado": 544.8
   }
  ],
  "validado_por": "Luis Huallpa Sutta",
  "volumen_m3": 201.25
 },
 {
  "id_parte_sql": 118,
  "fecha": ISODate("2026-11-10T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 1,
   "nombre": "Mejoramiento vía Cusco–Huancarani",
   "empresa": "Constructora Andina Vial S.A.C."
  },
  "equipo": {
   "id_maquinaria": 11,
   "id_modelo": "VOL-FMX4406X4",
   "modelo": "Volvo FMX 440 6x4",
   "tipo": "VOLQUETE",
   "serie": "YV2XTY0A1R3332",
   "tenencia": "ALQUILADA",
   "propietario": "Rentamaq Perú S.A.C.",
   "placa": "F4K-872"
  },
  "operador": {
   "id_operador": 7,
   "nombre": "Marco Gutiérrez Paz"
  },
  "horometro": {
   "inicio": 6112.8,
   "fin": 6122.2
  },
  "horas_trabajadas": 9.4,
  "horas_inactivas": 0.0,
  "combustible": {
   "galones": 51.67,
   "precio_galon": 16.8
  },
  "incidencias": [],
  "validado_por": "Luis Huallpa Sutta",
  "volumen_m3": 358.04
 },
 {
  "id_parte_sql": 119,
  "fecha": ISODate("2026-11-11T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 1,
   "nombre": "Mejoramiento vía Cusco–Huancarani",
   "empresa": "Constructora Andina Vial S.A.C."
  },
  "equipo": {
   "id_maquinaria": 11,
   "id_modelo": "VOL-FMX4406X4",
   "modelo": "Volvo FMX 440 6x4",
   "tipo": "VOLQUETE",
   "serie": "YV2XTY0A1R3332",
   "tenencia": "ALQUILADA",
   "propietario": "Rentamaq Perú S.A.C.",
   "placa": "F4K-872"
  },
  "operador": {
   "id_operador": 7,
   "nombre": "Marco Gutiérrez Paz"
  },
  "horometro": {
   "inicio": 6122.2,
   "fin": 6130.2
  },
  "horas_trabajadas": 8.0,
  "horas_inactivas": 1.5,
  "combustible": {
   "galones": 43.92,
   "precio_galon": 16.8
  },
  "incidencias": [],
  "validado_por": "Luis Huallpa Sutta",
  "volumen_m3": 293.65
 },
 {
  "id_parte_sql": 120,
  "fecha": ISODate("2026-11-12T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 1,
   "nombre": "Mejoramiento vía Cusco–Huancarani",
   "empresa": "Constructora Andina Vial S.A.C."
  },
  "equipo": {
   "id_maquinaria": 11,
   "id_modelo": "VOL-FMX4406X4",
   "modelo": "Volvo FMX 440 6x4",
   "tipo": "VOLQUETE",
   "serie": "YV2XTY0A1R3332",
   "tenencia": "ALQUILADA",
   "propietario": "Rentamaq Perú S.A.C.",
   "placa": "F4K-872"
  },
  "operador": {
   "id_operador": 7,
   "nombre": "Marco Gutiérrez Paz"
  },
  "horometro": {
   "inicio": 6130.2,
   "fin": 6138.9
  },
  "horas_trabajadas": 8.7,
  "horas_inactivas": 1.0,
  "combustible": {
   "galones": 51.25,
   "precio_galon": 16.8
  },
  "incidencias": [],
  "validado_por": "Luis Huallpa Sutta",
  "volumen_m3": 323.0
 },
 {
  "id_parte_sql": 121,
  "fecha": ISODate("2026-11-13T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 1,
   "nombre": "Mejoramiento vía Cusco–Huancarani",
   "empresa": "Constructora Andina Vial S.A.C."
  },
  "equipo": {
   "id_maquinaria": 11,
   "id_modelo": "VOL-FMX4406X4",
   "modelo": "Volvo FMX 440 6x4",
   "tipo": "VOLQUETE",
   "serie": "YV2XTY0A1R3332",
   "tenencia": "ALQUILADA",
   "propietario": "Rentamaq Perú S.A.C.",
   "placa": "F4K-872"
  },
  "operador": {
   "id_operador": 7,
   "nombre": "Marco Gutiérrez Paz"
  },
  "horometro": {
   "inicio": 6138.9,
   "fin": 6147.3
  },
  "horas_trabajadas": 8.4,
  "horas_inactivas": 1.0,
  "combustible": {
   "galones": 52.3,
   "precio_galon": 16.8
  },
  "incidencias": [],
  "validado_por": "Luis Huallpa Sutta",
  "volumen_m3": 312.31
 },
 {
  "id_parte_sql": 122,
  "fecha": ISODate("2026-11-14T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 1,
   "nombre": "Mejoramiento vía Cusco–Huancarani",
   "empresa": "Constructora Andina Vial S.A.C."
  },
  "equipo": {
   "id_maquinaria": 11,
   "id_modelo": "VOL-FMX4406X4",
   "modelo": "Volvo FMX 440 6x4",
   "tipo": "VOLQUETE",
   "serie": "YV2XTY0A1R3332",
   "tenencia": "ALQUILADA",
   "propietario": "Rentamaq Perú S.A.C.",
   "placa": "F4K-872"
  },
  "operador": {
   "id_operador": 7,
   "nombre": "Marco Gutiérrez Paz"
  },
  "horometro": {
   "inicio": 6147.3,
   "fin": 6156.5
  },
  "horas_trabajadas": 9.2,
  "horas_inactivas": 0.0,
  "combustible": {
   "galones": 58.24,
   "precio_galon": 16.8
  },
  "incidencias": [],
  "validado_por": "Luis Huallpa Sutta",
  "volumen_m3": 320.82
 },
 {
  "id_parte_sql": 123,
  "fecha": ISODate("2026-11-16T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 1,
   "nombre": "Mejoramiento vía Cusco–Huancarani",
   "empresa": "Constructora Andina Vial S.A.C."
  },
  "equipo": {
   "id_maquinaria": 11,
   "id_modelo": "VOL-FMX4406X4",
   "modelo": "Volvo FMX 440 6x4",
   "tipo": "VOLQUETE",
   "serie": "YV2XTY0A1R3332",
   "tenencia": "ALQUILADA",
   "propietario": "Rentamaq Perú S.A.C.",
   "placa": "F4K-872"
  },
  "operador": {
   "id_operador": 7,
   "nombre": "Marco Gutiérrez Paz"
  },
  "horometro": {
   "inicio": 6156.5,
   "fin": 6165.5
  },
  "horas_trabajadas": 9.0,
  "horas_inactivas": 1.0,
  "combustible": {
   "galones": 53.39,
   "precio_galon": 16.8
  },
  "incidencias": [],
  "validado_por": "Luis Huallpa Sutta",
  "volumen_m3": 332.47
 },
 {
  "id_parte_sql": 124,
  "fecha": ISODate("2026-11-17T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 1,
   "nombre": "Mejoramiento vía Cusco–Huancarani",
   "empresa": "Constructora Andina Vial S.A.C."
  },
  "equipo": {
   "id_maquinaria": 11,
   "id_modelo": "VOL-FMX4406X4",
   "modelo": "Volvo FMX 440 6x4",
   "tipo": "VOLQUETE",
   "serie": "YV2XTY0A1R3332",
   "tenencia": "ALQUILADA",
   "propietario": "Rentamaq Perú S.A.C.",
   "placa": "F4K-872"
  },
  "operador": {
   "id_operador": 7,
   "nombre": "Marco Gutiérrez Paz"
  },
  "horometro": {
   "inicio": 6165.5,
   "fin": 6174.5
  },
  "horas_trabajadas": 9.0,
  "horas_inactivas": 0.5,
  "combustible": {
   "galones": 50.73,
   "precio_galon": 16.8
  },
  "incidencias": [],
  "validado_por": "Luis Huallpa Sutta",
  "volumen_m3": 362.57
 },
 {
  "id_parte_sql": 125,
  "fecha": ISODate("2026-11-18T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 1,
   "nombre": "Mejoramiento vía Cusco–Huancarani",
   "empresa": "Constructora Andina Vial S.A.C."
  },
  "equipo": {
   "id_maquinaria": 11,
   "id_modelo": "VOL-FMX4406X4",
   "modelo": "Volvo FMX 440 6x4",
   "tipo": "VOLQUETE",
   "serie": "YV2XTY0A1R3332",
   "tenencia": "ALQUILADA",
   "propietario": "Rentamaq Perú S.A.C.",
   "placa": "F4K-872"
  },
  "operador": {
   "id_operador": 7,
   "nombre": "Marco Gutiérrez Paz"
  },
  "horometro": {
   "inicio": 6174.5,
   "fin": 6184.1
  },
  "horas_trabajadas": 9.6,
  "horas_inactivas": 0.0,
  "combustible": {
   "galones": 54.92,
   "precio_galon": 16.8
  },
  "incidencias": [],
  "validado_por": "Luis Huallpa Sutta",
  "volumen_m3": 401.02
 },
 {
  "id_parte_sql": 126,
  "fecha": ISODate("2026-11-19T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 1,
   "nombre": "Mejoramiento vía Cusco–Huancarani",
   "empresa": "Constructora Andina Vial S.A.C."
  },
  "equipo": {
   "id_maquinaria": 11,
   "id_modelo": "VOL-FMX4406X4",
   "modelo": "Volvo FMX 440 6x4",
   "tipo": "VOLQUETE",
   "serie": "YV2XTY0A1R3332",
   "tenencia": "ALQUILADA",
   "propietario": "Rentamaq Perú S.A.C.",
   "placa": "F4K-872"
  },
  "operador": {
   "id_operador": 7,
   "nombre": "Marco Gutiérrez Paz"
  },
  "horometro": {
   "inicio": 6184.1,
   "fin": 6193.5
  },
  "horas_trabajadas": 9.4,
  "horas_inactivas": 0.5,
  "combustible": {
   "galones": 55.53,
   "precio_galon": 16.8
  },
  "incidencias": [],
  "validado_por": "Luis Huallpa Sutta",
  "volumen_m3": 358.56
 },
 {
  "id_parte_sql": 127,
  "fecha": ISODate("2026-11-20T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 1,
   "nombre": "Mejoramiento vía Cusco–Huancarani",
   "empresa": "Constructora Andina Vial S.A.C."
  },
  "equipo": {
   "id_maquinaria": 11,
   "id_modelo": "VOL-FMX4406X4",
   "modelo": "Volvo FMX 440 6x4",
   "tipo": "VOLQUETE",
   "serie": "YV2XTY0A1R3332",
   "tenencia": "ALQUILADA",
   "propietario": "Rentamaq Perú S.A.C.",
   "placa": "F4K-872"
  },
  "operador": {
   "id_operador": 7,
   "nombre": "Marco Gutiérrez Paz"
  },
  "horometro": {
   "inicio": 6193.5,
   "fin": 6202.8
  },
  "horas_trabajadas": 9.3,
  "horas_inactivas": 0.0,
  "combustible": {
   "galones": 55.08,
   "precio_galon": 16.8
  },
  "incidencias": [],
  "validado_por": "Luis Huallpa Sutta",
  "volumen_m3": 313.82
 },
 {
  "id_parte_sql": 128,
  "fecha": ISODate("2026-11-21T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 1,
   "nombre": "Mejoramiento vía Cusco–Huancarani",
   "empresa": "Constructora Andina Vial S.A.C."
  },
  "equipo": {
   "id_maquinaria": 11,
   "id_modelo": "VOL-FMX4406X4",
   "modelo": "Volvo FMX 440 6x4",
   "tipo": "VOLQUETE",
   "serie": "YV2XTY0A1R3332",
   "tenencia": "ALQUILADA",
   "propietario": "Rentamaq Perú S.A.C.",
   "placa": "F4K-872"
  },
  "operador": {
   "id_operador": 7,
   "nombre": "Marco Gutiérrez Paz"
  },
  "horometro": {
   "inicio": 6202.8,
   "fin": 6211.7
  },
  "horas_trabajadas": 8.9,
  "horas_inactivas": 0.5,
  "combustible": {
   "galones": 54.71,
   "precio_galon": 16.8
  },
  "incidencias": [],
  "validado_por": "Luis Huallpa Sutta",
  "volumen_m3": 370.31
 },
 {
  "id_parte_sql": 129,
  "fecha": ISODate("2026-11-23T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 1,
   "nombre": "Mejoramiento vía Cusco–Huancarani",
   "empresa": "Constructora Andina Vial S.A.C."
  },
  "equipo": {
   "id_maquinaria": 11,
   "id_modelo": "VOL-FMX4406X4",
   "modelo": "Volvo FMX 440 6x4",
   "tipo": "VOLQUETE",
   "serie": "YV2XTY0A1R3332",
   "tenencia": "ALQUILADA",
   "propietario": "Rentamaq Perú S.A.C.",
   "placa": "F4K-872"
  },
  "operador": {
   "id_operador": 7,
   "nombre": "Marco Gutiérrez Paz"
  },
  "horometro": {
   "inicio": 6211.7,
   "fin": 6219.3
  },
  "horas_trabajadas": 7.6,
  "horas_inactivas": 2.0,
  "combustible": {
   "galones": 47.55,
   "precio_galon": 16.8
  },
  "incidencias": [],
  "validado_por": "Luis Huallpa Sutta",
  "volumen_m3": 254.96
 },
 {
  "id_parte_sql": 130,
  "fecha": ISODate("2026-11-24T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 1,
   "nombre": "Mejoramiento vía Cusco–Huancarani",
   "empresa": "Constructora Andina Vial S.A.C."
  },
  "equipo": {
   "id_maquinaria": 11,
   "id_modelo": "VOL-FMX4406X4",
   "modelo": "Volvo FMX 440 6x4",
   "tipo": "VOLQUETE",
   "serie": "YV2XTY0A1R3332",
   "tenencia": "ALQUILADA",
   "propietario": "Rentamaq Perú S.A.C.",
   "placa": "F4K-872"
  },
  "operador": {
   "id_operador": 7,
   "nombre": "Marco Gutiérrez Paz"
  },
  "horometro": {
   "inicio": 6219.3,
   "fin": 6227.9
  },
  "horas_trabajadas": 8.6,
  "horas_inactivas": 1.0,
  "combustible": {
   "galones": 45.6,
   "precio_galon": 16.8
  },
  "incidencias": [],
  "validado_por": "Luis Huallpa Sutta",
  "volumen_m3": 331.46
 },
 {
  "id_parte_sql": 131,
  "fecha": ISODate("2026-10-26T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 1,
   "nombre": "Mejoramiento vía Cusco–Huancarani",
   "empresa": "Constructora Andina Vial S.A.C."
  },
  "equipo": {
   "id_maquinaria": 13,
   "id_modelo": "CAT-CS56B",
   "modelo": "Caterpillar CS56B",
   "tipo": "RODILLO",
   "serie": "CATCS56BR4444",
   "tenencia": "ALQUILADA",
   "propietario": "Rentamaq Perú S.A.C."
  },
  "operador": {
   "id_operador": 9,
   "nombre": "Félix Chávez Ríos"
  },
  "horometro": {
   "inicio": 5216.0,
   "fin": 5224.0
  },
  "horas_trabajadas": 8.0,
  "horas_inactivas": 1.5,
  "combustible": {
   "galones": 25.34,
   "precio_galon": 16.8
  },
  "incidencias": [],
  "validado_por": "Luis Huallpa Sutta"
 },
 {
  "id_parte_sql": 132,
  "fecha": ISODate("2026-10-27T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 1,
   "nombre": "Mejoramiento vía Cusco–Huancarani",
   "empresa": "Constructora Andina Vial S.A.C."
  },
  "equipo": {
   "id_maquinaria": 13,
   "id_modelo": "CAT-CS56B",
   "modelo": "Caterpillar CS56B",
   "tipo": "RODILLO",
   "serie": "CATCS56BR4444",
   "tenencia": "ALQUILADA",
   "propietario": "Rentamaq Perú S.A.C."
  },
  "operador": {
   "id_operador": 9,
   "nombre": "Félix Chávez Ríos"
  },
  "horometro": {
   "inicio": 5224.0,
   "fin": 5233.3
  },
  "horas_trabajadas": 9.3,
  "horas_inactivas": 0.0,
  "combustible": {
   "galones": 28.26,
   "precio_galon": 16.8
  },
  "incidencias": [],
  "validado_por": "Luis Huallpa Sutta"
 },
 {
  "id_parte_sql": 133,
  "fecha": ISODate("2026-10-28T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 1,
   "nombre": "Mejoramiento vía Cusco–Huancarani",
   "empresa": "Constructora Andina Vial S.A.C."
  },
  "equipo": {
   "id_maquinaria": 13,
   "id_modelo": "CAT-CS56B",
   "modelo": "Caterpillar CS56B",
   "tipo": "RODILLO",
   "serie": "CATCS56BR4444",
   "tenencia": "ALQUILADA",
   "propietario": "Rentamaq Perú S.A.C."
  },
  "operador": {
   "id_operador": 9,
   "nombre": "Félix Chávez Ríos"
  },
  "horometro": {
   "inicio": 5233.3,
   "fin": 5243.1
  },
  "horas_trabajadas": 9.8,
  "horas_inactivas": 0.0,
  "combustible": {
   "galones": 30.32,
   "precio_galon": 16.8
  },
  "incidencias": [],
  "validado_por": "Luis Huallpa Sutta"
 },
 {
  "id_parte_sql": 134,
  "fecha": ISODate("2026-10-29T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 1,
   "nombre": "Mejoramiento vía Cusco–Huancarani",
   "empresa": "Constructora Andina Vial S.A.C."
  },
  "equipo": {
   "id_maquinaria": 13,
   "id_modelo": "CAT-CS56B",
   "modelo": "Caterpillar CS56B",
   "tipo": "RODILLO",
   "serie": "CATCS56BR4444",
   "tenencia": "ALQUILADA",
   "propietario": "Rentamaq Perú S.A.C."
  },
  "operador": {
   "id_operador": 9,
   "nombre": "Félix Chávez Ríos"
  },
  "horometro": {
   "inicio": 5243.1,
   "fin": 5252.4
  },
  "horas_trabajadas": 9.3,
  "horas_inactivas": 0.0,
  "combustible": {
   "galones": 32.82,
   "precio_galon": 16.8
  },
  "incidencias": [],
  "validado_por": "Luis Huallpa Sutta"
 },
 {
  "id_parte_sql": 135,
  "fecha": ISODate("2026-10-30T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 1,
   "nombre": "Mejoramiento vía Cusco–Huancarani",
   "empresa": "Constructora Andina Vial S.A.C."
  },
  "equipo": {
   "id_maquinaria": 13,
   "id_modelo": "CAT-CS56B",
   "modelo": "Caterpillar CS56B",
   "tipo": "RODILLO",
   "serie": "CATCS56BR4444",
   "tenencia": "ALQUILADA",
   "propietario": "Rentamaq Perú S.A.C."
  },
  "operador": {
   "id_operador": 9,
   "nombre": "Félix Chávez Ríos"
  },
  "horometro": {
   "inicio": 5252.4,
   "fin": 5262.1
  },
  "horas_trabajadas": 9.7,
  "horas_inactivas": 0.0,
  "combustible": {
   "galones": 28.36,
   "precio_galon": 16.8
  },
  "incidencias": [],
  "validado_por": "Luis Huallpa Sutta"
 },
 {
  "id_parte_sql": 136,
  "fecha": ISODate("2026-10-31T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 1,
   "nombre": "Mejoramiento vía Cusco–Huancarani",
   "empresa": "Constructora Andina Vial S.A.C."
  },
  "equipo": {
   "id_maquinaria": 13,
   "id_modelo": "CAT-CS56B",
   "modelo": "Caterpillar CS56B",
   "tipo": "RODILLO",
   "serie": "CATCS56BR4444",
   "tenencia": "ALQUILADA",
   "propietario": "Rentamaq Perú S.A.C."
  },
  "operador": {
   "id_operador": 9,
   "nombre": "Félix Chávez Ríos"
  },
  "horometro": {
   "inicio": 5262.1,
   "fin": 5271.2
  },
  "horas_trabajadas": 9.1,
  "horas_inactivas": 0.5,
  "combustible": {
   "galones": 26.84,
   "precio_galon": 16.8
  },
  "incidencias": [],
  "validado_por": "Luis Huallpa Sutta"
 },
 {
  "id_parte_sql": 137,
  "fecha": ISODate("2026-11-02T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 1,
   "nombre": "Mejoramiento vía Cusco–Huancarani",
   "empresa": "Constructora Andina Vial S.A.C."
  },
  "equipo": {
   "id_maquinaria": 13,
   "id_modelo": "CAT-CS56B",
   "modelo": "Caterpillar CS56B",
   "tipo": "RODILLO",
   "serie": "CATCS56BR4444",
   "tenencia": "ALQUILADA",
   "propietario": "Rentamaq Perú S.A.C."
  },
  "operador": {
   "id_operador": 9,
   "nombre": "Félix Chávez Ríos"
  },
  "horometro": {
   "inicio": 5271.2,
   "fin": 5279.7
  },
  "horas_trabajadas": 8.5,
  "horas_inactivas": 1.0,
  "combustible": {
   "galones": 25.53,
   "precio_galon": 16.8
  },
  "incidencias": [],
  "validado_por": "Luis Huallpa Sutta"
 },
 {
  "id_parte_sql": 138,
  "fecha": ISODate("2026-11-03T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 1,
   "nombre": "Mejoramiento vía Cusco–Huancarani",
   "empresa": "Constructora Andina Vial S.A.C."
  },
  "equipo": {
   "id_maquinaria": 13,
   "id_modelo": "CAT-CS56B",
   "modelo": "Caterpillar CS56B",
   "tipo": "RODILLO",
   "serie": "CATCS56BR4444",
   "tenencia": "ALQUILADA",
   "propietario": "Rentamaq Perú S.A.C."
  },
  "operador": {
   "id_operador": 9,
   "nombre": "Félix Chávez Ríos"
  },
  "horometro": {
   "inicio": 5279.7,
   "fin": 5288.4
  },
  "horas_trabajadas": 8.7,
  "horas_inactivas": 1.0,
  "combustible": {
   "galones": 26.95,
   "precio_galon": 16.8
  },
  "incidencias": [],
  "validado_por": "Luis Huallpa Sutta"
 },
 {
  "id_parte_sql": 139,
  "fecha": ISODate("2026-11-04T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 1,
   "nombre": "Mejoramiento vía Cusco–Huancarani",
   "empresa": "Constructora Andina Vial S.A.C."
  },
  "equipo": {
   "id_maquinaria": 13,
   "id_modelo": "CAT-CS56B",
   "modelo": "Caterpillar CS56B",
   "tipo": "RODILLO",
   "serie": "CATCS56BR4444",
   "tenencia": "ALQUILADA",
   "propietario": "Rentamaq Perú S.A.C."
  },
  "operador": {
   "id_operador": 9,
   "nombre": "Félix Chávez Ríos"
  },
  "horometro": {
   "inicio": 5288.4,
   "fin": 5297.4
  },
  "horas_trabajadas": 9.0,
  "horas_inactivas": 0.5,
  "combustible": {
   "galones": 27.99,
   "precio_galon": 16.8
  },
  "incidencias": [],
  "validado_por": "Luis Huallpa Sutta"
 },
 {
  "id_parte_sql": 140,
  "fecha": ISODate("2026-11-05T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 1,
   "nombre": "Mejoramiento vía Cusco–Huancarani",
   "empresa": "Constructora Andina Vial S.A.C."
  },
  "equipo": {
   "id_maquinaria": 13,
   "id_modelo": "CAT-CS56B",
   "modelo": "Caterpillar CS56B",
   "tipo": "RODILLO",
   "serie": "CATCS56BR4444",
   "tenencia": "ALQUILADA",
   "propietario": "Rentamaq Perú S.A.C."
  },
  "operador": {
   "id_operador": 9,
   "nombre": "Félix Chávez Ríos"
  },
  "horometro": {
   "inicio": 5297.4,
   "fin": 5305.1
  },
  "horas_trabajadas": 7.7,
  "horas_inactivas": 2.0,
  "combustible": {
   "galones": 25.31,
   "precio_galon": 16.8
  },
  "incidencias": [
   {
    "tipo": "BLOQUEO_VIA",
    "descripcion": "Bloqueo de vía de acceso por manifestación.",
    "horas_perdidas": 2.0,
    "costo_estimado": 460.8
   }
  ],
  "validado_por": "Luis Huallpa Sutta"
 },
 {
  "id_parte_sql": 141,
  "fecha": ISODate("2026-11-06T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 1,
   "nombre": "Mejoramiento vía Cusco–Huancarani",
   "empresa": "Constructora Andina Vial S.A.C."
  },
  "equipo": {
   "id_maquinaria": 13,
   "id_modelo": "CAT-CS56B",
   "modelo": "Caterpillar CS56B",
   "tipo": "RODILLO",
   "serie": "CATCS56BR4444",
   "tenencia": "ALQUILADA",
   "propietario": "Rentamaq Perú S.A.C."
  },
  "operador": {
   "id_operador": 9,
   "nombre": "Félix Chávez Ríos"
  },
  "horometro": {
   "inicio": 5305.1,
   "fin": 5311.7
  },
  "horas_trabajadas": 6.6,
  "horas_inactivas": 3.0,
  "combustible": {
   "galones": 19.03,
   "precio_galon": 16.8
  },
  "incidencias": [
   {
    "tipo": "CLIMA",
    "descripcion": "Lluvia intensa; se suspendió el trabajo por seguridad.",
    "horas_perdidas": 3.0,
    "costo_estimado": 691.2
   }
  ],
  "validado_por": "Luis Huallpa Sutta"
 },
 {
  "id_parte_sql": 142,
  "fecha": ISODate("2026-11-07T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 1,
   "nombre": "Mejoramiento vía Cusco–Huancarani",
   "empresa": "Constructora Andina Vial S.A.C."
  },
  "equipo": {
   "id_maquinaria": 13,
   "id_modelo": "CAT-CS56B",
   "modelo": "Caterpillar CS56B",
   "tipo": "RODILLO",
   "serie": "CATCS56BR4444",
   "tenencia": "ALQUILADA",
   "propietario": "Rentamaq Perú S.A.C."
  },
  "operador": {
   "id_operador": 9,
   "nombre": "Félix Chávez Ríos"
  },
  "horometro": {
   "inicio": 5311.7,
   "fin": 5321.1
  },
  "horas_trabajadas": 9.4,
  "horas_inactivas": 0.0,
  "combustible": {
   "galones": 31.32,
   "precio_galon": 16.8
  },
  "incidencias": [],
  "validado_por": "Luis Huallpa Sutta"
 },
 {
  "id_parte_sql": 143,
  "fecha": ISODate("2026-11-09T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 1,
   "nombre": "Mejoramiento vía Cusco–Huancarani",
   "empresa": "Constructora Andina Vial S.A.C."
  },
  "equipo": {
   "id_maquinaria": 13,
   "id_modelo": "CAT-CS56B",
   "modelo": "Caterpillar CS56B",
   "tipo": "RODILLO",
   "serie": "CATCS56BR4444",
   "tenencia": "ALQUILADA",
   "propietario": "Rentamaq Perú S.A.C."
  },
  "operador": {
   "id_operador": 9,
   "nombre": "Félix Chávez Ríos"
  },
  "horometro": {
   "inicio": 5321.1,
   "fin": 5325.8
  },
  "horas_trabajadas": 4.7,
  "horas_inactivas": 5.0,
  "combustible": {
   "galones": 15.21,
   "precio_galon": 16.8
  },
  "incidencias": [
   {
    "tipo": "CLIMA",
    "descripcion": "Lluvia intensa; se suspendió el trabajo por seguridad.",
    "horas_perdidas": 3.0,
    "costo_estimado": 691.2
   }
  ],
  "validado_por": "Luis Huallpa Sutta"
 },
 {
  "id_parte_sql": 144,
  "fecha": ISODate("2026-11-10T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 1,
   "nombre": "Mejoramiento vía Cusco–Huancarani",
   "empresa": "Constructora Andina Vial S.A.C."
  },
  "equipo": {
   "id_maquinaria": 13,
   "id_modelo": "CAT-CS56B",
   "modelo": "Caterpillar CS56B",
   "tipo": "RODILLO",
   "serie": "CATCS56BR4444",
   "tenencia": "ALQUILADA",
   "propietario": "Rentamaq Perú S.A.C."
  },
  "operador": {
   "id_operador": 9,
   "nombre": "Félix Chávez Ríos"
  },
  "horometro": {
   "inicio": 5325.8,
   "fin": 5333.3
  },
  "horas_trabajadas": 7.5,
  "horas_inactivas": 2.0,
  "combustible": {
   "galones": 25.28,
   "precio_galon": 16.8
  },
  "incidencias": [],
  "validado_por": "Luis Huallpa Sutta"
 },
 {
  "id_parte_sql": 145,
  "fecha": ISODate("2026-11-11T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 1,
   "nombre": "Mejoramiento vía Cusco–Huancarani",
   "empresa": "Constructora Andina Vial S.A.C."
  },
  "equipo": {
   "id_maquinaria": 13,
   "id_modelo": "CAT-CS56B",
   "modelo": "Caterpillar CS56B",
   "tipo": "RODILLO",
   "serie": "CATCS56BR4444",
   "tenencia": "ALQUILADA",
   "propietario": "Rentamaq Perú S.A.C."
  },
  "operador": {
   "id_operador": 9,
   "nombre": "Félix Chávez Ríos"
  },
  "horometro": {
   "inicio": 5333.3,
   "fin": 5342.2
  },
  "horas_trabajadas": 8.9,
  "horas_inactivas": 0.5,
  "combustible": {
   "galones": 31.31,
   "precio_galon": 16.8
  },
  "incidencias": [],
  "validado_por": "Luis Huallpa Sutta"
 },
 {
  "id_parte_sql": 146,
  "fecha": ISODate("2026-11-12T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 1,
   "nombre": "Mejoramiento vía Cusco–Huancarani",
   "empresa": "Constructora Andina Vial S.A.C."
  },
  "equipo": {
   "id_maquinaria": 13,
   "id_modelo": "CAT-CS56B",
   "modelo": "Caterpillar CS56B",
   "tipo": "RODILLO",
   "serie": "CATCS56BR4444",
   "tenencia": "ALQUILADA",
   "propietario": "Rentamaq Perú S.A.C."
  },
  "operador": {
   "id_operador": 9,
   "nombre": "Félix Chávez Ríos"
  },
  "horometro": {
   "inicio": 5342.2,
   "fin": 5349.8
  },
  "horas_trabajadas": 7.6,
  "horas_inactivas": 2.0,
  "combustible": {
   "galones": 22.07,
   "precio_galon": 16.8
  },
  "incidencias": [],
  "validado_por": "Luis Huallpa Sutta"
 },
 {
  "id_parte_sql": 147,
  "fecha": ISODate("2026-11-13T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 1,
   "nombre": "Mejoramiento vía Cusco–Huancarani",
   "empresa": "Constructora Andina Vial S.A.C."
  },
  "equipo": {
   "id_maquinaria": 13,
   "id_modelo": "CAT-CS56B",
   "modelo": "Caterpillar CS56B",
   "tipo": "RODILLO",
   "serie": "CATCS56BR4444",
   "tenencia": "ALQUILADA",
   "propietario": "Rentamaq Perú S.A.C."
  },
  "operador": {
   "id_operador": 9,
   "nombre": "Félix Chávez Ríos"
  },
  "horometro": {
   "inicio": 5349.8,
   "fin": 5357.3
  },
  "horas_trabajadas": 7.5,
  "horas_inactivas": 2.0,
  "combustible": {
   "galones": 23.8,
   "precio_galon": 16.8
  },
  "incidencias": [],
  "validado_por": "Luis Huallpa Sutta"
 },
 {
  "id_parte_sql": 148,
  "fecha": ISODate("2026-11-14T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 1,
   "nombre": "Mejoramiento vía Cusco–Huancarani",
   "empresa": "Constructora Andina Vial S.A.C."
  },
  "equipo": {
   "id_maquinaria": 13,
   "id_modelo": "CAT-CS56B",
   "modelo": "Caterpillar CS56B",
   "tipo": "RODILLO",
   "serie": "CATCS56BR4444",
   "tenencia": "ALQUILADA",
   "propietario": "Rentamaq Perú S.A.C."
  },
  "operador": {
   "id_operador": 9,
   "nombre": "Félix Chávez Ríos"
  },
  "horometro": {
   "inicio": 5357.3,
   "fin": 5366.9
  },
  "horas_trabajadas": 9.6,
  "horas_inactivas": 0.0,
  "combustible": {
   "galones": 30.98,
   "precio_galon": 16.8
  },
  "incidencias": [],
  "validado_por": "Luis Huallpa Sutta"
 },
 {
  "id_parte_sql": 149,
  "fecha": ISODate("2026-11-16T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 1,
   "nombre": "Mejoramiento vía Cusco–Huancarani",
   "empresa": "Constructora Andina Vial S.A.C."
  },
  "equipo": {
   "id_maquinaria": 13,
   "id_modelo": "CAT-CS56B",
   "modelo": "Caterpillar CS56B",
   "tipo": "RODILLO",
   "serie": "CATCS56BR4444",
   "tenencia": "ALQUILADA",
   "propietario": "Rentamaq Perú S.A.C."
  },
  "operador": {
   "id_operador": 9,
   "nombre": "Félix Chávez Ríos"
  },
  "horometro": {
   "inicio": 5366.9,
   "fin": 5375.2
  },
  "horas_trabajadas": 8.3,
  "horas_inactivas": 1.0,
  "combustible": {
   "galones": 28.22,
   "precio_galon": 16.8
  },
  "incidencias": [],
  "validado_por": "Luis Huallpa Sutta"
 },
 {
  "id_parte_sql": 150,
  "fecha": ISODate("2026-11-17T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 1,
   "nombre": "Mejoramiento vía Cusco–Huancarani",
   "empresa": "Constructora Andina Vial S.A.C."
  },
  "equipo": {
   "id_maquinaria": 13,
   "id_modelo": "CAT-CS56B",
   "modelo": "Caterpillar CS56B",
   "tipo": "RODILLO",
   "serie": "CATCS56BR4444",
   "tenencia": "ALQUILADA",
   "propietario": "Rentamaq Perú S.A.C."
  },
  "operador": {
   "id_operador": 9,
   "nombre": "Félix Chávez Ríos"
  },
  "horometro": {
   "inicio": 5375.2,
   "fin": 5384.5
  },
  "horas_trabajadas": 9.3,
  "horas_inactivas": 0.0,
  "combustible": {
   "galones": 31.77,
   "precio_galon": 16.8
  },
  "incidencias": [],
  "validado_por": "Luis Huallpa Sutta"
 },
 {
  "id_parte_sql": 151,
  "fecha": ISODate("2026-11-18T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 1,
   "nombre": "Mejoramiento vía Cusco–Huancarani",
   "empresa": "Constructora Andina Vial S.A.C."
  },
  "equipo": {
   "id_maquinaria": 13,
   "id_modelo": "CAT-CS56B",
   "modelo": "Caterpillar CS56B",
   "tipo": "RODILLO",
   "serie": "CATCS56BR4444",
   "tenencia": "ALQUILADA",
   "propietario": "Rentamaq Perú S.A.C."
  },
  "operador": {
   "id_operador": 9,
   "nombre": "Félix Chávez Ríos"
  },
  "horometro": {
   "inicio": 5384.5,
   "fin": 5394.2
  },
  "horas_trabajadas": 9.7,
  "horas_inactivas": 0.0,
  "combustible": {
   "galones": 33.98,
   "precio_galon": 16.8
  },
  "incidencias": [],
  "validado_por": "Luis Huallpa Sutta"
 },
 {
  "id_parte_sql": 152,
  "fecha": ISODate("2026-11-19T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 1,
   "nombre": "Mejoramiento vía Cusco–Huancarani",
   "empresa": "Constructora Andina Vial S.A.C."
  },
  "equipo": {
   "id_maquinaria": 13,
   "id_modelo": "CAT-CS56B",
   "modelo": "Caterpillar CS56B",
   "tipo": "RODILLO",
   "serie": "CATCS56BR4444",
   "tenencia": "ALQUILADA",
   "propietario": "Rentamaq Perú S.A.C."
  },
  "operador": {
   "id_operador": 9,
   "nombre": "Félix Chávez Ríos"
  },
  "horometro": {
   "inicio": 5394.2,
   "fin": 5402.1
  },
  "horas_trabajadas": 7.9,
  "horas_inactivas": 1.5,
  "combustible": {
   "galones": 26.95,
   "precio_galon": 16.8
  },
  "incidencias": [],
  "validado_por": "Luis Huallpa Sutta"
 },
 {
  "id_parte_sql": 153,
  "fecha": ISODate("2026-11-20T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 1,
   "nombre": "Mejoramiento vía Cusco–Huancarani",
   "empresa": "Constructora Andina Vial S.A.C."
  },
  "equipo": {
   "id_maquinaria": 13,
   "id_modelo": "CAT-CS56B",
   "modelo": "Caterpillar CS56B",
   "tipo": "RODILLO",
   "serie": "CATCS56BR4444",
   "tenencia": "ALQUILADA",
   "propietario": "Rentamaq Perú S.A.C."
  },
  "operador": {
   "id_operador": 9,
   "nombre": "Félix Chávez Ríos"
  },
  "horometro": {
   "inicio": 5402.1,
   "fin": 5410.5
  },
  "horas_trabajadas": 8.4,
  "horas_inactivas": 1.5,
  "combustible": {
   "galones": 25.66,
   "precio_galon": 16.8
  },
  "incidencias": [],
  "validado_por": "Luis Huallpa Sutta"
 },
 {
  "id_parte_sql": 154,
  "fecha": ISODate("2026-11-21T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 1,
   "nombre": "Mejoramiento vía Cusco–Huancarani",
   "empresa": "Constructora Andina Vial S.A.C."
  },
  "equipo": {
   "id_maquinaria": 13,
   "id_modelo": "CAT-CS56B",
   "modelo": "Caterpillar CS56B",
   "tipo": "RODILLO",
   "serie": "CATCS56BR4444",
   "tenencia": "ALQUILADA",
   "propietario": "Rentamaq Perú S.A.C."
  },
  "operador": {
   "id_operador": 9,
   "nombre": "Félix Chávez Ríos"
  },
  "horometro": {
   "inicio": 5410.5,
   "fin": 5417.8
  },
  "horas_trabajadas": 7.3,
  "horas_inactivas": 2.5,
  "combustible": {
   "galones": 21.21,
   "precio_galon": 16.8
  },
  "incidencias": [
   {
    "tipo": "FALLA_MECANICA",
    "descripcion": "Falla en el sistema hidráulico; se esperó al mecánico.",
    "horas_perdidas": 2.0,
    "costo_estimado": 460.8
   }
  ],
  "validado_por": "Luis Huallpa Sutta"
 },
 {
  "id_parte_sql": 155,
  "fecha": ISODate("2026-11-23T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 1,
   "nombre": "Mejoramiento vía Cusco–Huancarani",
   "empresa": "Constructora Andina Vial S.A.C."
  },
  "equipo": {
   "id_maquinaria": 13,
   "id_modelo": "CAT-CS56B",
   "modelo": "Caterpillar CS56B",
   "tipo": "RODILLO",
   "serie": "CATCS56BR4444",
   "tenencia": "ALQUILADA",
   "propietario": "Rentamaq Perú S.A.C."
  },
  "operador": {
   "id_operador": 9,
   "nombre": "Félix Chávez Ríos"
  },
  "horometro": {
   "inicio": 5417.8,
   "fin": 5425.8
  },
  "horas_trabajadas": 8.0,
  "horas_inactivas": 1.5,
  "combustible": {
   "galones": 23.03,
   "precio_galon": 16.8
  },
  "incidencias": [],
  "validado_por": "Luis Huallpa Sutta"
 },
 {
  "id_parte_sql": 156,
  "fecha": ISODate("2026-11-24T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 1,
   "nombre": "Mejoramiento vía Cusco–Huancarani",
   "empresa": "Constructora Andina Vial S.A.C."
  },
  "equipo": {
   "id_maquinaria": 13,
   "id_modelo": "CAT-CS56B",
   "modelo": "Caterpillar CS56B",
   "tipo": "RODILLO",
   "serie": "CATCS56BR4444",
   "tenencia": "ALQUILADA",
   "propietario": "Rentamaq Perú S.A.C."
  },
  "operador": {
   "id_operador": 9,
   "nombre": "Félix Chávez Ríos"
  },
  "horometro": {
   "inicio": 5425.8,
   "fin": 5435.4
  },
  "horas_trabajadas": 9.6,
  "horas_inactivas": 0.0,
  "combustible": {
   "galones": 30.86,
   "precio_galon": 16.8
  },
  "incidencias": [],
  "validado_por": "Luis Huallpa Sutta"
 },
 {
  "id_parte_sql": 157,
  "fecha": ISODate("2026-10-26T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 2,
   "nombre": "Ampliación tajo Fase 3",
   "empresa": "Minera Cordillera Sur S.A.A."
  },
  "equipo": {
   "id_maquinaria": 7,
   "id_modelo": "CAT-336",
   "modelo": "Caterpillar 336",
   "tipo": "EXCAVADORA",
   "serie": "CAT0336EXC077",
   "tenencia": "PROPIA",
   "propietario": "Minera Cordillera Sur S.A.A."
  },
  "operador": {
   "id_operador": 4,
   "nombre": "Rubén Apaza Choque"
  },
  "horometro": {
   "inicio": 10906.0,
   "fin": 10924.5
  },
  "horas_trabajadas": 18.5,
  "horas_inactivas": 0.5,
  "combustible": {
   "galones": 156.42,
   "precio_galon": 15.9
  },
  "incidencias": [],
  "validado_por": "Edwin Condori Apaza",
  "volumen_m3": 874.12
 },
 {
  "id_parte_sql": 158,
  "fecha": ISODate("2026-10-27T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 2,
   "nombre": "Ampliación tajo Fase 3",
   "empresa": "Minera Cordillera Sur S.A.A."
  },
  "equipo": {
   "id_maquinaria": 7,
   "id_modelo": "CAT-336",
   "modelo": "Caterpillar 336",
   "tipo": "EXCAVADORA",
   "serie": "CAT0336EXC077",
   "tenencia": "PROPIA",
   "propietario": "Minera Cordillera Sur S.A.A."
  },
  "operador": {
   "id_operador": 4,
   "nombre": "Rubén Apaza Choque"
  },
  "horometro": {
   "inicio": 10924.5,
   "fin": 10942.9
  },
  "horas_trabajadas": 18.4,
  "horas_inactivas": 1.5,
  "combustible": {
   "galones": 155.77,
   "precio_galon": 15.9
  },
  "incidencias": [],
  "validado_por": "Edwin Condori Apaza",
  "volumen_m3": 1019.81
 },
 {
  "id_parte_sql": 159,
  "fecha": ISODate("2026-10-28T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 2,
   "nombre": "Ampliación tajo Fase 3",
   "empresa": "Minera Cordillera Sur S.A.A."
  },
  "equipo": {
   "id_maquinaria": 7,
   "id_modelo": "CAT-336",
   "modelo": "Caterpillar 336",
   "tipo": "EXCAVADORA",
   "serie": "CAT0336EXC077",
   "tenencia": "PROPIA",
   "propietario": "Minera Cordillera Sur S.A.A."
  },
  "operador": {
   "id_operador": 4,
   "nombre": "Rubén Apaza Choque"
  },
  "horometro": {
   "inicio": 10942.9,
   "fin": 10960.4
  },
  "horas_trabajadas": 17.5,
  "horas_inactivas": 1.0,
  "combustible": {
   "galones": 140.04,
   "precio_galon": 15.9
  },
  "incidencias": [],
  "validado_por": "Edwin Condori Apaza",
  "volumen_m3": 845.96
 },
 {
  "id_parte_sql": 160,
  "fecha": ISODate("2026-10-29T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 2,
   "nombre": "Ampliación tajo Fase 3",
   "empresa": "Minera Cordillera Sur S.A.A."
  },
  "equipo": {
   "id_maquinaria": 7,
   "id_modelo": "CAT-336",
   "modelo": "Caterpillar 336",
   "tipo": "EXCAVADORA",
   "serie": "CAT0336EXC077",
   "tenencia": "PROPIA",
   "propietario": "Minera Cordillera Sur S.A.A."
  },
  "operador": {
   "id_operador": 4,
   "nombre": "Rubén Apaza Choque"
  },
  "horometro": {
   "inicio": 10960.4,
   "fin": 10977.5
  },
  "horas_trabajadas": 17.1,
  "horas_inactivas": 2.0,
  "combustible": {
   "galones": 134.09,
   "precio_galon": 15.9
  },
  "incidencias": [
   {
    "tipo": "BLOQUEO_VIA",
    "descripcion": "Bloqueo de vía de acceso por manifestación.",
    "horas_perdidas": 2.0,
    "costo_estimado": 601.68
   }
  ],
  "validado_por": "Edwin Condori Apaza",
  "volumen_m3": 956.26
 },
 {
  "id_parte_sql": 161,
  "fecha": ISODate("2026-10-30T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 2,
   "nombre": "Ampliación tajo Fase 3",
   "empresa": "Minera Cordillera Sur S.A.A."
  },
  "equipo": {
   "id_maquinaria": 7,
   "id_modelo": "CAT-336",
   "modelo": "Caterpillar 336",
   "tipo": "EXCAVADORA",
   "serie": "CAT0336EXC077",
   "tenencia": "PROPIA",
   "propietario": "Minera Cordillera Sur S.A.A."
  },
  "operador": {
   "id_operador": 4,
   "nombre": "Rubén Apaza Choque"
  },
  "horometro": {
   "inicio": 10977.5,
   "fin": 10996.3
  },
  "horas_trabajadas": 18.8,
  "horas_inactivas": 0.0,
  "combustible": {
   "galones": 167.33,
   "precio_galon": 15.9
  },
  "incidencias": [],
  "validado_por": "Edwin Condori Apaza",
  "volumen_m3": 1107.07
 },
 {
  "id_parte_sql": 162,
  "fecha": ISODate("2026-10-31T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 2,
   "nombre": "Ampliación tajo Fase 3",
   "empresa": "Minera Cordillera Sur S.A.A."
  },
  "equipo": {
   "id_maquinaria": 7,
   "id_modelo": "CAT-336",
   "modelo": "Caterpillar 336",
   "tipo": "EXCAVADORA",
   "serie": "CAT0336EXC077",
   "tenencia": "PROPIA",
   "propietario": "Minera Cordillera Sur S.A.A."
  },
  "operador": {
   "id_operador": 4,
   "nombre": "Rubén Apaza Choque"
  },
  "horometro": {
   "inicio": 10996.3,
   "fin": 11014.8
  },
  "horas_trabajadas": 18.5,
  "horas_inactivas": 0.0,
  "combustible": {
   "galones": 164.27,
   "precio_galon": 15.9
  },
  "incidencias": [],
  "validado_por": "Edwin Condori Apaza",
  "volumen_m3": 983.66
 },
 {
  "id_parte_sql": 163,
  "fecha": ISODate("2026-11-02T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 2,
   "nombre": "Ampliación tajo Fase 3",
   "empresa": "Minera Cordillera Sur S.A.A."
  },
  "equipo": {
   "id_maquinaria": 7,
   "id_modelo": "CAT-336",
   "modelo": "Caterpillar 336",
   "tipo": "EXCAVADORA",
   "serie": "CAT0336EXC077",
   "tenencia": "PROPIA",
   "propietario": "Minera Cordillera Sur S.A.A."
  },
  "operador": {
   "id_operador": 4,
   "nombre": "Rubén Apaza Choque"
  },
  "horometro": {
   "inicio": 11014.8,
   "fin": 11033.4
  },
  "horas_trabajadas": 18.6,
  "horas_inactivas": 1.0,
  "combustible": {
   "galones": 135.42,
   "precio_galon": 15.9
  },
  "incidencias": [],
  "validado_por": "Edwin Condori Apaza",
  "volumen_m3": 1030.8
 },
 {
  "id_parte_sql": 164,
  "fecha": ISODate("2026-11-03T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 2,
   "nombre": "Ampliación tajo Fase 3",
   "empresa": "Minera Cordillera Sur S.A.A."
  },
  "equipo": {
   "id_maquinaria": 7,
   "id_modelo": "CAT-336",
   "modelo": "Caterpillar 336",
   "tipo": "EXCAVADORA",
   "serie": "CAT0336EXC077",
   "tenencia": "PROPIA",
   "propietario": "Minera Cordillera Sur S.A.A."
  },
  "operador": {
   "id_operador": 4,
   "nombre": "Rubén Apaza Choque"
  },
  "horometro": {
   "inicio": 11033.4,
   "fin": 11051.0
  },
  "horas_trabajadas": 17.6,
  "horas_inactivas": 2.0,
  "combustible": {
   "galones": 153.5,
   "precio_galon": 15.9
  },
  "incidencias": [],
  "validado_por": "Edwin Condori Apaza",
  "volumen_m3": 1048.23
 },
 {
  "id_parte_sql": 165,
  "fecha": ISODate("2026-11-04T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 2,
   "nombre": "Ampliación tajo Fase 3",
   "empresa": "Minera Cordillera Sur S.A.A."
  },
  "equipo": {
   "id_maquinaria": 7,
   "id_modelo": "CAT-336",
   "modelo": "Caterpillar 336",
   "tipo": "EXCAVADORA",
   "serie": "CAT0336EXC077",
   "tenencia": "PROPIA",
   "propietario": "Minera Cordillera Sur S.A.A."
  },
  "operador": {
   "id_operador": 4,
   "nombre": "Rubén Apaza Choque"
  },
  "horometro": {
   "inicio": 11051.0,
   "fin": 11069.8
  },
  "horas_trabajadas": 18.8,
  "horas_inactivas": 0.0,
  "combustible": {
   "galones": 157.14,
   "precio_galon": 15.9
  },
  "incidencias": [],
  "validado_por": "Edwin Condori Apaza",
  "volumen_m3": 928.02
 },
 {
  "id_parte_sql": 166,
  "fecha": ISODate("2026-11-05T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 2,
   "nombre": "Ampliación tajo Fase 3",
   "empresa": "Minera Cordillera Sur S.A.A."
  },
  "equipo": {
   "id_maquinaria": 7,
   "id_modelo": "CAT-336",
   "modelo": "Caterpillar 336",
   "tipo": "EXCAVADORA",
   "serie": "CAT0336EXC077",
   "tenencia": "PROPIA",
   "propietario": "Minera Cordillera Sur S.A.A."
  },
  "operador": {
   "id_operador": 4,
   "nombre": "Rubén Apaza Choque"
  },
  "horometro": {
   "inicio": 11069.8,
   "fin": 11087.8
  },
  "horas_trabajadas": 18.0,
  "horas_inactivas": 1.5,
  "combustible": {
   "galones": 139.13,
   "precio_galon": 15.9
  },
  "incidencias": [],
  "validado_por": "Edwin Condori Apaza",
  "volumen_m3": 960.66
 },
 {
  "id_parte_sql": 167,
  "fecha": ISODate("2026-11-06T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 2,
   "nombre": "Ampliación tajo Fase 3",
   "empresa": "Minera Cordillera Sur S.A.A."
  },
  "equipo": {
   "id_maquinaria": 7,
   "id_modelo": "CAT-336",
   "modelo": "Caterpillar 336",
   "tipo": "EXCAVADORA",
   "serie": "CAT0336EXC077",
   "tenencia": "PROPIA",
   "propietario": "Minera Cordillera Sur S.A.A."
  },
  "operador": {
   "id_operador": 4,
   "nombre": "Rubén Apaza Choque"
  },
  "horometro": {
   "inicio": 11087.8,
   "fin": 11107.1
  },
  "horas_trabajadas": 19.3,
  "horas_inactivas": 0.5,
  "combustible": {
   "galones": 141.56,
   "precio_galon": 15.9
  },
  "incidencias": [],
  "validado_por": "Edwin Condori Apaza",
  "volumen_m3": 946.95
 },
 {
  "id_parte_sql": 168,
  "fecha": ISODate("2026-11-07T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 2,
   "nombre": "Ampliación tajo Fase 3",
   "empresa": "Minera Cordillera Sur S.A.A."
  },
  "equipo": {
   "id_maquinaria": 7,
   "id_modelo": "CAT-336",
   "modelo": "Caterpillar 336",
   "tipo": "EXCAVADORA",
   "serie": "CAT0336EXC077",
   "tenencia": "PROPIA",
   "propietario": "Minera Cordillera Sur S.A.A."
  },
  "operador": {
   "id_operador": 4,
   "nombre": "Rubén Apaza Choque"
  },
  "horometro": {
   "inicio": 11107.1,
   "fin": 11126.3
  },
  "horas_trabajadas": 19.2,
  "horas_inactivas": 0.0,
  "combustible": {
   "galones": 148.25,
   "precio_galon": 15.9
  },
  "incidencias": [],
  "validado_por": "Edwin Condori Apaza",
  "volumen_m3": 951.61
 },
 {
  "id_parte_sql": 169,
  "fecha": ISODate("2026-11-09T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 2,
   "nombre": "Ampliación tajo Fase 3",
   "empresa": "Minera Cordillera Sur S.A.A."
  },
  "equipo": {
   "id_maquinaria": 7,
   "id_modelo": "CAT-336",
   "modelo": "Caterpillar 336",
   "tipo": "EXCAVADORA",
   "serie": "CAT0336EXC077",
   "tenencia": "PROPIA",
   "propietario": "Minera Cordillera Sur S.A.A."
  },
  "operador": {
   "id_operador": 4,
   "nombre": "Rubén Apaza Choque"
  },
  "horometro": {
   "inicio": 11126.3,
   "fin": 11144.1
  },
  "horas_trabajadas": 17.8,
  "horas_inactivas": 1.0,
  "combustible": {
   "galones": 143.18,
   "precio_galon": 15.9
  },
  "incidencias": [],
  "validado_por": "Edwin Condori Apaza",
  "volumen_m3": 990.34
 },
 {
  "id_parte_sql": 170,
  "fecha": ISODate("2026-11-10T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 2,
   "nombre": "Ampliación tajo Fase 3",
   "empresa": "Minera Cordillera Sur S.A.A."
  },
  "equipo": {
   "id_maquinaria": 7,
   "id_modelo": "CAT-336",
   "modelo": "Caterpillar 336",
   "tipo": "EXCAVADORA",
   "serie": "CAT0336EXC077",
   "tenencia": "PROPIA",
   "propietario": "Minera Cordillera Sur S.A.A."
  },
  "operador": {
   "id_operador": 4,
   "nombre": "Rubén Apaza Choque"
  },
  "horometro": {
   "inicio": 11144.1,
   "fin": 11163.4
  },
  "horas_trabajadas": 19.3,
  "horas_inactivas": 0.0,
  "combustible": {
   "galones": 169.22,
   "precio_galon": 15.9
  },
  "incidencias": [],
  "validado_por": "Edwin Condori Apaza",
  "volumen_m3": 971.1
 },
 {
  "id_parte_sql": 171,
  "fecha": ISODate("2026-11-11T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 2,
   "nombre": "Ampliación tajo Fase 3",
   "empresa": "Minera Cordillera Sur S.A.A."
  },
  "equipo": {
   "id_maquinaria": 7,
   "id_modelo": "CAT-336",
   "modelo": "Caterpillar 336",
   "tipo": "EXCAVADORA",
   "serie": "CAT0336EXC077",
   "tenencia": "PROPIA",
   "propietario": "Minera Cordillera Sur S.A.A."
  },
  "operador": {
   "id_operador": 4,
   "nombre": "Rubén Apaza Choque"
  },
  "horometro": {
   "inicio": 11163.4,
   "fin": 11182.1
  },
  "horas_trabajadas": 18.7,
  "horas_inactivas": 0.5,
  "combustible": {
   "galones": 140.49,
   "precio_galon": 15.9
  },
  "incidencias": [],
  "validado_por": "Edwin Condori Apaza",
  "volumen_m3": 1061.34
 },
 {
  "id_parte_sql": 172,
  "fecha": ISODate("2026-11-12T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 2,
   "nombre": "Ampliación tajo Fase 3",
   "empresa": "Minera Cordillera Sur S.A.A."
  },
  "equipo": {
   "id_maquinaria": 7,
   "id_modelo": "CAT-336",
   "modelo": "Caterpillar 336",
   "tipo": "EXCAVADORA",
   "serie": "CAT0336EXC077",
   "tenencia": "PROPIA",
   "propietario": "Minera Cordillera Sur S.A.A."
  },
  "operador": {
   "id_operador": 4,
   "nombre": "Rubén Apaza Choque"
  },
  "horometro": {
   "inicio": 11182.1,
   "fin": 11200.6
  },
  "horas_trabajadas": 18.5,
  "horas_inactivas": 0.0,
  "combustible": {
   "galones": 152.45,
   "precio_galon": 15.9
  },
  "incidencias": [],
  "validado_por": "Edwin Condori Apaza",
  "volumen_m3": 1026.58
 },
 {
  "id_parte_sql": 173,
  "fecha": ISODate("2026-11-13T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 2,
   "nombre": "Ampliación tajo Fase 3",
   "empresa": "Minera Cordillera Sur S.A.A."
  },
  "equipo": {
   "id_maquinaria": 7,
   "id_modelo": "CAT-336",
   "modelo": "Caterpillar 336",
   "tipo": "EXCAVADORA",
   "serie": "CAT0336EXC077",
   "tenencia": "PROPIA",
   "propietario": "Minera Cordillera Sur S.A.A."
  },
  "operador": {
   "id_operador": 4,
   "nombre": "Rubén Apaza Choque"
  },
  "horometro": {
   "inicio": 11200.6,
   "fin": 11219.0
  },
  "horas_trabajadas": 18.4,
  "horas_inactivas": 0.5,
  "combustible": {
   "galones": 159.23,
   "precio_galon": 15.9
  },
  "incidencias": [],
  "validado_por": "Edwin Condori Apaza",
  "volumen_m3": 920.41
 },
 {
  "id_parte_sql": 174,
  "fecha": ISODate("2026-11-14T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 2,
   "nombre": "Ampliación tajo Fase 3",
   "empresa": "Minera Cordillera Sur S.A.A."
  },
  "equipo": {
   "id_maquinaria": 7,
   "id_modelo": "CAT-336",
   "modelo": "Caterpillar 336",
   "tipo": "EXCAVADORA",
   "serie": "CAT0336EXC077",
   "tenencia": "PROPIA",
   "propietario": "Minera Cordillera Sur S.A.A."
  },
  "operador": {
   "id_operador": 4,
   "nombre": "Rubén Apaza Choque"
  },
  "horometro": {
   "inicio": 11219.0,
   "fin": 11235.9
  },
  "horas_trabajadas": 16.9,
  "horas_inactivas": 2.0,
  "combustible": {
   "galones": 128.76,
   "precio_galon": 15.9
  },
  "incidencias": [],
  "validado_por": "Edwin Condori Apaza",
  "volumen_m3": 915.95
 },
 {
  "id_parte_sql": 175,
  "fecha": ISODate("2026-11-16T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 2,
   "nombre": "Ampliación tajo Fase 3",
   "empresa": "Minera Cordillera Sur S.A.A."
  },
  "equipo": {
   "id_maquinaria": 7,
   "id_modelo": "CAT-336",
   "modelo": "Caterpillar 336",
   "tipo": "EXCAVADORA",
   "serie": "CAT0336EXC077",
   "tenencia": "PROPIA",
   "propietario": "Minera Cordillera Sur S.A.A."
  },
  "operador": {
   "id_operador": 4,
   "nombre": "Rubén Apaza Choque"
  },
  "horometro": {
   "inicio": 11235.9,
   "fin": 11254.7
  },
  "horas_trabajadas": 18.8,
  "horas_inactivas": 0.5,
  "combustible": {
   "galones": 138.61,
   "precio_galon": 15.9
  },
  "incidencias": [],
  "validado_por": "Edwin Condori Apaza",
  "volumen_m3": 980.49
 },
 {
  "id_parte_sql": 176,
  "fecha": ISODate("2026-11-17T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 2,
   "nombre": "Ampliación tajo Fase 3",
   "empresa": "Minera Cordillera Sur S.A.A."
  },
  "equipo": {
   "id_maquinaria": 7,
   "id_modelo": "CAT-336",
   "modelo": "Caterpillar 336",
   "tipo": "EXCAVADORA",
   "serie": "CAT0336EXC077",
   "tenencia": "PROPIA",
   "propietario": "Minera Cordillera Sur S.A.A."
  },
  "operador": {
   "id_operador": 4,
   "nombre": "Rubén Apaza Choque"
  },
  "horometro": {
   "inicio": 11254.7,
   "fin": 11273.9
  },
  "horas_trabajadas": 19.2,
  "horas_inactivas": 0.0,
  "combustible": {
   "galones": 152.5,
   "precio_galon": 15.9
  },
  "incidencias": [],
  "validado_por": "Edwin Condori Apaza",
  "volumen_m3": 905.9
 },
 {
  "id_parte_sql": 177,
  "fecha": ISODate("2026-11-18T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 2,
   "nombre": "Ampliación tajo Fase 3",
   "empresa": "Minera Cordillera Sur S.A.A."
  },
  "equipo": {
   "id_maquinaria": 7,
   "id_modelo": "CAT-336",
   "modelo": "Caterpillar 336",
   "tipo": "EXCAVADORA",
   "serie": "CAT0336EXC077",
   "tenencia": "PROPIA",
   "propietario": "Minera Cordillera Sur S.A.A."
  },
  "operador": {
   "id_operador": 4,
   "nombre": "Rubén Apaza Choque"
  },
  "horometro": {
   "inicio": 11273.9,
   "fin": 11289.7
  },
  "horas_trabajadas": 15.8,
  "horas_inactivas": 4.0,
  "combustible": {
   "galones": 126.26,
   "precio_galon": 15.9
  },
  "incidencias": [
   {
    "tipo": "BLOQUEO_VIA",
    "descripcion": "Bloqueo de vía de acceso por manifestación.",
    "horas_perdidas": 3.0,
    "costo_estimado": 902.52
   }
  ],
  "validado_por": "Edwin Condori Apaza",
  "volumen_m3": 859.42
 },
 {
  "id_parte_sql": 178,
  "fecha": ISODate("2026-11-19T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 2,
   "nombre": "Ampliación tajo Fase 3",
   "empresa": "Minera Cordillera Sur S.A.A."
  },
  "equipo": {
   "id_maquinaria": 7,
   "id_modelo": "CAT-336",
   "modelo": "Caterpillar 336",
   "tipo": "EXCAVADORA",
   "serie": "CAT0336EXC077",
   "tenencia": "PROPIA",
   "propietario": "Minera Cordillera Sur S.A.A."
  },
  "operador": {
   "id_operador": 4,
   "nombre": "Rubén Apaza Choque"
  },
  "horometro": {
   "inicio": 11289.7,
   "fin": 11306.0
  },
  "horas_trabajadas": 16.3,
  "horas_inactivas": 3.0,
  "combustible": {
   "galones": 122.57,
   "precio_galon": 15.9
  },
  "incidencias": [
   {
    "tipo": "FALLA_MECANICA",
    "descripcion": "Falla en el sistema hidráulico; se esperó al mecánico.",
    "horas_perdidas": 2.0,
    "costo_estimado": 601.68
   }
  ],
  "validado_por": "Edwin Condori Apaza",
  "volumen_m3": 901.55
 },
 {
  "id_parte_sql": 179,
  "fecha": ISODate("2026-11-20T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 2,
   "nombre": "Ampliación tajo Fase 3",
   "empresa": "Minera Cordillera Sur S.A.A."
  },
  "equipo": {
   "id_maquinaria": 7,
   "id_modelo": "CAT-336",
   "modelo": "Caterpillar 336",
   "tipo": "EXCAVADORA",
   "serie": "CAT0336EXC077",
   "tenencia": "PROPIA",
   "propietario": "Minera Cordillera Sur S.A.A."
  },
  "operador": {
   "id_operador": 4,
   "nombre": "Rubén Apaza Choque"
  },
  "horometro": {
   "inicio": 11306.0,
   "fin": 11321.8
  },
  "horas_trabajadas": 15.8,
  "horas_inactivas": 4.0,
  "combustible": {
   "galones": 119.58,
   "precio_galon": 15.9
  },
  "incidencias": [
   {
    "tipo": "BLOQUEO_VIA",
    "descripcion": "Bloqueo de vía de acceso por manifestación.",
    "horas_perdidas": 2.0,
    "costo_estimado": 601.68
   }
  ],
  "validado_por": "Edwin Condori Apaza",
  "volumen_m3": 774.41
 },
 {
  "id_parte_sql": 180,
  "fecha": ISODate("2026-11-21T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 2,
   "nombre": "Ampliación tajo Fase 3",
   "empresa": "Minera Cordillera Sur S.A.A."
  },
  "equipo": {
   "id_maquinaria": 7,
   "id_modelo": "CAT-336",
   "modelo": "Caterpillar 336",
   "tipo": "EXCAVADORA",
   "serie": "CAT0336EXC077",
   "tenencia": "PROPIA",
   "propietario": "Minera Cordillera Sur S.A.A."
  },
  "operador": {
   "id_operador": 4,
   "nombre": "Rubén Apaza Choque"
  },
  "horometro": {
   "inicio": 11321.8,
   "fin": 11339.7
  },
  "horas_trabajadas": 17.9,
  "horas_inactivas": 0.5,
  "combustible": {
   "galones": 141.75,
   "precio_galon": 15.9
  },
  "incidencias": [],
  "validado_por": "Edwin Condori Apaza",
  "volumen_m3": 1022.97
 },
 {
  "id_parte_sql": 181,
  "fecha": ISODate("2026-11-23T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 2,
   "nombre": "Ampliación tajo Fase 3",
   "empresa": "Minera Cordillera Sur S.A.A."
  },
  "equipo": {
   "id_maquinaria": 7,
   "id_modelo": "CAT-336",
   "modelo": "Caterpillar 336",
   "tipo": "EXCAVADORA",
   "serie": "CAT0336EXC077",
   "tenencia": "PROPIA",
   "propietario": "Minera Cordillera Sur S.A.A."
  },
  "operador": {
   "id_operador": 4,
   "nombre": "Rubén Apaza Choque"
  },
  "horometro": {
   "inicio": 11339.7,
   "fin": 11357.0
  },
  "horas_trabajadas": 17.3,
  "horas_inactivas": 2.0,
  "combustible": {
   "galones": 144.73,
   "precio_galon": 15.9
  },
  "incidencias": [
   {
    "tipo": "FALLA_MECANICA",
    "descripcion": "Falla en el sistema hidráulico; se esperó al mecánico.",
    "horas_perdidas": 2.0,
    "costo_estimado": 601.68
   }
  ],
  "validado_por": "Edwin Condori Apaza",
  "volumen_m3": 1042.74
 },
 {
  "id_parte_sql": 182,
  "fecha": ISODate("2026-11-24T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 2,
   "nombre": "Ampliación tajo Fase 3",
   "empresa": "Minera Cordillera Sur S.A.A."
  },
  "equipo": {
   "id_maquinaria": 7,
   "id_modelo": "CAT-336",
   "modelo": "Caterpillar 336",
   "tipo": "EXCAVADORA",
   "serie": "CAT0336EXC077",
   "tenencia": "PROPIA",
   "propietario": "Minera Cordillera Sur S.A.A."
  },
  "operador": {
   "id_operador": 4,
   "nombre": "Rubén Apaza Choque"
  },
  "horometro": {
   "inicio": 11357.0,
   "fin": 11374.9
  },
  "horas_trabajadas": 17.9,
  "horas_inactivas": 2.0,
  "combustible": {
   "galones": 129.83,
   "precio_galon": 15.9
  },
  "incidencias": [
   {
    "tipo": "CLIMA",
    "descripcion": "Lluvia intensa; se suspendió el trabajo por seguridad.",
    "horas_perdidas": 2.0,
    "costo_estimado": 601.68
   }
  ],
  "validado_por": "Edwin Condori Apaza",
  "volumen_m3": 952.04
 },
 {
  "id_parte_sql": 183,
  "fecha": ISODate("2026-10-26T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 2,
   "nombre": "Ampliación tajo Fase 3",
   "empresa": "Minera Cordillera Sur S.A.A."
  },
  "equipo": {
   "id_maquinaria": 5,
   "id_modelo": "CAT-777G",
   "modelo": "Caterpillar 777G",
   "tipo": "CAMION_MINERO",
   "serie": "CAT777GTRK001",
   "tenencia": "PROPIA",
   "propietario": "Minera Cordillera Sur S.A.A."
  },
  "operador": {
   "id_operador": 5,
   "nombre": "Nilo Mamani Ticona"
  },
  "horometro": {
   "inicio": 21276.0,
   "fin": 21294.6
  },
  "horas_trabajadas": 18.6,
  "horas_inactivas": 0.0,
  "combustible": {
   "galones": 416.64,
   "precio_galon": 15.9
  },
  "incidencias": [],
  "validado_por": "Edwin Condori Apaza",
  "volumen_m3": 5847.12
 },
 {
  "id_parte_sql": 184,
  "fecha": ISODate("2026-10-27T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 2,
   "nombre": "Ampliación tajo Fase 3",
   "empresa": "Minera Cordillera Sur S.A.A."
  },
  "equipo": {
   "id_maquinaria": 5,
   "id_modelo": "CAT-777G",
   "modelo": "Caterpillar 777G",
   "tipo": "CAMION_MINERO",
   "serie": "CAT777GTRK001",
   "tenencia": "PROPIA",
   "propietario": "Minera Cordillera Sur S.A.A."
  },
  "operador": {
   "id_operador": 5,
   "nombre": "Nilo Mamani Ticona"
  },
  "horometro": {
   "inicio": 21294.6,
   "fin": 21313.3
  },
  "horas_trabajadas": 18.7,
  "horas_inactivas": 1.0,
  "combustible": {
   "galones": 406.74,
   "precio_galon": 15.9
  },
  "incidencias": [],
  "validado_por": "Edwin Condori Apaza",
  "volumen_m3": 5728.46
 },
 {
  "id_parte_sql": 185,
  "fecha": ISODate("2026-10-28T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 2,
   "nombre": "Ampliación tajo Fase 3",
   "empresa": "Minera Cordillera Sur S.A.A."
  },
  "equipo": {
   "id_maquinaria": 5,
   "id_modelo": "CAT-777G",
   "modelo": "Caterpillar 777G",
   "tipo": "CAMION_MINERO",
   "serie": "CAT777GTRK001",
   "tenencia": "PROPIA",
   "propietario": "Minera Cordillera Sur S.A.A."
  },
  "operador": {
   "id_operador": 5,
   "nombre": "Nilo Mamani Ticona"
  },
  "horometro": {
   "inicio": 21313.3,
   "fin": 21331.1
  },
  "horas_trabajadas": 17.8,
  "horas_inactivas": 2.0,
  "combustible": {
   "galones": 374.78,
   "precio_galon": 15.9
  },
  "incidencias": [],
  "validado_por": "Edwin Condori Apaza",
  "volumen_m3": 5892.23
 },
 {
  "id_parte_sql": 186,
  "fecha": ISODate("2026-10-29T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 2,
   "nombre": "Ampliación tajo Fase 3",
   "empresa": "Minera Cordillera Sur S.A.A."
  },
  "equipo": {
   "id_maquinaria": 5,
   "id_modelo": "CAT-777G",
   "modelo": "Caterpillar 777G",
   "tipo": "CAMION_MINERO",
   "serie": "CAT777GTRK001",
   "tenencia": "PROPIA",
   "propietario": "Minera Cordillera Sur S.A.A."
  },
  "operador": {
   "id_operador": 5,
   "nombre": "Nilo Mamani Ticona"
  },
  "horometro": {
   "inicio": 21331.1,
   "fin": 21350.0
  },
  "horas_trabajadas": 18.9,
  "horas_inactivas": 0.0,
  "combustible": {
   "galones": 461.86,
   "precio_galon": 15.9
  },
  "incidencias": [],
  "validado_por": "Edwin Condori Apaza",
  "volumen_m3": 5634.08
 },
 {
  "id_parte_sql": 187,
  "fecha": ISODate("2026-10-30T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 2,
   "nombre": "Ampliación tajo Fase 3",
   "empresa": "Minera Cordillera Sur S.A.A."
  },
  "equipo": {
   "id_maquinaria": 5,
   "id_modelo": "CAT-777G",
   "modelo": "Caterpillar 777G",
   "tipo": "CAMION_MINERO",
   "serie": "CAT777GTRK001",
   "tenencia": "PROPIA",
   "propietario": "Minera Cordillera Sur S.A.A."
  },
  "operador": {
   "id_operador": 5,
   "nombre": "Nilo Mamani Ticona"
  },
  "horometro": {
   "inicio": 21350.0,
   "fin": 21368.2
  },
  "horas_trabajadas": 18.2,
  "horas_inactivas": 0.5,
  "combustible": {
   "galones": 450.36,
   "precio_galon": 15.9
  },
  "incidencias": [],
  "validado_por": "Edwin Condori Apaza",
  "volumen_m3": 6175.03
 },
 {
  "id_parte_sql": 188,
  "fecha": ISODate("2026-10-31T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 2,
   "nombre": "Ampliación tajo Fase 3",
   "empresa": "Minera Cordillera Sur S.A.A."
  },
  "equipo": {
   "id_maquinaria": 5,
   "id_modelo": "CAT-777G",
   "modelo": "Caterpillar 777G",
   "tipo": "CAMION_MINERO",
   "serie": "CAT777GTRK001",
   "tenencia": "PROPIA",
   "propietario": "Minera Cordillera Sur S.A.A."
  },
  "operador": {
   "id_operador": 5,
   "nombre": "Nilo Mamani Ticona"
  },
  "horometro": {
   "inicio": 21368.2,
   "fin": 21386.2
  },
  "horas_trabajadas": 18.0,
  "horas_inactivas": 2.0,
  "combustible": {
   "galones": 455.22,
   "precio_galon": 15.9
  },
  "incidencias": [],
  "validado_por": "Edwin Condori Apaza",
  "volumen_m3": 5648.01
 },
 {
  "id_parte_sql": 189,
  "fecha": ISODate("2026-11-02T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 2,
   "nombre": "Ampliación tajo Fase 3",
   "empresa": "Minera Cordillera Sur S.A.A."
  },
  "equipo": {
   "id_maquinaria": 5,
   "id_modelo": "CAT-777G",
   "modelo": "Caterpillar 777G",
   "tipo": "CAMION_MINERO",
   "serie": "CAT777GTRK001",
   "tenencia": "PROPIA",
   "propietario": "Minera Cordillera Sur S.A.A."
  },
  "operador": {
   "id_operador": 5,
   "nombre": "Nilo Mamani Ticona"
  },
  "horometro": {
   "inicio": 21386.2,
   "fin": 21405.2
  },
  "horas_trabajadas": 19.0,
  "horas_inactivas": 0.5,
  "combustible": {
   "galones": 413.05,
   "precio_galon": 15.9
  },
  "incidencias": [],
  "validado_por": "Edwin Condori Apaza",
  "volumen_m3": 6371.4
 },
 {
  "id_parte_sql": 190,
  "fecha": ISODate("2026-11-03T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 2,
   "nombre": "Ampliación tajo Fase 3",
   "empresa": "Minera Cordillera Sur S.A.A."
  },
  "equipo": {
   "id_maquinaria": 5,
   "id_modelo": "CAT-777G",
   "modelo": "Caterpillar 777G",
   "tipo": "CAMION_MINERO",
   "serie": "CAT777GTRK001",
   "tenencia": "PROPIA",
   "propietario": "Minera Cordillera Sur S.A.A."
  },
  "operador": {
   "id_operador": 5,
   "nombre": "Nilo Mamani Ticona"
  },
  "horometro": {
   "inicio": 21405.2,
   "fin": 21424.2
  },
  "horas_trabajadas": 19.0,
  "horas_inactivas": 0.0,
  "combustible": {
   "galones": 434.13,
   "precio_galon": 15.9
  },
  "incidencias": [],
  "validado_por": "Edwin Condori Apaza",
  "volumen_m3": 5488.61
 },
 {
  "id_parte_sql": 191,
  "fecha": ISODate("2026-11-04T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 2,
   "nombre": "Ampliación tajo Fase 3",
   "empresa": "Minera Cordillera Sur S.A.A."
  },
  "equipo": {
   "id_maquinaria": 5,
   "id_modelo": "CAT-777G",
   "modelo": "Caterpillar 777G",
   "tipo": "CAMION_MINERO",
   "serie": "CAT777GTRK001",
   "tenencia": "PROPIA",
   "propietario": "Minera Cordillera Sur S.A.A."
  },
  "operador": {
   "id_operador": 5,
   "nombre": "Nilo Mamani Ticona"
  },
  "horometro": {
   "inicio": 21424.2,
   "fin": 21441.3
  },
  "horas_trabajadas": 17.1,
  "horas_inactivas": 1.5,
  "combustible": {
   "galones": 413.16,
   "precio_galon": 15.9
  },
  "incidencias": [],
  "validado_por": "Edwin Condori Apaza",
  "volumen_m3": 5645.19
 },
 {
  "id_parte_sql": 192,
  "fecha": ISODate("2026-11-05T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 2,
   "nombre": "Ampliación tajo Fase 3",
   "empresa": "Minera Cordillera Sur S.A.A."
  },
  "equipo": {
   "id_maquinaria": 5,
   "id_modelo": "CAT-777G",
   "modelo": "Caterpillar 777G",
   "tipo": "CAMION_MINERO",
   "serie": "CAT777GTRK001",
   "tenencia": "PROPIA",
   "propietario": "Minera Cordillera Sur S.A.A."
  },
  "operador": {
   "id_operador": 5,
   "nombre": "Nilo Mamani Ticona"
  },
  "horometro": {
   "inicio": 21441.3,
   "fin": 21460.3
  },
  "horas_trabajadas": 19.0,
  "horas_inactivas": 0.0,
  "combustible": {
   "galones": 456.36,
   "precio_galon": 15.9
  },
  "incidencias": [],
  "validado_por": "Edwin Condori Apaza",
  "volumen_m3": 5948.05
 },
 {
  "id_parte_sql": 193,
  "fecha": ISODate("2026-11-06T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 2,
   "nombre": "Ampliación tajo Fase 3",
   "empresa": "Minera Cordillera Sur S.A.A."
  },
  "equipo": {
   "id_maquinaria": 5,
   "id_modelo": "CAT-777G",
   "modelo": "Caterpillar 777G",
   "tipo": "CAMION_MINERO",
   "serie": "CAT777GTRK001",
   "tenencia": "PROPIA",
   "propietario": "Minera Cordillera Sur S.A.A."
  },
  "operador": {
   "id_operador": 5,
   "nombre": "Nilo Mamani Ticona"
  },
  "horometro": {
   "inicio": 21460.3,
   "fin": 21479.7
  },
  "horas_trabajadas": 19.4,
  "horas_inactivas": 0.0,
  "combustible": {
   "galones": 458.76,
   "precio_galon": 15.9
  },
  "incidencias": [],
  "validado_por": "Edwin Condori Apaza",
  "volumen_m3": 5926.46
 },
 {
  "id_parte_sql": 194,
  "fecha": ISODate("2026-11-07T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 2,
   "nombre": "Ampliación tajo Fase 3",
   "empresa": "Minera Cordillera Sur S.A.A."
  },
  "equipo": {
   "id_maquinaria": 5,
   "id_modelo": "CAT-777G",
   "modelo": "Caterpillar 777G",
   "tipo": "CAMION_MINERO",
   "serie": "CAT777GTRK001",
   "tenencia": "PROPIA",
   "propietario": "Minera Cordillera Sur S.A.A."
  },
  "operador": {
   "id_operador": 5,
   "nombre": "Nilo Mamani Ticona"
  },
  "horometro": {
   "inicio": 21479.7,
   "fin": 21498.0
  },
  "horas_trabajadas": 18.3,
  "horas_inactivas": 1.0,
  "combustible": {
   "galones": 446.7,
   "precio_galon": 15.9
  },
  "incidencias": [],
  "validado_por": "Edwin Condori Apaza",
  "volumen_m3": 6598.78
 },
 {
  "id_parte_sql": 195,
  "fecha": ISODate("2026-11-09T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 2,
   "nombre": "Ampliación tajo Fase 3",
   "empresa": "Minera Cordillera Sur S.A.A."
  },
  "equipo": {
   "id_maquinaria": 5,
   "id_modelo": "CAT-777G",
   "modelo": "Caterpillar 777G",
   "tipo": "CAMION_MINERO",
   "serie": "CAT777GTRK001",
   "tenencia": "PROPIA",
   "propietario": "Minera Cordillera Sur S.A.A."
  },
  "operador": {
   "id_operador": 5,
   "nombre": "Nilo Mamani Ticona"
  },
  "horometro": {
   "inicio": 21498.0,
   "fin": 21516.4
  },
  "horas_trabajadas": 18.4,
  "horas_inactivas": 0.0,
  "combustible": {
   "galones": 470.42,
   "precio_galon": 15.9
  },
  "incidencias": [],
  "validado_por": "Edwin Condori Apaza",
  "volumen_m3": 5688.91
 },
 {
  "id_parte_sql": 196,
  "fecha": ISODate("2026-11-10T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 2,
   "nombre": "Ampliación tajo Fase 3",
   "empresa": "Minera Cordillera Sur S.A.A."
  },
  "equipo": {
   "id_maquinaria": 5,
   "id_modelo": "CAT-777G",
   "modelo": "Caterpillar 777G",
   "tipo": "CAMION_MINERO",
   "serie": "CAT777GTRK001",
   "tenencia": "PROPIA",
   "propietario": "Minera Cordillera Sur S.A.A."
  },
  "operador": {
   "id_operador": 5,
   "nombre": "Nilo Mamani Ticona"
  },
  "horometro": {
   "inicio": 21516.4,
   "fin": 21536.0
  },
  "horas_trabajadas": 19.6,
  "horas_inactivas": 0.0,
  "combustible": {
   "galones": 460.09,
   "precio_galon": 15.9
  },
  "incidencias": [],
  "validado_por": "Edwin Condori Apaza",
  "volumen_m3": 5890.03
 },
 {
  "id_parte_sql": 197,
  "fecha": ISODate("2026-11-11T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 2,
   "nombre": "Ampliación tajo Fase 3",
   "empresa": "Minera Cordillera Sur S.A.A."
  },
  "equipo": {
   "id_maquinaria": 5,
   "id_modelo": "CAT-777G",
   "modelo": "Caterpillar 777G",
   "tipo": "CAMION_MINERO",
   "serie": "CAT777GTRK001",
   "tenencia": "PROPIA",
   "propietario": "Minera Cordillera Sur S.A.A."
  },
  "operador": {
   "id_operador": 5,
   "nombre": "Nilo Mamani Ticona"
  },
  "horometro": {
   "inicio": 21536.0,
   "fin": 21553.2
  },
  "horas_trabajadas": 17.2,
  "horas_inactivas": 1.5,
  "combustible": {
   "galones": 413.54,
   "precio_galon": 15.9
  },
  "incidencias": [],
  "validado_por": "Edwin Condori Apaza",
  "volumen_m3": 4877.74
 },
 {
  "id_parte_sql": 198,
  "fecha": ISODate("2026-11-12T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 2,
   "nombre": "Ampliación tajo Fase 3",
   "empresa": "Minera Cordillera Sur S.A.A."
  },
  "equipo": {
   "id_maquinaria": 5,
   "id_modelo": "CAT-777G",
   "modelo": "Caterpillar 777G",
   "tipo": "CAMION_MINERO",
   "serie": "CAT777GTRK001",
   "tenencia": "PROPIA",
   "propietario": "Minera Cordillera Sur S.A.A."
  },
  "operador": {
   "id_operador": 5,
   "nombre": "Nilo Mamani Ticona"
  },
  "horometro": {
   "inicio": 21553.2,
   "fin": 21571.6
  },
  "horas_trabajadas": 18.4,
  "horas_inactivas": 1.5,
  "combustible": {
   "galones": 400.37,
   "precio_galon": 15.9
  },
  "incidencias": [],
  "validado_por": "Edwin Condori Apaza",
  "volumen_m3": 5457.8
 },
 {
  "id_parte_sql": 199,
  "fecha": ISODate("2026-11-13T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 2,
   "nombre": "Ampliación tajo Fase 3",
   "empresa": "Minera Cordillera Sur S.A.A."
  },
  "equipo": {
   "id_maquinaria": 5,
   "id_modelo": "CAT-777G",
   "modelo": "Caterpillar 777G",
   "tipo": "CAMION_MINERO",
   "serie": "CAT777GTRK001",
   "tenencia": "PROPIA",
   "propietario": "Minera Cordillera Sur S.A.A."
  },
  "operador": {
   "id_operador": 5,
   "nombre": "Nilo Mamani Ticona"
  },
  "horometro": {
   "inicio": 21571.6,
   "fin": 21590.5
  },
  "horas_trabajadas": 18.9,
  "horas_inactivas": 1.0,
  "combustible": {
   "galones": 450.52,
   "precio_galon": 15.9
  },
  "incidencias": [],
  "validado_por": "Edwin Condori Apaza",
  "volumen_m3": 5972.72
 },
 {
  "id_parte_sql": 200,
  "fecha": ISODate("2026-11-14T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 2,
   "nombre": "Ampliación tajo Fase 3",
   "empresa": "Minera Cordillera Sur S.A.A."
  },
  "equipo": {
   "id_maquinaria": 5,
   "id_modelo": "CAT-777G",
   "modelo": "Caterpillar 777G",
   "tipo": "CAMION_MINERO",
   "serie": "CAT777GTRK001",
   "tenencia": "PROPIA",
   "propietario": "Minera Cordillera Sur S.A.A."
  },
  "operador": {
   "id_operador": 5,
   "nombre": "Nilo Mamani Ticona"
  },
  "horometro": {
   "inicio": 21590.5,
   "fin": 21606.6
  },
  "horas_trabajadas": 16.1,
  "horas_inactivas": 2.5,
  "combustible": {
   "galones": 367.05,
   "precio_galon": 15.9
  },
  "incidencias": [
   {
    "tipo": "BLOQUEO_VIA",
    "descripcion": "Bloqueo de vía de acceso por manifestación.",
    "horas_perdidas": 2.0,
    "costo_estimado": 1059.6
   }
  ],
  "validado_por": "Edwin Condori Apaza",
  "volumen_m3": 5106.89
 },
 {
  "id_parte_sql": 201,
  "fecha": ISODate("2026-11-16T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 2,
   "nombre": "Ampliación tajo Fase 3",
   "empresa": "Minera Cordillera Sur S.A.A."
  },
  "equipo": {
   "id_maquinaria": 5,
   "id_modelo": "CAT-777G",
   "modelo": "Caterpillar 777G",
   "tipo": "CAMION_MINERO",
   "serie": "CAT777GTRK001",
   "tenencia": "PROPIA",
   "propietario": "Minera Cordillera Sur S.A.A."
  },
  "operador": {
   "id_operador": 5,
   "nombre": "Nilo Mamani Ticona"
  },
  "horometro": {
   "inicio": 21606.6,
   "fin": 21624.7
  },
  "horas_trabajadas": 18.1,
  "horas_inactivas": 1.0,
  "combustible": {
   "galones": 383.71,
   "precio_galon": 15.9
  },
  "incidencias": [],
  "validado_por": "Edwin Condori Apaza",
  "volumen_m3": 5819.04
 },
 {
  "id_parte_sql": 202,
  "fecha": ISODate("2026-11-17T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 2,
   "nombre": "Ampliación tajo Fase 3",
   "empresa": "Minera Cordillera Sur S.A.A."
  },
  "equipo": {
   "id_maquinaria": 5,
   "id_modelo": "CAT-777G",
   "modelo": "Caterpillar 777G",
   "tipo": "CAMION_MINERO",
   "serie": "CAT777GTRK001",
   "tenencia": "PROPIA",
   "propietario": "Minera Cordillera Sur S.A.A."
  },
  "operador": {
   "id_operador": 5,
   "nombre": "Nilo Mamani Ticona"
  },
  "horometro": {
   "inicio": 21624.7,
   "fin": 21639.8
  },
  "horas_trabajadas": 15.1,
  "horas_inactivas": 4.0,
  "combustible": {
   "galones": 318.35,
   "precio_galon": 15.9
  },
  "incidencias": [
   {
    "tipo": "FALLA_MECANICA",
    "descripcion": "Falla en el sistema hidráulico; se esperó al mecánico.",
    "horas_perdidas": 4.0,
    "costo_estimado": 2119.2
   }
  ],
  "validado_por": "Edwin Condori Apaza",
  "volumen_m3": 4618.15
 },
 {
  "id_parte_sql": 203,
  "fecha": ISODate("2026-11-18T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 2,
   "nombre": "Ampliación tajo Fase 3",
   "empresa": "Minera Cordillera Sur S.A.A."
  },
  "equipo": {
   "id_maquinaria": 5,
   "id_modelo": "CAT-777G",
   "modelo": "Caterpillar 777G",
   "tipo": "CAMION_MINERO",
   "serie": "CAT777GTRK001",
   "tenencia": "PROPIA",
   "propietario": "Minera Cordillera Sur S.A.A."
  },
  "operador": {
   "id_operador": 5,
   "nombre": "Nilo Mamani Ticona"
  },
  "horometro": {
   "inicio": 21639.8,
   "fin": 21659.2
  },
  "horas_trabajadas": 19.4,
  "horas_inactivas": 0.0,
  "combustible": {
   "galones": 438.58,
   "precio_galon": 15.9
  },
  "incidencias": [],
  "validado_por": "Edwin Condori Apaza",
  "volumen_m3": 6396.6
 },
 {
  "id_parte_sql": 204,
  "fecha": ISODate("2026-11-19T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 2,
   "nombre": "Ampliación tajo Fase 3",
   "empresa": "Minera Cordillera Sur S.A.A."
  },
  "equipo": {
   "id_maquinaria": 5,
   "id_modelo": "CAT-777G",
   "modelo": "Caterpillar 777G",
   "tipo": "CAMION_MINERO",
   "serie": "CAT777GTRK001",
   "tenencia": "PROPIA",
   "propietario": "Minera Cordillera Sur S.A.A."
  },
  "operador": {
   "id_operador": 5,
   "nombre": "Nilo Mamani Ticona"
  },
  "horometro": {
   "inicio": 21659.2,
   "fin": 21677.3
  },
  "horas_trabajadas": 18.1,
  "horas_inactivas": 0.5,
  "combustible": {
   "galones": 416.21,
   "precio_galon": 15.9
  },
  "incidencias": [],
  "validado_por": "Edwin Condori Apaza",
  "volumen_m3": 5521.96
 },
 {
  "id_parte_sql": 205,
  "fecha": ISODate("2026-11-20T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 2,
   "nombre": "Ampliación tajo Fase 3",
   "empresa": "Minera Cordillera Sur S.A.A."
  },
  "equipo": {
   "id_maquinaria": 5,
   "id_modelo": "CAT-777G",
   "modelo": "Caterpillar 777G",
   "tipo": "CAMION_MINERO",
   "serie": "CAT777GTRK001",
   "tenencia": "PROPIA",
   "propietario": "Minera Cordillera Sur S.A.A."
  },
  "operador": {
   "id_operador": 5,
   "nombre": "Nilo Mamani Ticona"
  },
  "horometro": {
   "inicio": 21677.3,
   "fin": 21695.0
  },
  "horas_trabajadas": 17.7,
  "horas_inactivas": 2.0,
  "combustible": {
   "galones": 426.3,
   "precio_galon": 15.9
  },
  "incidencias": [],
  "validado_por": "Edwin Condori Apaza",
  "volumen_m3": 6401.77
 },
 {
  "id_parte_sql": 206,
  "fecha": ISODate("2026-11-21T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 2,
   "nombre": "Ampliación tajo Fase 3",
   "empresa": "Minera Cordillera Sur S.A.A."
  },
  "equipo": {
   "id_maquinaria": 5,
   "id_modelo": "CAT-777G",
   "modelo": "Caterpillar 777G",
   "tipo": "CAMION_MINERO",
   "serie": "CAT777GTRK001",
   "tenencia": "PROPIA",
   "propietario": "Minera Cordillera Sur S.A.A."
  },
  "operador": {
   "id_operador": 5,
   "nombre": "Nilo Mamani Ticona"
  },
  "horometro": {
   "inicio": 21695.0,
   "fin": 21712.0
  },
  "horas_trabajadas": 17.0,
  "horas_inactivas": 2.0,
  "combustible": {
   "galones": 426.64,
   "precio_galon": 15.9
  },
  "incidencias": [],
  "validado_por": "Edwin Condori Apaza",
  "volumen_m3": 5518.66
 },
 {
  "id_parte_sql": 207,
  "fecha": ISODate("2026-11-23T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 2,
   "nombre": "Ampliación tajo Fase 3",
   "empresa": "Minera Cordillera Sur S.A.A."
  },
  "equipo": {
   "id_maquinaria": 5,
   "id_modelo": "CAT-777G",
   "modelo": "Caterpillar 777G",
   "tipo": "CAMION_MINERO",
   "serie": "CAT777GTRK001",
   "tenencia": "PROPIA",
   "propietario": "Minera Cordillera Sur S.A.A."
  },
  "operador": {
   "id_operador": 5,
   "nombre": "Nilo Mamani Ticona"
  },
  "horometro": {
   "inicio": 21712.0,
   "fin": 21729.9
  },
  "horas_trabajadas": 17.9,
  "horas_inactivas": 2.0,
  "combustible": {
   "galones": 399.98,
   "precio_galon": 15.9
  },
  "incidencias": [],
  "validado_por": "Edwin Condori Apaza",
  "volumen_m3": 6418.57
 },
 {
  "id_parte_sql": 208,
  "fecha": ISODate("2026-11-24T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 2,
   "nombre": "Ampliación tajo Fase 3",
   "empresa": "Minera Cordillera Sur S.A.A."
  },
  "equipo": {
   "id_maquinaria": 5,
   "id_modelo": "CAT-777G",
   "modelo": "Caterpillar 777G",
   "tipo": "CAMION_MINERO",
   "serie": "CAT777GTRK001",
   "tenencia": "PROPIA",
   "propietario": "Minera Cordillera Sur S.A.A."
  },
  "operador": {
   "id_operador": 5,
   "nombre": "Nilo Mamani Ticona"
  },
  "horometro": {
   "inicio": 21729.9,
   "fin": 21749.5
  },
  "horas_trabajadas": 19.6,
  "horas_inactivas": 0.0,
  "combustible": {
   "galones": 504.53,
   "precio_galon": 15.9
  },
  "incidencias": [],
  "validado_por": "Edwin Condori Apaza",
  "volumen_m3": 6572.83
 },
 {
  "id_parte_sql": 209,
  "fecha": ISODate("2026-10-26T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 3,
   "nombre": "Habilitación urbana Los Álamos",
   "empresa": "Movitierra Contratistas S.A.C."
  },
  "equipo": {
   "id_maquinaria": 18,
   "id_modelo": "CAT-336",
   "modelo": "Caterpillar 336",
   "tipo": "EXCAVADORA",
   "serie": "CAT0336MOV999",
   "tenencia": "PROPIA",
   "propietario": "Movitierra Contratistas S.A.C."
  },
  "operador": {
   "id_operador": 10,
   "nombre": "Raúl Inga Soto"
  },
  "horometro": {
   "inicio": 6186.0,
   "fin": 6194.0
  },
  "horas_trabajadas": 8.0,
  "horas_inactivas": 1.0,
  "combustible": {
   "galones": 69.74,
   "precio_galon": 16.2
  },
  "incidencias": [],
  "validado_por": "Pedro Ramos Inga",
  "volumen_m3": 392.58
 },
 {
  "id_parte_sql": 210,
  "fecha": ISODate("2026-10-27T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 3,
   "nombre": "Habilitación urbana Los Álamos",
   "empresa": "Movitierra Contratistas S.A.C."
  },
  "equipo": {
   "id_maquinaria": 18,
   "id_modelo": "CAT-336",
   "modelo": "Caterpillar 336",
   "tipo": "EXCAVADORA",
   "serie": "CAT0336MOV999",
   "tenencia": "PROPIA",
   "propietario": "Movitierra Contratistas S.A.C."
  },
  "operador": {
   "id_operador": 10,
   "nombre": "Raúl Inga Soto"
  },
  "horometro": {
   "inicio": 6194.0,
   "fin": 6200.6
  },
  "horas_trabajadas": 6.6,
  "horas_inactivas": 2.0,
  "combustible": {
   "galones": 56.78,
   "precio_galon": 16.2
  },
  "incidencias": [],
  "validado_por": "Pedro Ramos Inga",
  "volumen_m3": 363.23
 },
 {
  "id_parte_sql": 211,
  "fecha": ISODate("2026-10-28T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 3,
   "nombre": "Habilitación urbana Los Álamos",
   "empresa": "Movitierra Contratistas S.A.C."
  },
  "equipo": {
   "id_maquinaria": 18,
   "id_modelo": "CAT-336",
   "modelo": "Caterpillar 336",
   "tipo": "EXCAVADORA",
   "serie": "CAT0336MOV999",
   "tenencia": "PROPIA",
   "propietario": "Movitierra Contratistas S.A.C."
  },
  "operador": {
   "id_operador": 10,
   "nombre": "Raúl Inga Soto"
  },
  "horometro": {
   "inicio": 6200.6,
   "fin": 6208.7
  },
  "horas_trabajadas": 8.1,
  "horas_inactivas": 0.5,
  "combustible": {
   "galones": 69.83,
   "precio_galon": 16.2
  },
  "incidencias": [],
  "validado_por": "Pedro Ramos Inga",
  "volumen_m3": 407.42
 },
 {
  "id_parte_sql": 212,
  "fecha": ISODate("2026-10-29T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 3,
   "nombre": "Habilitación urbana Los Álamos",
   "empresa": "Movitierra Contratistas S.A.C."
  },
  "equipo": {
   "id_maquinaria": 18,
   "id_modelo": "CAT-336",
   "modelo": "Caterpillar 336",
   "tipo": "EXCAVADORA",
   "serie": "CAT0336MOV999",
   "tenencia": "PROPIA",
   "propietario": "Movitierra Contratistas S.A.C."
  },
  "operador": {
   "id_operador": 10,
   "nombre": "Raúl Inga Soto"
  },
  "horometro": {
   "inicio": 6208.7,
   "fin": 6217.6
  },
  "horas_trabajadas": 8.9,
  "horas_inactivas": 0.0,
  "combustible": {
   "galones": 75.07,
   "precio_galon": 16.2
  },
  "incidencias": [],
  "validado_por": "Pedro Ramos Inga",
  "volumen_m3": 512.25
 },
 {
  "id_parte_sql": 213,
  "fecha": ISODate("2026-10-30T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 3,
   "nombre": "Habilitación urbana Los Álamos",
   "empresa": "Movitierra Contratistas S.A.C."
  },
  "equipo": {
   "id_maquinaria": 18,
   "id_modelo": "CAT-336",
   "modelo": "Caterpillar 336",
   "tipo": "EXCAVADORA",
   "serie": "CAT0336MOV999",
   "tenencia": "PROPIA",
   "propietario": "Movitierra Contratistas S.A.C."
  },
  "operador": {
   "id_operador": 10,
   "nombre": "Raúl Inga Soto"
  },
  "horometro": {
   "inicio": 6217.6,
   "fin": 6225.2
  },
  "horas_trabajadas": 7.6,
  "horas_inactivas": 1.0,
  "combustible": {
   "galones": 64.87,
   "precio_galon": 16.2
  },
  "incidencias": [],
  "validado_por": "Pedro Ramos Inga",
  "volumen_m3": 393.43
 },
 {
  "id_parte_sql": 214,
  "fecha": ISODate("2026-10-31T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 3,
   "nombre": "Habilitación urbana Los Álamos",
   "empresa": "Movitierra Contratistas S.A.C."
  },
  "equipo": {
   "id_maquinaria": 18,
   "id_modelo": "CAT-336",
   "modelo": "Caterpillar 336",
   "tipo": "EXCAVADORA",
   "serie": "CAT0336MOV999",
   "tenencia": "PROPIA",
   "propietario": "Movitierra Contratistas S.A.C."
  },
  "operador": {
   "id_operador": 10,
   "nombre": "Raúl Inga Soto"
  },
  "horometro": {
   "inicio": 6225.2,
   "fin": 6232.1
  },
  "horas_trabajadas": 6.9,
  "horas_inactivas": 1.5,
  "combustible": {
   "galones": 57.46,
   "precio_galon": 16.2
  },
  "incidencias": [],
  "validado_por": "Pedro Ramos Inga",
  "volumen_m3": 361.52
 },
 {
  "id_parte_sql": 215,
  "fecha": ISODate("2026-11-02T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 3,
   "nombre": "Habilitación urbana Los Álamos",
   "empresa": "Movitierra Contratistas S.A.C."
  },
  "equipo": {
   "id_maquinaria": 18,
   "id_modelo": "CAT-336",
   "modelo": "Caterpillar 336",
   "tipo": "EXCAVADORA",
   "serie": "CAT0336MOV999",
   "tenencia": "PROPIA",
   "propietario": "Movitierra Contratistas S.A.C."
  },
  "operador": {
   "id_operador": 10,
   "nombre": "Raúl Inga Soto"
  },
  "horometro": {
   "inicio": 6232.1,
   "fin": 6240.7
  },
  "horas_trabajadas": 8.6,
  "horas_inactivas": 0.0,
  "combustible": {
   "galones": 71.38,
   "precio_galon": 16.2
  },
  "incidencias": [],
  "validado_por": "Pedro Ramos Inga",
  "volumen_m3": 470.38
 },
 {
  "id_parte_sql": 216,
  "fecha": ISODate("2026-11-03T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 3,
   "nombre": "Habilitación urbana Los Álamos",
   "empresa": "Movitierra Contratistas S.A.C."
  },
  "equipo": {
   "id_maquinaria": 18,
   "id_modelo": "CAT-336",
   "modelo": "Caterpillar 336",
   "tipo": "EXCAVADORA",
   "serie": "CAT0336MOV999",
   "tenencia": "PROPIA",
   "propietario": "Movitierra Contratistas S.A.C."
  },
  "operador": {
   "id_operador": 10,
   "nombre": "Raúl Inga Soto"
  },
  "horometro": {
   "inicio": 6240.7,
   "fin": 6249.1
  },
  "horas_trabajadas": 8.4,
  "horas_inactivas": 0.5,
  "combustible": {
   "galones": 73.24,
   "precio_galon": 16.2
  },
  "incidencias": [],
  "validado_por": "Pedro Ramos Inga",
  "volumen_m3": 429.56
 },
 {
  "id_parte_sql": 217,
  "fecha": ISODate("2026-11-04T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 3,
   "nombre": "Habilitación urbana Los Álamos",
   "empresa": "Movitierra Contratistas S.A.C."
  },
  "equipo": {
   "id_maquinaria": 18,
   "id_modelo": "CAT-336",
   "modelo": "Caterpillar 336",
   "tipo": "EXCAVADORA",
   "serie": "CAT0336MOV999",
   "tenencia": "PROPIA",
   "propietario": "Movitierra Contratistas S.A.C."
  },
  "operador": {
   "id_operador": 10,
   "nombre": "Raúl Inga Soto"
  },
  "horometro": {
   "inicio": 6249.1,
   "fin": 6257.2
  },
  "horas_trabajadas": 8.1,
  "horas_inactivas": 0.5,
  "combustible": {
   "galones": 62.88,
   "precio_galon": 16.2
  },
  "incidencias": [],
  "validado_por": "Pedro Ramos Inga",
  "volumen_m3": 475.21
 },
 {
  "id_parte_sql": 218,
  "fecha": ISODate("2026-11-05T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 3,
   "nombre": "Habilitación urbana Los Álamos",
   "empresa": "Movitierra Contratistas S.A.C."
  },
  "equipo": {
   "id_maquinaria": 18,
   "id_modelo": "CAT-336",
   "modelo": "Caterpillar 336",
   "tipo": "EXCAVADORA",
   "serie": "CAT0336MOV999",
   "tenencia": "PROPIA",
   "propietario": "Movitierra Contratistas S.A.C."
  },
  "operador": {
   "id_operador": 10,
   "nombre": "Raúl Inga Soto"
  },
  "horometro": {
   "inicio": 6257.2,
   "fin": 6262.8
  },
  "horas_trabajadas": 5.6,
  "horas_inactivas": 3.0,
  "combustible": {
   "galones": 46.35,
   "precio_galon": 16.2
  },
  "incidencias": [
   {
    "tipo": "CLIMA",
    "descripcion": "Lluvia intensa; se suspendió el trabajo por seguridad.",
    "horas_perdidas": 2.0,
    "costo_estimado": 606.24
   }
  ],
  "validado_por": "Pedro Ramos Inga",
  "volumen_m3": 318.91
 },
 {
  "id_parte_sql": 219,
  "fecha": ISODate("2026-11-06T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 3,
   "nombre": "Habilitación urbana Los Álamos",
   "empresa": "Movitierra Contratistas S.A.C."
  },
  "equipo": {
   "id_maquinaria": 18,
   "id_modelo": "CAT-336",
   "modelo": "Caterpillar 336",
   "tipo": "EXCAVADORA",
   "serie": "CAT0336MOV999",
   "tenencia": "PROPIA",
   "propietario": "Movitierra Contratistas S.A.C."
  },
  "operador": {
   "id_operador": 10,
   "nombre": "Raúl Inga Soto"
  },
  "horometro": {
   "inicio": 6262.8,
   "fin": 6268.1
  },
  "horas_trabajadas": 5.3,
  "horas_inactivas": 3.5,
  "combustible": {
   "galones": 42.15,
   "precio_galon": 16.2
  },
  "incidencias": [
   {
    "tipo": "BLOQUEO_VIA",
    "descripcion": "Bloqueo de vía de acceso por manifestación.",
    "horas_perdidas": 3.0,
    "costo_estimado": 909.36
   }
  ],
  "validado_por": "Pedro Ramos Inga",
  "volumen_m3": 260.99
 },
 {
  "id_parte_sql": 220,
  "fecha": ISODate("2026-11-07T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 3,
   "nombre": "Habilitación urbana Los Álamos",
   "empresa": "Movitierra Contratistas S.A.C."
  },
  "equipo": {
   "id_maquinaria": 18,
   "id_modelo": "CAT-336",
   "modelo": "Caterpillar 336",
   "tipo": "EXCAVADORA",
   "serie": "CAT0336MOV999",
   "tenencia": "PROPIA",
   "propietario": "Movitierra Contratistas S.A.C."
  },
  "operador": {
   "id_operador": 10,
   "nombre": "Raúl Inga Soto"
  },
  "horometro": {
   "inicio": 6268.1,
   "fin": 6273.3
  },
  "horas_trabajadas": 5.2,
  "horas_inactivas": 3.5,
  "combustible": {
   "galones": 43.08,
   "precio_galon": 16.2
  },
  "incidencias": [
   {
    "tipo": "CLIMA",
    "descripcion": "Lluvia intensa; se suspendió el trabajo por seguridad.",
    "horas_perdidas": 2.0,
    "costo_estimado": 606.24
   }
  ],
  "validado_por": "Pedro Ramos Inga",
  "volumen_m3": 245.53
 },
 {
  "id_parte_sql": 221,
  "fecha": ISODate("2026-11-09T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 3,
   "nombre": "Habilitación urbana Los Álamos",
   "empresa": "Movitierra Contratistas S.A.C."
  },
  "equipo": {
   "id_maquinaria": 18,
   "id_modelo": "CAT-336",
   "modelo": "Caterpillar 336",
   "tipo": "EXCAVADORA",
   "serie": "CAT0336MOV999",
   "tenencia": "PROPIA",
   "propietario": "Movitierra Contratistas S.A.C."
  },
  "operador": {
   "id_operador": 10,
   "nombre": "Raúl Inga Soto"
  },
  "horometro": {
   "inicio": 6273.3,
   "fin": 6280.2
  },
  "horas_trabajadas": 6.9,
  "horas_inactivas": 2.0,
  "combustible": {
   "galones": 53.32,
   "precio_galon": 16.2
  },
  "incidencias": [
   {
    "tipo": "CLIMA",
    "descripcion": "Lluvia intensa; se suspendió el trabajo por seguridad.",
    "horas_perdidas": 2.0,
    "costo_estimado": 606.24
   }
  ],
  "validado_por": "Pedro Ramos Inga",
  "volumen_m3": 372.61
 },
 {
  "id_parte_sql": 222,
  "fecha": ISODate("2026-11-10T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 3,
   "nombre": "Habilitación urbana Los Álamos",
   "empresa": "Movitierra Contratistas S.A.C."
  },
  "equipo": {
   "id_maquinaria": 18,
   "id_modelo": "CAT-336",
   "modelo": "Caterpillar 336",
   "tipo": "EXCAVADORA",
   "serie": "CAT0336MOV999",
   "tenencia": "PROPIA",
   "propietario": "Movitierra Contratistas S.A.C."
  },
  "operador": {
   "id_operador": 10,
   "nombre": "Raúl Inga Soto"
  },
  "horometro": {
   "inicio": 6280.2,
   "fin": 6287.5
  },
  "horas_trabajadas": 7.3,
  "horas_inactivas": 1.5,
  "combustible": {
   "galones": 63.8,
   "precio_galon": 16.2
  },
  "incidencias": [],
  "validado_por": "Pedro Ramos Inga",
  "volumen_m3": 415.4
 },
 {
  "id_parte_sql": 223,
  "fecha": ISODate("2026-11-11T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 3,
   "nombre": "Habilitación urbana Los Álamos",
   "empresa": "Movitierra Contratistas S.A.C."
  },
  "equipo": {
   "id_maquinaria": 18,
   "id_modelo": "CAT-336",
   "modelo": "Caterpillar 336",
   "tipo": "EXCAVADORA",
   "serie": "CAT0336MOV999",
   "tenencia": "PROPIA",
   "propietario": "Movitierra Contratistas S.A.C."
  },
  "operador": {
   "id_operador": 10,
   "nombre": "Raúl Inga Soto"
  },
  "horometro": {
   "inicio": 6287.5,
   "fin": 6296.4
  },
  "horas_trabajadas": 8.9,
  "horas_inactivas": 0.0,
  "combustible": {
   "galones": 78.76,
   "precio_galon": 16.2
  },
  "incidencias": [],
  "validado_por": "Pedro Ramos Inga",
  "volumen_m3": 441.52
 },
 {
  "id_parte_sql": 224,
  "fecha": ISODate("2026-11-12T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 3,
   "nombre": "Habilitación urbana Los Álamos",
   "empresa": "Movitierra Contratistas S.A.C."
  },
  "equipo": {
   "id_maquinaria": 18,
   "id_modelo": "CAT-336",
   "modelo": "Caterpillar 336",
   "tipo": "EXCAVADORA",
   "serie": "CAT0336MOV999",
   "tenencia": "PROPIA",
   "propietario": "Movitierra Contratistas S.A.C."
  },
  "operador": {
   "id_operador": 10,
   "nombre": "Raúl Inga Soto"
  },
  "horometro": {
   "inicio": 6296.4,
   "fin": 6305.1
  },
  "horas_trabajadas": 8.7,
  "horas_inactivas": 0.0,
  "combustible": {
   "galones": 69.53,
   "precio_galon": 16.2
  },
  "incidencias": [],
  "validado_por": "Pedro Ramos Inga",
  "volumen_m3": 493.79
 },
 {
  "id_parte_sql": 225,
  "fecha": ISODate("2026-11-13T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 3,
   "nombre": "Habilitación urbana Los Álamos",
   "empresa": "Movitierra Contratistas S.A.C."
  },
  "equipo": {
   "id_maquinaria": 18,
   "id_modelo": "CAT-336",
   "modelo": "Caterpillar 336",
   "tipo": "EXCAVADORA",
   "serie": "CAT0336MOV999",
   "tenencia": "PROPIA",
   "propietario": "Movitierra Contratistas S.A.C."
  },
  "operador": {
   "id_operador": 10,
   "nombre": "Raúl Inga Soto"
  },
  "horometro": {
   "inicio": 6305.1,
   "fin": 6313.0
  },
  "horas_trabajadas": 7.9,
  "horas_inactivas": 0.5,
  "combustible": {
   "galones": 64.18,
   "precio_galon": 16.2
  },
  "incidencias": [],
  "validado_por": "Pedro Ramos Inga",
  "volumen_m3": 408.19
 },
 {
  "id_parte_sql": 226,
  "fecha": ISODate("2026-11-14T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 3,
   "nombre": "Habilitación urbana Los Álamos",
   "empresa": "Movitierra Contratistas S.A.C."
  },
  "equipo": {
   "id_maquinaria": 18,
   "id_modelo": "CAT-336",
   "modelo": "Caterpillar 336",
   "tipo": "EXCAVADORA",
   "serie": "CAT0336MOV999",
   "tenencia": "PROPIA",
   "propietario": "Movitierra Contratistas S.A.C."
  },
  "operador": {
   "id_operador": 10,
   "nombre": "Raúl Inga Soto"
  },
  "horometro": {
   "inicio": 6313.0,
   "fin": 6321.4
  },
  "horas_trabajadas": 8.4,
  "horas_inactivas": 0.0,
  "combustible": {
   "galones": 65.22,
   "precio_galon": 16.2
  },
  "incidencias": [],
  "validado_por": "Pedro Ramos Inga",
  "volumen_m3": 502.73
 },
 {
  "id_parte_sql": 227,
  "fecha": ISODate("2026-11-16T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 3,
   "nombre": "Habilitación urbana Los Álamos",
   "empresa": "Movitierra Contratistas S.A.C."
  },
  "equipo": {
   "id_maquinaria": 18,
   "id_modelo": "CAT-336",
   "modelo": "Caterpillar 336",
   "tipo": "EXCAVADORA",
   "serie": "CAT0336MOV999",
   "tenencia": "PROPIA",
   "propietario": "Movitierra Contratistas S.A.C."
  },
  "operador": {
   "id_operador": 10,
   "nombre": "Raúl Inga Soto"
  },
  "horometro": {
   "inicio": 6321.4,
   "fin": 6329.8
  },
  "horas_trabajadas": 8.4,
  "horas_inactivas": 0.5,
  "combustible": {
   "galones": 64.27,
   "precio_galon": 16.2
  },
  "incidencias": [],
  "validado_por": "Pedro Ramos Inga",
  "volumen_m3": 493.44
 },
 {
  "id_parte_sql": 228,
  "fecha": ISODate("2026-11-17T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 3,
   "nombre": "Habilitación urbana Los Álamos",
   "empresa": "Movitierra Contratistas S.A.C."
  },
  "equipo": {
   "id_maquinaria": 18,
   "id_modelo": "CAT-336",
   "modelo": "Caterpillar 336",
   "tipo": "EXCAVADORA",
   "serie": "CAT0336MOV999",
   "tenencia": "PROPIA",
   "propietario": "Movitierra Contratistas S.A.C."
  },
  "operador": {
   "id_operador": 10,
   "nombre": "Raúl Inga Soto"
  },
  "horometro": {
   "inicio": 6329.8,
   "fin": 6337.4
  },
  "horas_trabajadas": 7.6,
  "horas_inactivas": 1.0,
  "combustible": {
   "galones": 62.85,
   "precio_galon": 16.2
  },
  "incidencias": [],
  "validado_por": "Pedro Ramos Inga",
  "volumen_m3": 451.19
 },
 {
  "id_parte_sql": 229,
  "fecha": ISODate("2026-11-18T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 3,
   "nombre": "Habilitación urbana Los Álamos",
   "empresa": "Movitierra Contratistas S.A.C."
  },
  "equipo": {
   "id_maquinaria": 18,
   "id_modelo": "CAT-336",
   "modelo": "Caterpillar 336",
   "tipo": "EXCAVADORA",
   "serie": "CAT0336MOV999",
   "tenencia": "PROPIA",
   "propietario": "Movitierra Contratistas S.A.C."
  },
  "operador": {
   "id_operador": 10,
   "nombre": "Raúl Inga Soto"
  },
  "horometro": {
   "inicio": 6337.4,
   "fin": 6343.1
  },
  "horas_trabajadas": 5.7,
  "horas_inactivas": 3.0,
  "combustible": {
   "galones": 44.32,
   "precio_galon": 16.2
  },
  "incidencias": [
   {
    "tipo": "CLIMA",
    "descripcion": "Lluvia intensa; se suspendió el trabajo por seguridad.",
    "horas_perdidas": 3.0,
    "costo_estimado": 909.36
   }
  ],
  "validado_por": "Pedro Ramos Inga",
  "volumen_m3": 292.94
 },
 {
  "id_parte_sql": 230,
  "fecha": ISODate("2026-11-19T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 3,
   "nombre": "Habilitación urbana Los Álamos",
   "empresa": "Movitierra Contratistas S.A.C."
  },
  "equipo": {
   "id_maquinaria": 18,
   "id_modelo": "CAT-336",
   "modelo": "Caterpillar 336",
   "tipo": "EXCAVADORA",
   "serie": "CAT0336MOV999",
   "tenencia": "PROPIA",
   "propietario": "Movitierra Contratistas S.A.C."
  },
  "operador": {
   "id_operador": 10,
   "nombre": "Raúl Inga Soto"
  },
  "horometro": {
   "inicio": 6343.1,
   "fin": 6351.4
  },
  "horas_trabajadas": 8.3,
  "horas_inactivas": 0.0,
  "combustible": {
   "galones": 69.18,
   "precio_galon": 16.2
  },
  "incidencias": [],
  "validado_por": "Pedro Ramos Inga",
  "volumen_m3": 493.15
 },
 {
  "id_parte_sql": 231,
  "fecha": ISODate("2026-11-20T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 3,
   "nombre": "Habilitación urbana Los Álamos",
   "empresa": "Movitierra Contratistas S.A.C."
  },
  "equipo": {
   "id_maquinaria": 18,
   "id_modelo": "CAT-336",
   "modelo": "Caterpillar 336",
   "tipo": "EXCAVADORA",
   "serie": "CAT0336MOV999",
   "tenencia": "PROPIA",
   "propietario": "Movitierra Contratistas S.A.C."
  },
  "operador": {
   "id_operador": 10,
   "nombre": "Raúl Inga Soto"
  },
  "horometro": {
   "inicio": 6351.4,
   "fin": 6359.3
  },
  "horas_trabajadas": 7.9,
  "horas_inactivas": 0.5,
  "combustible": {
   "galones": 62.64,
   "precio_galon": 16.2
  },
  "incidencias": [],
  "validado_por": "Pedro Ramos Inga",
  "volumen_m3": 441.13
 },
 {
  "id_parte_sql": 232,
  "fecha": ISODate("2026-11-21T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 3,
   "nombre": "Habilitación urbana Los Álamos",
   "empresa": "Movitierra Contratistas S.A.C."
  },
  "equipo": {
   "id_maquinaria": 18,
   "id_modelo": "CAT-336",
   "modelo": "Caterpillar 336",
   "tipo": "EXCAVADORA",
   "serie": "CAT0336MOV999",
   "tenencia": "PROPIA",
   "propietario": "Movitierra Contratistas S.A.C."
  },
  "operador": {
   "id_operador": 10,
   "nombre": "Raúl Inga Soto"
  },
  "horometro": {
   "inicio": 6359.3,
   "fin": 6367.9
  },
  "horas_trabajadas": 8.6,
  "horas_inactivas": 0.0,
  "combustible": {
   "galones": 69.03,
   "precio_galon": 16.2
  },
  "incidencias": [],
  "validado_por": "Pedro Ramos Inga",
  "volumen_m3": 452.22
 },
 {
  "id_parte_sql": 233,
  "fecha": ISODate("2026-11-23T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 3,
   "nombre": "Habilitación urbana Los Álamos",
   "empresa": "Movitierra Contratistas S.A.C."
  },
  "equipo": {
   "id_maquinaria": 18,
   "id_modelo": "CAT-336",
   "modelo": "Caterpillar 336",
   "tipo": "EXCAVADORA",
   "serie": "CAT0336MOV999",
   "tenencia": "PROPIA",
   "propietario": "Movitierra Contratistas S.A.C."
  },
  "operador": {
   "id_operador": 10,
   "nombre": "Raúl Inga Soto"
  },
  "horometro": {
   "inicio": 6367.9,
   "fin": 6376.6
  },
  "horas_trabajadas": 8.7,
  "horas_inactivas": 0.0,
  "combustible": {
   "galones": 64.43,
   "precio_galon": 16.2
  },
  "incidencias": [],
  "validado_por": "Pedro Ramos Inga",
  "volumen_m3": 451.74
 },
 {
  "id_parte_sql": 234,
  "fecha": ISODate("2026-11-24T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 3,
   "nombre": "Habilitación urbana Los Álamos",
   "empresa": "Movitierra Contratistas S.A.C."
  },
  "equipo": {
   "id_maquinaria": 18,
   "id_modelo": "CAT-336",
   "modelo": "Caterpillar 336",
   "tipo": "EXCAVADORA",
   "serie": "CAT0336MOV999",
   "tenencia": "PROPIA",
   "propietario": "Movitierra Contratistas S.A.C."
  },
  "operador": {
   "id_operador": 10,
   "nombre": "Raúl Inga Soto"
  },
  "horometro": {
   "inicio": 6376.6,
   "fin": 6385.1
  },
  "horas_trabajadas": 8.5,
  "horas_inactivas": 0.0,
  "combustible": {
   "galones": 73.61,
   "precio_galon": 16.2
  },
  "incidencias": [],
  "validado_por": "Pedro Ramos Inga",
  "volumen_m3": 440.93
 },
 {
  "id_parte_sql": 235,
  "fecha": ISODate("2026-10-26T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 3,
   "nombre": "Habilitación urbana Los Álamos",
   "empresa": "Movitierra Contratistas S.A.C."
  },
  "equipo": {
   "id_maquinaria": 12,
   "id_modelo": "VOL-FMX4406X4",
   "modelo": "Volvo FMX 440 6x4",
   "tipo": "VOLQUETE",
   "serie": "YV2XTY0A1R3333",
   "tenencia": "ALQUILADA",
   "propietario": "Rentamaq Perú S.A.C.",
   "placa": "F4K-873"
  },
  "operador": {
   "id_operador": 8,
   "nombre": "Iván Torres León"
  },
  "horometro": {
   "inicio": 4786.0,
   "fin": 4794.1
  },
  "horas_trabajadas": 8.1,
  "horas_inactivas": 0.5,
  "combustible": {
   "galones": 50.48,
   "precio_galon": 16.2
  },
  "incidencias": [],
  "validado_por": "Pedro Ramos Inga",
  "volumen_m3": 321.72
 },
 {
  "id_parte_sql": 236,
  "fecha": ISODate("2026-10-27T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 3,
   "nombre": "Habilitación urbana Los Álamos",
   "empresa": "Movitierra Contratistas S.A.C."
  },
  "equipo": {
   "id_maquinaria": 12,
   "id_modelo": "VOL-FMX4406X4",
   "modelo": "Volvo FMX 440 6x4",
   "tipo": "VOLQUETE",
   "serie": "YV2XTY0A1R3333",
   "tenencia": "ALQUILADA",
   "propietario": "Rentamaq Perú S.A.C.",
   "placa": "F4K-873"
  },
  "operador": {
   "id_operador": 8,
   "nombre": "Iván Torres León"
  },
  "horometro": {
   "inicio": 4794.1,
   "fin": 4802.6
  },
  "horas_trabajadas": 8.5,
  "horas_inactivas": 0.0,
  "combustible": {
   "galones": 47.31,
   "precio_galon": 16.2
  },
  "incidencias": [],
  "validado_por": "Pedro Ramos Inga",
  "volumen_m3": 309.25
 },
 {
  "id_parte_sql": 237,
  "fecha": ISODate("2026-10-28T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 3,
   "nombre": "Habilitación urbana Los Álamos",
   "empresa": "Movitierra Contratistas S.A.C."
  },
  "equipo": {
   "id_maquinaria": 12,
   "id_modelo": "VOL-FMX4406X4",
   "modelo": "Volvo FMX 440 6x4",
   "tipo": "VOLQUETE",
   "serie": "YV2XTY0A1R3333",
   "tenencia": "ALQUILADA",
   "propietario": "Rentamaq Perú S.A.C.",
   "placa": "F4K-873"
  },
  "operador": {
   "id_operador": 8,
   "nombre": "Iván Torres León"
  },
  "horometro": {
   "inicio": 4802.6,
   "fin": 4809.5
  },
  "horas_trabajadas": 6.9,
  "horas_inactivas": 2.0,
  "combustible": {
   "galones": 40.63,
   "precio_galon": 16.2
  },
  "incidencias": [],
  "validado_por": "Pedro Ramos Inga",
  "volumen_m3": 271.4
 },
 {
  "id_parte_sql": 238,
  "fecha": ISODate("2026-10-29T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 3,
   "nombre": "Habilitación urbana Los Álamos",
   "empresa": "Movitierra Contratistas S.A.C."
  },
  "equipo": {
   "id_maquinaria": 12,
   "id_modelo": "VOL-FMX4406X4",
   "modelo": "Volvo FMX 440 6x4",
   "tipo": "VOLQUETE",
   "serie": "YV2XTY0A1R3333",
   "tenencia": "ALQUILADA",
   "propietario": "Rentamaq Perú S.A.C.",
   "placa": "F4K-873"
  },
  "operador": {
   "id_operador": 8,
   "nombre": "Iván Torres León"
  },
  "horometro": {
   "inicio": 4809.5,
   "fin": 4816.2
  },
  "horas_trabajadas": 6.7,
  "horas_inactivas": 2.0,
  "combustible": {
   "galones": 37.73,
   "precio_galon": 16.2
  },
  "incidencias": [],
  "validado_por": "Pedro Ramos Inga",
  "volumen_m3": 226.0
 },
 {
  "id_parte_sql": 239,
  "fecha": ISODate("2026-10-30T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 3,
   "nombre": "Habilitación urbana Los Álamos",
   "empresa": "Movitierra Contratistas S.A.C."
  },
  "equipo": {
   "id_maquinaria": 12,
   "id_modelo": "VOL-FMX4406X4",
   "modelo": "Volvo FMX 440 6x4",
   "tipo": "VOLQUETE",
   "serie": "YV2XTY0A1R3333",
   "tenencia": "ALQUILADA",
   "propietario": "Rentamaq Perú S.A.C.",
   "placa": "F4K-873"
  },
  "operador": {
   "id_operador": 8,
   "nombre": "Iván Torres León"
  },
  "horometro": {
   "inicio": 4816.2,
   "fin": 4824.5
  },
  "horas_trabajadas": 8.3,
  "horas_inactivas": 0.0,
  "combustible": {
   "galones": 50.61,
   "precio_galon": 16.2
  },
  "incidencias": [],
  "validado_por": "Pedro Ramos Inga",
  "volumen_m3": 328.25
 },
 {
  "id_parte_sql": 240,
  "fecha": ISODate("2026-10-31T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 3,
   "nombre": "Habilitación urbana Los Álamos",
   "empresa": "Movitierra Contratistas S.A.C."
  },
  "equipo": {
   "id_maquinaria": 12,
   "id_modelo": "VOL-FMX4406X4",
   "modelo": "Volvo FMX 440 6x4",
   "tipo": "VOLQUETE",
   "serie": "YV2XTY0A1R3333",
   "tenencia": "ALQUILADA",
   "propietario": "Rentamaq Perú S.A.C.",
   "placa": "F4K-873"
  },
  "operador": {
   "id_operador": 8,
   "nombre": "Iván Torres León"
  },
  "horometro": {
   "inicio": 4824.5,
   "fin": 4833.0
  },
  "horas_trabajadas": 8.5,
  "horas_inactivas": 0.0,
  "combustible": {
   "galones": 45.52,
   "precio_galon": 16.2
  },
  "incidencias": [],
  "validado_por": "Pedro Ramos Inga",
  "volumen_m3": 277.06
 },
 {
  "id_parte_sql": 241,
  "fecha": ISODate("2026-11-02T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 3,
   "nombre": "Habilitación urbana Los Álamos",
   "empresa": "Movitierra Contratistas S.A.C."
  },
  "equipo": {
   "id_maquinaria": 12,
   "id_modelo": "VOL-FMX4406X4",
   "modelo": "Volvo FMX 440 6x4",
   "tipo": "VOLQUETE",
   "serie": "YV2XTY0A1R3333",
   "tenencia": "ALQUILADA",
   "propietario": "Rentamaq Perú S.A.C.",
   "placa": "F4K-873"
  },
  "operador": {
   "id_operador": 8,
   "nombre": "Iván Torres León"
  },
  "horometro": {
   "inicio": 4833.0,
   "fin": 4840.4
  },
  "horas_trabajadas": 7.4,
  "horas_inactivas": 1.0,
  "combustible": {
   "galones": 39.39,
   "precio_galon": 16.2
  },
  "incidencias": [],
  "validado_por": "Pedro Ramos Inga",
  "volumen_m3": 271.8
 },
 {
  "id_parte_sql": 242,
  "fecha": ISODate("2026-11-03T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 3,
   "nombre": "Habilitación urbana Los Álamos",
   "empresa": "Movitierra Contratistas S.A.C."
  },
  "equipo": {
   "id_maquinaria": 12,
   "id_modelo": "VOL-FMX4406X4",
   "modelo": "Volvo FMX 440 6x4",
   "tipo": "VOLQUETE",
   "serie": "YV2XTY0A1R3333",
   "tenencia": "ALQUILADA",
   "propietario": "Rentamaq Perú S.A.C.",
   "placa": "F4K-873"
  },
  "operador": {
   "id_operador": 8,
   "nombre": "Iván Torres León"
  },
  "horometro": {
   "inicio": 4840.4,
   "fin": 4849.0
  },
  "horas_trabajadas": 8.6,
  "horas_inactivas": 0.0,
  "combustible": {
   "galones": 45.75,
   "precio_galon": 16.2
  },
  "incidencias": [],
  "validado_por": "Pedro Ramos Inga",
  "volumen_m3": 309.72
 },
 {
  "id_parte_sql": 243,
  "fecha": ISODate("2026-11-04T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 3,
   "nombre": "Habilitación urbana Los Álamos",
   "empresa": "Movitierra Contratistas S.A.C."
  },
  "equipo": {
   "id_maquinaria": 12,
   "id_modelo": "VOL-FMX4406X4",
   "modelo": "Volvo FMX 440 6x4",
   "tipo": "VOLQUETE",
   "serie": "YV2XTY0A1R3333",
   "tenencia": "ALQUILADA",
   "propietario": "Rentamaq Perú S.A.C.",
   "placa": "F4K-873"
  },
  "operador": {
   "id_operador": 8,
   "nombre": "Iván Torres León"
  },
  "horometro": {
   "inicio": 4849.0,
   "fin": 4851.8
  },
  "horas_trabajadas": 2.8,
  "horas_inactivas": 6.0,
  "combustible": {
   "galones": 15.93,
   "precio_galon": 16.2
  },
  "incidencias": [
   {
    "tipo": "FALTA_DOCUMENTOS",
    "descripcion": "El volquete no pudo ingresar: certificado de inspección no presentado.",
    "horas_perdidas": 4.0,
    "costo_estimado": 1076.4
   }
  ],
  "validado_por": "Pedro Ramos Inga",
  "volumen_m3": 116.89
 },
 {
  "id_parte_sql": 244,
  "fecha": ISODate("2026-11-05T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 3,
   "nombre": "Habilitación urbana Los Álamos",
   "empresa": "Movitierra Contratistas S.A.C."
  },
  "equipo": {
   "id_maquinaria": 12,
   "id_modelo": "VOL-FMX4406X4",
   "modelo": "Volvo FMX 440 6x4",
   "tipo": "VOLQUETE",
   "serie": "YV2XTY0A1R3333",
   "tenencia": "ALQUILADA",
   "propietario": "Rentamaq Perú S.A.C.",
   "placa": "F4K-873"
  },
  "operador": {
   "id_operador": 8,
   "nombre": "Iván Torres León"
  },
  "horometro": {
   "inicio": 4851.8,
   "fin": 4860.1
  },
  "horas_trabajadas": 8.3,
  "horas_inactivas": 0.0,
  "combustible": {
   "galones": 46.27,
   "precio_galon": 16.2
  },
  "incidencias": [],
  "validado_por": "Pedro Ramos Inga",
  "volumen_m3": 320.92
 },
 {
  "id_parte_sql": 245,
  "fecha": ISODate("2026-11-06T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 3,
   "nombre": "Habilitación urbana Los Álamos",
   "empresa": "Movitierra Contratistas S.A.C."
  },
  "equipo": {
   "id_maquinaria": 12,
   "id_modelo": "VOL-FMX4406X4",
   "modelo": "Volvo FMX 440 6x4",
   "tipo": "VOLQUETE",
   "serie": "YV2XTY0A1R3333",
   "tenencia": "ALQUILADA",
   "propietario": "Rentamaq Perú S.A.C.",
   "placa": "F4K-873"
  },
  "operador": {
   "id_operador": 8,
   "nombre": "Iván Torres León"
  },
  "horometro": {
   "inicio": 4860.1,
   "fin": 4866.1
  },
  "horas_trabajadas": 6.0,
  "horas_inactivas": 3.0,
  "combustible": {
   "galones": 33.93,
   "precio_galon": 16.2
  },
  "incidencias": [
   {
    "tipo": "FALLA_MECANICA",
    "descripcion": "Falla en el sistema hidráulico; se esperó al mecánico.",
    "horas_perdidas": 3.0,
    "costo_estimado": 807.3
   }
  ],
  "validado_por": "Pedro Ramos Inga",
  "volumen_m3": 206.27
 },
 {
  "id_parte_sql": 246,
  "fecha": ISODate("2026-11-07T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 3,
   "nombre": "Habilitación urbana Los Álamos",
   "empresa": "Movitierra Contratistas S.A.C."
  },
  "equipo": {
   "id_maquinaria": 12,
   "id_modelo": "VOL-FMX4406X4",
   "modelo": "Volvo FMX 440 6x4",
   "tipo": "VOLQUETE",
   "serie": "YV2XTY0A1R3333",
   "tenencia": "ALQUILADA",
   "propietario": "Rentamaq Perú S.A.C.",
   "placa": "F4K-873"
  },
  "operador": {
   "id_operador": 8,
   "nombre": "Iván Torres León"
  },
  "horometro": {
   "inicio": 4866.1,
   "fin": 4873.5
  },
  "horas_trabajadas": 7.4,
  "horas_inactivas": 1.0,
  "combustible": {
   "galones": 43.71,
   "precio_galon": 16.2
  },
  "incidencias": [],
  "validado_por": "Pedro Ramos Inga",
  "volumen_m3": 245.55
 },
 {
  "id_parte_sql": 247,
  "fecha": ISODate("2026-11-09T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 3,
   "nombre": "Habilitación urbana Los Álamos",
   "empresa": "Movitierra Contratistas S.A.C."
  },
  "equipo": {
   "id_maquinaria": 12,
   "id_modelo": "VOL-FMX4406X4",
   "modelo": "Volvo FMX 440 6x4",
   "tipo": "VOLQUETE",
   "serie": "YV2XTY0A1R3333",
   "tenencia": "ALQUILADA",
   "propietario": "Rentamaq Perú S.A.C.",
   "placa": "F4K-873"
  },
  "operador": {
   "id_operador": 8,
   "nombre": "Iván Torres León"
  },
  "horometro": {
   "inicio": 4873.5,
   "fin": 4881.3
  },
  "horas_trabajadas": 7.8,
  "horas_inactivas": 1.0,
  "combustible": {
   "galones": 46.12,
   "precio_galon": 16.2
  },
  "incidencias": [],
  "validado_por": "Pedro Ramos Inga",
  "volumen_m3": 260.18
 },
 {
  "id_parte_sql": 248,
  "fecha": ISODate("2026-11-10T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 3,
   "nombre": "Habilitación urbana Los Álamos",
   "empresa": "Movitierra Contratistas S.A.C."
  },
  "equipo": {
   "id_maquinaria": 12,
   "id_modelo": "VOL-FMX4406X4",
   "modelo": "Volvo FMX 440 6x4",
   "tipo": "VOLQUETE",
   "serie": "YV2XTY0A1R3333",
   "tenencia": "ALQUILADA",
   "propietario": "Rentamaq Perú S.A.C.",
   "placa": "F4K-873"
  },
  "operador": {
   "id_operador": 8,
   "nombre": "Iván Torres León"
  },
  "horometro": {
   "inicio": 4881.3,
   "fin": 4889.7
  },
  "horas_trabajadas": 8.4,
  "horas_inactivas": 0.0,
  "combustible": {
   "galones": 48.82,
   "precio_galon": 16.2
  },
  "incidencias": [],
  "validado_por": "Pedro Ramos Inga",
  "volumen_m3": 326.36
 },
 {
  "id_parte_sql": 249,
  "fecha": ISODate("2026-11-11T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 3,
   "nombre": "Habilitación urbana Los Álamos",
   "empresa": "Movitierra Contratistas S.A.C."
  },
  "equipo": {
   "id_maquinaria": 12,
   "id_modelo": "VOL-FMX4406X4",
   "modelo": "Volvo FMX 440 6x4",
   "tipo": "VOLQUETE",
   "serie": "YV2XTY0A1R3333",
   "tenencia": "ALQUILADA",
   "propietario": "Rentamaq Perú S.A.C.",
   "placa": "F4K-873"
  },
  "operador": {
   "id_operador": 8,
   "nombre": "Iván Torres León"
  },
  "horometro": {
   "inicio": 4889.7,
   "fin": 4898.0
  },
  "horas_trabajadas": 8.3,
  "horas_inactivas": 0.5,
  "combustible": {
   "galones": 51.6,
   "precio_galon": 16.2
  },
  "incidencias": [],
  "validado_por": "Pedro Ramos Inga",
  "volumen_m3": 295.51
 },
 {
  "id_parte_sql": 250,
  "fecha": ISODate("2026-11-12T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 3,
   "nombre": "Habilitación urbana Los Álamos",
   "empresa": "Movitierra Contratistas S.A.C."
  },
  "equipo": {
   "id_maquinaria": 12,
   "id_modelo": "VOL-FMX4406X4",
   "modelo": "Volvo FMX 440 6x4",
   "tipo": "VOLQUETE",
   "serie": "YV2XTY0A1R3333",
   "tenencia": "ALQUILADA",
   "propietario": "Rentamaq Perú S.A.C.",
   "placa": "F4K-873"
  },
  "operador": {
   "id_operador": 8,
   "nombre": "Iván Torres León"
  },
  "horometro": {
   "inicio": 4898.0,
   "fin": 4906.9
  },
  "horas_trabajadas": 8.9,
  "horas_inactivas": 0.0,
  "combustible": {
   "galones": 48.19,
   "precio_galon": 16.2
  },
  "incidencias": [],
  "validado_por": "Pedro Ramos Inga",
  "volumen_m3": 299.11
 },
 {
  "id_parte_sql": 251,
  "fecha": ISODate("2026-11-13T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 3,
   "nombre": "Habilitación urbana Los Álamos",
   "empresa": "Movitierra Contratistas S.A.C."
  },
  "equipo": {
   "id_maquinaria": 12,
   "id_modelo": "VOL-FMX4406X4",
   "modelo": "Volvo FMX 440 6x4",
   "tipo": "VOLQUETE",
   "serie": "YV2XTY0A1R3333",
   "tenencia": "ALQUILADA",
   "propietario": "Rentamaq Perú S.A.C.",
   "placa": "F4K-873"
  },
  "operador": {
   "id_operador": 8,
   "nombre": "Iván Torres León"
  },
  "horometro": {
   "inicio": 4906.9,
   "fin": 4915.8
  },
  "horas_trabajadas": 8.9,
  "horas_inactivas": 0.0,
  "combustible": {
   "galones": 54.19,
   "precio_galon": 16.2
  },
  "incidencias": [],
  "validado_por": "Pedro Ramos Inga",
  "volumen_m3": 334.17
 },
 {
  "id_parte_sql": 252,
  "fecha": ISODate("2026-11-14T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 3,
   "nombre": "Habilitación urbana Los Álamos",
   "empresa": "Movitierra Contratistas S.A.C."
  },
  "equipo": {
   "id_maquinaria": 12,
   "id_modelo": "VOL-FMX4406X4",
   "modelo": "Volvo FMX 440 6x4",
   "tipo": "VOLQUETE",
   "serie": "YV2XTY0A1R3333",
   "tenencia": "ALQUILADA",
   "propietario": "Rentamaq Perú S.A.C.",
   "placa": "F4K-873"
  },
  "operador": {
   "id_operador": 8,
   "nombre": "Iván Torres León"
  },
  "horometro": {
   "inicio": 4915.8,
   "fin": 4922.8
  },
  "horas_trabajadas": 7.0,
  "horas_inactivas": 1.5,
  "combustible": {
   "galones": 41.78,
   "precio_galon": 16.2
  },
  "incidencias": [],
  "validado_por": "Pedro Ramos Inga",
  "volumen_m3": 252.06
 },
 {
  "id_parte_sql": 253,
  "fecha": ISODate("2026-11-16T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 3,
   "nombre": "Habilitación urbana Los Álamos",
   "empresa": "Movitierra Contratistas S.A.C."
  },
  "equipo": {
   "id_maquinaria": 12,
   "id_modelo": "VOL-FMX4406X4",
   "modelo": "Volvo FMX 440 6x4",
   "tipo": "VOLQUETE",
   "serie": "YV2XTY0A1R3333",
   "tenencia": "ALQUILADA",
   "propietario": "Rentamaq Perú S.A.C.",
   "placa": "F4K-873"
  },
  "operador": {
   "id_operador": 8,
   "nombre": "Iván Torres León"
  },
  "horometro": {
   "inicio": 4922.8,
   "fin": 4929.3
  },
  "horas_trabajadas": 6.5,
  "horas_inactivas": 2.0,
  "combustible": {
   "galones": 35.53,
   "precio_galon": 16.2
  },
  "incidencias": [],
  "validado_por": "Pedro Ramos Inga",
  "volumen_m3": 239.03
 },
 {
  "id_parte_sql": 254,
  "fecha": ISODate("2026-11-17T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 3,
   "nombre": "Habilitación urbana Los Álamos",
   "empresa": "Movitierra Contratistas S.A.C."
  },
  "equipo": {
   "id_maquinaria": 12,
   "id_modelo": "VOL-FMX4406X4",
   "modelo": "Volvo FMX 440 6x4",
   "tipo": "VOLQUETE",
   "serie": "YV2XTY0A1R3333",
   "tenencia": "ALQUILADA",
   "propietario": "Rentamaq Perú S.A.C.",
   "placa": "F4K-873"
  },
  "operador": {
   "id_operador": 8,
   "nombre": "Iván Torres León"
  },
  "horometro": {
   "inicio": 4929.3,
   "fin": 4936.0
  },
  "horas_trabajadas": 6.7,
  "horas_inactivas": 2.0,
  "combustible": {
   "galones": 42.96,
   "precio_galon": 16.2
  },
  "incidencias": [],
  "validado_por": "Pedro Ramos Inga",
  "volumen_m3": 264.79
 },
 {
  "id_parte_sql": 255,
  "fecha": ISODate("2026-11-18T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 3,
   "nombre": "Habilitación urbana Los Álamos",
   "empresa": "Movitierra Contratistas S.A.C."
  },
  "equipo": {
   "id_maquinaria": 12,
   "id_modelo": "VOL-FMX4406X4",
   "modelo": "Volvo FMX 440 6x4",
   "tipo": "VOLQUETE",
   "serie": "YV2XTY0A1R3333",
   "tenencia": "ALQUILADA",
   "propietario": "Rentamaq Perú S.A.C.",
   "placa": "F4K-873"
  },
  "operador": {
   "id_operador": 8,
   "nombre": "Iván Torres León"
  },
  "horometro": {
   "inicio": 4936.0,
   "fin": 4944.9
  },
  "horas_trabajadas": 8.9,
  "horas_inactivas": 0.0,
  "combustible": {
   "galones": 56.74,
   "precio_galon": 16.2
  },
  "incidencias": [],
  "validado_por": "Pedro Ramos Inga",
  "volumen_m3": 327.52
 },
 {
  "id_parte_sql": 256,
  "fecha": ISODate("2026-11-19T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 3,
   "nombre": "Habilitación urbana Los Álamos",
   "empresa": "Movitierra Contratistas S.A.C."
  },
  "equipo": {
   "id_maquinaria": 12,
   "id_modelo": "VOL-FMX4406X4",
   "modelo": "Volvo FMX 440 6x4",
   "tipo": "VOLQUETE",
   "serie": "YV2XTY0A1R3333",
   "tenencia": "ALQUILADA",
   "propietario": "Rentamaq Perú S.A.C.",
   "placa": "F4K-873"
  },
  "operador": {
   "id_operador": 8,
   "nombre": "Iván Torres León"
  },
  "horometro": {
   "inicio": 4944.9,
   "fin": 4952.8
  },
  "horas_trabajadas": 7.9,
  "horas_inactivas": 0.5,
  "combustible": {
   "galones": 47.51,
   "precio_galon": 16.2
  },
  "incidencias": [],
  "validado_por": "Pedro Ramos Inga",
  "volumen_m3": 299.84
 },
 {
  "id_parte_sql": 257,
  "fecha": ISODate("2026-11-20T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 3,
   "nombre": "Habilitación urbana Los Álamos",
   "empresa": "Movitierra Contratistas S.A.C."
  },
  "equipo": {
   "id_maquinaria": 12,
   "id_modelo": "VOL-FMX4406X4",
   "modelo": "Volvo FMX 440 6x4",
   "tipo": "VOLQUETE",
   "serie": "YV2XTY0A1R3333",
   "tenencia": "ALQUILADA",
   "propietario": "Rentamaq Perú S.A.C.",
   "placa": "F4K-873"
  },
  "operador": {
   "id_operador": 8,
   "nombre": "Iván Torres León"
  },
  "horometro": {
   "inicio": 4952.8,
   "fin": 4959.6
  },
  "horas_trabajadas": 6.8,
  "horas_inactivas": 2.0,
  "combustible": {
   "galones": 43.97,
   "precio_galon": 16.2
  },
  "incidencias": [
   {
    "tipo": "BLOQUEO_VIA",
    "descripcion": "Bloqueo de vía de acceso por manifestación.",
    "horas_perdidas": 2.0,
    "costo_estimado": 538.2
   }
  ],
  "validado_por": "Pedro Ramos Inga",
  "volumen_m3": 238.18
 },
 {
  "id_parte_sql": 258,
  "fecha": ISODate("2026-11-21T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 3,
   "nombre": "Habilitación urbana Los Álamos",
   "empresa": "Movitierra Contratistas S.A.C."
  },
  "equipo": {
   "id_maquinaria": 12,
   "id_modelo": "VOL-FMX4406X4",
   "modelo": "Volvo FMX 440 6x4",
   "tipo": "VOLQUETE",
   "serie": "YV2XTY0A1R3333",
   "tenencia": "ALQUILADA",
   "propietario": "Rentamaq Perú S.A.C.",
   "placa": "F4K-873"
  },
  "operador": {
   "id_operador": 8,
   "nombre": "Iván Torres León"
  },
  "horometro": {
   "inicio": 4959.6,
   "fin": 4964.1
  },
  "horas_trabajadas": 4.5,
  "horas_inactivas": 4.5,
  "combustible": {
   "galones": 29.14,
   "precio_galon": 16.2
  },
  "incidencias": [
   {
    "tipo": "FALLA_MECANICA",
    "descripcion": "Falla en el sistema hidráulico; se esperó al mecánico.",
    "horas_perdidas": 3.0,
    "costo_estimado": 807.3
   }
  ],
  "validado_por": "Pedro Ramos Inga",
  "volumen_m3": 168.19
 },
 {
  "id_parte_sql": 259,
  "fecha": ISODate("2026-11-23T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 3,
   "nombre": "Habilitación urbana Los Álamos",
   "empresa": "Movitierra Contratistas S.A.C."
  },
  "equipo": {
   "id_maquinaria": 12,
   "id_modelo": "VOL-FMX4406X4",
   "modelo": "Volvo FMX 440 6x4",
   "tipo": "VOLQUETE",
   "serie": "YV2XTY0A1R3333",
   "tenencia": "ALQUILADA",
   "propietario": "Rentamaq Perú S.A.C.",
   "placa": "F4K-873"
  },
  "operador": {
   "id_operador": 8,
   "nombre": "Iván Torres León"
  },
  "horometro": {
   "inicio": 4964.1,
   "fin": 4972.2
  },
  "horas_trabajadas": 8.1,
  "horas_inactivas": 0.5,
  "combustible": {
   "galones": 51.91,
   "precio_galon": 16.2
  },
  "incidencias": [],
  "validado_por": "Pedro Ramos Inga",
  "volumen_m3": 288.19
 },
 {
  "id_parte_sql": 260,
  "fecha": ISODate("2026-11-24T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 3,
   "nombre": "Habilitación urbana Los Álamos",
   "empresa": "Movitierra Contratistas S.A.C."
  },
  "equipo": {
   "id_maquinaria": 12,
   "id_modelo": "VOL-FMX4406X4",
   "modelo": "Volvo FMX 440 6x4",
   "tipo": "VOLQUETE",
   "serie": "YV2XTY0A1R3333",
   "tenencia": "ALQUILADA",
   "propietario": "Rentamaq Perú S.A.C.",
   "placa": "F4K-873"
  },
  "operador": {
   "id_operador": 8,
   "nombre": "Iván Torres León"
  },
  "horometro": {
   "inicio": 4972.2,
   "fin": 4977.4
  },
  "horas_trabajadas": 5.2,
  "horas_inactivas": 3.5,
  "combustible": {
   "galones": 30.29,
   "precio_galon": 16.2
  },
  "incidencias": [
   {
    "tipo": "BLOQUEO_VIA",
    "descripcion": "Bloqueo de vía de acceso por manifestación.",
    "horas_perdidas": 2.0,
    "costo_estimado": 538.2
   }
  ],
  "validado_por": "Pedro Ramos Inga",
  "volumen_m3": 203.47
 },
 {
  "id_parte_sql": 261,
  "fecha": ISODate("2026-10-26T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 3,
   "nombre": "Habilitación urbana Los Álamos",
   "empresa": "Movitierra Contratistas S.A.C."
  },
  "equipo": {
   "id_maquinaria": 9,
   "id_modelo": "KOM-PC2008",
   "modelo": "Komatsu PC200-8",
   "tipo": "EXCAVADORA",
   "serie": "KMTPC200R2222",
   "tenencia": "ALQUILADA",
   "propietario": "Rentamaq Perú S.A.C."
  },
  "operador": {
   "id_operador": 12,
   "nombre": "Elmer Paucar Rivas"
  },
  "horometro": {
   "inicio": 8208.0,
   "fin": 8216.4
  },
  "horas_trabajadas": 8.4,
  "horas_inactivas": 0.0,
  "combustible": {
   "galones": 38.77,
   "precio_galon": 16.2
  },
  "incidencias": [],
  "validado_por": "Pedro Ramos Inga",
  "volumen_m3": 466.21
 },
 {
  "id_parte_sql": 262,
  "fecha": ISODate("2026-10-27T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 3,
   "nombre": "Habilitación urbana Los Álamos",
   "empresa": "Movitierra Contratistas S.A.C."
  },
  "equipo": {
   "id_maquinaria": 9,
   "id_modelo": "KOM-PC2008",
   "modelo": "Komatsu PC200-8",
   "tipo": "EXCAVADORA",
   "serie": "KMTPC200R2222",
   "tenencia": "ALQUILADA",
   "propietario": "Rentamaq Perú S.A.C."
  },
  "operador": {
   "id_operador": 12,
   "nombre": "Elmer Paucar Rivas"
  },
  "horometro": {
   "inicio": 8216.4,
   "fin": 8224.8
  },
  "horas_trabajadas": 8.4,
  "horas_inactivas": 0.5,
  "combustible": {
   "galones": 35.27,
   "precio_galon": 16.2
  },
  "incidencias": [],
  "validado_por": "Pedro Ramos Inga",
  "volumen_m3": 483.62
 },
 {
  "id_parte_sql": 263,
  "fecha": ISODate("2026-10-28T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 3,
   "nombre": "Habilitación urbana Los Álamos",
   "empresa": "Movitierra Contratistas S.A.C."
  },
  "equipo": {
   "id_maquinaria": 9,
   "id_modelo": "KOM-PC2008",
   "modelo": "Komatsu PC200-8",
   "tipo": "EXCAVADORA",
   "serie": "KMTPC200R2222",
   "tenencia": "ALQUILADA",
   "propietario": "Rentamaq Perú S.A.C."
  },
  "operador": {
   "id_operador": 12,
   "nombre": "Elmer Paucar Rivas"
  },
  "horometro": {
   "inicio": 8224.8,
   "fin": 8229.0
  },
  "horas_trabajadas": 4.2,
  "horas_inactivas": 4.5,
  "combustible": {
   "galones": 16.16,
   "precio_galon": 16.2
  },
  "incidencias": [
   {
    "tipo": "CLIMA",
    "descripcion": "Lluvia intensa; se suspendió el trabajo por seguridad.",
    "horas_perdidas": 3.0,
    "costo_estimado": 734.4
   }
  ],
  "validado_por": "Pedro Ramos Inga",
  "volumen_m3": 250.25
 },
 {
  "id_parte_sql": 264,
  "fecha": ISODate("2026-10-29T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 3,
   "nombre": "Habilitación urbana Los Álamos",
   "empresa": "Movitierra Contratistas S.A.C."
  },
  "equipo": {
   "id_maquinaria": 9,
   "id_modelo": "KOM-PC2008",
   "modelo": "Komatsu PC200-8",
   "tipo": "EXCAVADORA",
   "serie": "KMTPC200R2222",
   "tenencia": "ALQUILADA",
   "propietario": "Rentamaq Perú S.A.C."
  },
  "operador": {
   "id_operador": 12,
   "nombre": "Elmer Paucar Rivas"
  },
  "horometro": {
   "inicio": 8229.0,
   "fin": 8235.9
  },
  "horas_trabajadas": 6.9,
  "horas_inactivas": 1.5,
  "combustible": {
   "galones": 29.22,
   "precio_galon": 16.2
  },
  "incidencias": [],
  "validado_por": "Pedro Ramos Inga",
  "volumen_m3": 379.35
 },
 {
  "id_parte_sql": 265,
  "fecha": ISODate("2026-10-30T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 3,
   "nombre": "Habilitación urbana Los Álamos",
   "empresa": "Movitierra Contratistas S.A.C."
  },
  "equipo": {
   "id_maquinaria": 9,
   "id_modelo": "KOM-PC2008",
   "modelo": "Komatsu PC200-8",
   "tipo": "EXCAVADORA",
   "serie": "KMTPC200R2222",
   "tenencia": "ALQUILADA",
   "propietario": "Rentamaq Perú S.A.C."
  },
  "operador": {
   "id_operador": 12,
   "nombre": "Elmer Paucar Rivas"
  },
  "horometro": {
   "inicio": 8235.9,
   "fin": 8244.3
  },
  "horas_trabajadas": 8.4,
  "horas_inactivas": 0.0,
  "combustible": {
   "galones": 35.58,
   "precio_galon": 16.2
  },
  "incidencias": [],
  "validado_por": "Pedro Ramos Inga",
  "volumen_m3": 492.91
 },
 {
  "id_parte_sql": 266,
  "fecha": ISODate("2026-10-31T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 3,
   "nombre": "Habilitación urbana Los Álamos",
   "empresa": "Movitierra Contratistas S.A.C."
  },
  "equipo": {
   "id_maquinaria": 9,
   "id_modelo": "KOM-PC2008",
   "modelo": "Komatsu PC200-8",
   "tipo": "EXCAVADORA",
   "serie": "KMTPC200R2222",
   "tenencia": "ALQUILADA",
   "propietario": "Rentamaq Perú S.A.C."
  },
  "operador": {
   "id_operador": 12,
   "nombre": "Elmer Paucar Rivas"
  },
  "horometro": {
   "inicio": 8244.3,
   "fin": 8251.2
  },
  "horas_trabajadas": 6.9,
  "horas_inactivas": 1.5,
  "combustible": {
   "galones": 32.03,
   "precio_galon": 16.2
  },
  "incidencias": [],
  "validado_por": "Pedro Ramos Inga",
  "volumen_m3": 333.99
 },
 {
  "id_parte_sql": 267,
  "fecha": ISODate("2026-11-02T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 3,
   "nombre": "Habilitación urbana Los Álamos",
   "empresa": "Movitierra Contratistas S.A.C."
  },
  "equipo": {
   "id_maquinaria": 9,
   "id_modelo": "KOM-PC2008",
   "modelo": "Komatsu PC200-8",
   "tipo": "EXCAVADORA",
   "serie": "KMTPC200R2222",
   "tenencia": "ALQUILADA",
   "propietario": "Rentamaq Perú S.A.C."
  },
  "operador": {
   "id_operador": 12,
   "nombre": "Elmer Paucar Rivas"
  },
  "horometro": {
   "inicio": 8251.2,
   "fin": 8259.8
  },
  "horas_trabajadas": 8.6,
  "horas_inactivas": 0.0,
  "combustible": {
   "galones": 40.26,
   "precio_galon": 16.2
  },
  "incidencias": [],
  "validado_por": "Pedro Ramos Inga",
  "volumen_m3": 503.99
 },
 {
  "id_parte_sql": 268,
  "fecha": ISODate("2026-11-03T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 3,
   "nombre": "Habilitación urbana Los Álamos",
   "empresa": "Movitierra Contratistas S.A.C."
  },
  "equipo": {
   "id_maquinaria": 9,
   "id_modelo": "KOM-PC2008",
   "modelo": "Komatsu PC200-8",
   "tipo": "EXCAVADORA",
   "serie": "KMTPC200R2222",
   "tenencia": "ALQUILADA",
   "propietario": "Rentamaq Perú S.A.C."
  },
  "operador": {
   "id_operador": 12,
   "nombre": "Elmer Paucar Rivas"
  },
  "horometro": {
   "inicio": 8259.8,
   "fin": 8268.8
  },
  "horas_trabajadas": 9.0,
  "horas_inactivas": 0.0,
  "combustible": {
   "galones": 36.21,
   "precio_galon": 16.2
  },
  "incidencias": [],
  "validado_por": "Pedro Ramos Inga",
  "volumen_m3": 453.45
 },
 {
  "id_parte_sql": 269,
  "fecha": ISODate("2026-11-04T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 3,
   "nombre": "Habilitación urbana Los Álamos",
   "empresa": "Movitierra Contratistas S.A.C."
  },
  "equipo": {
   "id_maquinaria": 9,
   "id_modelo": "KOM-PC2008",
   "modelo": "Komatsu PC200-8",
   "tipo": "EXCAVADORA",
   "serie": "KMTPC200R2222",
   "tenencia": "ALQUILADA",
   "propietario": "Rentamaq Perú S.A.C."
  },
  "operador": {
   "id_operador": 12,
   "nombre": "Elmer Paucar Rivas"
  },
  "horometro": {
   "inicio": 8268.8,
   "fin": 8274.4
  },
  "horas_trabajadas": 5.6,
  "horas_inactivas": 3.0,
  "combustible": {
   "galones": 22.35,
   "precio_galon": 16.2
  },
  "incidencias": [
   {
    "tipo": "FALLA_MECANICA",
    "descripcion": "Falla en el sistema hidráulico; se esperó al mecánico.",
    "horas_perdidas": 3.0,
    "costo_estimado": 734.4
   }
  ],
  "validado_por": "Pedro Ramos Inga",
  "volumen_m3": 279.17
 },
 {
  "id_parte_sql": 270,
  "fecha": ISODate("2026-11-05T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 3,
   "nombre": "Habilitación urbana Los Álamos",
   "empresa": "Movitierra Contratistas S.A.C."
  },
  "equipo": {
   "id_maquinaria": 9,
   "id_modelo": "KOM-PC2008",
   "modelo": "Komatsu PC200-8",
   "tipo": "EXCAVADORA",
   "serie": "KMTPC200R2222",
   "tenencia": "ALQUILADA",
   "propietario": "Rentamaq Perú S.A.C."
  },
  "operador": {
   "id_operador": 12,
   "nombre": "Elmer Paucar Rivas"
  },
  "horometro": {
   "inicio": 8274.4,
   "fin": 8281.4
  },
  "horas_trabajadas": 7.0,
  "horas_inactivas": 1.5,
  "combustible": {
   "galones": 29.56,
   "precio_galon": 16.2
  },
  "incidencias": [],
  "validado_por": "Pedro Ramos Inga",
  "volumen_m3": 422.17
 },
 {
  "id_parte_sql": 271,
  "fecha": ISODate("2026-11-06T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 3,
   "nombre": "Habilitación urbana Los Álamos",
   "empresa": "Movitierra Contratistas S.A.C."
  },
  "equipo": {
   "id_maquinaria": 9,
   "id_modelo": "KOM-PC2008",
   "modelo": "Komatsu PC200-8",
   "tipo": "EXCAVADORA",
   "serie": "KMTPC200R2222",
   "tenencia": "ALQUILADA",
   "propietario": "Rentamaq Perú S.A.C."
  },
  "operador": {
   "id_operador": 12,
   "nombre": "Elmer Paucar Rivas"
  },
  "horometro": {
   "inicio": 8281.4,
   "fin": 8289.8
  },
  "horas_trabajadas": 8.4,
  "horas_inactivas": 0.5,
  "combustible": {
   "galones": 32.86,
   "precio_galon": 16.2
  },
  "incidencias": [],
  "validado_por": "Pedro Ramos Inga",
  "volumen_m3": 471.81
 },
 {
  "id_parte_sql": 272,
  "fecha": ISODate("2026-11-07T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 3,
   "nombre": "Habilitación urbana Los Álamos",
   "empresa": "Movitierra Contratistas S.A.C."
  },
  "equipo": {
   "id_maquinaria": 9,
   "id_modelo": "KOM-PC2008",
   "modelo": "Komatsu PC200-8",
   "tipo": "EXCAVADORA",
   "serie": "KMTPC200R2222",
   "tenencia": "ALQUILADA",
   "propietario": "Rentamaq Perú S.A.C."
  },
  "operador": {
   "id_operador": 12,
   "nombre": "Elmer Paucar Rivas"
  },
  "horometro": {
   "inicio": 8289.8,
   "fin": 8297.1
  },
  "horas_trabajadas": 7.3,
  "horas_inactivas": 1.5,
  "combustible": {
   "galones": 31.28,
   "precio_galon": 16.2
  },
  "incidencias": [],
  "validado_por": "Pedro Ramos Inga",
  "volumen_m3": 415.55
 },
 {
  "id_parte_sql": 273,
  "fecha": ISODate("2026-11-09T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 3,
   "nombre": "Habilitación urbana Los Álamos",
   "empresa": "Movitierra Contratistas S.A.C."
  },
  "equipo": {
   "id_maquinaria": 9,
   "id_modelo": "KOM-PC2008",
   "modelo": "Komatsu PC200-8",
   "tipo": "EXCAVADORA",
   "serie": "KMTPC200R2222",
   "tenencia": "ALQUILADA",
   "propietario": "Rentamaq Perú S.A.C."
  },
  "operador": {
   "id_operador": 12,
   "nombre": "Elmer Paucar Rivas"
  },
  "horometro": {
   "inicio": 8297.1,
   "fin": 8301.9
  },
  "horas_trabajadas": 4.8,
  "horas_inactivas": 4.0,
  "combustible": {
   "galones": 19.98,
   "precio_galon": 16.2
  },
  "incidencias": [
   {
    "tipo": "FALLA_MECANICA",
    "descripcion": "Falla en el sistema hidráulico; se esperó al mecánico.",
    "horas_perdidas": 4.0,
    "costo_estimado": 979.2
   }
  ],
  "validado_por": "Pedro Ramos Inga",
  "volumen_m3": 247.57
 },
 {
  "id_parte_sql": 274,
  "fecha": ISODate("2026-11-10T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 3,
   "nombre": "Habilitación urbana Los Álamos",
   "empresa": "Movitierra Contratistas S.A.C."
  },
  "equipo": {
   "id_maquinaria": 9,
   "id_modelo": "KOM-PC2008",
   "modelo": "Komatsu PC200-8",
   "tipo": "EXCAVADORA",
   "serie": "KMTPC200R2222",
   "tenencia": "ALQUILADA",
   "propietario": "Rentamaq Perú S.A.C."
  },
  "operador": {
   "id_operador": 12,
   "nombre": "Elmer Paucar Rivas"
  },
  "horometro": {
   "inicio": 8301.9,
   "fin": 8310.1
  },
  "horas_trabajadas": 8.2,
  "horas_inactivas": 0.5,
  "combustible": {
   "galones": 36.01,
   "precio_galon": 16.2
  },
  "incidencias": [],
  "validado_por": "Pedro Ramos Inga",
  "volumen_m3": 473.84
 },
 {
  "id_parte_sql": 275,
  "fecha": ISODate("2026-11-11T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 3,
   "nombre": "Habilitación urbana Los Álamos",
   "empresa": "Movitierra Contratistas S.A.C."
  },
  "equipo": {
   "id_maquinaria": 9,
   "id_modelo": "KOM-PC2008",
   "modelo": "Komatsu PC200-8",
   "tipo": "EXCAVADORA",
   "serie": "KMTPC200R2222",
   "tenencia": "ALQUILADA",
   "propietario": "Rentamaq Perú S.A.C."
  },
  "operador": {
   "id_operador": 12,
   "nombre": "Elmer Paucar Rivas"
  },
  "horometro": {
   "inicio": 8310.1,
   "fin": 8314.4
  },
  "horas_trabajadas": 4.3,
  "horas_inactivas": 4.5,
  "combustible": {
   "galones": 19.11,
   "precio_galon": 16.2
  },
  "incidencias": [
   {
    "tipo": "FALLA_MECANICA",
    "descripcion": "Falla en el sistema hidráulico; se esperó al mecánico.",
    "horas_perdidas": 4.0,
    "costo_estimado": 979.2
   }
  ],
  "validado_por": "Pedro Ramos Inga",
  "volumen_m3": 249.18
 },
 {
  "id_parte_sql": 276,
  "fecha": ISODate("2026-11-12T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 3,
   "nombre": "Habilitación urbana Los Álamos",
   "empresa": "Movitierra Contratistas S.A.C."
  },
  "equipo": {
   "id_maquinaria": 9,
   "id_modelo": "KOM-PC2008",
   "modelo": "Komatsu PC200-8",
   "tipo": "EXCAVADORA",
   "serie": "KMTPC200R2222",
   "tenencia": "ALQUILADA",
   "propietario": "Rentamaq Perú S.A.C."
  },
  "operador": {
   "id_operador": 12,
   "nombre": "Elmer Paucar Rivas"
  },
  "horometro": {
   "inicio": 8314.4,
   "fin": 8323.4
  },
  "horas_trabajadas": 9.0,
  "horas_inactivas": 0.0,
  "combustible": {
   "galones": 36.75,
   "precio_galon": 16.2
  },
  "incidencias": [],
  "validado_por": "Pedro Ramos Inga",
  "volumen_m3": 458.07
 },
 {
  "id_parte_sql": 277,
  "fecha": ISODate("2026-11-13T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 3,
   "nombre": "Habilitación urbana Los Álamos",
   "empresa": "Movitierra Contratistas S.A.C."
  },
  "equipo": {
   "id_maquinaria": 9,
   "id_modelo": "KOM-PC2008",
   "modelo": "Komatsu PC200-8",
   "tipo": "EXCAVADORA",
   "serie": "KMTPC200R2222",
   "tenencia": "ALQUILADA",
   "propietario": "Rentamaq Perú S.A.C."
  },
  "operador": {
   "id_operador": 12,
   "nombre": "Elmer Paucar Rivas"
  },
  "horometro": {
   "inicio": 8323.4,
   "fin": 8331.0
  },
  "horas_trabajadas": 7.6,
  "horas_inactivas": 1.0,
  "combustible": {
   "galones": 31.83,
   "precio_galon": 16.2
  },
  "incidencias": [],
  "validado_por": "Pedro Ramos Inga",
  "volumen_m3": 400.32
 },
 {
  "id_parte_sql": 278,
  "fecha": ISODate("2026-11-14T00:00:00Z"),
  "proyecto": {
   "id_proyecto": 3,
   "nombre": "Habilitación urbana Los Álamos",
   "empresa": "Movitierra Contratistas S.A.C."
  },
  "equipo": {
   "id_maquinaria": 9,
   "id_modelo": "KOM-PC2008",
   "modelo": "Komatsu PC200-8",
   "tipo": "EXCAVADORA",
   "serie": "KMTPC200R2222",
   "tenencia": "ALQUILADA",
   "propietario": "Rentamaq Perú S.A.C."
  },
  "operador": {
   "id_operador": 12,
   "nombre": "Elmer Paucar Rivas"
  },
  "horometro": {
   "inicio": 8331.0,
   "fin": 8339.3
  },
  "horas_trabajadas": 8.3,
  "horas_inactivas": 0.5,
  "combustible": {
   "galones": 34.84,
   "precio_galon": 16.2
  },
  "incidencias": [],
  "validado_por": "Pedro Ramos Inga",
  "volumen_m3": 437.8
 }
]);

// ---------- Carga: evaluaciones (4 documentos) ----------
db.evaluaciones.insertMany([
 {
  "id_evaluacion_sql": 1,
  "fecha": ISODate("2026-08-25T10:30:00Z"),
  "estado": "APROBADA",
  "proyecto": {
   "id_proyecto": 1,
   "nombre": "Mejoramiento vía Cusco–Huancarani",
   "empresa": "Constructora Andina Vial S.A.C."
  },
  "actividad": {
   "nombre": "Corte de talud km 0–6",
   "tipo": "CORTE",
   "terreno": "ROCA_SUELTA",
   "volumen_m3": 48000.0,
   "altitud_msnm": 3399,
   "distancia_acarreo_km": 3.5
  },
  "tipo_maquinaria": "EXCAVADORA",
  "criterios": [
   {
    "nombre": "PRODUCTIVIDAD",
    "peso": 40.0,
    "sentido": "MAX"
   },
   {
    "nombre": "COSTO_HORA",
    "peso": 30.0,
    "sentido": "MIN"
   },
   {
    "nombre": "CONSUMO",
    "peso": 20.0,
    "sentido": "MIN"
   },
   {
    "nombre": "DISPONIBILIDAD",
    "peso": 10.0,
    "sentido": "MAX"
   }
  ],
  "ranking_top": [
   {
    "posicion": 1,
    "id_modelo": "CAT-336",
    "modelo": "Caterpillar 336",
    "puntaje": 83.96,
    "productividad_m3_h": 131.41,
    "costo_hora": 340.4
   },
   {
    "posicion": 2,
    "id_modelo": "KOM-PC2008",
    "modelo": "Komatsu PC200-8",
    "puntaje": 78.09,
    "productividad_m3_h": 59.57,
    "costo_hora": 266.0
   },
   {
    "posicion": 3,
    "id_modelo": "CAT-320GC",
    "modelo": "Caterpillar 320 GC",
    "puntaje": 75.67,
    "productividad_m3_h": 65.7,
    "costo_hora": 299.3
   }
  ],
  "total_modelos_evaluados": 4,
  "modelo_seleccionado": "CAT-336",
  "realizado_por": "Rosa Mamani Ccori"
 },
 {
  "id_evaluacion_sql": 2,
  "fecha": ISODate("2026-08-25T11:00:00Z"),
  "estado": "APROBADA",
  "proyecto": {
   "id_proyecto": 1,
   "nombre": "Mejoramiento vía Cusco–Huancarani",
   "empresa": "Constructora Andina Vial S.A.C."
  },
  "actividad": {
   "nombre": "Carguío de material excedente",
   "tipo": "CARGUIO",
   "terreno": "TIERRA_COMUN",
   "volumen_m3": 48000.0,
   "altitud_msnm": 3399
  },
  "tipo_maquinaria": "CARGADOR_FRONTAL",
  "criterios": [
   {
    "nombre": "PRODUCTIVIDAD",
    "peso": 45.0,
    "sentido": "MAX"
   },
   {
    "nombre": "COSTO_HORA",
    "peso": 25.0,
    "sentido": "MIN"
   },
   {
    "nombre": "CONSUMO",
    "peso": 15.0,
    "sentido": "MIN"
   },
   {
    "nombre": "DISPONIBILIDAD",
    "peso": 15.0,
    "sentido": "MAX"
   }
  ],
  "ranking_top": [
   {
    "posicion": 1,
    "id_modelo": "KOM-WA4708",
    "modelo": "Komatsu WA470-8",
    "puntaje": 90.43,
    "productividad_m3_h": 202.11,
    "costo_hora": 399.0
   },
   {
    "posicion": 2,
    "id_modelo": "CAT-950GC",
    "modelo": "Caterpillar 950 GC",
    "puntaje": 86.35,
    "productividad_m3_h": 140.79,
    "costo_hora": 294.2
   },
   {
    "posicion": 3,
    "id_modelo": "VOL-L120H",
    "modelo": "Volvo L120H",
    "puntaje": 85.55,
    "productividad_m3_h": 161.77,
    "costo_hora": 340.0
   }
  ],
  "total_modelos_evaluados": 3,
  "modelo_seleccionado": "KOM-WA4708",
  "realizado_por": "Rosa Mamani Ccori"
 },
 {
  "id_evaluacion_sql": 3,
  "fecha": ISODate("2026-09-02T09:15:00Z"),
  "estado": "APROBADA",
  "proyecto": {
   "id_proyecto": 2,
   "nombre": "Ampliación tajo Fase 3",
   "empresa": "Minera Cordillera Sur S.A.A."
  },
  "actividad": {
   "nombre": "Carguío de desmonte fase 3",
   "tipo": "CARGUIO",
   "terreno": "ROCA_FRAGMENTADA",
   "volumen_m3": 350000.0,
   "altitud_msnm": 3927,
   "distancia_acarreo_km": 2.8
  },
  "tipo_maquinaria": "CARGADOR_FRONTAL",
  "criterios": [
   {
    "nombre": "PRODUCTIVIDAD",
    "peso": 50.0,
    "sentido": "MAX"
   },
   {
    "nombre": "COSTO_HORA",
    "peso": 20.0,
    "sentido": "MIN"
   },
   {
    "nombre": "CONSUMO",
    "peso": 10.0,
    "sentido": "MIN"
   },
   {
    "nombre": "DISPONIBILIDAD",
    "peso": 20.0,
    "sentido": "MAX"
   }
  ],
  "ranking_top": [
   {
    "posicion": 1,
    "id_modelo": "KOM-WA4708",
    "modelo": "Komatsu WA470-8",
    "puntaje": 92.75,
    "productividad_m3_h": 125.56,
    "costo_hora": 399.0
   },
   {
    "posicion": 2,
    "id_modelo": "VOL-L120H",
    "modelo": "Volvo L120H",
    "puntaje": 84.93,
    "productividad_m3_h": 100.5,
    "costo_hora": 340.0
   },
   {
    "posicion": 3,
    "id_modelo": "CAT-950GC",
    "modelo": "Caterpillar 950 GC",
    "puntaje": 84.8,
    "productividad_m3_h": 87.5,
    "costo_hora": 294.2
   }
  ],
  "total_modelos_evaluados": 3,
  "modelo_seleccionado": "KOM-WA4708",
  "realizado_por": "Kaori Pumacahua Llerena"
 },
 {
  "id_evaluacion_sql": 4,
  "fecha": ISODate("2026-09-20T16:00:00Z"),
  "estado": "APROBADA",
  "proyecto": {
   "id_proyecto": 3,
   "nombre": "Habilitación urbana Los Álamos",
   "empresa": "Movitierra Contratistas S.A.C."
  },
  "actividad": {
   "nombre": "Excavación masiva de lotes",
   "tipo": "EXCAVACION",
   "terreno": "ARCILLA",
   "volumen_m3": 22000.0,
   "altitud_msnm": 355,
   "distancia_acarreo_km": 12.0
  },
  "tipo_maquinaria": "EXCAVADORA",
  "criterios": [
   {
    "nombre": "PRODUCTIVIDAD",
    "peso": 35.0,
    "sentido": "MAX"
   },
   {
    "nombre": "COSTO_HORA",
    "peso": 35.0,
    "sentido": "MIN"
   },
   {
    "nombre": "CONSUMO",
    "peso": 20.0,
    "sentido": "MIN"
   },
   {
    "nombre": "DISPONIBILIDAD",
    "peso": 10.0,
    "sentido": "MAX"
   }
  ],
  "ranking_top": [
   {
    "posicion": 1,
    "id_modelo": "CAT-336",
    "modelo": "Caterpillar 336",
    "puntaje": 82.85,
    "productividad_m3_h": 152.0,
    "costo_hora": 340.4
   },
   {
    "posicion": 2,
    "id_modelo": "KOM-PC2008",
    "modelo": "Komatsu PC200-8",
    "puntaje": 81.17,
    "productividad_m3_h": 70.4,
    "costo_hora": 266.0
   },
   {
    "posicion": 3,
    "id_modelo": "CAT-320GC",
    "modelo": "Caterpillar 320 GC",
    "puntaje": 77.61,
    "productividad_m3_h": 76.0,
    "costo_hora": 299.3
   }
  ],
  "total_modelos_evaluados": 4,
  "modelo_seleccionado": "CAT-336",
  "realizado_por": "Jorge Salazar Quispe"
 }
]);

print("Documentos cargados:");
["catalogo_modelos", "partes_diarios", "evaluaciones"].forEach(c => print(c + ": " + db.getCollection(c).countDocuments()));
