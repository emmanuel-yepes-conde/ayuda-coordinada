import { useEffect, useRef, useState } from "react"
import { getCentro } from "../lib/api.js"

function CenterImage({ name, src }) {
  const [failed, setFailed] = useState(false)

  if (!src) return null

  if (failed) {
    return <div className="detail-image-fallback">Imagen no disponible</div>
  }

  return (
    <img
      className="detail-image"
      src={src}
      alt={`Imagen de ${name}`}
      onError={() => setFailed(true)}
    />
  )
}

function UnverifiedNotice() {
  return (
    <div className="detail-trust-note">
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 3 21 19H3L12 3Z" />
        <path d="M12 9v4m0 3h.01" />
      </svg>
      <div>
        <strong>Centro no verificado</strong>
        <p>Este centro publica su propia información y todavía no ha sido verificado por Ayuda Coordinada.</p>
      </div>
    </div>
  )
}

function getReturnHref(route) {
  const params = new URLSearchParams()
  if (route.departamento) params.set("departamento", route.departamento)
  if (route.municipio) params.set("municipio", route.municipio)
  const query = params.toString()

  if (route.origen === "inicio") return `/${query ? `?${query}` : ""}#centros`
  return `/centros${query ? `?${query}` : ""}`
}

function DiscoveryReturn({ route }) {
  return (
    <a className="detail-return" href={getReturnHref(route)}>
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="m15 18-6-6 6-6" />
        <path d="M9 12h10" />
      </svg>
      Volver a centros
    </a>
  )
}

