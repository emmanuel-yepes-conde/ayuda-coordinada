import { useEffect, useRef, useState } from "react"
import { getDepartamentos, getCentros, getCentro, createNecesidad } from "../lib/api.js"

const initialForm = { centro_id: "", item: "", cantidad: "", urgencia: "media" }

export default function NuevaNecesidadForm() {
  const [departamentos, setDepartamentos] = useState([])
  const [departamento, setDepartamento] = useState("")
  const [centros, setCentros] = useState([])
  const [form, setForm] = useState(initialForm)
  const [status, setStatus] = useState(null)
  const [departamentosState, setDepartamentosState] = useState("loading")
  const [departamentosError, setDepartamentosError] = useState("")
  const [departamentosRetry, setDepartamentosRetry] = useState(0)
  const [centrosState, setCentrosState] = useState("idle")
  const [centrosError, setCentrosError] = useState("")
  const [centrosRetry, setCentrosRetry] = useState(0)
  const [preselectionError, setPreselectionError] = useState("")
  const locationTouchedRef = useRef(false)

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
    const centroIdPreseleccionado = new URLSearchParams(window.location.search).get("centro_id")
    if (!centroIdPreseleccionado) {
      return () => {
        ignore = true
      }
    }

    getCentro(centroIdPreseleccionado)
      .then((c) => {
        if (ignore || locationTouchedRef.current) return
        setDepartamento(c.departamento)
        setForm((f) => ({ ...f, centro_id: String(c.id) }))
      })
      .catch((error) => {
        if (ignore || locationTouchedRef.current) return
        setPreselectionError(
          error?.status === 404
            ? "No encontramos el centro indicado en la dirección. Elige un departamento y un centro para continuar."
            : "No pudimos cargar el centro indicado en la dirección. Elige un departamento y un centro para continuar.",
        )
      })

    return () => {
      ignore = true
    }
  }, [])

  useEffect(() => {
    let ignore = false

    if (!departamento) {
      setCentros([])
      setCentrosState("idle")
      setCentrosError("")
      return () => {
        ignore = true
      }
    }

    setCentros([])
    setCentrosState("loading")
    setCentrosError("")

    getCentros({ departamento })
      .then((data) => {
        if (ignore) return
        setCentros(Array.isArray(data) ? data : [])
        setCentrosState("ready")
      })
      .catch(() => {
        if (ignore) return
        setCentros([])
        setCentrosState("error")
        setCentrosError("No pudimos cargar los centros de este departamento. Revisa tu conexión y vuelve a intentarlo.")
      })

    return () => {
      ignore = true
    }
  }, [departamento, centrosRetry])

  function update(field) {
    return (e) => setForm((f) => ({ ...f, [field]: e.target.value }))
  }

  async function onSubmit(e) {
    e.preventDefault()
    setStatus("enviando")
    try {
      await createNecesidad(form)
      setForm(initialForm)
      setStatus("ok")
    } catch (err) {
      setStatus(err?.message || "No pudimos publicar la necesidad. Vuelve a intentarlo.")
    }
  }

  return (
    <form className="card" onSubmit={onSubmit} aria-busy={status === "enviando"}>
      {preselectionError && <div className="alert error" role="alert" style={{ marginBottom: "1rem" }}>{preselectionError}</div>}

      <div className="grid-2">
        <div className="field">
          <label htmlFor="nueva-necesidad-departamento">Departamento *</label>
          <select
            id="nueva-necesidad-departamento"
            required
            value={departamento}
            disabled={departamentosState !== "ready"}
            aria-describedby={departamentosState !== "ready" ? "nueva-necesidad-departamentos-state" : undefined}
            onChange={(e) => {
              locationTouchedRef.current = true
              setDepartamento(e.target.value)
              setForm((f) => ({ ...f, centro_id: "" }))
            }}
          >
            <option value="" disabled>
              {departamentosState === "loading" ? "Cargando departamentos…" : "Selecciona un departamento"}
            </option>
            {departamentos.map((d) => (
              <option key={d} value={d}>{d}</option>
            ))}
          </select>
          {departamentosState === "loading" && (
            <p id="nueva-necesidad-departamentos-state" className="field-state" role="status">Cargando departamentos…</p>
          )}
          {departamentosState === "error" && (
            <div id="nueva-necesidad-departamentos-state" className="field-error" role="alert">
              <p>{departamentosError}</p>
              <button type="button" className="secondary-button" onClick={() => setDepartamentosRetry((value) => value + 1)}>
                Reintentar departamentos
              </button>
            </div>
          )}
        </div>
        <div className="field">
          <label htmlFor="nueva-necesidad-centro">Centro de acopio *</label>
          <select
            id="nueva-necesidad-centro"
            required
            value={form.centro_id}
            onChange={(e) => {
              locationTouchedRef.current = true
              setForm((f) => ({ ...f, centro_id: e.target.value }))
            }}
            disabled={!departamento || centrosState !== "ready"}
            aria-describedby={
              centrosState === "loading" || centrosState === "error" || (centrosState === "ready" && centros.length === 0)
                ? "nueva-necesidad-centros-state"
                : undefined
            }
            aria-busy={centrosState === "loading"}
          >
            <option value="" disabled>
              {!departamento
                ? "Elige primero un departamento"
                : centrosState === "loading"
                  ? "Cargando centros…"
                  : centrosState === "error"
                    ? "No se pudieron cargar los centros"
                    : "Selecciona un centro"}
            </option>
            {centros.map((c) => (
              <option key={c.id} value={c.id}>{c.nombre} — {c.municipio}</option>
            ))}
          </select>
          {centrosState === "loading" && (
            <p id="nueva-necesidad-centros-state" className="field-state" role="status">Cargando centros…</p>
          )}
          {centrosState === "error" && (
            <div id="nueva-necesidad-centros-state" className="field-error" role="alert">
              <p>{centrosError}</p>
              <button type="button" className="secondary-button" onClick={() => setCentrosRetry((value) => value + 1)}>
                Reintentar centros
              </button>
            </div>
          )}
          {centrosState === "ready" && departamento && centros.length === 0 && (
            <p id="nueva-necesidad-centros-state" className="hint" role="status">No hay centros registrados en este departamento todavía. Registra uno primero.</p>
          )}
        </div>
      </div>

      <div className="field">
        <label htmlFor="nueva-necesidad-item">Ítem necesitado *</label>
        <input id="nueva-necesidad-item" required value={form.item} onChange={update("item")} placeholder="Ej: agua, mercados, carpas" />
      </div>

      <div className="grid-2">
        <div className="field">
          <label htmlFor="nueva-necesidad-cantidad">Cantidad</label>
          <input id="nueva-necesidad-cantidad" value={form.cantidad} onChange={update("cantidad")} placeholder="Ej: 50 unidades" />
        </div>
        <div className="field">
          <label htmlFor="nueva-necesidad-urgencia">Urgencia</label>
          <select id="nueva-necesidad-urgencia" value={form.urgencia} onChange={update("urgencia")}>
            <option value="baja">Baja</option>
            <option value="media">Media</option>
            <option value="alta">Alta</option>
          </select>
        </div>
      </div>

      <button type="submit" disabled={status === "enviando" || !form.centro_id}>
        {status === "enviando" ? "Publicando…" : "Ver necesidad"}
      </button>

      {status === "ok" && <div className="alert success" role="status" style={{ marginTop: "1rem" }}>Necesidad publicada.</div>}
      {status && status !== "ok" && status !== "enviando" && (
        <div className="alert error" role="alert" style={{ marginTop: "1rem" }}>{status}</div>
      )}
    </form>
  )
}
