const configuredApiUrl = typeof import.meta.env.PUBLIC_API_URL === "string"
  ? import.meta.env.PUBLIC_API_URL.trim().replace(/\/$/, "")
  : ""

export const API_URL = configuredApiUrl || (import.meta.env.DEV ? "http://localhost:3001" : "")

function invalidResponse(message) {
  const error = new Error(message)
  error.status = 502
  return error
}

function expectArray(payload, resource) {
  if (!Array.isArray(payload)) {
    throw invalidResponse(`El servicio devolvió una respuesta inválida al cargar ${resource}.`)
  }
  return payload
}

function expectCenter(payload) {
  if (!payload || typeof payload !== "object" || Array.isArray(payload) || payload.id == null) {
    throw invalidResponse("El servicio devolvió una respuesta inválida para el centro solicitado.")
  }
  return payload
}

async function request(path, options = {}) {
  const res = await fetch(`${API_URL}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  })
  if (!res.ok) {
    const body = await res.json().catch(() => null)
    const message = body && typeof body.error === "string" ? body.error : `Error ${res.status}`
    const error = new Error(message)
    error.status = res.status
    throw error
  }

  try {
    return await res.json()
  } catch {
    throw invalidResponse("El servicio devolvió una respuesta inválida.")
  }
}

export const getDepartamentos = () => request("/api/departamentos").then((data) => expectArray(data, "los departamentos"))

export const getMunicipios = (departamento) =>
  request(`/api/municipios?departamento=${encodeURIComponent(departamento)}`).then((data) => expectArray(data, "los municipios"))

export const getCentros = (params = {}) => {
  const qs = new URLSearchParams(Object.entries(params).filter(([, v]) => v)).toString()
  return request(`/api/centros${qs ? `?${qs}` : ""}`).then((data) => expectArray(data, "los centros"))
}

export const getCentro = (id) => request(`/api/centros/${id}`).then(expectCenter)

export const createCentro = (data) =>
  request("/api/centros", { method: "POST", body: JSON.stringify(data) })

export const getNecesidades = (params = {}) => {
  const qs = new URLSearchParams(Object.entries(params).filter(([, v]) => v)).toString()
  return request(`/api/necesidades${qs ? `?${qs}` : ""}`).then((data) => expectArray(data, "las necesidades"))
}

export const createNecesidad = (data) =>
  request("/api/necesidades", { method: "POST", body: JSON.stringify(data) })

export const updateNecesidadEstado = (id, estado) =>
  request(`/api/necesidades/${id}`, { method: "PATCH", body: JSON.stringify({ estado }) })

export const getInsumos = (centro_id) =>
  request(`/api/insumos?centro_id=${encodeURIComponent(centro_id)}`).then((data) => expectArray(data, "los insumos"))

export const createInsumo = (data) =>
  request("/api/insumos", { method: "POST", body: JSON.stringify(data) })
