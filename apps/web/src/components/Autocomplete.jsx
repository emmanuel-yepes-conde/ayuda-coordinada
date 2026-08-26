import { useId, useMemo, useRef, useState } from "react"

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
  id,
  "aria-describedby": ariaDescribedBy,
}) {
  const [abierto, setAbierto] = useState(false)
  const [activo, setActivo] = useState(0)
  const ref = useRef(null)
  const generatedId = useId()
  const inputId = id || `autocomplete-${generatedId.replace(/:/g, "")}`
  const listboxId = `${inputId}-listbox`

  const coincidencias = useMemo(() => {
    if (!options.length) return []
    const q = normalizar(value)
    if (!q) return options
    return options.filter((o) => normalizar(o).includes(q))
  }, [value, options])

  const activoEnRango = Math.min(activo, Math.max(coincidencias.length - 1, 0))

  function optionId(opcion, index) {
    const slug = normalizar(String(opcion)).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")
    return `${listboxId}-option-${index}-${slug || "valor"}`
  }

  const activoId = abierto && coincidencias.length
    ? optionId(coincidencias[activoEnRango], activoEnRango)
    : undefined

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
        id={inputId}
        role="combobox"
        aria-autocomplete="list"
        aria-expanded={abierto && !disabled}
        aria-controls={listboxId}
        aria-activedescendant={activoId}
        aria-describedby={ariaDescribedBy}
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
        <ul id={listboxId} className="autocomplete-menu" role="listbox">
          {coincidencias.map((o, i) => (
            <li key={`${o}-${i}`} role="presentation">
              <button
                type="button"
                id={optionId(o, i)}
                role="option"
                aria-selected={o === value}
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
        <ul id={listboxId} className="autocomplete-menu" role="listbox">
          <li className="sin-resultados" role="presentation"><span role="status">Sin resultados</span></li>
        </ul>
      )}
    </div>
  )
}
