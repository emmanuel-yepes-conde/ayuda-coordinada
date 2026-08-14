import { Router } from "express"
import { Ayuda, CATEGORIAS, TIPOS_POR_CATEGORIA } from "../models/Ayuda.js"
import { Centro } from "../models/Centro.js"
import { ah } from "../asyncHandler.js"

export const insumosRouter = Router()

function aplanar(ayuda) {
  if (!ayuda) return []
  const items = []
  for (const categoria of CATEGORIAS) {
    for (const item of ayuda[categoria] || []) {
      items.push({
        id: item._id.toString(),
        centro_id: ayuda._id,
        categoria,
        nombre: item.nombre,
        cantidad: item.cantidad,
        tipo: item.tipo,
      })
    }
  }
  return items
}

insumosRouter.get("/", ah(async (req, res) => {
  const { centro_id } = req.query
  if (!centro_id) {
    return res.status(400).json({ error: "centro_id es obligatorio" })
  }

  const ayuda = await Ayuda.findById(centro_id)
  res.json(aplanar(ayuda))
}))

insumosRouter.post("/", ah(async (req, res) => {
  const { centro_id, categoria, nombre, cantidad, tipo } = req.body || {}

  if (!centro_id || !categoria || !nombre || !tipo || cantidad === undefined || cantidad === null || cantidad === "") {
    return res.status(400).json({ error: "centro_id, categoria, nombre, cantidad y tipo son obligatorios" })
  }
  if (!CATEGORIAS.includes(categoria)) {
    return res.status(400).json({ error: "categoria inválida" })
  }
  if (!TIPOS_POR_CATEGORIA[categoria].includes(tipo)) {
    return res.status(400).json({ error: "tipo inválido para esa categoría" })
  }
  const cantidadNum = Number(cantidad)
  if (!Number.isFinite(cantidadNum) || cantidadNum < 0) {
    return res.status(400).json({ error: "cantidad inválida" })
  }

  const centro = await Centro.findById(centro_id)
  if (!centro) return res.status(400).json({ error: "centro_id no existe" })

  const ayuda = await Ayuda.findByIdAndUpdate(
    centro_id,
    { $push: { [categoria]: { nombre, cantidad: String(cantidad), tipo } } },
    { new: true, upsert: true, setDefaultsOnInsert: true }
  )

  const item = ayuda[categoria][ayuda[categoria].length - 1]

  res.status(201).json({
    id: item._id.toString(),
    centro_id: ayuda._id,
    categoria,
    nombre: item.nombre,
    cantidad: item.cantidad,
    tipo: item.tipo,
  })
}))
