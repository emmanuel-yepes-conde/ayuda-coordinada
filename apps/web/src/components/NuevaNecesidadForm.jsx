import { useEffect, useState } from "react"
import { getDepartamentos, getCentros, getCentro, createNecesidad } from "../lib/api.js"

export default function NuevaNecesidadForm() {
  const [departamentos, setDepartamentos] = useState([])
  const [departamento, setDepartamento] = useState("")
  const [centros, setCentros] = useState([])
  const [form, setForm] = useState({ centro_id: "", item: "", cantidad: "", urgencia: "media" })
  const [status, setStatus] = useState(null)

  useEffect(() => {
    getDepartamentos().then(setDepartamentos)

    const centroIdPreseleccionado = new URLSearchParams(window.location.search).get("centro_id")
    if (centroIdPreseleccionado) {
      getCentro(centroIdPreseleccionado)
        .then((c) => {
          setDepartamento(c.departamento)
          setForm((f) => ({ ...f, centro_id: String(c.id) }))
        })
        .catch(() => {})
    }
  }, [])

  useEffect(() => {
    if (!departamento) {
      setCentros([])
      return
    }
    getCentros({ departamento }).then(setCentros)
  }, [departamento])

  function update(field) {
    return (e) => setForm((f) => ({ ...f, [field]: e.target.value }))
  }

  async function onSubmit(e) {
    e.preventDefault()
    setStatus("enviando")
    try {
      await createNecesidad(form)
      setForm({ centro_id: "", item: "", cantidad: "", urgencia: "media" })
      setStatus("ok")
    } catch (err) {
      setStatus(err.message)
    }
  }

  return (
    <form className="card" onSubmit={onSubmit}>
      <div className="grid-2">
        <div className="field">
          <label>Departamento *</label>
          <select
            required
            value={departamento}
            onChange={(e) => {
              setDepartamento(e.target.value)
              setForm((f) => ({ ...f, centro_id: "" }))
            }}
          >
            <option value="" disabled>Selecciona un departamento</option>
            {departamentos.map((d) => (
              <option key={d} value={d}>{d}</option>
            ))}
          </select>
        </div>
        <div className="field">
          <label>Centro de acopio *</label>
          <select required value={form.centro_id} onChange={update("centro_id")} disabled={!departamento}>
            <option value="" disabled>
              {departamento ? "Selecciona un centro" : "Elige primero un departamento"}
            </option>
            {centros.map((c) => (
              <option key={c.id} value={c.id}>{c.nombre} — {c.municipio}</option>
            ))}
          </select>
          {departamento && centros.length === 0 && (
            <p className="hint">No hay centros registrados en este departamento todavía. Registra uno primero.</p>
          )}
        </div>
      </div>

      <div className="field">
        <label>Ítem necesitado *</label>
        <input required value={form.item} onChange={update("item")} placeholder="Ej: agua, mercados, carpas" />
      </div>

      <div className="grid-2">
        <div className="field">
          <label>Cantidad</label>
          <input value={form.cantidad} onChange={update("cantidad")} placeholder="Ej: 50 unidades" />
        </div>
        <div className="field">
          <label>Urgencia</label>
          <select value={form.urgencia} onChange={update("urgencia")}>
            <option value="baja">Baja</option>
            <option value="media">Media</option>
            <option value="alta">Alta</option>
          </select>
        </div>
      </div>

      <button type="submit" disabled={status === "enviando" || !form.centro_id}>
        {status === "enviando" ? "Publicando…" : "Ver necesidad"}
      </button>

      {status === "ok" && <div className="alert success" style={{ marginTop: "1rem" }}>Necesidad publicada.</div>}
      {status && status !== "ok" && status !== "enviando" && (
        <div className="alert error" style={{ marginTop: "1rem" }}>{status}</div>
      )}
    </form>
  )
}
