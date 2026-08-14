import express from "express"
import cors from "cors"
import { connectDB } from "./db.js"
import { DEPARTAMENTOS, municipiosDe } from "./departamentos.js"
import { centrosRouter } from "./routes/centros.js"
import { necesidadesRouter } from "./routes/necesidades.js"
import { insumosRouter } from "./routes/insumos.js"

const app = express()
const PORT = process.env.PORT || 3001

app.use(cors())
app.use(express.json())

app.get("/api/health", (req, res) => res.json({ ok: true }))
app.get("/api/departamentos", (req, res) => res.json(DEPARTAMENTOS))
app.get("/api/municipios", (req, res) => {
  const { departamento } = req.query
  if (!departamento) return res.status(400).json({ error: "Falta el parámetro departamento" })
  if (!DEPARTAMENTOS.includes(departamento)) return res.status(400).json({ error: "departamento inválido" })
  res.json(municipiosDe(departamento))
})
app.use("/api/centros", centrosRouter)
app.use("/api/necesidades", necesidadesRouter)
app.use("/api/insumos", insumosRouter)

app.use((err, req, res, next) => {
  console.error(err)
  res.status(500).json({ error: "Error interno del servidor" })
})

connectDB()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`API escuchando en http://localhost:${PORT}`)
    })
  })
  .catch((err) => {
    console.error("No se pudo conectar a MongoDB:", err.message)
    process.exit(1)
  })
