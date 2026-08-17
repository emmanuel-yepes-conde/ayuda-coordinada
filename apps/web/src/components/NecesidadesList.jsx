import { useEffect, useState } from "react"
import { getCentros, getDepartamentos, getNecesidades } from "../lib/api.js"

const estadoLabels = {
  abierta: "Abierta",
  resuelta: "Resuelta",
}

const urgenciaLabels = {
  baja: "Urgencia baja",
  media: "Urgencia media",
  alta: "Urgencia alta",
}

function resultErrorMessage(error) {
  if (error?.status >= 500) {
    return "El servicio de necesidades no está disponible en este momento. Podés reintentar sin perder tus filtros."
  }

  if (!error?.status) {
    return "No pudimos conectarnos con el servicio de necesidades. Revisá tu conexión y volvé a intentar."
  }

  return "No pudimos cargar las necesidades publicadas. Revisá tu conexión o intentá nuevamente."
}

function quantityLabel(quantity) {
  if (quantity === null || quantity === undefined || quantity === "") {
    return "Cantidad no especificada"
  }

  return String(quantity)
}

function locationLabel(need) {
  return [need.municipio, need.departamento].filter(Boolean).join(", ") || "Ubicación no disponible"
}

function detailHref(need) {
  const params = new URLSearchParams({ id: String(need.centro_id) })
  if (need.departamento) params.set("departamento", need.departamento)
  if (need.municipio) params.set("municipio", need.municipio)
  return `/centros/detalle?${params.toString()}`
}

function NeedsSkeletons() {
  return (
    <div className="needs-skeletons" aria-hidden="true">
      <span className="needs-skeleton" />
      <span className="needs-skeleton" />
    </div>
  )
}