export default function CentroDetalle() {
  const [request, setRequest] = useState({ status: "loading", center: null, error: "" })
  const [contactVisible, setContactVisible] = useState(false)
  const [route, setRoute] = useState({ id: "", departamento: "", municipio: "", origen: "" })
  const [retry, setRetry] = useState(0)
  const contactRef = useRef(null)
  const revealButtonRef = useRef(null)
  const contactWasRevealedRef = useRef(false)

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const id = params.get("id") || ""
    const nextRoute = {
      id,
      departamento: params.get("departamento") || "",
      municipio: params.get("municipio") || "",
      origen: params.get("origen") || "",
    }
    let ignore = false
    setRoute(nextRoute)

    if (!id) {
      setRequest({
        status: "error",
        center: null,
        error: "Falta el identificador del centro en la dirección.",
      })
      return () => {
        ignore = true
      }
    }

    setRequest({ status: "loading", center: null, error: "" })
    getCentro(id)
      .then((center) => {
        if (ignore) return
        setRequest({ status: "success", center, error: "" })
      })
      .catch((error) => {
        if (ignore) return
        let message = "No pudimos cargar la información de este centro. Volvé a intentar."
        if (error.status === 404) {
          message = "No encontramos este centro. Puede haber sido retirado o la dirección ya no estar vigente."
        } else if (error.status >= 500) {
          message = "El servicio de centros no está disponible en este momento. Podés reintentar sin perder tu recorrido."
        } else if (!error.status) {
          message = "No pudimos conectarnos con el servicio de centros. Revisá tu conexión y volvé a intentar."
        }
        setRequest({
          status: "error",
          center: null,
          error: message,
        })
      })

    return () => {
      ignore = true
    }
  }, [retry])

  useEffect(() => {
    if (contactVisible) {
      contactWasRevealedRef.current = true
      contactRef.current?.focus()
    } else if (contactWasRevealedRef.current) {
      revealButtonRef.current?.focus()
    }
  }, [contactVisible])

  function toggleContact() {
    if (contactVisible) {
      setContactVisible(false)
      return
    }
    setContactVisible(true)
  }

  if (request.status === "loading") {
    return (
      <div className="detail-shell" aria-live="polite" aria-busy="true">
        <DiscoveryReturn route={route} />
        <div className="detail-state" role="status">
          <p>Cargando información del centro…</p>
          <div className="detail-skeleton" aria-hidden="true"><span /><span /><span /></div>
        </div>
      </div>
    )
  }

  if (request.status === "error") {
    const canRetry = Boolean(route.id)
    return (
      <div className="detail-shell">
        <DiscoveryReturn route={route} />
        <ol className="route-progress detail-route" aria-label="Ruta de búsqueda actual">
          <li className={route.departamento ? "active" : ""}><span>Departamento</span><strong>{route.departamento || "Origen"}</strong></li>
          <li className={route.municipio ? "active" : ""}><span>Municipio</span><strong>{route.municipio || "Ubicación"}</strong></li>
          <li className="active"><span>Centro</span><strong>No disponible</strong></li>
        </ol>
        <div className="detail-state alert error" role="alert">
          <strong>No pudimos mostrar este centro.</strong>
          <p>{request.error}</p>
          <div className="detail-recovery-actions">
            {canRetry && (
              <button type="button" onClick={() => setRetry((value) => value + 1)}>
                Reintentar este centro
              </button>
            )}
            <a className="button-link secondary" href={getReturnHref(route)}>Buscar otro centro</a>
          </div>
        </div>
      </div>
    )
  }

  const center = request.center
  const approximateLocation = [center.municipio, center.departamento].filter(Boolean).join(", ")
  const hasContact = Boolean(center.contacto || center.telefono)

  return (
    <div className="detail-shell" aria-live="polite" aria-busy="false">
      <DiscoveryReturn route={route} />
      <ol className="route-progress detail-route" aria-label="Ruta de búsqueda actual">
        <li className="active"><span>Departamento</span><strong>{center.departamento || route.departamento || "Origen"}</strong></li>
        <li className="active"><span>Municipio</span><strong>{center.municipio || route.municipio || "Ubicación"}</strong></li>
        <li className="active"><span>Centro</span><strong>{center.nombre || "Detalle"}</strong></li>
      </ol>
      <article className="center-detail">
        <div className="detail-main">
          <header className="detail-heading">
            <p className="center-location">{approximateLocation || "Ubicación aproximada no disponible"}</p>
            <h1>{center.nombre || "Centro sin nombre"}</h1>
          </header>

          <UnverifiedNotice />
          <CenterImage name={center.nombre || "centro"} src={center.imagen_url} />

          {(center.dias_envio || center.destino) && (
            <dl className="detail-facts">
              {center.dias_envio && (
                <div>
                  <dt>Recepción informada</dt>
                  <dd>{center.dias_envio}</dd>
                </div>
              )}
              {center.destino && (
                <div>
                  <dt>Destino informado</dt>
                  <dd>{center.destino}</dd>
                </div>
              )}
            </dl>
          )}
        </div>

        <aside className="contact-panel" aria-labelledby="contact-heading">
          <div>
            <h2 id="contact-heading">Información de contacto</h2>
            <p>Revelá los datos solo si querés coordinar directamente con el centro.</p>
          </div>

          {hasContact ? (
            <>
              <button
                ref={revealButtonRef}
                type="button"
                className={contactVisible ? "secondary-button contact-toggle" : "contact-toggle"}
                aria-expanded={contactVisible}
                aria-controls="contact-details"
                onClick={toggleContact}
              >
                {contactVisible ? "Ocultar contacto" : "Mostrar contacto"}
              </button>

              {contactVisible && (
                <div
                  ref={contactRef}
                  id="contact-details"
                  className="contact-details"
                  tabIndex="-1"
                >
                  {center.contacto && (
                    <p><span>Persona de contacto</span><strong>{center.contacto}</strong></p>
                  )}
                  {center.telefono && (
                    <p><span>Teléfono</span><strong>{center.telefono}</strong></p>
                  )}
                  <p className="contact-boundary">Mostrar contacto solo cambia lo visible en esta pantalla. No es un control de acceso.</p>
                </div>
              )}
            </>
          ) : (
            <p className="contact-unavailable" role="status">Este centro no publicó datos de contacto.</p>
          )}

          <p className="contact-guidance">La información es provista por el centro. Verificá los datos antes de coordinar.</p>
        </aside>
      </article>
    </div>
  )
}
