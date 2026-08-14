import { useEffect, useState } from "react"
import { getCentro, getInsumos, createInsumo } from "../lib/api.js"
import { osmLinkUrl } from "../lib/geocode.js"

const CATEGORIAS = [
  { valor: "alimentos", etiqueta: "Alimentos", emoji: "🥫" },
  { valor: "medicamentos", etiqueta: "Medicamentos", emoji: "💊" },
  { valor: "ropa", etiqueta: "Ropa", emoji: "👕" },
  { valor: "otros", etiqueta: "Otros", emoji: "🧰" },
]

const TIPOS_POR_CATEGORIA = {
  alimentos: ["libras", "kilos", "arrobas", "botellas", "pacas", "cajas"],
  medicamentos: ["cajas", "frascos", "rollos", "unidades"],
  ropa: ["bultos", "cajas", "unidades"],
  otros: ["unidades"],
}

const formInicial = { categoria: "alimentos", nombre: "", tipo: TIPOS_POR_CATEGORIA.alimentos[0], cantidad: "" }

export default function CentroDetalle() {
  const [centroId, setCentroId] = useState(null)
  const [centro, setCentro] = useState(null)
  const [insumos, setInsumos] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get("id")
    if (!id) {
      setLoading(false)
      setError("Falta el id del centro en la URL.")
      return
    }
    setCentroId(id)
  }, [])

  const [categoriaSeleccionada, setCategoriaSeleccionada] = useState(null)
  const [mostrarForm, setMostrarForm] = useState(false)
  const [form, setForm] = useState(formInicial)
  const [status, setStatus] = useState(null)

  function cargarInsumos() {
    return getInsumos(centroId).then(setInsumos)
  }

  useEffect(() => {
    if (!centroId) return
    setLoading(true)
    Promise.all([getCentro(centroId).then(setCentro), cargarInsumos()])
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false))
  }, [centroId])

  function update(field) {
    return (e) => setForm((f) => ({ ...f, [field]: e.target.value }))
  }

  function onCategoriaChange(e) {
    const categoria = e.target.value
    setForm((f) => ({ ...f, categoria, tipo: TIPOS_POR_CATEGORIA[categoria][0] }))
  }

  async function onSubmit(e) {
    e.preventDefault()
    setStatus("enviando")
    try {
      await createInsumo({ centro_id: centroId, ...form })
      await cargarInsumos()
      setForm(formInicial)
      setStatus("ok")
      setMostrarForm(false)
    } catch (err) {
      setStatus(err.message)
    }
  }

  if (loading) return <div className="skeleton" style={{ height: "8rem" }} />
  if (error) return <div className="alert error">{error}</div>
  if (!centro) return null

  const porCategoria = CATEGORIAS.map((c) => {
    const items = insumos.filter((i) => i.categoria === c.valor)
    const porTipo = TIPOS_POR_CATEGORIA[c.valor]
      .map((tipo) => ({
        tipo,
        cantidad: items.filter((i) => i.tipo === tipo).reduce((acc, i) => acc + Number(i.cantidad), 0),
      }))
      .filter((u) => u.cantidad > 0)
    return { ...c, porTipo, registros: items.length }
  })

  const filas = categoriaSeleccionada
    ? Object.values(
        insumos
          .filter((i) => i.categoria === categoriaSeleccionada)
          .reduce((acc, i) => {
            const clave = `${i.nombre}__${i.tipo}`
            if (!acc[clave]) acc[clave] = { nombre: i.nombre, tipo: i.tipo, cantidad: 0 }
            acc[clave].cantidad += Number(i.cantidad)
            return acc
          }, {})
      ).sort((a, b) => a.nombre.localeCompare(b.nombre))
    : []

  return (
    <div>
      <div className="card">
        {centro.imagen_url && (
          <img
            src={centro.imagen_url}
            alt={centro.nombre}
            style={{ width: "100%", maxHeight: "260px", objectFit: "cover", borderRadius: "8px", marginBottom: "0.8rem" }}
            onError={(e) => { e.target.style.display = "none" }}
          />
        )}
        <div className="item" style={{ fontSize: "1.2rem", fontWeight: 700 }}>{centro.nombre}</div>
        <div className="meta">
          {centro.municipio}, {centro.departamento}
          {centro.contacto ? ` · ${centro.contacto}` : ""}
          {centro.telefono ? ` · ${centro.telefono}` : ""}
        </div>
        {centro.dias_envio && <div className="meta">Envíos: {centro.dias_envio}</div>}
        {centro.destino && <div className="meta">Destino de la ayuda: {centro.destino}</div>}
        {centro.latitud && centro.longitud && (
          <div className="meta">
            <a href={osmLinkUrl(centro.latitud, centro.longitud)} target="_blank" rel="noreferrer">Ver ubicación en el mapa</a>
          </div>
        )}
      </div>

      <div className="section-header">
        <h2>Insumos disponibles</h2>
        <button type="button" onClick={() => setMostrarForm((v) => !v)}>
          {mostrarForm ? "Cancelar" : "+ Registrar insumo"}
        </button>
      </div>

      {mostrarForm && (
        <form className="card" onSubmit={onSubmit} style={{ marginBottom: "1rem" }}>
          <div className="grid-2">
            <div className="field">
              <label>Categoría *</label>
              <select required value={form.categoria} onChange={onCategoriaChange}>
                {CATEGORIAS.map((c) => (
                  <option key={c.valor} value={c.valor}>{c.emoji} {c.etiqueta}</option>
                ))}
              </select>
            </div>
            <div className="field">
              <label>Nombre *</label>
              <input required value={form.nombre} onChange={update("nombre")} placeholder="Ej: Arroz, Acetaminofén, Chaquetas" />
            </div>
          </div>

          <div className="grid-2">
            <div className="field">
              <label>Cantidad *</label>
              <input required type="number" min="0" value={form.cantidad} onChange={update("cantidad")} placeholder="Ej: 50" />
            </div>
            <div className="field">
              <label>Medida *</label>
              <select required value={form.tipo} onChange={update("tipo")}>
                {TIPOS_POR_CATEGORIA[form.categoria].map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>
          </div>

          <button type="submit" disabled={status === "enviando"}>
            {status === "enviando" ? "Registrando…" : "Registrar insumo"}
          </button>

          {status && status !== "ok" && status !== "enviando" && (
            <div className="alert error" style={{ marginTop: "1rem" }}>{status}</div>
          )}
        </form>
      )}

      <div className="insumos-grid">
        {porCategoria.map((c) => (
          <button
            type="button"
            key={c.valor}
            className={`insumo-card${categoriaSeleccionada === c.valor ? " seleccionado" : ""}`}
            onClick={() => setCategoriaSeleccionada((actual) => (actual === c.valor ? null : c.valor))}
          >
            <div className="tipo-nombre">{c.emoji} {c.etiqueta}</div>
            {c.porTipo.length > 0 ? (
              c.porTipo.map((u) => (
                <div className="cantidad" key={u.tipo}>{u.cantidad} <span>{u.tipo}</span></div>
              ))
            ) : (
              <div className="cantidad">0</div>
            )}
            <div className="registros">{c.registros} registro{c.registros === 1 ? "" : "s"}</div>
          </button>
        ))}
      </div>

      {categoriaSeleccionada && (
        <div className="card" style={{ padding: 0, overflow: "hidden" }}>
          {filas.length > 0 ? (
            <table className="insumos-table">
              <thead>
                <tr>
                  <th>Insumo</th>
                  <th>Medida</th>
                  <th>Cantidad</th>
                </tr>
              </thead>
              <tbody>
                {filas.map((f) => (
                  <tr key={`${f.nombre}__${f.tipo}`}>
                    <td>{f.nombre}</td>
                    <td>{f.tipo}</td>
                    <td>{f.cantidad}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div className="empty">Sin insumos registrados en esta categoría.</div>
          )}
        </div>
      )}

      {insumos.length === 0 && !mostrarForm && (
        <div className="empty">Aún no hay insumos registrados en este centro.</div>
      )}
    </div>
  )
}