export default function NecesidadesList() {
  const [departamentos, setDepartamentos] = useState([])
  const [centros, setCentros] = useState([])
  const [departamento, setDepartamento] = useState("")
  const [estado, setEstado] = useState("")
  const [centroId, setCentroId] = useState("")
  const [departamentosState, setDepartamentosState] = useState("loading")
  const [centrosState, setCentrosState] = useState("idle")
  const [results, setResults] = useState({ status: "loading", needs: [], error: "" })
  const [departamentosRetry, setDepartamentosRetry] = useState(0)
  const [centrosRetry, setCentrosRetry] = useState(0)
  const [resultsRetry, setResultsRetry] = useState(0)
  const [urlReady, setUrlReady] = useState(false)

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const requestedEstado = params.get("estado") || ""

    setDepartamento(params.get("departamento") || "")
    setEstado(Object.prototype.hasOwnProperty.call(estadoLabels, requestedEstado) ? requestedEstado : "")
    setCentroId(params.get("centro_id") || "")
    setUrlReady(true)
  }, [])

  useEffect(() => {
    if (!urlReady) return

    const url = new URL(window.location.href)
    if (departamento) url.searchParams.set("departamento", departamento)
    else url.searchParams.delete("departamento")
    if (estado) url.searchParams.set("estado", estado)
    else url.searchParams.delete("estado")
    if (centroId) url.searchParams.set("centro_id", centroId)
    else url.searchParams.delete("centro_id")
    window.history.replaceState({}, "", `${url.pathname}${url.search}${url.hash}`)
  }, [departamento, estado, centroId, urlReady])

  useEffect(() => {
    let ignore = false
    setDepartamentosState("loading")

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
      })

    return () => {
      ignore = true
    }
  }, [departamentosRetry])

  useEffect(() => {
    if (departamentosState !== "ready" || !departamento) return
    if (!departamentos.includes(departamento)) {
      setDepartamento("")
      setCentroId("")
    }
  }, [departamentos, departamentosState, departamento])

  useEffect(() => {
    if (!urlReady) return

    let ignore = false
    setCentros([])
    setCentrosState("loading")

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
      })

    return () => {
      ignore = true
    }
  }, [centrosRetry, departamento, urlReady])

  useEffect(() => {
    if (centrosState !== "ready" || !centroId) return
    const centerExists = centros.some((center) => String(center.id) === centroId)
    if (!centerExists) setCentroId("")
  }, [centroId, centros, centrosState])

  useEffect(() => {
    if (!urlReady) return undefined

    let ignore = false
    setResults({ status: "loading", needs: [], error: "" })

    getNecesidades(centroId ? { estado, centro_id: centroId } : { departamento, estado })
      .then((data) => {
        if (ignore) return
        const needs = Array.isArray(data) ? data : []
        setResults({
          status: needs.length ? "success" : "empty",
          needs,
          error: "",
        })
      })
      .catch((error) => {
        if (ignore) return
        setResults({
          status: "error",
          needs: [],
          error: resultErrorMessage(error),
        })
      })

    return () => {
      ignore = true
    }
  }, [centroId, departamento, estado, resultsRetry, urlReady])

  function onDepartamentoChange(event) {
    setDepartamento(event.target.value)
    setCentroId("")
  }

  function renderResults() {
    if (results.status === "loading") {
      return (
        <div className="needs-state" role="status">
          <p>Cargando necesidades publicadas…</p>
          <NeedsSkeletons />
        </div>
      )
    }

    if (results.status === "error") {
      return (
        <div className="needs-state alert error" role="alert">
          <strong>No pudimos mostrar las necesidades.</strong>
          <p>{results.error}</p>
          <button type="button" className="secondary-button" onClick={() => setResultsRetry((value) => value + 1)}>
            Reintentar carga
          </button>
        </div>
      )
    }

    if (results.status === "empty") {
      return (
        <div className="needs-state empty" role="status">
          <strong>No hay necesidades con estos filtros.</strong>
          <p>Probá con otro departamento, centro o estado para ampliar la lista.</p>
        </div>
      )
    }

    return (
      <div className="needs-success">
        <p className="results-count" role="status">
          {results.needs.length} {results.needs.length === 1 ? "necesidad encontrada" : "necesidades encontradas"}
        </p>
        <ul className="needs-list">
          {results.needs.map((need) => {
            const urgencyKey = Object.prototype.hasOwnProperty.call(urgenciaLabels, need.urgencia) ? need.urgencia : "unknown"
            const statusKey = Object.prototype.hasOwnProperty.call(estadoLabels, need.estado) ? need.estado : "unknown"

            return (
              <li key={need.id} className={`needs-card urgency-${urgencyKey}`}>
                <div className="needs-card__top">
                  <div>
                    <p className="needs-location">{locationLabel(need)}</p>
                    <h3>{need.item || "Necesidad sin descripción"}</h3>
                  </div>
                  <span className={`needs-urgency ${urgencyKey}`}>
                    {urgenciaLabels[need.urgencia] || "Urgencia no indicada"}
                  </span>
                </div>

                <dl className="needs-facts">
                  <div>
                    <dt>Cantidad</dt>
                    <dd>{quantityLabel(need.cantidad)}</dd>
                  </div>
                  <div>
                    <dt>Estado</dt>
                    <dd><span className={`needs-status ${statusKey}`}>{estadoLabels[need.estado] || "Estado no indicado"}</span></dd>
                  </div>
                  <div>
                    <dt>Centro</dt>
                    <dd>{need.centro_nombre || "Centro sin nombre"}</dd>
                  </div>
                </dl>

                <a className="button-link secondary needs-center-link" href={detailHref(need)}>
                  Ver centro que publicó la necesidad
                </a>
              </li>
            )
          })}
        </ul>
      </div>
    )
  }

  return (
    <div className="needs-discovery">
      <div className="needs-toolbar" aria-label="Filtros de necesidades">
        <div className="field">
          <label htmlFor="needs-departamento">Departamento</label>
          <select
            id="needs-departamento"
            value={departamento}
            onChange={onDepartamentoChange}
            disabled={departamentosState !== "ready"}
          >
            <option value="">Todos los departamentos</option>
            {departamentos.map((item) => (
              <option key={item} value={item}>{item}</option>
            ))}
          </select>
          {departamentosState === "loading" && <p className="field-state" role="status">Cargando departamentos…</p>}
          {departamentosState === "error" && (
            <div className="field-error" role="alert">
              <p>No pudimos cargar los departamentos.</p>
              <button type="button" className="secondary-button" onClick={() => setDepartamentosRetry((value) => value + 1)}>
                Reintentar departamentos
              </button>
            </div>
          )}
        </div>

        <div className="field">
          <label htmlFor="needs-estado">Estado</label>
          <select id="needs-estado" value={estado} onChange={(event) => setEstado(event.target.value)}>
            <option value="">Todos los estados</option>
            <option value="abierta">Abiertas</option>
            <option value="resuelta">Resueltas</option>
          </select>
        </div>

        <div className="field">
          <label htmlFor="needs-centro">Centro</label>
          <select
            id="needs-centro"
            value={centroId}
            onChange={(event) => setCentroId(event.target.value)}
            disabled={!urlReady || centrosState !== "ready"}
          >
            <option value="">
              {!urlReady || centrosState === "loading" ? "Cargando centros…" : "Todos los centros"}
            </option>
            {centros.map((center) => (
              <option key={center.id} value={center.id}>{center.nombre} — {center.municipio}</option>
            ))}
          </select>
          {centrosState === "loading" && <p className="field-state" role="status">Cargando centros…</p>}
          {centrosState === "error" && (
            <div className="field-error" role="alert">
              <p>No pudimos cargar los centros para este filtro.</p>
              <button type="button" className="secondary-button" onClick={() => setCentrosRetry((value) => value + 1)}>
                Reintentar centros
              </button>
            </div>
          )}
          {centrosState === "ready" && departamento && centros.length === 0 && (
            <p className="field-state">No hay centros publicados en este departamento.</p>
          )}
        </div>
      </div>

      <div className="needs-results" aria-live="polite" aria-busy={results.status === "loading"}>
        {renderResults()}
      </div>
    </div>
  )
}
