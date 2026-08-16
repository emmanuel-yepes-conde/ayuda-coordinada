import { spawn } from "node:child_process"
import { createServer } from "node:http"
import { mkdtemp, rm } from "node:fs/promises"
import { tmpdir } from "node:os"
import { join } from "node:path"

const mode = process.argv.includes("--red") ? "red" : "verify"
const webUrl = "http://127.0.0.1:4321/#centros"
const edgePath = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe"
const processes = []
let browserSocket
let requestId = 0
let centersFailuresRemaining = 0
let municipalityFailuresRemaining = 0

const fixtures = [
  {
    id: "centro-completo",
    nombre: "Red Solidaria Medellín",
    departamento: "Antioquia",
    municipio: "Medellín",
    contacto: "María Restrepo",
    telefono: "300 555 0101",
    dias_envio: "Lunes y jueves",
    destino: "Familias del Valle de Aburrá",
    imagen_url: "http://127.0.0.1:3001/missing-image.jpg",
    latitud: 6.2442,
    longitud: -75.5812,
  },
  {
    id: "centro-minimo",
    nombre: "Punto Comunitario Bello",
    departamento: "Antioquia",
    municipio: "Bello",
    contacto: "Equipo local",
    telefono: "300 555 0102",
    dias_envio: null,
    destino: null,
    imagen_url: null,
    latitud: null,
    longitud: null,
  },
  {
    id: "centro-bogota",
    nombre: "Red Vecinal Bogotá",
    departamento: "Cundinamarca",
    municipio: "Bogotá",
    contacto: "Coordinación local",
    telefono: "300 555 0103",
    dias_envio: null,
    destino: "Organizaciones barriales",
    imagen_url: null,
    latitud: 4.711,
    longitud: -74.0721,
  },
]

function json(response, status, value) {
  response.writeHead(status, {
    "Access-Control-Allow-Origin": "*",
    "Content-Type": "application/json; charset=utf-8",
  })
  response.end(JSON.stringify(value))
}

const api = createServer((request, response) => {
  const url = new URL(request.url, "http://127.0.0.1:3001")

  if (url.pathname === "/api/departamentos") {
    return json(response, 200, ["Antioquia", "Cundinamarca", "Amazonas"])
  }

  if (url.pathname === "/api/municipios") {
    if (municipalityFailuresRemaining > 0) {
      municipalityFailuresRemaining -= 1
      return json(response, 503, { error: "No se pudieron cargar los municipios" })
    }

    const values = {
      Antioquia: ["Bello", "Medellín"],
      Cundinamarca: ["Bogotá"],
      Amazonas: ["Leticia"],
    }
    return json(response, 200, values[url.searchParams.get("departamento")] || [])
  }

  if (url.pathname === "/api/centros") {
    if (centersFailuresRemaining > 0) {
      centersFailuresRemaining -= 1
      return json(response, 503, { error: "No se pudieron cargar los centros" })
    }

    const departamento = url.searchParams.get("departamento")
    const municipio = url.searchParams.get("municipio")
    const matches = fixtures.filter((center) =>
      (!departamento || center.departamento === departamento) &&
      (!municipio || center.municipio === municipio),
    )
    return setTimeout(() => json(response, 200, matches), 180)
  }

  json(response, 404, { error: "No encontrado" })
})

function wait(milliseconds) {
  return new Promise((resolve) => setTimeout(resolve, milliseconds))
}

async function waitForHttp(url, attempts = 80) {
  for (let attempt = 0; attempt < attempts; attempt += 1) {
    try {
      const response = await fetch(url)
      if (response.ok) return
    } catch {}
    await wait(100)
  }
  throw new Error(`Timed out waiting for ${url}`)
}

function connectCdp(url) {
  return new Promise((resolve, reject) => {
    const socket = new WebSocket(url)
    const pending = new Map()

    socket.addEventListener("open", () => {
      browserSocket = {
        close: () => socket.close(),
        send(method, params = {}) {
          const id = ++requestId
          socket.send(JSON.stringify({ id, method, params }))
          return new Promise((resolveRequest, rejectRequest) => {
            pending.set(id, { resolve: resolveRequest, reject: rejectRequest })
          })
        },
      }
      resolve(browserSocket)
    })
    socket.addEventListener("error", reject)
    socket.addEventListener("message", (event) => {
      const message = JSON.parse(event.data)
      if (!message.id || !pending.has(message.id)) return
      const { resolve: resolveRequest, reject: rejectRequest } = pending.get(message.id)
      pending.delete(message.id)
      if (message.error) rejectRequest(new Error(message.error.message))
      else resolveRequest(message.result)
    })
  })
}

async function evaluate(expression) {
  const result = await browserSocket.send("Runtime.evaluate", {
    expression,
    awaitPromise: true,
    returnByValue: true,
  })
  if (result.exceptionDetails) throw new Error(result.exceptionDetails.text)
  return result.result.value
}

