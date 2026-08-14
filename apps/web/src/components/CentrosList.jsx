import { useEffect, useState } from "react"
import { getDepartamentos, getMunicipios, getCentros } from "../lib/api.js"
import { osmLinkUrl } from "../lib/geocode.js"

export default function CentrosList() {
  const [departamentos, setDepartamentos] = useState([])
  const [municipios, setMunicipios] = useState([])
  const [departamento, setDepartamento] = useState("")
  const [municipio, setMunicipio] = useState("")
  const [centros, setCentros] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    getDepartamentos().then(setDepartamentos).catch((e) => setError(e.message))
  }, [])

  useEffect(() => {
    if (!departamento) {
      setMunicipios([])
      return
    }
    getMunicipios(departamento).then(setMunicipios).catch((e) => setError(e.message))
  }, [departamento])

  useEffect(() => {
    setLoading(true)
    getCentros({ departamento, municipio })
      .then(setCentros)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false))
  }, [departamento, municipio])

  function onDepartamentoChange(e) {
    setDepartamento(e.target.value)
    setMunicipio("")
  }

  return (
    <div>
      <div className="toolbar">
        <div>
          <label htmlFor="depto-select">Departamento</label>
          <select id="depto-select" value={departamento} onChange={onDepartamentoChange}>
            <option value="">Todos los departamentos</option>
            {departamentos.map((d) => (
              <option key={d} value={d}>{d}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="municipio-select">Ciudad / municipio</label>
          <select
            id="municipio-select"
            value={municipio}
            onChange={(e) => setMunicipio(e.target.value)}
            disabled={!departamento}
          >
            <option value="">{departamento ? "Todos los municipios" : "Elige un departamento primero"}</option>
            {municipios.map((m) => (
              <option key={m} value={m}>{m}</option>
            ))}
          </select>
        </div>
      </div>

      {error && <div className="alert error">{error}</div>}

      {loading && (
        <div className="list">
          <div className="skeleton" />
          <div className="skeleton" />
          <div className="skeleton" />
        </div>
      )}

      {!loading && centros.length === 0 && (
        <div className="empty">
          No hay centros registrados{municipio ? ` en ${municipio}` : departamento ? ` en ${departamento}` : ""} todavía.
        </div>
      )}

      {!loading && centros.length > 0 && (
        <ul className="list">
          {centros.map((c) => (
            <li key={c.id} className="necesidad" style={c.imagen_url ? { flexDirection: "column" } : undefined}>
              {c.imagen_url && (
                <img
                  src={c.imagen_url}
                  alt={c.nombre}
                  style={{ width: "100%", maxHeight: "160px", objectFit: "cover", borderRadius: "8px" }}
                  onError={(e) => { e.target.style.display = "none" }}
                />
              )}
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "1rem", width: "100%" }}>
              <div>
                <div className="item">{c.nombre}</div>
                <div className="meta">
                  {c.municipio}, {c.departamento}
                  {c.contacto ? ` · ${c.contacto}` : ""}
                  {c.telefono ? ` · ${c.telefono}` : ""}
                </div>
                {c.dias_envio && <div className="meta">Envíos: {c.dias_envio}</div>}
                {c.destino && <div className="meta">Destino de la ayuda: {c.destino}</div>}
                {c.latitud && c.longitud && (
                  <div className="meta">
                    <a href={osmLinkUrl(c.latitud, c.longitud)} target="_blank" rel="noreferrer">Ver ubicación en el mapa</a>
                  </div>
                )}
              </div>
              <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
                <a href={`/centros/detalle?id=${c.id}`}>
                  <button type="button">Ver centro</button>
                </a>
                <a href={`/necesidades/nueva?centro_id=${c.id}`}>
                  <button type="button">Reportar necesidad</button>
                </a>
              </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
