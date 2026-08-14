import { Router } from "express"
import mongoose from "mongoose"
import { Necesidad } from "../models/Necesidad.js"
import { Centro } from "../models/Centro.js"
import { ah } from "../asyncHandler.js"

export const necesidadesRouter = Router()

const URGENCIAS = ["baja", "media", "alta"]
const ESTADOS = ["abierta", "resuelta"]

necesidadesRouter.get("/", ah(async (req, res) => {
  const { departamento, estado, centro_id } = req.query

  const filtro = {}
  if (estado) filtro.estado = estado
  if (centro_id) filtro.centro = centro_id
  if (departamento) {
    const centros = await Centro.find({ departamento }).select("_id")
    filtro.centro = { $in: centros.map((c) => c._id) }
  }

  const ayudas = await Necesidad.find(filtro).sort({ createdAt: -1 }).populate("centro")

  res.json(
    ayudas
      .filter((a) => a.centro) // por si el centro fue borrado
      .map((a) => ({
        id: a._id.toString(),
        centro_id: a.centro._id.toString(),
        item: a.item,
        cantidad: a.cantidad,
        urgencia: a.urgencia,
        estado: a.estado,
        centro_nombre: a.centro.nombre,
        departamento: a.centro.departamento,
        municipio: a.centro.municipio,
      }))
  )
}))

necesidadesRouter.post("/", ah(async (req, res) => {
  const { centro_id, item, cantidad, urgencia } = req.body || {}

  if (!centro_id || !item) {
    return res.status(400).json({ error: "centro_id e item son obligatorios" })
  }
  const urgenciaFinal = urgencia || "media"
  if (!URGENCIAS.includes(urgenciaFinal)) {
    return res.status(400).json({ error: "urgencia inválida" })
  }
  const centro = await Centro.findById(centro_id)
  if (!centro) return res.status(400).json({ error: "centro_id no existe" })

  const ayuda = await Necesidad.create({
    centro: centro_id,
    item,
    cantidad: cantidad || null,
    urgencia: urgenciaFinal,
  })

  res.status(201).json(ayuda)
}))

necesidadesRouter.patch("/:id", ah(async (req, res) => {
  const { estado } = req.body || {}
  if (!estado || !ESTADOS.includes(estado)) {
    return res.status(400).json({ error: "estado inválido (abierta|resuelta)" })
  }
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(404).json({ error: "Necesidad no encontrada" })
  }

  const ayuda = await Necesidad.findByIdAndUpdate(req.params.id, { estado }, { new: true })
  if (!ayuda) return res.status(404).json({ error: "Necesidad no encontrada" })

  res.json(ayuda)
}))
