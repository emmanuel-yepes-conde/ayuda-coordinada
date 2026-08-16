import { useEffect, useState } from "react"
import { getDepartamentos, getMunicipios, getCentros } from "../lib/api.js"

function CenterImage({ name, src }) {
  const [failed, setFailed] = useState(false)

  if (!src) return null

  if (failed) {
    return <div className="center-image-fallback">Imagen no disponible</div>
  }

  return (
    <img
      className="center-image"
      src={src}
      alt={`Imagen de ${name}`}
      onError={() => setFailed(true)}
    />
  )
}

function UnverifiedLabel() {
  return (
    <p className="unverified-label">
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 3 21 19H3L12 3Z" />
        <path d="M12 9v4m0 3h.01" />
      </svg>
      Centro no verificado
    </p>
  )
}

export default function CentrosList() {
  const [departamentos, setDepartamentos] = useState([])
  const [municipios, setMunicipios] = useState([])
  const [departamento, setDepartamento] = useState("")
  const [municipio, setMunicipio] = useState("")
  const [departamentosState, setDepartamentosState] = useState("loading")
  const [municipiosState, setMunicipiosState] = useState("idle")
  const [municipiosError, setMunicipiosError] = useState("")
  const [results, setResults] = useState({ status: "loading", centers: [], error: "" })
  const [departamentosRetry, setDepartamentosRetry] = useState(0)
  const [municipiosRetry, setMunicipiosRetry] = useState(0)
  const [resultsRetry, setResultsRetry] = useState(0)
  const [urlReady, setUrlReady] = useState(false)

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    setDepartamento(params.get("departamento") || "")
    setMunicipio(params.get("municipio") || "")
    setUrlReady(true)
  }, [])

  useEffect(() => {
    if (!urlReady) return

    const url = new URL(window.location.href)
    if (departamento) url.searchParams.set("departamento", departamento)
    else url.searchParams.delete("departamento")
    if (municipio) url.searchParams.set("municipio", municipio)
    else url.searchParams.delete("municipio")
    window.history.replaceState({}, "", `${url.pathname}${url.search}${url.hash}`)
  }, [departamento, municipio, urlReady])

  useEffect(() => {
    let ignore = false
    setDepartamentosState("loading")

    getDepartamentos()
      .then((data) => {
        if (ignore) return
        setDepartamentos(data)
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
    let ignore = false

    if (!departamento) {
      setMunicipios([])
      setMunicipiosState("idle")
      setMunicipiosError("")
      return () => {
        ignore = true
      }
    }

    setMunicipios([])
    setMunicipiosState("loading")
    setMunicipiosError("")

    getMunicipios(departamento)
      .then((data) => {
        if (ignore) return
        setMunicipios(data)
        setMunicipiosState("ready")
      })
      .catch(() => {
        if (ignore) return
        setMunicipios([])
        setMunicipiosError("No pudimos cargar los municipios de este departamento.")
        setMunicipiosState("error")
      })

    return () => {
      ignore = true
    }
  }, [departamento, municipiosRetry])

  useEffect(() => {
    let ignore = false

    if (!urlReady) return () => {
      ignore = true
    }

    setResults({ status: "loading", centers: [], error: "" })

    getCentros({ departamento, municipio })
      .then((data) => {
        if (ignore) return
        setResults({
          status: data.length ? "success" : "empty",
          centers: data,
          error: "",
        })
      })
      .catch(() => {
        if (ignore) return
        setResults({
          status: "error",
          centers: [],
          error: "No pudimos cargar los centros para esta ubicación.",
        })
      })

    return () => {
      ignore = true
    }
  }, [departamento, municipio, resultsRetry, urlReady])

  function onDepartamentoChange(event) {
    setMunicipio("")
    setMunicipios([])
    setDepartamento(event.target.value)
  }

  const locationContext = municipio || departamento
  const resultCount = results.centers.length
  const routeSteps = [
    { label: "Departamento", value: departamento || "Todos", active: true },
    { label: "Municipio", value: municipio || (departamento ? "Todos" : "Pendiente"), active: Boolean(departamento) },
    {
      label: "Centros",
      value: results.status === "success" ? `${resultCount} ${resultCount === 1 ? "resultado" : "resultados"}` : "Resultados",
      active: results.status === "success" || results.status === "empty",
    },
  ]

  function detailHref(centerId) {
    const params = new URLSearchParams({ id: centerId })
    if (departamento) params.set("departamento", departamento)
    if (municipio) params.set("municipio", municipio)
    if (window.location.pathname === "/") params.set("origen", "inicio")
    return `/centros/detalle?${params.toString()}`
  }

  return (
    <div className="discovery">
      <ol className="route-progress" aria-label="Ruta de búsqueda actual">
        {routeSteps.map((step) => (
          <li key={step.label} className={step.active ? "active" : ""}>
            <span>{step.label}</span>
            <strong>{step.value}</strong>
          </li>
        ))}
      </ol>

      <div className="discovery-toolbar">
        <div className="field">
          <label htmlFor="depto-select">Departamento</label>
          <select
            id="depto-select"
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
          <label htmlFor="municipio-select">Ciudad / municipio</label>
          <select
            id="municipio-select"
            value={municipio}
            onChange={(event) => setMunicipio(event.target.value)}
            disabled={!departamento || municipiosState === "loading" || municipiosState === "error"}
          >
            <option value="">
              {!departamento
                ? "Elegí un departamento primero"
                : municipiosState === "loading"
                  ? "Cargando municipios…"
                  : "Todos los municipios"}
            </option>
            {municipios.map((item) => (
              <option key={item} value={item}>{item}</option>
            ))}
          </select>
          {municipiosState === "loading" && <p className="field-state" role="status">Cargando municipios…</p>}
          {municipiosState === "error" && (
            <div className="field-error" role="alert">
              <p>{municipiosError}</p>
              <button type="button" className="secondary-button" onClick={() => setMunicipiosRetry((value) => value + 1)}>
                Reintentar municipios
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="discovery-results" aria-live="polite" aria-busy={results.status === "loading"}>
        {results.status === "loading" && (
          <div className="results-state" role="status">
            <p>Cargando centros…</p>
            <div className="center-skeletons" aria-hidden="true">
              <span />
              <span />
            </div>
          </div>
        )}

        {results.status === "empty" && (
          <div className="results-state empty" role="status">
            <strong>No hay centros publicados{locationContext ? ` en ${locationContext}` : ""}.</strong>
            <p>Probá con otro municipio o consultá todos los departamentos.</p>
          </div>
        )}

        {results.status === "error" && (
          <div className="results-state alert error" role="alert">
            <strong>{results.error}</strong>
            <p>Revisá tu conexión o intentá nuevamente.</p>
            <button type="button" className="secondary-button" onClick={() => setResultsRetry((value) => value + 1)}>
              Reintentar carga
            </button>
          </div>
        )}

        {results.status === "success" && (
          <div className="results-success">
            <p className="results-count" role="status">
              {resultCount} {resultCount === 1 ? "centro encontrado" : "centros encontrados"}
            </p>
            <ul className="center-list">
              {results.centers.map((center) => {
                const approximateLocation = [center.municipio, center.departamento].filter(Boolean).join(", ")

                return (
                  <li key={center.id} className="center-card">
                    <CenterImage name={center.nombre || "centro"} src={center.imagen_url} />
                    <div className="center-card__body">
                      <p className="center-location">{approximateLocation || "Ubicación aproximada no disponible"}</p>
                      <h3>{center.nombre || "Centro sin nombre"}</h3>
                      <UnverifiedLabel />
                      {center.dias_envio && <p className="center-meta"><strong>Recepción:</strong> {center.dias_envio}</p>}
                      {center.destino && <p className="center-meta"><strong>Destino informado:</strong> {center.destino}</p>}
                      <a className="button-link secondary center-link" href={detailHref(center.id)}>
                        Ver centro
                      </a>
                    </div>
                  </li>
                )
              })}
            </ul>
          </div>
        )}
      </div>
    </div>
  )
}
