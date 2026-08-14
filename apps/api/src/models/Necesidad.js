import mongoose from "mongoose"

const { Schema, model } = mongoose

const necesidadSchema = new Schema(
  {
    centro: { type: String, ref: "Centro", required: true },
    item: { type: String, required: true },
    cantidad: { type: String, default: null },
    urgencia: { type: String, enum: ["baja", "media", "alta"], default: "media" },
    estado: { type: String, enum: ["abierta", "resuelta"], default: "abierta" },
  },
  { timestamps: true, collection: "necesidades" }
)

necesidadSchema.index({ estado: 1 })

necesidadSchema.set("toJSON", {
  virtuals: true,
  versionKey: false,
  transform: (_doc, ret) => {
    ret.id = ret._id.toString()
    if (ret.centro && typeof ret.centro === "object" && ret.centro._id) {
      ret.centro_id = ret.centro._id.toString()
    } else if (ret.centro) {
      ret.centro_id = ret.centro.toString()
    }
    delete ret.centro
    delete ret._id
  },
})

export const Necesidad = model("Necesidad", necesidadSchema)
