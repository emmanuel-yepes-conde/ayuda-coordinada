import mongoose from "mongoose"
import { randomUUID } from "node:crypto"

const { Schema, model } = mongoose

const centroSchema = new Schema(
  {
    _id: { type: String, default: () => randomUUID() },
    nombre: { type: String, required: true, trim: true },
    departamento: { type: String, required: true },
    municipio: { type: String, required: true },
    contacto: { type: String, required: true },
    telefono: { type: String, required: true },
    dias_envio: { type: String, default: null },
    destino: { type: String, default: null },
    imagen_url: { type: String, default: null },
    latitud: { type: Number, default: null },
    longitud: { type: Number, default: null },
  },
  { timestamps: true, collection: "centros", versionKey: false }
)

centroSchema.index({ departamento: 1, municipio: 1 })

centroSchema.set("toJSON", {
  virtuals: true,
  transform: (_doc, ret) => {
    ret.id = ret._id
    delete ret._id
  },
})

export const Centro = model("Centro", centroSchema)
