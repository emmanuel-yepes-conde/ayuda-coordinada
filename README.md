# Ayuda Coordinada

MVP para coordinar centros de acopio y necesidades de ayuda en cualquier departamento de Colombia (inspirado en [ayudaspereira.com](https://ayudaspereira.com), pero sin limitarse a Pereira).

## Stack

- **apps/api**: Express + MongoDB (`mongoose`). Un solo cluster/base de datos con tres colecciones: `centros`, `ayudas` y
  `usuarios` (esta última reservada para autenticación futura, ver roadmap).
- **apps/web**: Astro + isla de React, consume la API por `fetch`.
- Gestor de paquetes: **pnpm** (workspace monorepo).
- Base de datos local vía Docker Compose — no requiere cuenta ni servicio externo.

## Modelo de datos

- **centros**: centro de acopio (`nombre`, `departamento`, `municipio`, `contacto`, `telefono` — obligatorios; `dias_envio`,
  `destino` — opcionales; `latitud`, `longitud` — obligatorias). La ubicación se fija con la tarjeta "Ubicación en el mapa"
  (`MapaUbicacion.jsx`) con dos formas de fijar el punto: **Estoy aquí** (geolocalización del navegador — la más exacta,
  pensada para usarla parado en el sitio) y **Señalar en el mapa** (mapa interactivo con [Leaflet](https://leafletjs.com/) +
  tiles de OpenStreetMap, clic o arrastrar el pin para ajustar). Al elegir un punto se guardan las coordenadas
  (latitud/longitud). Los campos "Departamento" y "Municipio" son autocompletados (combobox): mientras escribes filtran las
  sugerencias ("An" sugiere "Antioquia", "Med" sugiere "Medellín"), se navegan con flechas/Enter y permiten seguir editando
  el texto. La ubicación solo se persiste al enviar el formulario — el bloque solo actualiza el estado local del punto.
- **ayudas** (colección; en la API se sigue llamando `/api/necesidades` por compatibilidad con el frontend): ítems que un
  centro necesita (`item`, `cantidad`, `urgencia`, `estado`), referenciadas a un centro (`centro: ObjectId`).
- **usuarios**: `nombre`, `email`, `rol` (`voluntario`/`admin`). Solo el modelo existe por ahora — sin registro/login todavía.

## Inicialización del repositorio

Monorepo con **pnpm workspaces** (`pnpm-workspace.yaml`): dos paquetes, `apps/api` y `apps/web`, cada uno con su propio
`package.json`; las dependencias comunes se hoistean en la raíz vía `pnpm-lock.yaml`. Pasos para arrancar desde cero:

```bash
git clone <url-del-repo>
cd ayuda-coordinada
cp apps/web/.env.example apps/web/.env   # ajustar PUBLIC_API_URL si la API no corre en localhost:3001
pnpm install                             # instala dependencias de api y web
```

Requiere **Node ≥20**, **pnpm** (`packageManager` fija la versión en `package.json`) y **Docker** (para MongoDB local).
`docker-compose.yml` define un único servicio `mongo:7` con volumen persistente `mongo_data`. No hay más pasos de
inicialización: no hay migraciones (Mongo crea colecciones al primer insert) ni build previo al `dev`.

## Desarrollo local

```bash
pnpm db:up        # levanta MongoDB en Docker (una sola vez, o cuando lo apagues)
pnpm dev          # levanta API (:3001) y web (:4321) en paralelo
```

Requiere Docker corriendo. `pnpm db:down` apaga Mongo (los datos quedan en el volumen `mongo_data`, no se pierden).

Si prefieres tu propio MongoDB (local o Atlas), exporta `MONGODB_URI` antes de `pnpm dev:api` — por defecto usa
`mongodb://localhost:27017/ayuda-coordinada`.

O por separado:

```bash
pnpm dev:api
pnpm dev:web
```

La web lee la URL de la API de `apps/web/.env` (`PUBLIC_API_URL`, por defecto `http://localhost:3001`).

## API

| Método | Ruta | Descripción |
|---|---|---|
| GET | `/api/departamentos` | Lista de los 33 departamentos de Colombia |
| GET | `/api/municipios?departamento=` | Municipios de ese departamento |
| GET | `/api/centros?departamento=` | Lista centros, filtrable por departamento |
| POST | `/api/centros` | Crea un centro |
| GET | `/api/necesidades?departamento=&estado=&centro_id=` | Lista necesidades con filtros |
| POST | `/api/necesidades` | Publica una necesidad |
| PATCH | `/api/necesidades/:id` | Cambia `estado` (`abierta`/`resuelta`) |
| GET | `/api/insumos?centro_id=` | Lista insumos (por categoría) donados a un centro |
| POST | `/api/insumos` | Registra un insumo donado a un centro |

## Departamentos y municipios

`apps/api/src/data/municipios.json` es un dump estático de DIVIPOLA (DANE), generado desde el
[Portal de Datos Abiertos del Estado colombiano](https://www.datos.gov.co/resource/gdxc-w37w.json) —
33 departamentos, 1122 municipios. Se versiona en el repo para no depender de red externa en runtime.
Para regenerarlo:

```bash
node apps/api/scripts/seed-municipios.mjs
```

## Build / despliegue

- `apps/api`: cualquier host Node (Railway, Render, Fly, VPS...). Necesita `MONGODB_URI` apuntando a un cluster real
  (MongoDB Atlas tiene capa gratuita) — el `docker-compose.yml` del repo es solo para desarrollo local.
- `apps/web`: `pnpm --filter web build` genera sitio estático/SSR desplegable en Vercel/Netlify/Cloudflare Pages (adaptador Astro por defecto es Node; para otros hosts añadir el adaptador correspondiente).

## Roadmap sugerido (para contribuir)

- Autenticación básica para editar/borrar centros propios (la colección `usuarios` ya está lista para esto).
- Notificaciones cuando se abre una necesidad urgente.
