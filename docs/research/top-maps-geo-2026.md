# Top maps & geospatial libraries (2026 research)

**Purpose:** Pick **maps, tiles, drawing, and geo analysis** for products using UDS — without shipping a second visual language on the map canvas or over-buying GL platforms.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**UI note:** Map chrome (toolbars, popups, legends, draw tools) is **product UI** — style with `@uds/react` / tokens. Status on layers/sync = **icon + label + color**. Respect reduced motion for fly-to; provide non-map fallbacks for critical data (tables/lists).  
**NDOS path (P1):** **MapLibre GL + Turf.js** — **no deck.gl** for P1. Keep analysis in Turf; rendering in MapLibre; avoid dual WebGL stacks until a proven need.

Sources: MapLibre vs Mapbox 2025–2026, Leaflet vs GL comparisons, Google Maps Platform docs, OpenLayers, Turf.js, deck.gl, PMTiles/Protomaps, Terra Draw, NDOS map stack decisions.

---

## Map stack layers

| Layer | Job | Examples |
|-------|-----|----------|
| **Basemap tiles** | Raster/vector background | MapLibre styles, Mapbox, Protomaps, Google |
| **GL / renderer** | Pan/zoom WebGL or DOM | MapLibre GL, Mapbox GL, Leaflet, OpenLayers |
| **Data overlay** | GeoJSON, layers, markers | Native layers, deck.gl |
| **Analysis** | Buffer, boolean, distance | **Turf.js**, GEOS server-side |
| **Draw / edit** | Polygons, routes | **Terra Draw**, Mapbox GL Draw forks |
| **Tile transport** | Efficient basemaps | **PMTiles**, HTTP XYZ/MVT |
| **Geocoding / routing** | Search & directions | Mapbox, Google, Pelias, OSRM, Valhalla |
| **App chrome** | Toolbars, legends, sheets | **UDS components** |

Pick **one renderer** + **one analysis lib** + **one draw lib** when needed.

---

## Top maps & geo options (2026)

