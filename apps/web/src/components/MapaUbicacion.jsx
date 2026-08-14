import { useEffect, useRef, useState } from "react"
import "leaflet/dist/leaflet.css"
import { buscarLugar, osmLinkUrl } from "../lib/geocode.js"

const CENTRO_COLOMBIA = { lat: 4.5709, lon: -74.2973 }
const ZOOM_PAIS = 5
const ZOOM_MUNICIPIO = 12
const ZOOM_PUNTO = 16

// El mapa se muestra siempre. Al elegir departamento y municipio se centra
// sobre esa zona; luego basta con tocar el mapa o "Estoy aquí" para fijar el
// punto exacto, que se guarda como coordenadas (latitud/longitud).
export default function MapaUbicacion({ punto, onPuntoChange, departamento, municipio }) {
  const [listo, setListo] = useState(false)
  const [error, setError] = useState(null)
  const [lugarCentro, setLugarCentro] = useState(null)

  const mapaRef = useRef(null)
  const mapaInstanciaRef = useRef(null)
  const marcadorRef = useRef(null)
  const LRef = useRef(null)

  const puntoRef = useRef(punto)
  puntoRef.current = punto
  const lugarCentroRef = useRef(lugarCentro)
  lugarCentroRef.current = lugarCentro

  useEffect(() => {
    let cancelado = false

    import("leaflet").then((L) => {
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
      requestAnimationFrame(() => mapa.invalidateSize())

      const resizeObserver = new ResizeObserver(() => mapa.invalidateSize())
      resizeObserver.observe(mapaRef.current)
      mapaInstanciaRef.current._resizeObserver = resizeObserver

      setListo(true)
    })

    return () => {
      cancelado = true
      if (mapaInstanciaRef.current) {
        mapaInstanciaRef.current._resizeObserver?.disconnect()
        mapaInstanciaRef.current.remove()
        mapaInstanciaRef.current = null
        marcadorRef.current = null
      }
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
      return
    }

    let cancelado = false
    buscarLugar(lugar)
      .then((res) => {
        if (cancelado) return
        setLugarCentro(res)
      })
      .catch(() => {})

    return () => {
      cancelado = true
    }
  }, [departamento, municipio])

  useEffect(() => {
    const mapa = mapaInstanciaRef.current
    if (!mapa || !lugarCentro) return
    mapa.flyTo([lugarCentro.lat, lugarCentro.lon], ZOOM_MUNICIPIO)
  }, [lugarCentro, listo])

  function estoyAqui() {
    setError(null)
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

  function quitarUbicacion() {
    onPuntoChange(null)
    setError(null)
  }

  return (
    <div className="card" style={{ display: "flex", flexDirection: "column", height: "100%", minHeight: 0 }}>
      <div style={{ fontWeight: 700 }}>
        Ubicación en el mapa
        {punto && (
          <span style={{ fontWeight: 400, fontFamily: "monospace" }}>
            : {punto.lat.toFixed(6)}, {punto.lon.toFixed(6)}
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
          style={{ height: "100%", minHeight: "200px", borderRadius: "8px", border: "1px solid var(--border)", background: "#ddd" }}
        />
      </div>

      <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap", justifyContent: "center", marginTop: "0.6rem", flex: "0 0 auto" }}>
        <button type="button" onClick={estoyAqui}>📍 Estoy aquí</button>
      </div>

      <p className="hint">Toca el mapa (o arrastra el pin) para señalar el punto exacto.</p>

      {error && <p className="hint" style={{ color: "var(--danger)" }}>{error}</p>}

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
