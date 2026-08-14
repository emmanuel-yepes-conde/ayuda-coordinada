import { Router } from "express"
import { Centro } from "../models/Centro.js"
import { DEPARTAMENTOS, esMunicipioValido } from "../departamentos.js"
import { ah } from "../asyncHandler.js"

export const centrosRouter = Router()

centrosRouter.get("/", ah(async (req, res) => {
  const { departamento, municipio } = req.query

  const filtro = {}
  if (departamento) filtro.departamento = departamento
  if (municipio) filtro.municipio = municipio

  const centros = await Centro.find(filtro).sort({ createdAt: -1 })
  res.json(centros)
}))

centrosRouter.get("/:id", ah(async (req, res) => {
  const centro = await Centro.findById(req.params.id).catch(() => null)
  if (!centro) return res.status(404).json({ error: "Centro no encontrado" })
  res.json(centro)
}))

centrosRouter.post("/", ah(async (req, res) => {
  const {
    nombre,
    departamento,
    municipio,
    contacto,
    telefono,
    dias_envio,
    destino,
    latitud,
    longitud,
    imagen_url,
  } = req.body || {}

  if (
    !nombre || !departamento || !municipio || !contacto || !telefono ||
    latitud == null || longitud == null
  ) {
    return res
      .status(400)
      .json({ error: "nombre, departamento, municipio, contacto, teléfono y ubicación (latitud/longitud) son obligatorios" })
  }
  if (typeof latitud !== "number" || typeof longitud !== "number") {
    return res.status(400).json({ error: "latitud y longitud deben ser números" })
  }
  if (!DEPARTAMENTOS.includes(departamento)) {
    return res.status(400).json({ error: "departamento inválido" })
  }
  if (!esMunicipioValido(departamento, municipio)) {
    return res.status(400).json({ error: "municipio inválido para ese departamento" })
  }
  if (imagen_url && !/^https?:\/\/.+/i.test(imagen_url)) {
    return res.status(400).json({ error: "imagen_url debe ser una URL http(s) válida" })
  }

  const centro = await Centro.create({
    nombre,
    departamento,
    municipio,
    contacto,
    telefono,
    dias_envio: dias_envio || null,
    destino: destino || null,
    latitud,
    longitud,
    imagen_url: imagen_url || null,
  })

  res.status(201).json(centro)
}))
