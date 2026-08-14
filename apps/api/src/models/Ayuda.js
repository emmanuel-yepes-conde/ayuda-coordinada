import mongoose from "mongoose"

const { Schema, model } = mongoose

export const CATEGORIAS = ["alimentos", "medicamentos", "ropa", "otros"]

export const TIPOS_POR_CATEGORIA = {
  alimentos: ["libras", "kilos", "arrobas", "botellas", "pacas", "cajas"],
  medicamentos: ["cajas", "frascos", "rollos", "unidades"],
  ropa: ["bultos", "cajas", "unidades"],
  otros: ["unidades"],
}

const itemSchema = new Schema(
  {
    nombre: { type: String, required: true, trim: true },
    cantidad: { type: String, required: true },
    tipo: { type: String, required: true },
  },
  { timestamps: true }
)

const ayudaSchema = new Schema(
  {
    _id: { type: String, ref: "Centro" },
    medicamentos: { type: [itemSchema], default: [] },
    ropa: { type: [itemSchema], default: [] },
    alimentos: { type: [itemSchema], default: [] },
    otros: { type: [itemSchema], default: [] },
  },
  { timestamps: true, collection: "ayudas", versionKey: false }
)

ayudaSchema.set("toJSON", {
  virtuals: true,
  transform: (_doc, ret) => {
    ret.id = ret._id
    delete ret._id
  },
})

export const Ayuda = model("Ayuda", ayudaSchema)