| # | Name | Type | Best for | UDS / product stance |
|---|------|------|----------|----------------------|
| **1** | **[MapLibre GL](https://maplibre.org)** JS/Native | OSS vector map renderer | Product maps without Mapbox license tax | ⭐ **Default GL** |
| **2** | **[Mapbox GL JS](https://docs.mapbox.com/mapbox-gl-js/)** | Commercial GL + platform | Mapbox styles, services, support | When Mapbox bill/features win |
| **3** | **[Leaflet](https://leafletjs.com)** | Lightweight DOM/raster map | Simple markers, internal tools, low GL need | ⭐ Simple non-GL |
| **4** | **[Google Maps Platform](https://developers.google.com/maps)** | Full proprietary platform | Familiar basemap, Places, extensive APIs | Strong productization; cost + ToS |
| **5** | **[OpenLayers](https://openlayers.org)** | Full-featured OSS GIS web | Complex projections, GIS-heavy apps | Enterprise GIS web |
| **6** | **[Turf.js](https://turfjs.org)** | Geo analysis in JS | Client/server spatial ops on GeoJSON | ⭐ **Default analysis (NDOS)** |
| **7** | **[deck.gl](https://deck.gl)** | WebGL large-data layers | Millions of points, GPU aggregates | **Not P1 NDOS** — later if proven |
| **8** | **[PMTiles](https://protomaps.com/docs/pmtiles)** | Single-file tile archive | Cheap static hosting of tiles | ⭐ Efficient tile delivery |
| **9** | **[Protomaps](https://protomaps.com)** | Basemap + PMTiles ecosystem | Self-hosted / CDN basemaps with MapLibre | ⭐ OSS basemap path |
| **10** | **[Terra Draw](https://github.com/JamesLMilner/terra-draw)** | Map drawing library | Polygon/line/point edit across adapters | ⭐ **Default draw** |

**Honorable:** Mapbox GL Draw (legacy path), react-map-gl / react-leaflet, OpenStreetMap data, OSRM/Valhalla routing, H3, GeoJSON-VT, Tippecanoe, Felt, ArcGIS JS API (enterprise), Cesium (3D globe), Mapillary, Google Places Autocomplete UI (style carefully).

---

## Comparison matrix (renderers & platforms)

| Tool | Vector GL | Cost model | Offline / self-host | GIS depth | React story | Debt |
|------|-----------|------------|---------------------|-----------|-------------|------|
| **MapLibre GL** | **Yes** | Free renderer; tiles you choose | **Strong** | Good | react-map-gl forks | **Low** |
| **Mapbox GL** | **Yes** | Sessions/API $ | Vendor tiles easy | Good + services | Official + community | Med vendor |
| **Leaflet** | Plugins/partial | Free | Easy raster | Light | react-leaflet | **Low** simple apps |
| **Google Maps** | Yes (proprietary) | Usage $ | Poor self-host | Services-rich | Official | Med–High ToS/cost |
| **OpenLayers** | Yes | Free | Strong | **Deepest** OSS | DIY | Med complexity |
| **deck.gl** | WebGL layers | Free (tiles extra) | Depends | Viz/agg focus | Strong | **High** if stacked early |
| **PMTiles** | Transport | Hosting only | **Excellent** | N/A | Via MapLibre | **Low** |
| **Protomaps** | Basemap ecosystem | Hosting / build | **Excellent** | N/A | Via MapLibre | **Low** |
| **Turf.js** | N/A (analysis) | Free | N/A | Spatial ops | N/A | **Low** |
| **Terra Draw** | Via adapters | Free | N/A | Edit UX | Integrates | **Low** |

---

## Deep dives

### 1. MapLibre GL ⭐ default renderer (NDOS P1)

| | |
|--|--|
| **What** | Open-source fork lineage of Mapbox GL — WebGL vector maps, styles, layers |
| **Pros** | No Mapbox token required for the **engine**; full style spec; thrives with PMTiles/Protomaps/custom MVT |
| **Cons** | You arrange basemap tiles/styles; some Mapbox-only services not included |
| **Debt** | **Low** |
| **Choose when** | Product maps, aviation/ops overlays (NDOS-class), cost control, self-host path |
| **NDOS** | **MapLibre + Turf** — primary stack for P1 |
| **UI** | Popups/controls: own DOM with UDS; don’t rely on default control grey boxes as brand |

---

### 2. Mapbox GL JS + platform

| | |
|--|--|
| **What** | Commercial Mapbox renderer + styles, geocoding, directions, tilesets |
| **Pros** | Integrated services; polished styles; support; docs |
| **Cons** | Pricing/compliance; vendor lock on services; ToS on map data use |
| **Debt** | **Med** |
| **Choose when** | Mapbox services ROI is clear (search, traffic, enterprise support) |
| **Avoid when** | You only need a renderer — MapLibre + Protomaps often enough |
| **Migration** | MapLibre is the usual escape hatch for pure GL rendering |

---

### 3. Leaflet ⭐ simple maps

| | |
|--|--|
| **What** | Battle-tested lightweight library; raster tiles + plugin ecosystem |
| **Pros** | Tiny mental load; great markers/popups; fine for admin “show pin on map” |
| **Cons** | Not ideal for heavy vector style / large dynamic layer performance vs GL |
| **Debt** | **Low** for simple; **Med** if forced into big-data viz |
| **Choose when** | Internal tools, few markers, OSM raster tiles |
| **Avoid when** | Complex styled vector basemaps + dense dynamic geometry (prefer MapLibre) |

---

### 4. Google Maps Platform

| | |
|--|--|
| **What** | Maps JavaScript API, Places, Routes, Street View, etc. |
| **Pros** | User-familiar basemap; excellent Places; mature mobile SDKs |
| **Cons** | Cost spikes; branding/ToS; styling less “design system native” without work |
| **Debt** | **Med–High** (billing + policy) |
| **Choose when** | Places autocomplete quality is product-critical; consumer familiarity matters |
| **UDS tip** | Isolate Google widgets; wrap with UDS layout chrome; never let Google UI become whole app theme |

---

### 5. OpenLayers

| | |
|--|--|
| **What** | Long-standing OSS library for sophisticated web GIS |
| **Pros** | Projections, formats, print, complex interactions — GIS workstation in browser |
| **Cons** | Heavier learning curve; different paradigm from MapLibre style-spec world |
| **Debt** | **Med** if overkill for product pin maps |
| **Choose when** | True GIS product (many CRS, WMS/WFS, measurement tools) |

---

### 6. Turf.js ⭐ default analysis (NDOS P1)

| | |
|--|--|
| **What** | GeoJSON-first spatial analysis: buffer, boolean, distance, hull, simplify, … |
| **Pros** | Runs in browser or Node; composes cleanly with MapLibre sources |
| **Cons** | Not a renderer; heavy ops on large polys can block main thread — workerize |
| **Debt** | **Low** |
| **Choose when** | Client-side geofence checks, measuring, union/intersect for tools |
| **NDOS** | **Yes — P1 analysis**. Keep geometry math here, not ad-hoc haversine copies |
| **Server** | For huge datasets, prefer PostGIS — Turf for interactive scale |

---

### 7. deck.gl — large-data viz (not NDOS P1)

| | |
|--|--|
| **What** | GPU-powered layers for massive point/arc/hex visualization; often with MapLibre/Mapbox base |
| **Pros** | Unmatched for big data visual analytics |
| **Cons** | Second WebGL stack; bundle/complexity; camera/interop care with base map |
| **Debt** | **High** if introduced “just in case” |
| **NDOS P1** | **Do not use deck.gl** — MapLibre layers + Turf suffice until metrics prove otherwise |
| **Choose later when** | Millions of points, GPU aggregation, proven perf ceiling on MapLibre geojson layers |

---

### 8. PMTiles ⭐ tile delivery

| | |
|--|--|
| **What** | Single-file archive format for tiled data; range-request friendly on static hosts/CDNs |
| **Pros** | Cheap ops; great with Cloudflare R2/S3; pairs with MapLibre |
| **Cons** | Build pipeline for tile generation (Tippecanoe etc.) |
| **Debt** | **Low** |
| **Choose when** | Self-host basemaps or large vector overlays without tile server fleet |

---

### 9. Protomaps ⭐ OSS basemap path

| | |
|--|--|
| **What** | Basemap ecosystem around PMTiles + tools/styles for MapLibre |
| **Pros** | Escape Mapbox/Google basemap billing for many apps; works offline-ish via files |
| **Cons** | You own update cadence and style maintenance |
| **Debt** | **Low–Med** (ops for rebuilds) |
| **Choose when** | MapLibre default stack wants a coherent basemap story |
| **Pair with** | MapLibre + PMTiles + UDS overlay chrome |

---

### 10. Terra Draw ⭐ default drawing

| | |
|--|--|
| **What** | Modern drawing library with adapters (MapLibre, Leaflet, Google, OpenLayers, …) |
| **Pros** | Modes for point/line/polygon/select; less trapped than one-renderer-only draw plugins |
| **Cons** | Still need UX polish (snapping rules, validation) in product code |
| **Debt** | **Low** |
| **Choose when** | Users edit geofences, routes, AOIs |
| **UDS** | Tool toggle groups, cancel/commit, error validation with status patterns |
| **NDOS** | Fits MapLibre-first stack without deck.gl |

---

## NDOS P1 map decision (explicit)

| Choice | P1 | Notes |
|--------|----|-------|
| **Renderer** | **MapLibre GL** | OSS, styleable, production |
| **Analysis** | **Turf.js** | GeoJSON ops; workers if heavy |
| **Draw** | **Terra Draw** (when editing ships) | Adapter for MapLibre |
| **Tiles** | PMTiles / Protomaps or chosen tile vendor | Avoid lock until needed |
| **deck.gl** | **No for P1** | Revisit only with scale evidence |
| **Domain chrome** | **Not in `@uds/*` core** | NDOS map/aviation UI stays in product app (see AGENTS.md “Do not invent”) |

```text
NDOS P1 = MapLibre + Turf (+ Terra Draw when edit)
         ≠ deck.gl
         ≠ second UI kit for map popovers
```

---

## Hard rules (maps + UDS)

| Rule | Detail |
|------|--------|
| **One GL stack** | MapLibre *or* Mapbox *or* Google as primary — not three |
| **Chrome is UDS** | Toolbars, sheets, legends use design system |
| **Data a11y** | Critical facts available without map-only UI |
| **Perf** | Simplify geometry; cluster markers; don’t main-thread Turf on 50MB GeoJSON |
| **Keys** | Map tokens server-proxied or restricted; never commit unrestricted secrets |
| **Attribution** | Honor OSM/Mapbox/Google attribution requirements |
| **Offline** | Plan explicitly (PMTiles) — don’t assume GL online basemap |
| **Motion** | `flyTo` respects reduced motion → `jumpTo` / instant |

---

## Decision tree

```text
NDOS / product ops map P1?
  → MapLibre GL + Turf.js
  → Terra Draw when user edits geometry
  → No deck.gl until proven

Simple admin “pins on a map”?
  → Leaflet + OSM/raster (or MapLibre if you already standardize)

Need Google Places quality / familiar consumer basemap?
  → Google Maps Platform (isolate widgets; UDS chrome)

Want Mapbox styles + directions + support in one bill?
  → Mapbox GL + platform APIs

Heavy multi-CRS GIS workstation features?
  → OpenLayers

Self-host basemap cost control?
  → MapLibre + Protomaps/PMTiles

Millions of GPU points after MapLibre layers fail?
  → Re-evaluate deck.gl (post-P1)

Tempted to put aviation map chrome into @uds/react?
  → No — product package, not core UDS
```

### Decision block example

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | MapLibre GL + Turf.js; Terra Draw for geofence edit; PMTiles/Protomaps basemap path |
| **Domain** | Stack |
| **Why** | NDOS P1: OSS renderer + GeoJSON analysis; no dual WebGL (deck.gl) until required |
| **Rejected** | deck.gl on P1 — complexity without proven layer scale need |
| **Debt risk** | Low; Med if tile pipeline neglected |
| **Source** | docs/research/top-maps-geo-2026.md |
```

---

## Recommended stacks with UDS

| App shape | Map stack |
|-----------|-----------|
| **NDOS P1 / ops maps** | **MapLibre + Turf** (+ Terra Draw) |
| **Simple pin admin** | **Leaflet** |
| **Consumer Places-heavy** | **Google Maps** (contained) |
| **All-in Mapbox shop** | **Mapbox GL** + services |
| **Self-host basemap** | **MapLibre + Protomaps/PMTiles** |
| **GIS enterprise web** | **OpenLayers** |
| **Big-data viz (later)** | MapLibre base + **deck.gl** layers only when justified |

| Layer | Pick |
|-------|------|
| **UI chrome** | `@uds/react` toolbars, drawers, status |
| **State** | Zustand/React for tool mode; don’t dump server geo into wrong store |
| **Server geo** | PostGIS when datasets exceed browser comfort |
| **API** | GeoJSON over tRPC/REST; validate with Zod where practical |

---

## Do / Don’t

| Do | Don’t |
|----|-------|
| MapLibre + Turf for NDOS P1 | deck.gl “for future scale” on day one |
| One primary map SDK | Mapbox + Google + Leaflet same screen without reason |
| UDS for controls/popovers | Unstyled default control stacks as brand |
| PMTiles for static tile cost wins | Tile server farm for small apps by default |
| Workerize heavy Turf | Freeze UI on large boolean ops |
| Attribution + token hygiene | Hide required attribution; leak API keys |
| Table/list fallback for critical data | Map-only workflows for a11y-critical tasks |

---

## Performance & data checklist

- [ ] Cluster dense markers  
- [ ] Simplify polygons for display vs keep full precision in source of truth  
- [ ] Vector tiles / PMTiles over huge raw GeoJSON where possible  
- [ ] Debounce draw + analysis  
- [ ] Lazy-load map chunk (don’t block first paint of non-map routes)  
- [ ] Cap fly animations; honor reduced motion  
- [ ] Separate **display** geometry from **legal/ops** geometry if precision differs  

---

## Anti-patterns (hidden debt)

| Pattern | Why it hurts |
|---------|--------------|
| deck.gl + custom WebGL + MapLibre all fighting camera | Interop & bundle debt |
| Domain map widgets inside `@uds/*` core | Violates UDS scope (product-specific) |
| Client-only “source of truth” for geofences | Lost edits / no audit |
| Ignoring tile license/attribution | Legal debt |
| Haversine copy-pasted in 12 files | Use Turf / shared geo module |
| Google default InfoWindow as product design system | Visual dual-system |

---

## References

- https://maplibre.org — MapLibre GL  
- https://docs.mapbox.com/mapbox-gl-js/ — Mapbox GL JS  
- https://leafletjs.com — Leaflet  
- https://developers.google.com/maps — Google Maps Platform  
- https://openlayers.org — OpenLayers  
- https://turfjs.org — Turf.js  
- https://deck.gl — deck.gl (post-P1 consideration)  
- https://protomaps.com — Protomaps + PMTiles docs  
- Terra Draw repository / adapters  
- AGENTS.md — domain map chrome not in core packages; NDOS P1 MapLibre+Turf  

**Last research pass:** 2026-07-17