async function waitForExpression(expression, label, attempts = 80) {
  for (let attempt = 0; attempt < attempts; attempt += 1) {
    if (await evaluate(expression)) return
    await wait(100)
  }
  throw new Error(`Timed out waiting for ${label}`)
}

async function setSelect(selector, value) {
  await evaluate(`(() => {
    const select = document.querySelector(${JSON.stringify(selector)});
    select.value = ${JSON.stringify(value)};
    select.dispatchEvent(new Event("change", { bubbles: true }));
  })()`)
}

async function pressTab() {
  await browserSocket.send("Input.dispatchKeyEvent", { type: "keyDown", key: "Tab", code: "Tab" })
  await browserSocket.send("Input.dispatchKeyEvent", { type: "keyUp", key: "Tab", code: "Tab" })
}

async function startRuntime() {
  await new Promise((resolve) => api.listen(3001, "127.0.0.1", resolve))

  const web = spawn(
    "corepack",
    ["pnpm", "--filter", "web", "dev", "--host", "127.0.0.1", "--port", "4321"],
    {
      cwd: process.cwd(),
      env: { ...process.env, PUBLIC_API_URL: "http://127.0.0.1:3001" },
      shell: true,
      stdio: ["ignore", "pipe", "pipe"],
    },
  )
  processes.push(web)
  await waitForHttp("http://127.0.0.1:4321/")

  const profile = await mkdtemp(join(tmpdir(), "discovery-cdp-"))
  const edge = spawn(edgePath, [
    "--headless=new",
    "--disable-gpu",
    "--no-first-run",
    "--remote-debugging-port=9222",
    `--user-data-dir=${profile}`,
    "about:blank",
  ], { stdio: "ignore" })
  processes.push(edge)
  await waitForHttp("http://127.0.0.1:9222/json/version")

  const page = await fetch("http://127.0.0.1:9222/json/new?about:blank", { method: "PUT" }).then((response) => response.json())
  await connectCdp(page.webSocketDebuggerUrl)
  await browserSocket.send("Page.enable")
  await browserSocket.send("Runtime.enable")
  await browserSocket.send("Emulation.setDeviceMetricsOverride", {
    width: 390,
    height: 844,
    deviceScaleFactor: 1,
    mobile: true,
  })
  await browserSocket.send("Page.navigate", { url: webUrl })
  await waitForExpression("document.readyState === 'complete'", "document load")
  await evaluate("document.querySelector('#centros').scrollIntoView()")
  await waitForExpression("document.querySelector('#depto-select') && !document.querySelector('#depto-select').disabled", "hydrated department control")
  await waitForExpression("document.querySelectorAll('.center-card, .necesidad').length > 0", "initial center results")

  return profile
}

async function observeCurrentFailures() {
  const initial = await evaluate(`(() => ({
    exposedContact: document.body.innerText.includes("María Restrepo") || document.body.innerText.includes("300 555 0101"),
    exposesCoordinates: Boolean(document.querySelector('a[href*="openstreetmap"]')),
    unsupportedAction: document.body.innerText.includes("Reportar necesidad"),
    statusCount: document.querySelectorAll('[role="status"]').length,
    alertCount: document.querySelectorAll('[role="alert"]').length,
  }))()`)

  await setSelect("#depto-select", "Antioquia")
  await waitForExpression("[...document.querySelectorAll('#municipio-select option')].some((option) => option.value === 'Medellín')", "Antioquia municipalities")
  await setSelect("#municipio-select", "Medellín")
  await waitForExpression("document.body.innerText.includes('Red Solidaria Medellín')", "Medellín result")
  centersFailuresRemaining = 1
  await setSelect("#depto-select", "Cundinamarca")
  const municipalityReset = await evaluate("document.querySelector('#municipio-select').value === ''")
  await waitForExpression("document.body.innerText.includes('No se pudieron cargar los centros')", "center request failure")
  const staleResultWithError = await evaluate("document.body.innerText.includes('Red Solidaria Medellín') && document.body.innerText.includes('No se pudieron cargar los centros')")

  const observations = {
    ...initial,
    staleResultWithError,
    municipalityReset,
  }
  console.log(JSON.stringify({ mode: "RED", observations }, null, 2))

  const failuresObserved = initial.exposedContact && initial.exposesCoordinates && initial.unsupportedAction && initial.statusCount === 0 && initial.alertCount === 0 && staleResultWithError
  if (!failuresObserved) throw new Error("The expected pre-change failures were not all reproduced")
  process.exitCode = 1
}

