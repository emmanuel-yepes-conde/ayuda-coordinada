import { useMemo, useRef, useState } from "react"

// Compara ignorando mayúsculas y tildes, para que "Med" encuentre "Medellín".
function normalizar(s) {
  return s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")
}

export default function Autocomplete({
  value,
  onChange,
  options = [],
  placeholder,
  disabled,
  required,
}) {
  const [abierto, setAbierto] = useState(false)
  const [activo, setActivo] = useState(0)
  const ref = useRef(null)

  const coincidencias = useMemo(() => {
    if (!options.length) return []
    const q = normalizar(value)
    if (!q) return options
    return options.filter((o) => normalizar(o).includes(q))
  }, [value, options])

  const activoEnRango = Math.min(activo, Math.max(coincidencias.length - 1, 0))

  function seleccionar(opcion) {
    onChange(opcion)
    setAbierto(false)
  }

  function onKeyDown(e) {
    if (e.key === "ArrowDown") {
      e.preventDefault()
      if (!coincidencias.length) return
      if (!abierto) {
        setActivo(0)
        setAbierto(true)
      } else {
        setActivo((i) => (i + 1) % coincidencias.length)
      }
    } else if (e.key === "ArrowUp") {
      e.preventDefault()
      if (!coincidencias.length) return
      if (!abierto) {
        setActivo(coincidencias.length - 1)
        setAbierto(true)
      } else {
        setActivo((i) => (i - 1 + coincidencias.length) % coincidencias.length)
      }
    } else if (e.key === "Enter") {
      if (abierto && coincidencias[activoEnRango]) {
        e.preventDefault()
        seleccionar(coincidencias[activoEnRango])
      }
    } else if (e.key === "Escape") {
      setAbierto(false)
    }
  }

  return (
    <div className="autocomplete" ref={ref}>
      <input
        value={value}
        onChange={(e) => {
          onChange(e.target.value)
          setAbierto(true)
        }}
        onKeyDown={onKeyDown}
        onFocus={() => {
          if (options.length && !disabled) setAbierto(true)
        }}
        onBlur={() => setTimeout(() => setAbierto(false), 120)}
        placeholder={placeholder}
        disabled={disabled}
        required={required}
        autoComplete="off"
      />

      {abierto && !disabled && coincidencias.length > 0 && (
        <ul className="autocomplete-menu">
          {coincidencias.map((o, i) => (
            <li key={o}>
              <button
                type="button"
                className={i === activoEnRango ? "activo" : ""}
                onMouseDown={(e) => e.preventDefault()}
                onMouseEnter={() => setActivo(i)}
                onClick={() => seleccionar(o)}
              >
                {o}
              </button>
            </li>
          ))}
        </ul>
      )}

      {abierto && !disabled && coincidencias.length === 0 && (
        <ul className="autocomplete-menu">
          <li className="sin-resultados">Sin resultados</li>
        </ul>
      )}
    </div>
  )
}
