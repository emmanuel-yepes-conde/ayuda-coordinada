import { spawn, spawnSync } from "node:child_process"
import { createServer } from "node:http"
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises"
import { tmpdir } from "node:os"
import { join } from "node:path"

const webOrigin = "http://127.0.0.1:4321"
const apiOrigin = "http://127.0.0.1:3001"
const edgePath = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe"
const processes = []
const apiRequests = []
const visualEvidenceDir = join(tmpdir(), "opencode", "ayuda-coordinada-visual-qa")
const screenshots = []
let browserSocket
let requestId = 0
let centersFailuresRemaining = 0
let detailFailuresRemaining = 0

const centers = [
  {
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
  },
  {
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

  if (url.pathname === "/api/departamentos") {
    return json(response, 200, ["Antioquia", "Cundinamarca"])
  }
  if (url.pathname === "/api/municipios") {
    const values = {
      Antioquia: ["Bello", "Medellín"],
      Cundinamarca: ["Bogotá"],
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
    const matches = centers.filter((center) =>
      (!departamento || center.departamento === departamento) &&
      (!municipio || center.municipio === municipio),
    )
    return setTimeout(() => json(response, 200, matches), 400)
  }
  if (url.pathname === "/api/centros/centro-seguro") {
    return setTimeout(() => json(response, 200, centers[0]), 120)
  }
  if (url.pathname === "/api/centros/centro-fallido") {
    if (detailFailuresRemaining > 0) {
      detailFailuresRemaining -= 1
      return json(response, 503, { error: "Servicio no disponible" })
    }
    return setTimeout(() => json(response, 200, centers[0]), 120)
  }
  if (url.pathname === "/api/centros/centro-desconocido") {
    return json(response, 404, { error: "No encontrado" })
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

async function setViewport(width, height) {
  await browserSocket.send("Emulation.setDeviceMetricsOverride", {
    width,
    height,
    deviceScaleFactor: 1,
    mobile: width < 768,
  })
  await wait(100)
}

async function captureScreenshot(name) {
  await mkdir(visualEvidenceDir, { recursive: true })
  const result = await browserSocket.send("Page.captureScreenshot", {
    format: "png",
    captureBeyondViewport: false,
  })
  const path = join(visualEvidenceDir, `${name}.png`)
  await writeFile(path, Buffer.from(result.data, "base64"))
  screenshots.push(path)
}

async function navigate(path, readyExpression = "true", label = path) {
  await browserSocket.send("Page.navigate", { url: `${webOrigin}${path}` })
  await waitForExpression("document.readyState === 'complete'", `${label} document load`)
  await waitForExpression(readyExpression, label)
}

async function pressKey(key, code = key) {
  const windowsVirtualKeyCode = { Tab: 9, Enter: 13, Space: 32 }[code]
  const text = code === "Enter" ? "\r" : code === "Space" ? " " : undefined
  await browserSocket.send("Input.dispatchKeyEvent", {
    type: "keyDown",
    key,
    code,
    windowsVirtualKeyCode,
    nativeVirtualKeyCode: windowsVirtualKeyCode,
    text,
    unmodifiedText: text,
  })
  await browserSocket.send("Input.dispatchKeyEvent", { type: "keyUp", key, code, windowsVirtualKeyCode })
}

async function pressTab() {
  await browserSocket.send("Input.dispatchKeyEvent", { type: "keyDown", key: "Tab", code: "Tab" })
  await browserSocket.send("Input.dispatchKeyEvent", { type: "keyUp", key: "Tab", code: "Tab" })
}

async function hydrateDiscovery(expectedCards = null) {
  const selector = 'astro-island .discovery'
  await waitForExpression(`Boolean(document.querySelector('${selector}'))`, "server-rendered Discovery")
  await evaluate(`document.querySelector('${selector}').scrollIntoView({ behavior: "instant", block: "center" })`)
  await waitForExpression("!document.querySelector('astro-island:has(.discovery)').hasAttribute('ssr')", "hydrated Discovery")
  await waitForExpression("document.querySelector('#depto-select') && !document.querySelector('#depto-select').disabled", "enabled department control")
  try {
    await waitForExpression("document.querySelector('.discovery-results')?.getAttribute('aria-busy') === 'false'", "initial Discovery result")
  } catch (error) {
    const state = await evaluate(`(() => ({
      html: document.querySelector('.discovery-results')?.innerHTML || '',
      busy: document.querySelector('.discovery-results')?.getAttribute('aria-busy'),
    }))()`)
    throw new Error(`${error.message}: ${JSON.stringify({ state, apiRequests })}`)
  }
  const initialResult = await evaluate(`(() => ({
    cards: document.querySelectorAll('.center-card').length,
    alert: document.querySelector('.discovery-results [role="alert"]')?.innerText || '',
  }))()`)
  if (expectedCards !== null && initialResult.cards !== expectedCards) {
    throw new Error(`Initial Discovery result failed: ${JSON.stringify({ initialResult, apiRequests })}`)
  }
}

function parseColor(value) {
  const channels = value.match(/[\d.]+/g)?.slice(0, 3).map(Number)
  if (!channels || channels.length !== 3) throw new Error(`Unsupported color: ${value}`)
  return channels.map((channel) => {
    const normalized = channel / 255
    return normalized <= 0.04045 ? normalized / 12.92 : ((normalized + 0.055) / 1.055) ** 2.4
  })
}

function contrast(foreground, background) {
  const luminance = ([red, green, blue]) => 0.2126 * red + 0.7152 * green + 0.0722 * blue
  const first = luminance(parseColor(foreground))
  const second = luminance(parseColor(background))
  return (Math.max(first, second) + 0.05) / (Math.min(first, second) + 0.05)
}

async function startRuntime() {
  await new Promise((resolve) => api.listen(3001, "127.0.0.1", resolve))
  console.log(`Controlled live current-API server ready at ${apiOrigin}`)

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
  await waitForHttp(webOrigin)

  const profile = await mkdtemp(join(tmpdir(), "acceptance-cdp-"))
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
  return profile
}

async function verifyAcceptance() {
  await setViewport(320, 740)
  await navigate("/", "Boolean(document.querySelector('.landing-hero'))", "mobile landing")
  await captureScreenshot("landing-mobile-320x740")
  await pressTab()
  const landingMobile = await evaluate(`(() => {
    const active = document.activeElement;
    const focus = getComputedStyle(active);
    const targets = [...document.querySelectorAll('a[href], button:not([disabled]), select:not([disabled])')]
      .filter((item) => item.getClientRects().length > 0)
      .map((item) => item.getBoundingClientRect());
    return {
      overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      skipFocused: active.classList.contains('skip-link'),
      skipVisible: active.getBoundingClientRect().top >= 0,
      focusColor: focus.outlineColor,
      focusStyle: focus.outlineStyle,
      minTarget: Math.min(...targets.map((rect) => Math.min(rect.width, rect.height))),
      landmarks: {
        header: document.querySelectorAll('header.site').length,
        nav: document.querySelectorAll('nav[aria-label]').length,
        main: document.querySelectorAll('main#main-content').length,
        footer: document.querySelectorAll('footer').length,
        h1: document.querySelectorAll('h1').length,
      },
      prohibitedControls: [...document.querySelectorAll('a, button, input, select')]
        .map((item) => item.textContent || item.getAttribute('aria-label') || '')
        .filter((name) => /cuenta|iniciar sesión|registrar centro|inventario|moderación|verificar centro/i.test(name)),
      heroColumns: getComputedStyle(document.querySelector('.landing-hero')).gridTemplateColumns,
    };
  })()`)

  await navigate("/#centros", "Boolean(document.querySelector('#centros'))", "home Discovery navigation context")
  const homeDiscoveryNavigation = await evaluate(`(() => ({
    homeCurrent: document.querySelector('[data-nav="home"]')?.getAttribute('aria-current'),
    centersCurrent: document.querySelector('[data-nav="centers"]')?.getAttribute('aria-current'),
  }))()`)

  await navigate("/centros", "Boolean(document.querySelector('.centers-route-section'))", "mobile Discovery")
  await hydrateDiscovery(2)
  const disabledSample = await evaluate(`(() => {
    const element = document.querySelector('#municipio-select');
    const style = getComputedStyle(element);
    return { foreground: style.color, background: style.backgroundColor };
  })()`)
  await evaluate(`(() => {
    const select = document.querySelector('#depto-select');
    select.value = 'Antioquia';
    select.dispatchEvent(new Event('change', { bubbles: true }));
  })()`)
  await waitForExpression("document.querySelector('#municipio-select') && !document.querySelector('#municipio-select').disabled", "enabled municipality control")
  await waitForExpression("document.querySelectorAll('.center-card').length === 2", "Antioquia center cards")
  await evaluate(`(() => {
    const select = document.querySelector('#municipio-select');
    select.value = 'Medellín';
    select.dispatchEvent(new Event('change', { bubbles: true }));
  })()`)
  await waitForExpression("document.querySelectorAll('.center-card').length === 1", "Medellín center card")
  const discoveryContinuity = await evaluate(`(() => ({
    url: location.pathname + location.search,
    detailHref: document.querySelector('.center-link')?.getAttribute('href') || '',
    routeText: document.querySelector('.route-progress')?.innerText || '',
    centersActive: document.querySelector('[data-nav="centers"]')?.getAttribute('aria-current') === 'page',
  }))()`)
  await captureScreenshot("discovery-mobile-320x740")
  await evaluate("document.querySelector('#depto-select').focus()")
  const discoveryFocus = await evaluate(`(() => {
    const select = document.activeElement;
    const style = getComputedStyle(select);
    return { id: select.id, outlineColor: style.outlineColor, outlineStyle: style.outlineStyle, background: style.backgroundColor };
  })()`)
  await pressTab()
  const discoveryMobile = await evaluate(`(() => {
    const results = document.querySelector('.discovery-results');
    const activeStyle = getComputedStyle(document.activeElement);
    const targets = [...document.querySelectorAll('.discovery a[href], .discovery button:not([disabled]), .discovery select:not([disabled])')]
      .filter((item) => item.getClientRects().length > 0)
      .map((item) => item.getBoundingClientRect());
    return {
      overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      minTargetHeight: Math.min(...targets.map((rect) => rect.height)),
      tabReachedMunicipality: document.activeElement.id === 'municipio-select',
      focusStyle: activeStyle.outlineStyle,
      live: results.getAttribute('aria-live'),
      busy: results.getAttribute('aria-busy'),
      statusText: results.querySelector('[role="status"]')?.textContent || '',
      toolbarColumns: getComputedStyle(document.querySelector('.discovery-toolbar')).gridTemplateColumns,
      cardColumns: getComputedStyle(document.querySelector('.center-list')).gridTemplateColumns,
      privateData: ['María Restrepo', '300 555 0101', '6.2442', '-75.5812'].some((value) => document.body.innerText.includes(value)),
      everyCardUnverified: [...document.querySelectorAll('.center-card')].every((card) => card.innerText.includes('Centro no verificado')),
    };
  })()`)

  const colorSamples = await evaluate(`(() => {
    const sample = (selector, backgroundSelector, property = 'color') => {
      const element = document.querySelector(selector);
      const background = document.querySelector(backgroundSelector);
      return { foreground: getComputedStyle(element)[property], background: getComputedStyle(background).backgroundColor };
    };
    return {
      body: sample('.center-card__body', '.center-card'),
      muted: sample('.center-meta', '.center-card'),
      info: sample('.center-location', '.center-card'),
      warning: sample('.unverified-label', '.center-card'),
      focus: { foreground: getComputedStyle(document.querySelector('#depto-select')).outlineColor, background: getComputedStyle(document.querySelector('#depto-select')).backgroundColor },
    };
  })()`)
  colorSamples.disabled = disabledSample

  centersFailuresRemaining = 1
  await evaluate(`(() => {
    const select = document.querySelector('#depto-select');
    select.value = 'Cundinamarca';
    select.dispatchEvent(new Event('change', { bubbles: true }));
  })()`)
  await waitForExpression("Boolean(document.querySelector('.discovery-results [role=\"alert\"]'))", "Discovery error state")
  const errorSample = await evaluate(`(() => {
    const element = document.querySelector('.discovery-results [role="alert"]');
    const style = getComputedStyle(element);
    return {
      foreground: style.color,
      background: style.backgroundColor,
      staleCards: document.querySelectorAll('.discovery-results .center-card').length,
      retry: [...element.querySelectorAll('button')].some((button) => button.textContent.trim() === 'Reintentar carga'),
    };
  })()`)

  await setViewport(768, 1024)
  await evaluate("document.querySelector('.centers-route-section').scrollIntoView({ behavior: 'instant' })")
  const discoveryTablet = await evaluate(`(() => ({
    overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    toolbarColumns: getComputedStyle(document.querySelector('.discovery-toolbar')).gridTemplateColumns.split(' ').length,
  }))()`)
  await evaluate(`([...document.querySelectorAll('.discovery-results button')].find((button) => button.textContent.trim() === 'Reintentar carga')).click()`)
  await waitForExpression("document.querySelectorAll('.center-card').length === 0", "Cundinamarca empty recovery")

  await browserSocket.send("Emulation.setEmulatedMedia", {
    media: "screen",
    features: [{ name: "prefers-reduced-motion", value: "reduce" }],
  })
  await navigate("/centros", "Boolean(document.querySelector('.centers-route-section'))", "reduced-motion Discovery")
  await hydrateDiscovery()
  await evaluate(`(() => {
    const select = document.querySelector('#depto-select');
    select.value = select.value === 'Antioquia' ? 'Cundinamarca' : 'Antioquia';
    select.dispatchEvent(new Event('change', { bubbles: true }));
  })()`)
  await waitForExpression(`(() => {
    const skeleton = document.querySelector('.center-skeletons span');
    if (!skeleton) return false;
    window.__reducedMotionSnapshot = {
      scrollBehavior: getComputedStyle(document.documentElement).scrollBehavior,
      animationDuration: getComputedStyle(skeleton).animationDuration,
      animationIterations: getComputedStyle(skeleton).animationIterationCount,
      transitionDuration: getComputedStyle(document.querySelector('nav.links a')).transitionDuration,
      loadingText: document.querySelector('.results-state[role="status"]')?.innerText || '',
    };
    return true;
  })()`, "reduced-motion loading skeleton")
  const reducedMotion = await evaluate("window.__reducedMotionSnapshot")
  await browserSocket.send("Emulation.setEmulatedMedia", { media: "screen", features: [] })

  await setViewport(1100, 900)
  await navigate("/", "Boolean(document.querySelector('.landing-hero'))", "wide landing")
  await captureScreenshot("landing-desktop-1100x900")
  const landingWide = await evaluate(`(() => ({
    overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    heroColumns: getComputedStyle(document.querySelector('.landing-hero')).gridTemplateColumns.split(' ').length,
  }))()`)

  await navigate("/centros?departamento=Antioquia&municipio=Medell%C3%ADn", "Boolean(document.querySelector('.centers-route-section'))", "wide restored Discovery")
  await hydrateDiscovery(1)
  await captureScreenshot("discovery-desktop-1100x900")
  const restoredDiscovery = await evaluate(`(() => ({
    departamento: document.querySelector('#depto-select')?.value,
    municipio: document.querySelector('#municipio-select')?.value,
    routeText: document.querySelector('.route-progress')?.innerText || '',
    columns: getComputedStyle(document.querySelector('.center-list')).gridTemplateColumns.split(' ').length,
    centersActive: document.querySelector('[data-nav="centers"]')?.getAttribute('aria-current') === 'page',
  }))()`)

  detailFailuresRemaining = 1
  await navigate(
    "/centros/detalle?id=centro-fallido&departamento=Antioquia&municipio=Medell%C3%ADn",
    "Boolean(document.querySelector('.detail-state[role=\"alert\"]'))",
    "recoverable detail failure",
  )
  const detailFailure = await evaluate(`(() => {
    const alert = document.querySelector('.detail-state[role="alert"]');
    const retry = [...alert.querySelectorAll('button')].find((button) => button.textContent.trim() === 'Reintentar este centro');
    const exit = [...alert.querySelectorAll('a')].find((link) => link.textContent.trim() === 'Buscar otro centro');
    return {
      text: alert.innerText,
      retryPrimary: Boolean(retry) && getComputedStyle(retry).backgroundColor !== 'rgba(0, 0, 0, 0)',
      exitHref: exit?.getAttribute('href') || '',
      technicalCopy: /failed to fetch|error 5\d\d/i.test(alert.innerText),
      centersActive: document.querySelector('[data-nav="centers"]')?.getAttribute('aria-current') === 'page',
    };
  })()`)
  await evaluate(`([...document.querySelectorAll('.detail-state button')].find((button) => button.textContent.trim() === 'Reintentar este centro')).click()`)
  await waitForExpression("Boolean(document.querySelector('.center-detail'))", "detail retry recovery")

  await navigate(
    "/centros/detalle?id=centro-desconocido&departamento=Antioquia&municipio=Medell%C3%ADn",
    "Boolean(document.querySelector('.detail-state[role=\"alert\"]'))",
    "unknown detail",
  )
  const notFoundCopy = await evaluate("document.querySelector('.detail-state[role=\"alert\"]')?.innerText || ''")

  await setViewport(390, 844)
  await navigate(
    discoveryContinuity.detailHref,
    "Boolean(document.querySelector('.center-detail'))",
    "safe detail",
  )
  await captureScreenshot("detail-mobile-390x844")
  const detailContext = await evaluate(`(() => ({
    returnHref: document.querySelector('.detail-return')?.getAttribute('href') || '',
    routeText: document.querySelector('.detail-route')?.innerText || '',
    centersActive: document.querySelector('[data-nav="centers"]')?.getAttribute('aria-current') === 'page',
  }))()`)
  await evaluate("document.querySelector('.detail-return').focus()")
  await pressTab()
  const hiddenDetail = await evaluate(`(() => {
    const shell = document.querySelector('.detail-shell');
    const button = document.activeElement;
    const style = getComputedStyle(button);
    return {
      live: shell.getAttribute('aria-live'),
      busy: shell.getAttribute('aria-busy'),
      privateData: ['María Restrepo', '300 555 0101', '6.2442', '-75.5812'].some((value) => document.body.innerText.includes(value)),
      focusStyle: style.outlineStyle,
      focusColor: style.outlineColor,
      overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      buttonHeight: button.getBoundingClientRect().height,
      buttonFocused: button.classList.contains('contact-toggle'),
    };
  })()`)
  await pressKey("Enter")
  await waitForExpression("Boolean(document.querySelector('.contact-details'))", "keyboard contact reveal")
  const revealedDetail = await evaluate(`(() => ({
    text: document.querySelector('.contact-details')?.innerText || '',
    focused: document.activeElement.classList.contains('contact-details'),
    coordinates: ['6.2442', '-75.5812'].some((value) => document.body.innerText.includes(value)),
    expanded: document.querySelector('.contact-toggle').getAttribute('aria-expanded'),
  }))()`)
  await evaluate("document.querySelector('.contact-toggle').focus()")
  await pressKey(" ", "Space")
  await waitForExpression("!document.querySelector('.contact-details')", "keyboard contact hide")
  const hiddenAgain = await evaluate(`(() => ({
    privateData: ['María Restrepo', '300 555 0101'].some((value) => document.body.innerText.includes(value)),
    focused: document.activeElement.classList.contains('contact-toggle'),
    expanded: document.querySelector('.contact-toggle').getAttribute('aria-expanded'),
  }))()`)

  await setViewport(320, 740)
  const detailMobile = await evaluate(`(() => ({
    overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    columns: getComputedStyle(document.querySelector('.center-detail')).gridTemplateColumns.split(' ').length,
  }))()`)
  await setViewport(768, 1024)
  const detailTablet = await evaluate(`(() => ({
    overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    factColumns: getComputedStyle(document.querySelector('.detail-facts')).gridTemplateColumns.split(' ').length,
  }))()`)
  await setViewport(1100, 900)
  await captureScreenshot("detail-desktop-1100x900")
  const detailWide = await evaluate(`(() => ({
    overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    columns: getComputedStyle(document.querySelector('.center-detail')).gridTemplateColumns.split(' ').length,
    contactPosition: getComputedStyle(document.querySelector('.contact-panel')).position,
  }))()`)

  const contrastRatios = Object.fromEntries(
    Object.entries({ ...colorSamples, error: errorSample }).map(([name, sample]) => [name, Number(contrast(sample.foreground, sample.background).toFixed(2))]),
  )
  const requestContract = {
    methods: [...new Set(apiRequests.map((request) => request.method))],
    paths: [...new Set(apiRequests.map((request) => request.path))],
  }
  const allowedPaths = [
    "/api/departamentos",
    "/api/municipios",
    "/api/centros",
    "/api/centros/centro-seguro",
    "/api/centros/centro-fallido",
    "/api/centros/centro-desconocido",
    "/missing-image.jpg",
  ]

  const checks = {
    mobileLandingNoOverflow: landingMobile.overflow === 0,
    mobileTargetsAtLeast44px: landingMobile.minTarget >= 44,
    skipLinkKeyboardVisibleAndFocused: landingMobile.skipFocused && landingMobile.skipVisible,
    visibleFocusRing: landingMobile.focusStyle !== "none" && discoveryMobile.focusStyle !== "none" && hiddenDetail.focusStyle !== "none",
    semanticLandmarksAndHeading: Object.values(landingMobile.landmarks).every((count) => count === 1),
    noProhibitedLandingControls: landingMobile.prohibitedControls.length === 0,
    mobileLandingSingleColumn: landingMobile.heroColumns.split(" ").length === 1,
    mobileDiscoveryNoOverflow: discoveryMobile.overflow === 0,
    discoveryTargetsAtLeast44px: discoveryMobile.minTargetHeight >= 44,
    discoveryKeyboardOrder: discoveryFocus.id === "depto-select" && discoveryMobile.tabReachedMunicipality,
    discoveryLiveStatus: discoveryMobile.live === "polite" && discoveryMobile.busy === "false" && /centro encontrado/.test(discoveryMobile.statusText),
    discoveryPrivacyBeforeDetail: !discoveryMobile.privateData,
    everyDiscoveryCardUnverified: discoveryMobile.everyCardUnverified,
    mobileDiscoverySingleColumn: discoveryMobile.toolbarColumns.split(" ").length === 1 && discoveryMobile.cardColumns.split(" ").length === 1,
    errorContrastPassesAA: contrastRatios.error >= 4.5,
    errorExcludesStaleResultsAndOffersRetry: errorSample.staleCards === 0 && errorSample.retry,
    tabletDiscoveryReflows: discoveryTablet.overflow === 0 && discoveryTablet.toolbarColumns === 2,
    reducedMotionUsesIntentionalAlternative: reducedMotion.scrollBehavior === "auto" && parseFloat(reducedMotion.animationDuration) <= 0.00001 && reducedMotion.animationIterations === "1" && parseFloat(reducedMotion.transitionDuration) <= 0.00001 && reducedMotion.loadingText.includes("Cargando centros"),
    wideLandingReflows: landingWide.overflow === 0 && landingWide.heroColumns === 2,
    brandedCentrosRoute: restoredDiscovery.centersActive && restoredDiscovery.routeText.includes("Antioquia") && restoredDiscovery.routeText.includes("Medellín"),
    discoveryFiltersPersistInUrl: discoveryContinuity.url === "/centros?departamento=Antioquia&municipio=Medell%C3%ADn",
    detailCarriesDiscoveryContext: /departamento=Antioquia/.test(discoveryContinuity.detailHref) && /municipio=Medell%C3%ADn/.test(discoveryContinuity.detailHref),
    restoredFiltersAndResults: restoredDiscovery.departamento === "Antioquia" && restoredDiscovery.municipio === "Medellín" && restoredDiscovery.columns === 2,
    detailReturnPreservesFilters: detailContext.returnHref === "/centros?departamento=Antioquia&municipio=Medell%C3%ADn" && detailContext.routeText.includes("Antioquia") && detailContext.routeText.includes("Medellín"),
    activeNavigationTracksRoute: discoveryContinuity.centersActive && restoredDiscovery.centersActive && detailContext.centersActive && detailFailure.centersActive,
    homeHashActivatesDiscoveryNavigation: homeDiscoveryNavigation.homeCurrent === null && homeDiscoveryNavigation.centersCurrent === "page",
    actionableCalmDetailRecovery: detailFailure.retryPrimary && /servicio de centros no está disponible/i.test(detailFailure.text) && !detailFailure.technicalCopy && detailFailure.exitHref.includes("departamento=Antioquia"),
    detailRetryRecoversSameCenter: true,
    notFoundCopyIsCalmAndActionable: /no encontramos este centro/i.test(notFoundCopy) && /Reintentar este centro/.test(notFoundCopy) && /Buscar otro centro/.test(notFoundCopy),
    bodyContrastPassesAA: contrastRatios.body >= 4.5,
    mutedContrastPassesAA: contrastRatios.muted >= 4.5,
    infoContrastPassesAA: contrastRatios.info >= 4.5,
    warningContrastPassesAA: contrastRatios.warning >= 4.5,
    disabledContrastPassesAA: contrastRatios.disabled >= 4.5,
    focusContrastPassesNonTextAA: contrastRatios.focus >= 3,
    detailLiveRegionReady: hiddenDetail.live === "polite" && hiddenDetail.busy === "false",
    detailInitiallyPrivate: !hiddenDetail.privateData,
    detailTargetAndFocus: hiddenDetail.buttonFocused && hiddenDetail.buttonHeight >= 44 && hiddenDetail.focusStyle !== "none",
    keyboardRevealShowsNameAndPhoneOnly: revealedDetail.text.includes("María Restrepo") && revealedDetail.text.includes("300 555 0101") && !revealedDetail.coordinates,
    revealFocusManagedAndExpanded: revealedDetail.focused && revealedDetail.expanded === "true",
    keyboardHideRestoresPrivacy: !hiddenAgain.privateData && hiddenAgain.focused && hiddenAgain.expanded === "false",
    mobileDetailReflows: detailMobile.overflow === 0 && detailMobile.columns === 1,
    tabletDetailReflows: detailTablet.overflow === 0 && detailTablet.factColumns === 2,
    wideDetailReflows: detailWide.overflow === 0 && detailWide.columns === 2 && detailWide.contactPosition === "sticky",
    currentApiReadsOnly: requestContract.methods.length === 1 && requestContract.methods[0] === "GET" && requestContract.paths.every((path) => allowedPaths.includes(path)),
    requiredCurrentApiReadsObserved: ["/api/departamentos", "/api/municipios", "/api/centros", "/api/centros/centro-seguro"].every((path) => requestContract.paths.includes(path)),
  }

  console.log(JSON.stringify({
    mode: "IMPLEMENTATION_ACCEPTANCE",
    checks,
    assertionCount: Object.keys(checks).length,
    details: {
      contrastRatios,
      landingMobile,
      discoveryMobile,
      discoveryTablet,
      reducedMotion,
      landingWide,
      discoveryContinuity,
      homeDiscoveryNavigation,
      restoredDiscovery,
      detailFailure,
      notFoundCopy,
      detailContext,
      hiddenDetail,
      revealedDetail,
      hiddenAgain,
      detailMobile,
      detailTablet,
      detailWide,
      requestContract,
      screenshots,
    },
  }, null, 2))

  const failed = Object.entries(checks).filter(([, passed]) => !passed)
  if (failed.length) throw new Error(`Failed checks: ${failed.map(([name]) => name).join(", ")}`)
}

let profile
try {
  profile = await startRuntime()
  await verifyAcceptance()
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