async function verifyDiscovery() {
  const initial = await evaluate(`(() => ({
    exposedPrivateData: ["María Restrepo", "300 555 0101", "6.2442", "-75.5812"].some((value) => document.body.innerText.includes(value)),
    forbiddenControls: ["Buscar", "Distancia", "Verificado", "Inventario", "Reportar necesidad"].filter((value) => document.body.innerText.includes(value)),
    unverifiedCount: [...document.querySelectorAll('.center-card')].filter((card) => card.innerText.includes("Centro no verificado")).length,
    approximateLocation: document.body.innerText.includes("Medellín, Antioquia"),
    optionalFieldLeak: document.querySelector('[data-center-id="centro-minimo"]')?.innerText.includes("null") || false,
    resultStateCount: document.querySelectorAll('[data-result-state]').length,
    announcement: document.querySelector('[role="status"]')?.innerText || "",
  }))()`)

  await evaluate("document.querySelector('#depto-select').focus()")
  await pressTab()
  const firstTab = await evaluate("document.activeElement.id")
  await pressTab()
  const secondTab = await evaluate("document.activeElement.matches('.center-card__action')")

  await waitForExpression("document.body.innerText.includes('Imagen no disponible')", "image fallback")

  await setSelect("#depto-select", "Antioquia")
  await waitForExpression("[...document.querySelectorAll('#municipio-select option')].some((option) => option.value === 'Medellín')", "Antioquia municipalities")
  await setSelect("#municipio-select", "Medellín")
  await waitForExpression("document.body.innerText.includes('Red Solidaria Medellín')", "Medellín result")

  municipalityFailuresRemaining = 1
  await setSelect("#depto-select", "Cundinamarca")
  const municipalityReset = await evaluate("document.querySelector('#municipio-select').value === ''")
  await waitForExpression(`document.querySelector('[data-geography-state="error"]')`, "municipality failure")
  await evaluate(`document.querySelector('[data-geography-state="error"] button').click()`)
  await waitForExpression("[...document.querySelectorAll('#municipio-select option')].some((option) => option.value === 'Bogotá')", "municipality retry")

  centersFailuresRemaining = 1
  await setSelect("#depto-select", "Antioquia")
  const loadingStateCount = await evaluate("document.querySelectorAll('[data-result-state]').length")
  await waitForExpression(`document.querySelector('[data-result-state="error"]')`, "exclusive error state")
  const error = await evaluate(`(() => ({
    stateCount: document.querySelectorAll('[data-result-state]').length,
    resultCards: document.querySelectorAll('.center-card').length,
    hasAlert: Boolean(document.querySelector('[data-result-state="error"][role="alert"]')),
    hasRetry: Boolean(document.querySelector('[data-result-state="error"] button')),
  }))()`)
  await evaluate(`document.querySelector('[data-result-state="error"] button').click()`)
  await waitForExpression("document.querySelectorAll('.center-card').length === 2", "center retry")

  await setSelect("#depto-select", "Amazonas")
  await waitForExpression(`document.querySelector('[data-result-state="empty"]')`, "empty state")
  const empty = await evaluate(`(() => ({
    stateCount: document.querySelectorAll('[data-result-state]').length,
    hasStatus: Boolean(document.querySelector('[data-result-state="empty"][role="status"]')),
    text: document.querySelector('[data-result-state="empty"]')?.innerText || "",
  }))()`)

  const checks = {
    noPrivateData: !initial.exposedPrivateData,
    noForbiddenControls: initial.forbiddenControls.length === 0,
    everyInitialCardUnverified: initial.unverifiedCount === 3,
    approximateLocation: initial.approximateLocation,
    absentOptionalFieldsSafe: !initial.optionalFieldLeak,
    resultsAnnounced: initial.announcement.includes("3 centros"),
    oneInitialResultState: initial.resultStateCount === 1,
    keyboardOrder: firstTab === "municipio-select" && secondTab,
    imageFallback: true,
    municipalityReset,
    municipalityRetry: true,
    loadingExclusive: loadingStateCount === 1,
    errorExclusiveAndActionable: error.stateCount === 1 && error.resultCards === 0 && error.hasAlert && error.hasRetry,
    centerRetry: true,
    emptyExclusiveAndAnnounced: empty.stateCount === 1 && empty.hasStatus && empty.text.includes("Amazonas"),
  }
  console.log(JSON.stringify({ mode: "VERIFY", checks, details: { initial, error, empty } }, null, 2))

  const failed = Object.entries(checks).filter(([, passed]) => !passed)
  if (failed.length) throw new Error(`Failed checks: ${failed.map(([name]) => name).join(", ")}`)
}

let profile
try {
  profile = await startRuntime()
  if (mode === "red") await observeCurrentFailures()
  else await verifyDiscovery()
} finally {
  browserSocket?.close()
  for (const child of processes.reverse()) child.kill("SIGTERM")
  await new Promise((resolve) => api.close(resolve))
  if (profile) await rm(profile, { recursive: true, force: true }).catch(() => {})
}
