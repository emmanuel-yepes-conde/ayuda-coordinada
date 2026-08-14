// Geocodificación con Nominatim (OpenStreetMap), gratis y sin API key.
const NOMINATIM_URL = "https://nominatim.openstreetmap.org/search"

// Devuelve el centro (lat/lon/label) del primer resultado para un lugar de
// Colombia. Se usa para centrar el mapa en el departamento o municipio elegido.
export async function buscarLugar(texto) {
  const params = new URLSearchParams({
    format: "json",
    limit: "1",
    countrycodes: "co",
    q: `${texto}, Colombia`,
  })

  const res = await fetch(`${NOMINATIM_URL}?${params.toString()}`, {
    headers: { Accept: "application/json" },
  })
  if (!res.ok) return null

  const results = await res.json()
  const r = results[0]
  if (!r) return null

  return {
    lat: parseFloat(r.lat),
    lon: parseFloat(r.lon),
    label: r.display_name.split(",").slice(0, 3).join(",").trim(),
  }
}

export function osmLinkUrl(lat, lon) {
  return `https://www.openstreetmap.org/?mlat=${lat}&mlon=${lon}#map=17/${lat}/${lon}`
}
