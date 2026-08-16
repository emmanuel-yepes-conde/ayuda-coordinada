import { spawn, spawnSync } from "node:child_process"
import { createServer } from "node:http"
import { mkdtemp, rm } from "node:fs/promises"
import { tmpdir } from "node:os"
import { join } from "node:path"

const mode = process.argv.includes("--red") ? "red" : "verify"
const webOrigin = "http://127.0.0.1:4321"
const apiOrigin = "http://127.0.0.1:3001"
const edgePath = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe"
const processes = []
const apiRequests = []
let browserSocket
let requestId = 0

const center = {
  id: "centro-seguro",
  nombre: "Red Solidaria Medellín",
  departamento: "Antioquia",
  municipio: "Medellín",
  contacto: "María Restrepo",
  telefono: "300 555 0101",
  dias_envio: "Lunes y jueves",
  destino: "Familias del Valle de Aburrá",
  imagen_url: `${apiOrigin}/missing-image.jpg`,
  latitud: 6.2442,
  longitud: -75.5812,
}

function json(response, status, value) {
  response.writeHead(status, {
    "Access-Control-Allow-Origin": "*",
    "Content-Type": "application/json; charset=utf-8",
  })
  response.end(JSON.stringify(value))
}

const api = createServer((request, response) => {
  const url = new URL(request.url, apiOrigin)

  if (request.method === "OPTIONS") {
    response.writeHead(204, {
      "Access-Control-Allow-Headers": "Content-Type",
      "Access-Control-Allow-Methods": "GET, OPTIONS",
      "Access-Control-Allow-Origin": "*",
    })
    return response.end()
  }

  apiRequests.push({ method: request.method, path: url.pathname })

  if (url.pathname === "/api/centros/centro-seguro") {
    return setTimeout(() => json(response, 200, center), 120)
  }
  if (url.pathname === "/api/centros/centro-minimo") {
    return json(response, 200, {
      id: "centro-minimo",
      nombre: "Punto Comunitario Bello",
      departamento: "Antioquia",
      municipio: "Bello",
      contacto: null,
      telefono: null,
      dias_envio: null,
      destino: null,
      imagen_url: null,
      latitud: null,
      longitud: null,
    })
  }
  if (url.pathname === "/api/centros/centro-desconocido") {
    return json(response, 404, { error: "No encontramos ese centro." })
  }
  if (url.pathname === "/api/centros/centro-fallido") {
    return json(response, 503, { error: "El servicio de centros no está disponible." })
  }
  if (url.pathname === "/api/insumos") {
    return json(response, 200, [])
  }

  return json(response, 404, { error: "No encontrado" })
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

async function waitForExpression(expression, label, attempts = 100) {
  for (let attempt = 0; attempt < attempts; attempt += 1) {
    if (await evaluate(expression)) return
    await wait(100)
  }
  throw new Error(`Timed out waiting for ${label}`)
}

async function navigate(path, readyExpression, label) {
  await browserSocket.send("Page.navigate", { url: `${webOrigin}${path}` })
  await waitForExpression("document.readyState === 'complete'", `${label} document load`)
  await waitForExpression(readyExpression, label)
}

async function startRuntime() {
  await new Promise((resolve) => api.listen(3001, "127.0.0.1", resolve))
  console.log(`Controlled current-API server ready at ${apiOrigin}`)

  const web = spawn(
    "corepack",
    ["pnpm", "--filter", "web", "dev", "--host", "127.0.0.1", "--port", "4321"],
    {
      cwd: process.cwd(),
      env: { ...process.env, PUBLIC_API_URL: apiOrigin },
      shell: true,
      stdio: ["ignore", "pipe", "pipe"],
    },
  )
  processes.push(web)
  web.stdout.on("data", (chunk) => process.stdout.write(chunk))
  web.stderr.on("data", (chunk) => process.stderr.write(chunk))
  await waitForHttp(`${webOrigin}/centros/detalle?id=centro-seguro`)
  console.log(`Corepack web development server ready at ${webOrigin}`)

  const profile = await mkdtemp(join(tmpdir(), "detail-cdp-"))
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

  return profile
}

async function observeCurrentFailures() {
  await navigate(
    "/centros/detalle?id=centro-seguro",
    "document.body.innerText.includes('Red Solidaria Medellín')",
    "existing center detail",
  )

  const observations = await evaluate(`(() => ({
    exposedContact: document.body.innerText.includes("María Restrepo") && document.body.innerText.includes("300 555 0101"),
    exposesCoordinates: Boolean(document.querySelector('a[href*="openstreetmap"]')),
    inventoryRead: document.body.innerText.includes("Insumos disponibles"),
    mutationAction: document.body.innerText.includes("Registrar insumo"),
    unverifiedLabel: document.body.innerText.includes("Centro no verificado"),
    revealControl: [...document.querySelectorAll('button')].some((button) => /mostrar contacto/i.test(button.textContent)),
  }))()`)

  console.log(JSON.stringify({ mode: "RED", observations }, null, 2))
  const failuresObserved = observations.exposedContact && observations.exposesCoordinates &&
    observations.inventoryRead && observations.mutationAction && !observations.unverifiedLabel && !observations.revealControl
  if (!failuresObserved) throw new Error("The expected pre-change detail failures were not all reproduced")
  process.exitCode = 1
}

async function getUnavailableState(path, label) {
  await navigate(
    path,
    "Boolean(document.querySelector('.detail-state[role=\"alert\"]'))",
    label,
  )
  return evaluate(`(() => ({
    text: document.querySelector('.detail-state[role="alert"]')?.innerText || "",
    discoveryReturn: Boolean(document.querySelector('a[href="/#centros"]')),
    privateData: ["María Restrepo", "300 555 0101", "6.2442", "-75.5812"].some((value) => document.body.innerText.includes(value)),
  }))()`)
}

async function verifyDetail() {
  const requestCountBeforeMissing = apiRequests.length
  const missing = await getUnavailableState("/centros/detalle", "missing identifier state")
  const missingMadeNoApiRequest = apiRequests.length === requestCountBeforeMissing
  const unknown = await getUnavailableState("/centros/detalle?id=centro-desconocido", "unknown center state")
  const failed = await getUnavailableState("/centros/detalle?id=centro-fallido", "failed center state")

  await navigate(
    "/centros/detalle?id=centro-seguro",
    "Boolean(document.querySelector('.center-detail'))",
    "safe center detail",
  )
  await waitForExpression("document.body.innerText.includes('Imagen no disponible')", "detail image fallback")

  const hidden = await evaluate(`(() => ({
    text: document.querySelector('.center-detail')?.innerText || "",
    privateData: ["María Restrepo", "300 555 0101", "6.2442", "-75.5812"].some((value) => document.body.innerText.includes(value)),
    mapLink: Boolean(document.querySelector('a[href*="openstreetmap"]')),
    mutationOrNeeds: /insumos disponibles|registrar insumo|reportar necesidad|crear|editar|eliminar/i.test(document.querySelector('.center-detail')?.innerText || ""),
    revealButton: [...document.querySelectorAll('.center-detail button')].find((button) => button.textContent.trim() === "Mostrar contacto")?.textContent || "",
    overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
  }))()`)

  await evaluate(`([...document.querySelectorAll('.center-detail button')].find((button) => button.textContent.trim() === "Mostrar contacto")).click()`)
  await waitForExpression("Boolean(document.querySelector('.contact-details'))", "revealed contact")
  const revealed = await evaluate(`(() => ({
    text: document.querySelector('.contact-details')?.innerText || "",
    activeElement: document.activeElement.className,
    coordinatesVisible: ["6.2442", "-75.5812"].some((value) => document.body.innerText.includes(value)),
    buttonText: [...document.querySelectorAll('.center-detail button')].find((button) => /ocultar contacto/i.test(button.textContent))?.textContent || "",
  }))()`)

  await evaluate(`([...document.querySelectorAll('.center-detail button')].find((button) => button.textContent.trim() === "Ocultar contacto")).click()`)
  await waitForExpression("!document.querySelector('.contact-details')", "hidden contact after toggle")
  const hiddenAgain = await evaluate(`(() => ({
    privateData: ["María Restrepo", "300 555 0101"].some((value) => document.body.innerText.includes(value)),
    buttonFocused: document.activeElement?.textContent?.trim() === "Mostrar contacto",
  }))()`)

  await navigate(
    "/centros/detalle?id=centro-minimo",
    "Boolean(document.querySelector('.center-detail'))",
    "minimum optional-field detail",
  )
  const minimum = await evaluate(`(() => ({
    text: document.querySelector('.center-detail')?.innerText || "",
    revealControl: [...document.querySelectorAll('.center-detail button')].some((button) => /contacto/i.test(button.textContent)),
  }))()`)

  await browserSocket.send("Emulation.setDeviceMetricsOverride", {
    width: 320,
    height: 740,
    deviceScaleFactor: 1,
    mobile: true,
  })
  await wait(100)
  const narrowOverflow = await evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth")

  const requestContract = {
    methods: [...new Set(apiRequests.map((request) => request.method))],
    paths: [...new Set(apiRequests.map((request) => request.path))],
  }
  const forbiddenPaths = requestContract.paths.filter((path) =>
    !path.startsWith("/api/centros/") && path !== "/missing-image.jpg",
  )

  const checks = {
    missingIdentifierExplained: /identificador|dirección/i.test(missing.text),
    missingIdentifierSkipsApi: missingMadeNoApiRequest,
    unknownCenterExplained: /no encontramos/i.test(unknown.text),
    failedRequestExplained: /no está disponible/i.test(failed.text),
    unavailableStatesReturnToDiscovery: [missing, unknown, failed].every((state) => state.discoveryReturn && !state.privateData),
    currentDetailReadOnlyApi: requestContract.methods.length === 1 && requestContract.methods[0] === "GET" && forbiddenPaths.length === 0,
    supportedDataAndUnverifiedLabel: hidden.text.includes("Red Solidaria Medellín") && hidden.text.includes("Medellín, Antioquia") &&
      hidden.text.includes("Lunes y jueves") && hidden.text.includes("Familias del Valle de Aburrá") && hidden.text.includes("Centro no verificado"),
    contactAndCoordinatesInitiallyHidden: !hidden.privateData && !hidden.mapLink,
    mutationAndNeedsPathsAbsent: !hidden.mutationOrNeeds,
    explicitRevealControl: hidden.revealButton === "Mostrar contacto",
    revealNameAndPhoneOnly: revealed.text.includes("María Restrepo") && revealed.text.includes("300 555 0101") && !revealed.coordinatesVisible,
    revealExplainsPresentationBoundary: /visible en esta pantalla|no es un control de acceso/i.test(revealed.text),
    revealFocusManaged: revealed.activeElement.includes("contact-details"),
    hideRestoresPrivacyAndFocus: !hiddenAgain.privateData && hiddenAgain.buttonFocused,
    imageFailureHasTextFallback: true,
    absentOptionalFieldsSafe: minimum.text.includes("Punto Comunitario Bello") && !/null|undefined|Recepción:|Destino informado:/.test(minimum.text) && !minimum.revealControl,
    discoveryReturnAlwaysAvailable: Boolean(await evaluate("document.querySelector('a[href=\"/#centros\"]')")),
    noHorizontalPageOverflow: hidden.overflow === 0 && narrowOverflow === 0,
  }

  console.log(JSON.stringify({
    mode: "VERIFY",
    checks,
    details: { missing, unknown, failed, hidden, revealed, hiddenAgain, minimum, requestContract, forbiddenPaths, narrowOverflow },
  }, null, 2))

  const failedChecks = Object.entries(checks).filter(([, passed]) => !passed)
  if (failedChecks.length) throw new Error(`Failed checks: ${failedChecks.map(([name]) => name).join(", ")}`)
}

let profile
try {
  profile = await startRuntime()
  if (mode === "red") await observeCurrentFailures()
  else await verifyDetail()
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
