// Departamentos y municipios de Colombia (DIVIPOLA - DANE), generados por
// scripts/seed-municipios.mjs desde datos.gov.co. Para actualizar, correr
// de nuevo ese script.
import municipiosPorDepartamento from "./data/municipios.json" with { type: "json" }

export const DEPARTAMENTOS = Object.keys(municipiosPorDepartamento)

export function municipiosDe(departamento) {
  return municipiosPorDepartamento[departamento] || []
}

export function esMunicipioValido(departamento, municipio) {
  return municipiosDe(departamento).includes(municipio)
}
