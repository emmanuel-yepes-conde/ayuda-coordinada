import { useEffect, useRef, useState } from "react"
import "leaflet/dist/leaflet.css"
import { buscarLugar, osmLinkUrl } from "../lib/geocode.js"

const CENTRO_COLOMBIA = { lat: 4.5709, lon: -74.2973 }
const ZOOM_PAIS = 5
const ZOOM_MUNICIPIO = 12
const ZOOM_PUNTO = 16

// El mapa se muestra siempre. Al elegir departamento y municipio se centra
// sobre esa zona; luego basta con tocar el mapa o "Estoy aquí" para fijar el
// punto exacto, o usar el centro geocodificado como ubicación aproximada.
export default function MapaUbicacion({ punto, onPuntoChange, departamento, municipio }) {
  const [listo, setListo] = useState(false)
  const [error, setError] = useState(null)
  const [geocodingError, setGeocodingError] = useState(null)
  const [lugarCentro, setLugarCentro] = useState(null)

  const mapaRef = useRef(null)
  const mapaInstanciaRef = useRef(null)
  const marcadorRef = useRef(null)
  const LRef = useRef(null)
  const resizeObserverRef = useRef(null)
  const frameRef = useRef(null)

  const puntoRef = useRef(punto)
  puntoRef.current = punto
  const lugarCentroRef = useRef(lugarCentro)
  lugarCentroRef.current = lugarCentro

  function limpiarMapa() {
    if (frameRef.current !== null) {
      cancelAnimationFrame(frameRef.current)
      frameRef.current = null
    }
    resizeObserverRef.current?.disconnect()
    resizeObserverRef.current = null
    if (mapaInstanciaRef.current) {
      mapaInstanciaRef.current.remove()
      mapaInstanciaRef.current = null
      marcadorRef.current = null
    }
    LRef.current = null
  }

  useEffect(() => {
    let cancelado = false

    import("leaflet")
      .then((L) => {
        if (cancelado || !mapaRef.current) return
        LRef.current = L

        const inicial = puntoRef.current || lugarCentroRef.current || CENTRO_COLOMBIA
        const zoom = puntoRef.current
          ? ZOOM_PUNTO
          : lugarCentroRef.current
            ? ZOOM_MUNICIPIO
            : ZOOM_PAIS

        const mapa = L.map(mapaRef.current).setView([inicial.lat, inicial.lon], zoom)
        mapaInstanciaRef.current = mapa

        L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
          attribution: "© OpenStreetMap",
          maxZoom: 19,
        }).addTo(mapa)

        mapa.on("click", (e) => {
          onPuntoChange({ lat: e.latlng.lat, lon: e.latlng.lng, label: "Punto señalado en el mapa" })
        })

        // El contenedor puede no tener su tamaño final en el primer render
        // (fuentes cargando, layout de la tarjeta asentándose); sin este
        // recalculo el mapa queda con tiles a medio cargar o en blanco.
        frameRef.current = requestAnimationFrame(() => {
          frameRef.current = null
          if (!cancelado) mapa.invalidateSize()
        })

        const resizeObserver = new ResizeObserver(() => mapa.invalidateSize())
        resizeObserver.observe(mapaRef.current)
        resizeObserverRef.current = resizeObserver

        setListo(true)
      })
      .catch(() => {
        if (cancelado) return
        limpiarMapa()
        setListo(false)
        setError("No pudimos cargar el mapa. Puedes volver a intentarlo o señalar la ubicación cuando esté disponible.")
      })

    return () => {
      cancelado = true
      limpiarMapa()
    }
  }, [])

  useEffect(() => {
    const L = LRef.current
    const mapa = mapaInstanciaRef.current
    if (!mapa || !L) return

    if (punto) {
      if (marcadorRef.current) {
        marcadorRef.current.setLatLng([punto.lat, punto.lon])
      } else {
        const icono = L.divIcon({
          html: "📍",
          className: "marcador-pin",
          iconSize: [28, 28],
          iconAnchor: [14, 26],
        })
        marcadorRef.current = L.marker([punto.lat, punto.lon], { icon: icono, draggable: true }).addTo(mapa)
        marcadorRef.current.on("dragend", (e) => {
          const p = e.target.getLatLng()
          onPuntoChange({ lat: p.lat, lon: p.lng, label: "Punto señalado en el mapa" })
        })
      }
      mapa.flyTo([punto.lat, punto.lon], ZOOM_PUNTO)
    } else if (marcadorRef.current) {
      mapa.removeLayer(marcadorRef.current)
      marcadorRef.current = null
    }
  }, [punto, listo])

  useEffect(() => {
    const lugar = departamento && municipio
      ? `${municipio}, ${departamento}`
      : departamento
        ? departamento
        : null

    if (!lugar) {
      setLugarCentro(null)
      setGeocodingError(null)
      return
    }

    const controller = new AbortController()
    let cancelado = false
    setLugarCentro(null)
    setGeocodingError(null)
    buscarLugar(lugar, controller.signal)
      .then((res) => {
        if (cancelado) return
        setLugarCentro(res)
        if (!res) setGeocodingError("No pudimos ubicar automáticamente esta zona. Puedes señalar el punto en el mapa.")
      })
      .catch((requestError) => {
        if (cancelado || requestError?.name === "AbortError") return
        setLugarCentro(null)
        setGeocodingError("No pudimos ubicar automáticamente esta zona. Puedes señalar el punto en el mapa.")
      })

    return () => {
      cancelado = true
      controller.abort()
    }
  }, [departamento, municipio])

  useEffect(() => {
    const mapa = mapaInstanciaRef.current
    if (!mapa || !lugarCentro) return
    mapa.flyTo([lugarCentro.lat, lugarCentro.lon], ZOOM_MUNICIPIO)
  }, [lugarCentro, listo])

  function estoyAqui() {
    setError(null)
    setGeocodingError(null)
    if (!navigator.geolocation) {
      setError("Tu navegador no soporta geolocalización.")
      return
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        onPuntoChange({
          lat: pos.coords.latitude,
          lon: pos.coords.longitude,
          label: "Tu ubicación actual",
        })
      },
      () => setError("No pudimos obtener tu ubicación. Revisa los permisos de ubicación del navegador."),
      { enableHighAccuracy: true, timeout: 10000 }
    )
  }

  function usarUbicacionAproximada() {
    if (!lugarCentro) return
    setError(null)
    setGeocodingError(null)
    onPuntoChange({
      lat: lugarCentro.lat,
      lon: lugarCentro.lon,
      label: `Ubicación aproximada: ${lugarCentro.label || [municipio, departamento].filter(Boolean).join(", ")}`,
    })
  }

  function quitarUbicacion() {
    onPuntoChange(null)
    setError(null)
    setGeocodingError(null)
  }

  const visibleError = error || geocodingError
  const puntoEsAproximado = typeof punto?.label === "string" && punto.label.startsWith("Ubicación aproximada")

  return (
    <div className="card" style={{ display: "flex", flexDirection: "column", height: "100%", minHeight: 0 }}>
      <div style={{ fontWeight: 700 }}>
        Ubicación en el mapa
        {punto && (
          <span style={{ fontWeight: 400, fontFamily: "monospace" }}>
            : {punto.label || "Punto señalado en el mapa"} ({punto.lat.toFixed(6)}, {punto.lon.toFixed(6)})
          </span>
        )}
      </div>
      {!punto && (
        <p className="hint" style={{ marginTop: "0.2rem" }}>
          Aún sin ubicar. Es obligatorio elegir un punto en el mapa.
        </p>
      )}

      <div style={{ marginTop: "0.6rem", flex: "1 1 auto", minHeight: 0 }}>
        <div
          ref={mapaRef}
          role="region"
          aria-label="Mapa para señalar la ubicación del centro"
          style={{ height: "100%", minHeight: "200px", borderRadius: "8px", border: "1px solid var(--border)", background: "#ddd" }}
        />
      </div>

      <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap", justifyContent: "center", marginTop: "0.6rem", flex: "0 0 auto" }}>
        <button type="button" onClick={estoyAqui}>📍 Estoy aquí</button>
        {lugarCentro && (
          <button
            type="button"
            onClick={usarUbicacionAproximada}
            aria-label={`Usar ubicación aproximada de ${lugarCentro.label || [municipio, departamento].filter(Boolean).join(", ")}`}
          >
            Usar ubicación aproximada
          </button>
        )}
      </div>

      {!listo && !visibleError && <p className="hint" role="status">Cargando mapa…</p>}
      <p className="hint">
        {puntoEsAproximado
          ? "La ubicación seleccionada es aproximada y usa el centro de la zona; no representa el punto exacto."
          : "Toca el mapa (o arrastra el pin) para señalar el punto exacto."}
      </p>

      {visibleError && <p className="hint" role="alert" style={{ color: "var(--danger)" }}>{visibleError}</p>}

      {punto && (
        <p className="hint">
          <a href={osmLinkUrl(punto.lat, punto.lon)} target="_blank" rel="noreferrer">Ver mapa más grande</a>
          {" · "}
          <a href="#" onClick={(e) => { e.preventDefault(); quitarUbicacion() }}>Quitar ubicación</a>
        </p>
      )}
    </div>
  )
}
