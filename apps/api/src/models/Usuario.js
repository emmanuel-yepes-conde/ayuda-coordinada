import mongoose from "mongoose"

const { Schema, model } = mongoose

// Reservado para autenticación futura (ver roadmap en el README). Todavía no
// hay rutas ni lógica de registro/login — solo la forma de los datos, para
// que la colección exista desde ya en el mismo cluster que centros y ayudas.
const usuarioSchema = new Schema(
  {
    nombre: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    rol: { type: String, enum: ["voluntario", "admin"], default: "voluntario" },
  },
  { timestamps: true, collection: "usuarios" }
)

usuarioSchema.set("toJSON", {
  virtuals: true,
  versionKey: false,
  transform: (_doc, ret) => {
    ret.id = ret._id.toString()
    delete ret._id
  },
})

export const Usuario = model("Usuario", usuarioSchema)
