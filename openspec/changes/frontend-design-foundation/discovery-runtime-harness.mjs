import { spawn, spawnSync } from "node:child_process"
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
let delayedAntioquiaResponsesRemaining = 0
const apiRequests = []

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

  if (request.method === "OPTIONS") {
    response.writeHead(204, {
      "Access-Control-Allow-Headers": "Content-Type",
      "Access-Control-Allow-Methods": "GET, OPTIONS",
      "Access-Control-Allow-Origin": "*",
    })
    return response.end()
  }

  apiRequests.push({ method: request.method, path: url.pathname })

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
    const departamento = url.searchParams.get("departamento")
    if (departamento === "Antioquia" && delayedAntioquiaResponsesRemaining > 0) {
      delayedAntioquiaResponsesRemaining -= 1
      return setTimeout(() => json(response, 200, values[departamento]), 350)
    }
    return json(response, 200, values[departamento] || [])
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

async function waitForHttp(url, attempts = 300) {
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
  console.log("Controlled current-API server ready at http://127.0.0.1:3001")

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
  web.stdout.on("data", (chunk) => process.stdout.write(chunk))
  web.stderr.on("data", (chunk) => process.stderr.write(chunk))
  await waitForHttp("http://127.0.0.1:4321/")
  console.log("Corepack web development server ready at http://127.0.0.1:4321")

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
  const islandSelector = '#centros astro-island[client="visible"]'
  const discoverySelector = `${islandSelector} .discovery`
  await waitForExpression(`Boolean(document.querySelector('${islandSelector}[ssr]'))`, "server-rendered Discovery island")
  await waitForExpression(`Boolean(document.querySelector('${discoverySelector}'))`, "server-rendered Discovery content")
  await evaluate(`document.querySelector('${discoverySelector}').scrollIntoView({ behavior: "instant", block: "center" })`)
  await waitForExpression(`(() => { const rect = document.querySelector('${discoverySelector}').getBoundingClientRect(); return rect.top < innerHeight && rect.bottom > 0 })()`, "Discovery content viewport intersection")
  await waitForExpression(`!document.querySelector('${islandSelector}').hasAttribute("ssr")`, "client:visible Discovery hydration")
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
    forbiddenControls: [...document.querySelectorAll('.discovery-toolbar button, .discovery-toolbar a, .discovery-toolbar input, .discovery-toolbar select, .discovery-results button, .discovery-results a, .discovery-results input, .discovery-results select')]
      .map((control) => [control.innerText, control.getAttribute('aria-label'), control.getAttribute('placeholder')].filter(Boolean).join(' '))
      .filter((name) => /buscar|distancia|inventario|reportar|registrar|crear|editar|eliminar|verificar/i.test(name)),
    unverifiedCount: [...document.querySelectorAll('.center-card')].filter((card) => card.innerText.includes("Centro no verificado")).length,
    approximateLocation: document.body.innerText.includes("Medellín, Antioquia"),
    optionalCardText: [...document.querySelectorAll('.center-card')]
      .find((card) => card.querySelector('h3')?.textContent === "Punto Comunitario Bello")?.innerText || "",
    resultStateCount: document.querySelector('.discovery-results')?.children.length || 0,
    announcement: document.querySelector('.discovery-results [role="status"]')?.innerText || "",
  }))()`)

  await setSelect("#depto-select", "Antioquia")
  await waitForExpression("[...document.querySelectorAll('#municipio-select option')].some((option) => option.value === 'Medellín')", "Antioquia municipalities")
  await waitForExpression("document.querySelectorAll('.discovery-results .center-card').length === 2", "Antioquia center results")
  const discoveryInteractiveOrder = await evaluate(`(() => [...document.querySelectorAll('.discovery select:not([disabled]), .discovery button:not([disabled]), .discovery a[href]')]
    .filter((control) => control.getClientRects().length > 0)
    .map((control) => ({
      id: control.id,
      detailAction: control.matches('a[href^="/centros/detalle?id="]') && control.textContent.trim() === 'Ver centro',
    })))()`)
  await evaluate("document.querySelector('#depto-select').focus()")
  await pressTab()
  const firstTab = await evaluate("document.activeElement.id")
  await pressTab()
  const secondTab = await evaluate("document.activeElement.matches('a[href^=\"/centros/detalle?id=\"]') && document.activeElement.textContent.trim() === 'Ver centro'")

  await waitForExpression("document.body.innerText.includes('Imagen no disponible')", "image fallback")

  delayedAntioquiaResponsesRemaining = 1
  await setSelect("#depto-select", "Cundinamarca")
  await setSelect("#depto-select", "Antioquia")
  await wait(25)
  await setSelect("#depto-select", "Cundinamarca")
  const municipalityReset = await evaluate("document.querySelector('#municipio-select').value === ''")
  await waitForExpression("[...document.querySelectorAll('#municipio-select option')].some((option) => option.value === 'Bogotá')", "newer Cundinamarca municipalities")
  await wait(400)
  const staleMunicipalityBlocked = await evaluate(`(() => {
    const values = [...document.querySelectorAll('#municipio-select option')].map((option) => option.value);
    return values.includes('Bogotá') && !values.includes('Medellín');
  })()`)

  municipalityFailuresRemaining = 1
  await setSelect("#depto-select", "Antioquia")
  await waitForExpression(`Boolean([...document.querySelectorAll('[role="alert"]')].find((alert) => alert.innerText.includes('municipios')))`, "municipality failure")
  await evaluate(`([...document.querySelectorAll('[role="alert"]')].find((alert) => alert.innerText.includes('municipios'))?.querySelector('button')).click()`)
  await waitForExpression("[...document.querySelectorAll('#municipio-select option')].some((option) => option.value === 'Medellín')", "municipality retry")

  centersFailuresRemaining = 1
  await setSelect("#depto-select", "Cundinamarca")
  await waitForExpression("document.querySelector('.discovery-results').getAttribute('aria-busy') === 'true'", "loading state")
  const loading = await evaluate(`(() => ({
    ariaBusy: document.querySelector('.discovery-results').getAttribute('aria-busy') === 'true',
    loadingAnnounced: document.querySelector('.discovery-results > .results-state[role="status"]')?.innerText.includes('Cargando centros') || false,
    hasEmpty: Boolean(document.querySelector('.discovery-results > .results-state.empty')),
    hasError: Boolean(document.querySelector('.discovery-results > .results-state[role="alert"]')),
    hasResults: Boolean(document.querySelector('.discovery-results > .results-success')),
  }))()`)
  await waitForExpression(`Boolean(document.querySelector('.discovery-results [role="alert"]'))`, "exclusive error state")
  const error = await evaluate(`(() => ({
    stateCount: document.querySelector('.discovery-results').children.length,
    resultCards: document.querySelectorAll('.discovery-results .center-card').length,
    hasAlert: Boolean(document.querySelector('.discovery-results [role="alert"]')),
    hasRetry: [...document.querySelectorAll('.discovery-results button')].some((button) => button.textContent.trim() === 'Reintentar carga'),
  }))()`)
  await evaluate(`([...document.querySelectorAll('.discovery-results button')].find((button) => button.textContent.trim() === 'Reintentar carga')).click()`)
  await waitForExpression("document.querySelectorAll('.discovery-results .center-card').length === 1", "center retry")
  const centerRetryRecovered = await evaluate("document.body.innerText.includes('Red Vecinal Bogotá') && !document.querySelector('.discovery-results [role=\"alert\"]')")

  await setSelect("#depto-select", "Amazonas")
  await waitForExpression(`document.querySelector('.discovery-results [role="status"]')?.innerText.includes('Amazonas')`, "empty state")
  const empty = await evaluate(`(() => ({
    stateCount: document.querySelector('.discovery-results').children.length,
    hasStatus: Boolean(document.querySelector('.discovery-results [role="status"]')),
    hasAlert: Boolean(document.querySelector('.discovery-results [role="alert"]')),
    resultCards: document.querySelectorAll('.discovery-results .center-card').length,
    text: document.querySelector('.discovery-results [role="status"]')?.innerText || "",
  }))()`)

  const requestContract = {
    methods: [...new Set(apiRequests.map((request) => request.method))],
    paths: [...new Set(apiRequests.map((request) => request.path))],
  }

  const checks = {
    currentReadApisOnly: requestContract.methods.length === 1 && requestContract.methods[0] === "GET" &&
      ["/api/departamentos", "/api/municipios", "/api/centros"].every((path) => requestContract.paths.includes(path)) &&
      requestContract.paths.every((path) => ["/api/departamentos", "/api/municipios", "/api/centros", "/missing-image.jpg"].includes(path)),
    noPrivateData: !initial.exposedPrivateData,
    noForbiddenControls: initial.forbiddenControls.length === 0,
    everyInitialCardUnverified: initial.unverifiedCount === 3,
    approximateLocation: initial.approximateLocation,
    absentOptionalFieldsSafe: initial.optionalCardText.includes("Punto Comunitario Bello") &&
      !/null|undefined|Recepción:|Destino informado:/.test(initial.optionalCardText),
    resultsAnnounced: initial.announcement.includes("3 centros"),
    oneInitialResultState: initial.resultStateCount === 1,
    keyboardOrder: discoveryInteractiveOrder[0]?.id === "depto-select" &&
      discoveryInteractiveOrder[1]?.id === "municipio-select" &&
      discoveryInteractiveOrder.slice(2).length > 0 &&
      discoveryInteractiveOrder.slice(2).every((control) => control.detailAction) &&
      firstTab === "municipio-select" && secondTab,
    imageFallback: true,
    municipalityReset,
    staleMunicipalityResponseBlocked: staleMunicipalityBlocked,
    municipalityRetry: true,
    loadingExclusiveAndAnnounced: loading.ariaBusy && loading.loadingAnnounced && !loading.hasEmpty && !loading.hasError && !loading.hasResults,
    errorExclusiveAndActionable: error.stateCount === 1 && error.resultCards === 0 && error.hasAlert && error.hasRetry,
    centerRetry: centerRetryRecovered,
    emptyExclusiveAndAnnounced: empty.stateCount === 1 && empty.hasStatus && !empty.hasAlert && empty.resultCards === 0 && empty.text.includes("Amazonas"),
  }
  console.log(JSON.stringify({ mode: "VERIFY", checks, details: { initial, discoveryInteractiveOrder, loading, error, empty, requestContract } }, null, 2))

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
  for (const child of processes.reverse()) {
    if (process.platform === "win32" && child.pid) {
      spawnSync("taskkill", ["/PID", String(child.pid), "/T", "/F"], { stdio: "ignore" })
    } else {
      child.kill("SIGTERM")
    }
  }
  await new Promise((resolve) => api.close(resolve))
  if (profile) await rm(profile, { recursive: true, force: true }).catch(() => {})
}
