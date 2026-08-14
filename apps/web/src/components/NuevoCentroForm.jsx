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

  const [punto, setPunto] = useState(null) // { lat, lon, label } elegido por la persona

  const departamentoValido = departamentos.includes(form.departamento)
  const municipioValido = municipios.includes(form.municipio)

  useEffect(() => {
    getDepartamentos().then(setDepartamentos)
  }, [])

  useEffect(() => {
    if (!departamentoValido) {
      setMunicipios([])
      setForm((f) => (f.municipio ? { ...f, municipio: "" } : f))
    } else {
      getMunicipios(form.departamento).then(setMunicipios)
    }
    setPunto(null)
  }, [form.departamento, departamentoValido])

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
    if (!departamentoValido || !municipioValido) return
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
      setStatus(err.message)
    }
  }

  return (
    <form className="split-view" onSubmit={onSubmit}>
      <MapaUbicacion
        punto={punto}
        onPuntoChange={setPunto}
        departamento={departamentoValido ? form.departamento : ""}
        municipio={municipioValido ? form.municipio : ""}
      />

      <div className="card">
        <div className="field">
          <label>Nombre del centro *</label>
          <input required value={form.nombre} onChange={update("nombre")} placeholder="Ej: Iglesia San José" />
        </div>

        <div className="grid-2">
          <div className="field">
            <label>Departamento *</label>
            <Autocomplete
              value={form.departamento}
              onChange={(v) => setCampo("departamento", v)}
              options={departamentos}
              placeholder="Escribe para buscar, ej: An…"
              required
            />
            {form.departamento && !departamentoValido && (
              <p className="hint">Elige un departamento de la lista de sugerencias.</p>
            )}
          </div>
          <div className="field">
            <label>Municipio *</label>
            <Autocomplete
              value={form.municipio}
              onChange={(v) => {
                setCampo("municipio", v)
                setPunto(null)
              }}
              options={municipios}
              disabled={!departamentoValido}
              placeholder={departamentoValido ? "Escribe para buscar, ej: Med…" : "Elige primero un departamento"}
              required
            />
            {form.municipio && departamentoValido && !municipioValido && (
              <p className="hint">Elige un municipio de la lista de sugerencias.</p>
            )}
          </div>
        </div>

        <div className="grid-2">
          <div className="field">
            <label>Contacto *</label>
            <input required value={form.contacto} onChange={update("contacto")} placeholder="Nombre de contacto" />
          </div>
          <div className="field">
            <label>Teléfono *</label>
            <input required value={form.telefono} onChange={update("telefono")} placeholder="Ej: 300 123 4567" />
          </div>
        </div>

        <div className="field">
          <label>Días de envío de ayudas</label>
          <input
            value={form.dias_envio}
            onChange={update("dias_envio")}
            placeholder="Ej: lunes y jueves"
          />
        </div>

        <div className="field">
          <label>¿A qué departamentos o ciudades va esta ayuda?</label>
          <input
            value={form.destino}
            onChange={update("destino")}
            placeholder="Ej: Chocó, Manizales"
          />
        </div>

        <div className="field">
          <label>URL de imagen del sitio</label>
          <input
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

        {status === "ok" && <div className="alert success" style={{ marginTop: "1rem" }}>Centro registrado correctamente.</div>}
        {status && status !== "ok" && status !== "enviando" && (
          <div className="alert error" style={{ marginTop: "1rem" }}>{status}</div>
        )}
      </div>
    </form>
  )
}
