import { useEffect, useState } from "react"
import { getCentros, getInsumos } from "../lib/api.js"

const categoryLabels = {
  alimentos: "Alimentos",
  medicamentos: "Medicamentos",
  ropa: "Ropa",
  otros: "Otros",
}

const categoryOrder = ["alimentos", "medicamentos", "ropa", "otros"]

function centerErrorMessage(error) {
  if (error?.status >= 500) {
    return "El servicio de centros no está disponible en este momento. Podés reintentar sin perder la selección."
  }

  if (!error?.status) {
    return "No pudimos conectarnos con el servicio de centros. Revisá tu conexión y volvé a intentar."
  }

  return "No pudimos cargar los centros publicados. Revisá tu conexión o intentá nuevamente."
}

function suppliesErrorMessage(error) {
  if (error?.status >= 500) {
    return "El servicio de insumos no está disponible en este momento. Podés reintentar la consulta."
  }

  if (!error?.status) {
    return "No pudimos conectarnos con el servicio de insumos. Revisá tu conexión y volvé a intentar."
  }

  return "No pudimos cargar los insumos publicados para este centro. Revisá tu conexión o intentá nuevamente."
}

function locationLabel(center) {
  return [center.municipio, center.departamento].filter(Boolean).join(", ") || "Ubicación aproximada no disponible"
}

function detailHref(center) {
  const params = new URLSearchParams({ id: String(center.id) })
  if (center.departamento) params.set("departamento", center.departamento)
  if (center.municipio) params.set("municipio", center.municipio)
  return `/centros/detalle?${params.toString()}`
}

function groupedItems(items) {
  return categoryOrder
    .map((category) => ({
      category,
      items: items.filter((item) => item.categoria === category),
    }))
    .filter((group) => group.items.length)
}

function SuppliesSkeletons() {
  return (
    <div className="insumos-skeletons" aria-hidden="true">
      <span className="insumos-skeleton" />
      <span className="insumos-skeleton" />
      <span className="insumos-skeleton" />
    </div>
  )
}

function CenterOptionsSkeleton() {
  return (
    <div className="insumos-skeletons" aria-hidden="true">
      <span className="insumos-skeleton insumos-skeleton--short" />
    </div>
  )
}

