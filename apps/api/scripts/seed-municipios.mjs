// Descarga DIVIPOLA (departamentos + municipios) desde el Portal de Datos
// Abiertos del Estado colombiano (dataset oficial DANE) y genera un JSON
// estático versionado en el repo, para no depender de la red en runtime.
//
// Fuente: https://www.datos.gov.co/resource/gdxc-w37w.json
//
// Uso: node scripts/seed-municipios.mjs

import { writeFile } from "node:fs/promises"
import { fileURLToPath } from "node:url"
import path from "node:path"

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const OUT_PATH = path.join(__dirname, "..", "src", "data", "municipios.json")
const SOURCE_URL = "https://www.datos.gov.co/resource/gdxc-w37w.json?$limit=2000&$order=dpto,nom_mpio"

// Nombres oficiales de DIVIPOLA vienen en mayúsculas y con formato distinto
// al de uso común (ej: "BOGOTÁ, D.C."). Se normalizan a Title Case y se
// corrigen los casos especiales para que sean amigables en la UI.
const CONECTORES = new Set(["de", "del", "la", "las", "los", "y"])

function toTitleCase(str) {
  return str
    .toLowerCase()
    .split(" ")
    .map((word, i) => (i > 0 && CONECTORES.has(word) ? word : word.charAt(0).toUpperCase() + word.slice(1)))
    .join(" ")
}

// Override por código DIVIPOLA (más robusto que comparar strings normalizados).
const DEPARTAMENTO_OVERRIDES_POR_CODIGO = {
  "11": "Bogotá D.C.",
  "88": "San Andrés y Providencia",
}

function normalizarDepartamento(raw, codDpto) {
  return DEPARTAMENTO_OVERRIDES_POR_CODIGO[codDpto] || toTitleCase(raw)
}

const MUNICIPIO_OVERRIDES_POR_CODIGO = {
  "11001": "Bogotá D.C.",
}

function normalizarMunicipio(raw, codMpio) {
  return MUNICIPIO_OVERRIDES_POR_CODIGO[codMpio] || toTitleCase(raw)
}

async function main() {
  console.log(`Descargando DIVIPOLA desde ${SOURCE_URL} ...`)
  const res = await fetch(SOURCE_URL)
  if (!res.ok) throw new Error(`Error ${res.status} al descargar DIVIPOLA`)
  const rows = await res.json()

  if (!Array.isArray(rows) || rows.length < 1000) {
    throw new Error(`Respuesta inesperada: ${rows.length} filas (se esperaban ~1122)`)
  }

  const porDepartamento = {}
  for (const row of rows) {
    const departamento = normalizarDepartamento(row.dpto, row.cod_dpto)
    const municipio = normalizarMunicipio(row.nom_mpio, row.cod_mpio)
    if (!porDepartamento[departamento]) porDepartamento[departamento] = []
    if (!porDepartamento[departamento].includes(municipio)) {
      porDepartamento[departamento].push(municipio)
    }
  }

  for (const municipios of Object.values(porDepartamento)) {
    municipios.sort((a, b) => a.localeCompare(b, "es"))
  }

  const ordenado = Object.fromEntries(
    Object.entries(porDepartamento).sort(([a], [b]) => a.localeCompare(b, "es"))
  )

  await writeFile(OUT_PATH, JSON.stringify(ordenado, null, 2) + "\n", "utf-8")

  const totalDeptos = Object.keys(ordenado).length
  const totalMpios = Object.values(ordenado).reduce((sum, m) => sum + m.length, 0)
  console.log(`OK: ${totalDeptos} departamentos, ${totalMpios} municipios -> ${OUT_PATH}`)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
