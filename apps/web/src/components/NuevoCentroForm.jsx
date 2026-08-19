import { useEffect, useState } from "react"
import { getDepartamentos, getMunicipios, createCentro } from "../lib/api.js"
import Autocomplete from "./Autocomplete.jsx"
import MapaUbicacion from "./MapaUbicacion.jsx"

const initial = {
  nombre: "",
  departamento: "",
  municipio: "",
  contacto: "",
  telefono: "",
  dias_envio: "",
  destino: "",
  imagen_url: "",
}

export default function NuevoCentroForm() {
  const [departamentos, setDepartamentos] = useState([])
  const [municipios, setMunicipios] = useState([])
  const [form, setForm] = useState(initial)
  const [status, setStatus] = useState(null)
  const [departamentosState, setDepartamentosState] = useState("loading")
  const [departamentosError, setDepartamentosError] = useState("")
  const [departamentosRetry, setDepartamentosRetry] = useState(0)
  const [municipiosState, setMunicipiosState] = useState("idle")
  const [municipiosError, setMunicipiosError] = useState("")
  const [municipiosRetry, setMunicipiosRetry] = useState(0)

  const [punto, setPunto] = useState(null) // { lat, lon, label } elegido por la persona

  const departamentoValido = departamentos.includes(form.departamento)
  const municipioValido = municipios.includes(form.municipio)

  useEffect(() => {
    let ignore = false
    setDepartamentosState("loading")
    setDepartamentosError("")

    getDepartamentos()
      .then((data) => {
        if (ignore) return
        setDepartamentos(Array.isArray(data) ? data : [])
        setDepartamentosState("ready")
      })
      .catch(() => {
        if (ignore) return
        setDepartamentos([])
        setDepartamentosState("error")
        setDepartamentosError("No pudimos cargar los departamentos. Revisa tu conexión y vuelve a intentarlo.")
      })

    return () => {
      ignore = true
    }
  }, [departamentosRetry])

  useEffect(() => {
    let ignore = false
    setPunto(null)

    if (!departamentoValido) {
      setMunicipios([])
      setMunicipiosState("idle")
      setMunicipiosError("")
      setForm((f) => (f.municipio ? { ...f, municipio: "" } : f))
      return () => {
        ignore = true
      }
    }

    setMunicipios([])
    setMunicipiosState("loading")
    setMunicipiosError("")

    getMunicipios(form.departamento)
      .then((data) => {
        if (ignore) return
        setMunicipios(Array.isArray(data) ? data : [])
        setMunicipiosState("ready")
      })
      .catch(() => {
        if (ignore) return
        setMunicipios([])
        setMunicipiosState("error")
        setMunicipiosError("No pudimos cargar los municipios de este departamento. Revisa tu conexión y vuelve a intentarlo.")
      })

    return () => {
      ignore = true
    }
  }, [form.departamento, departamentoValido, municipiosRetry])

  function setCampo(field, value) {
    setForm((f) => ({ ...f, [field]: value }))
  }

  function update(field) {
    return (e) => setCampo(field, e.target.value)
  }

  async function onSubmit(e) {
    e.preventDefault()
    if (!punto) {
      setStatus("Primero ubica el centro en el mapa.")
      return
    }
    if (!departamentoValido) {
      setStatus("Selecciona un departamento válido de la lista de sugerencias.")
      return
    }
    if (!municipioValido) {
      setStatus("Selecciona un municipio válido de la lista de sugerencias.")
      return
    }
    setStatus("enviando")
    try {
      await createCentro({
        ...form,
        latitud: punto.lat,
        longitud: punto.lon,
      })
      setForm(initial)
      setPunto(null)
      setStatus("ok")
    } catch (err) {
      setStatus(err?.message || "No pudimos registrar el centro. Vuelve a intentarlo.")
    }
  }

  return (
    <form className="split-view" onSubmit={onSubmit} aria-busy={status === "enviando"}>
      <MapaUbicacion
        punto={punto}
        onPuntoChange={setPunto}
        departamento={departamentoValido ? form.departamento : ""}
        municipio={municipioValido ? form.municipio : ""}
      />

      <div className="card">
        <div className="field">
          <label htmlFor="nuevo-centro-nombre">Nombre del centro *</label>
          <input id="nuevo-centro-nombre" required value={form.nombre} onChange={update("nombre")} placeholder="Ej: Iglesia San José" />
        </div>

        <div className="grid-2">
          <div className="field">
            <label htmlFor="nuevo-centro-departamento">Departamento *</label>
            <Autocomplete
              id="nuevo-centro-departamento"
              value={form.departamento}
              onChange={(v) => setCampo("departamento", v)}
              options={departamentos}
              placeholder="Escribe para buscar, ej: An…"
              disabled={departamentosState !== "ready"}
              aria-describedby={
                departamentosState !== "ready"
                  ? "nuevo-centro-departamentos-state"
                  : form.departamento && !departamentoValido
                    ? "nuevo-centro-departamento-hint"
                    : undefined
              }
              required
            />
            {departamentosState === "loading" && (
              <p id="nuevo-centro-departamentos-state" className="field-state" role="status">Cargando departamentos…</p>
            )}
            {departamentosState === "error" && (
              <div id="nuevo-centro-departamentos-state" className="field-error" role="alert">
                <p>{departamentosError}</p>
                <button type="button" className="secondary-button" onClick={() => setDepartamentosRetry((value) => value + 1)}>
                  Reintentar departamentos
                </button>
              </div>
            )}
            {form.departamento && !departamentoValido && (
              <p id="nuevo-centro-departamento-hint" className="hint">Elige un departamento de la lista de sugerencias.</p>
            )}
          </div>
          <div className="field">
            <label htmlFor="nuevo-centro-municipio">Municipio *</label>
            <Autocomplete
              id="nuevo-centro-municipio"
              value={form.municipio}
              onChange={(v) => {
                setCampo("municipio", v)
                setPunto(null)
              }}
              options={municipios}
              disabled={!departamentoValido || municipiosState !== "ready"}
              aria-describedby={
                municipiosState !== "ready" && departamentoValido
                  ? "nuevo-centro-municipios-state"
                  : form.municipio && departamentoValido && !municipioValido
                    ? "nuevo-centro-municipio-hint"
                    : undefined
              }
              placeholder={
                !departamentoValido
                  ? "Elige primero un departamento"
                  : municipiosState === "loading"
                    ? "Cargando municipios…"
                    : municipiosState === "error"
                      ? "No se pudieron cargar los municipios"
                      : "Escribe para buscar, ej: Med…"
              }
              required
            />
            {municipiosState === "loading" && (
              <p id="nuevo-centro-municipios-state" className="field-state" role="status">Cargando municipios…</p>
            )}
            {municipiosState === "error" && (
              <div id="nuevo-centro-municipios-state" className="field-error" role="alert">
                <p>{municipiosError}</p>
                <button type="button" className="secondary-button" onClick={() => setMunicipiosRetry((value) => value + 1)}>
                  Reintentar municipios
                </button>
              </div>
            )}
            {municipiosState === "ready" && departamentoValido && municipios.length === 0 && (
              <p id="nuevo-centro-municipios-state" className="hint" role="status">No hay municipios disponibles para este departamento.</p>
            )}
            {form.municipio && departamentoValido && !municipioValido && (
              <p id="nuevo-centro-municipio-hint" className="hint">Elige un municipio de la lista de sugerencias.</p>
            )}
          </div>
        </div>

        <div className="grid-2">
          <div className="field">
            <label htmlFor="nuevo-centro-contacto">Contacto *</label>
            <input id="nuevo-centro-contacto" required value={form.contacto} onChange={update("contacto")} placeholder="Nombre de contacto" />
          </div>
          <div className="field">
            <label htmlFor="nuevo-centro-telefono">Teléfono *</label>
            <input id="nuevo-centro-telefono" required value={form.telefono} onChange={update("telefono")} placeholder="Ej: 300 123 4567" />
          </div>
        </div>

        <div className="field">
          <label htmlFor="nuevo-centro-dias-envio">Días de envío de ayudas</label>
          <input
            id="nuevo-centro-dias-envio"
            value={form.dias_envio}
            onChange={update("dias_envio")}
            placeholder="Ej: lunes y jueves"
          />
        </div>

        <div className="field">
          <label htmlFor="nuevo-centro-destino">¿A qué departamentos o ciudades va esta ayuda?</label>
          <input
            id="nuevo-centro-destino"
            value={form.destino}
            onChange={update("destino")}
            placeholder="Ej: Chocó, Manizales"
          />
        </div>

        <div className="field">
          <label htmlFor="nuevo-centro-imagen-url">URL de imagen del sitio</label>
          <input
            id="nuevo-centro-imagen-url"
            type="url"
            value={form.imagen_url}
            onChange={update("imagen_url")}
            placeholder="https://…"
          />
          <p className="hint">Pega el enlace de una imagen ya subida a internet (por ahora no se suben archivos).</p>
          {form.imagen_url && (
            <img
              src={form.imagen_url}
              alt="Vista previa"
              style={{ marginTop: "0.5rem", maxWidth: "100%", maxHeight: "160px", borderRadius: "8px", objectFit: "cover" }}
              onError={(e) => { e.target.style.display = "none" }}
              onLoad={(e) => { e.target.style.display = "block" }}
            />
          )}
        </div>

        <button type="submit" disabled={status === "enviando"}>
          {status === "enviando" ? "Registrando…" : "Registrar centro"}
        </button>

        {status === "ok" && <div className="alert success" role="status" style={{ marginTop: "1rem" }}>Centro registrado correctamente.</div>}
        {status && status !== "ok" && status !== "enviando" && (
          <div className="alert error" role="alert" style={{ marginTop: "1rem" }}>{status}</div>
        )}
      </div>
    </form>
  )
}