export default function InsumosList() {
  const [centros, setCentros] = useState([])
  const [centroId, setCentroId] = useState("")
  const [centrosState, setCentrosState] = useState("loading")
  const [centrosError, setCentrosError] = useState("")
  const [results, setResults] = useState({ status: "idle", items: [], error: "" })
  const [centrosRetry, setCentrosRetry] = useState(0)
  const [resultsRetry, setResultsRetry] = useState(0)
  const [urlReady, setUrlReady] = useState(false)

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    setCentroId(params.get("centro_id") || "")
    setUrlReady(true)
  }, [])

  useEffect(() => {
    if (!urlReady) return

    const url = new URL(window.location.href)
    if (centroId) url.searchParams.set("centro_id", centroId)
    else url.searchParams.delete("centro_id")
    window.history.replaceState({}, "", `${url.pathname}${url.search}${url.hash}`)
  }, [centroId, urlReady])

  useEffect(() => {
    let ignore = false
    setCentrosState("loading")
    setCentrosError("")

    getCentros()
      .then((data) => {
        if (ignore) return
        const nextCentros = Array.isArray(data) ? data : []
        setCentros(nextCentros)
        if (!nextCentros.length) setCentroId("")
        setCentrosState(nextCentros.length ? "ready" : "empty")
      })
      .catch((error) => {
        if (ignore) return
        setCentros([])
        setCentrosError(centerErrorMessage(error))
        setCentrosState("error")
      })

    return () => {
      ignore = true
    }
  }, [centrosRetry])

  const selectedCenter = centros.find((center) => String(center.id) === centroId)

  useEffect(() => {
    if (centrosState !== "ready" || !centroId) return
    if (!selectedCenter) setCentroId("")
  }, [centroId, centrosState, selectedCenter])

  useEffect(() => {
    if (!urlReady || centrosState !== "ready") return undefined

    let ignore = false

    if (!centroId || !selectedCenter) {
      setResults({ status: "idle", items: [], error: "" })
      return () => {
        ignore = true
      }
    }

    setResults({ status: "loading", items: [], error: "" })

    getInsumos(centroId)
      .then((data) => {
        if (ignore) return
        const items = Array.isArray(data) ? data : []
        setResults({
          status: items.length ? "success" : "empty",
          items,
          error: "",
        })
      })
      .catch((error) => {
        if (ignore) return
        setResults({
          status: "error",
          items: [],
          error: suppliesErrorMessage(error),
        })
      })

    return () => {
      ignore = true
    }
  }, [centroId, centrosState, resultsRetry, selectedCenter, urlReady])

  function renderResults() {
    if (centrosState === "loading") {
      return (
        <div className="insumos-state" role="status">
          <p>Cargando centros publicados...</p>
          <CenterOptionsSkeleton />
        </div>
      )
    }

    if (centrosState === "error") {
      return (
        <div className="insumos-state alert error" role="alert">
          <strong>No pudimos cargar los centros.</strong>
          <p>{centrosError}</p>
          <button type="button" className="secondary-button" onClick={() => setCentrosRetry((value) => value + 1)}>
            Reintentar centros
          </button>
        </div>
      )
    }

    if (centrosState === "empty") {
      return (
        <div className="insumos-state empty" role="status">
          <strong>No hay centros publicados para consultar insumos.</strong>
          <p>La lista de centros está vacía o no está disponible en este momento.</p>
        </div>
      )
    }

    if (!selectedCenter) {
      return (
        <div className="insumos-state empty" role="status">
          <strong>Elegí un centro para consultar sus insumos.</strong>
          <p>La lista se cargará después de seleccionar un centro.</p>
        </div>
      )
    }

    if (results.status === "idle" || results.status === "loading") {
      return (
        <div className="insumos-state" role="status">
          <p>Cargando insumos publicados...</p>
          <SuppliesSkeletons />
        </div>
      )
    }

    if (results.status === "error") {
      return (
        <div className="insumos-state alert error" role="alert">
          <strong>No pudimos mostrar los insumos.</strong>
          <p>{results.error}</p>
          <button type="button" className="secondary-button" onClick={() => setResultsRetry((value) => value + 1)}>
            Reintentar insumos
          </button>
        </div>
      )
    }

    if (results.status === "empty") {
      return (
        <div className="insumos-state empty" role="status">
          <strong>Este centro no tiene insumos publicados.</strong>
          <p>Podés elegir otro centro para consultar su lista.</p>
        </div>
      )
    }

    return (
      <div className="insumos-success">
        <p className="insumos-count" role="status">
          {results.items.length} {results.items.length === 1 ? "insumo publicado" : "insumos publicados"}
        </p>
        <div className="insumos-category-list">
          {groupedItems(results.items).map((group) => (
            <section className="insumos-category" key={group.category} aria-labelledby={`insumos-category-${group.category}`}>
              <h3 id={`insumos-category-${group.category}`}>{categoryLabels[group.category]}</h3>
              <ul className="insumos-list">
                {group.items.map((item) => (
                  <li className="insumos-item" key={`${item.categoria}-${item.id}`}>
                    <h4>{item.nombre}</h4>
                    <dl className="insumos-facts">
                      <div>
                        <dt>Cantidad</dt>
                        <dd>{item.cantidad}</dd>
                      </div>
                      <div>
                        <dt>Tipo / unidad</dt>
                        <dd>{item.tipo}</dd>
                      </div>
                    </dl>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </div>
    )
  }

  function onCentroChange(event) {
    const nextCentroId = event.target.value
    setCentroId(nextCentroId)
    setResults({ status: nextCentroId ? "loading" : "idle", items: [], error: "" })
  }

  return (
    <div className="insumos-discovery">
      <div className="insumos-toolbar" aria-label="Filtro de insumos">
        <div className="field">
          <label htmlFor="insumos-centro">Centro</label>
          <select
            id="insumos-centro"
            value={centroId}
            onChange={onCentroChange}
            disabled={!urlReady || centrosState !== "ready"}
          >
            <option value="">
              {!urlReady || centrosState === "loading"
                ? "Cargando centros..."
                : centrosState === "empty"
                  ? "No hay centros disponibles"
                  : "Elegí un centro"}
            </option>
            {centros.map((center) => (
              <option key={center.id} value={center.id}>
                {center.nombre} — {center.municipio}
              </option>
            ))}
          </select>
          {selectedCenter && (
            <div className="insumos-selected-center">
              <p>{locationLabel(selectedCenter)}</p>
              <a className="button-link secondary insumos-center-link" href={detailHref(selectedCenter)}>
                Ver detalle del centro
              </a>
            </div>
          )}
        </div>
      </div>

      <div
        className="insumos-results"
        aria-live="polite"
        aria-busy={centrosState === "loading" || Boolean(selectedCenter && (results.status === "idle" || results.status === "loading"))}
      >
        {renderResults()}
      </div>
    </div>
  )
}
