export const API_URL = import.meta.env.PUBLIC_API_URL || "http://localhost:3001"

async function request(path, options = {}) {
  const res = await fetch(`${API_URL}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  })
  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    const error = new Error(body.error || `Error ${res.status}`)
    error.status = res.status
    throw error
  }
  return res.json()
}

export const getDepartamentos = () => request("/api/departamentos")

export const getMunicipios = (departamento) =>
  request(`/api/municipios?departamento=${encodeURIComponent(departamento)}`)

export const getCentros = (params = {}) => {
  const qs = new URLSearchParams(Object.entries(params).filter(([, v]) => v)).toString()
  return request(`/api/centros${qs ? `?${qs}` : ""}`)
}

export const getCentro = (id) => request(`/api/centros/${id}`)

export const createCentro = (data) =>
  request("/api/centros", { method: "POST", body: JSON.stringify(data) })

export const getNecesidades = (params = {}) => {
  const qs = new URLSearchParams(Object.entries(params).filter(([, v]) => v)).toString()
  return request(`/api/necesidades${qs ? `?${qs}` : ""}`)
}

export const createNecesidad = (data) =>
  request("/api/necesidades", { method: "POST", body: JSON.stringify(data) })

export const updateNecesidadEstado = (id, estado) =>
  request(`/api/necesidades/${id}`, { method: "PATCH", body: JSON.stringify({ estado }) })

export const getInsumos = (centro_id) =>
  request(`/api/insumos?centro_id=${encodeURIComponent(centro_id)}`)

export const createInsumo = (data) =>
  request("/api/insumos", { method: "POST", body: JSON.stringify(data) })
