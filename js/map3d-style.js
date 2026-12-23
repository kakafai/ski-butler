// Lazy-loaded MapLibre 3D style & canvas badge icons (loaded on demand when opening 3D Map)
function buildPisteMapStyle(demSource) {
  return {
            version: 8,
            glyphs: 'https://demotiles.maplibre.org/font/{fontstack}/{range}.pbf',
            sources: {
              terrain: demSource,
              hillshade: demSource,
              openfreemap: { type: 'vector', url: 'https://tiles.openfreemap.org/planet' },
              'ski-pistes': { type: 'geojson', data: { type: 'FeatureCollection', features: [] } },
              'ski-lifts': { type: 'geojson', data: { type: 'FeatureCollection', features: [] } },
              'ski-stations': { type: 'geojson', data: { type: 'FeatureCollection', features: [] } },
              'ski-sectors': { type: 'geojson', data: { type: 'FeatureCollection', features: [] } },
              'ski-shuttles': { type: 'geojson', data: { type: 'FeatureCollection', features: [] } },
              'ski-borders': { type: 'geojson', data: { type: 'FeatureCollection', features: [] } },
              'ski-restaurants': { type: 'geojson', data: { type: 'FeatureCollection', features: [] } },
              'ski-carparks': { type: 'geojson', data: { type: 'FeatureCollection', features: [] } },
              'ski-carpark-pads': { type: 'geojson', data: { type: 'FeatureCollection', features: [] } },
              'ski-route-highlight': { type: 'geojson', data: { type: 'FeatureCollection', features: [] } },
              'ski-focus-pin': { type: 'geojson', data: { type: 'FeatureCollection', features: [] } },
              'ski-gates': { type: 'geojson', data: { type: 'FeatureCollection', features: [] } },
              'ski-gate-zone': { type: 'geojson', data: { type: 'FeatureCollection', features: [] } },
              'ski-gate-return': { type: 'geojson', data: { type: 'FeatureCollection', features: [] } },
              'ski-steep-pin': { type: 'geojson', data: { type: 'FeatureCollection', features: [] } },
              'ski-tap-highlight': { type: 'geojson', data: { type: 'FeatureCollection', features: [] } },
              'ski-resort-mask': { type: 'geojson', data: { type: 'FeatureCollection', features: [] } },
              'ski-resort-area': { type: 'geojson', data: { type: 'FeatureCollection', features: [] } },
              'ski-buildings': { type: 'geojson', data: { type: 'FeatureCollection', features: [] } },
              'ski-user-loc': { type: 'geojson', data: { type: 'FeatureCollection', features: [] } }
            },
            terrain: { source: 'terrain', exaggeration: 1.55 },
            sky: {
              'sky-color': '#5da9e9',
              'horizon-color': '#dbeeff',
              'fog-color': '#e8f1f8',
              'sky-horizon-blend': 0.55
            },
            layers: [
              { id: 'snow-bg', type: 'background', paint: { 'background-color': '#eaf2f8' } },
              {
                id: 'mountain-hillshade',
                type: 'hillshade',
                source: 'hillshade',
                paint: {
                  'hillshade-illumination-direction': 315,
                  'hillshade-exaggeration': 0.82,
                  'hillshade-shadow-color': '#496b8c',
                  'hillshade-highlight-color': '#ffffff',
                  'hillshade-accent-color': '#8fb0cc'
                }
              },
              {
                id: 'osm-forest-canopy',
                type: 'fill',
                source: 'openfreemap',
                'source-layer': 'landcover',
                minzoom: 12.0,
                filter: ['==', ['get', 'class'], 'wood'],
                paint: {
                  'fill-color': '#1b4d3e',
                  'fill-opacity': ['interpolate', ['linear'], ['zoom'], 12.0, 0.24, 14.0, 0.42]
                }
              },
              {
                id: 'resort-area-mask',
                type: 'fill',
                source: 'ski-resort-mask',
                paint: {
                  'fill-color': '#9eb6cc',
                  'fill-opacity': 0.42
                }
              },
              {
                id: 'resort-area-fill',
                type: 'fill',
                source: 'ski-resort-area',
                paint: {
                  'fill-color': '#ffffff',
                  'fill-opacity': 0.16
                }
              },
              {
                id: 'resort-area-outline',
                type: 'line',
                source: 'ski-resort-area',
                paint: {
                  'line-color': '#0284c7',
                  'line-width': 2.0,
                  'line-dasharray': [3.5, 2.0],
                  'line-opacity': 0.65
                }
              },
              {
                id: 'carpark-pad-fill',
                type: 'fill',
                source: 'ski-carpark-pads',
                paint: {
                  'fill-color': '#64748b',
                  'fill-opacity': 0.36
                }
              },
              {
                id: 'carpark-pad-outline',
                type: 'line',
                source: 'ski-carpark-pads',
                paint: {
                  'line-color': '#3b82f6',
                  'line-width': 1.4,
                  'line-dasharray': [2.5, 1.5],
                  'line-opacity': 0.75
                }
              },
              {
                id: 'gate-zone-fill',
                type: 'fill',
                source: 'ski-gate-zone',
                paint: {
                  'fill-color': ['case', ['==', ['get', 'kind'], 'tree'], '#16a34a', '#f59e0b'],
                  'fill-opacity': 0.24
                }
              },
              {
                id: 'gate-zone-outline',
                type: 'line',
                source: 'ski-gate-zone',
                paint: {
                  'line-color': ['case', ['==', ['get', 'kind'], 'tree'], '#4ade80', '#f59e0b'],
                  'line-width': 2.2,
                  'line-dasharray': [2, 1.5]
                }
              },
              {
                id: 'tap-highlight-line',
                type: 'line',
                source: 'ski-tap-highlight',
                layout: { 'line-cap': 'round', 'line-join': 'round' },
                paint: {
                  'line-color': '#f59e0b',
                  'line-width': ['interpolate', ['linear'], ['zoom'], 11, 7, 15, 12],
                  'line-opacity': 0.78,
                  'line-blur': 1.2
                }
              },
              {
                id: 'piste-casing',
                type: 'line',
                source: 'ski-pistes',
                filter: ['all', ['!=', ['get', 'level'], 'orange'], ['!=', ['get', 'level'], 'double_black']],
                layout: { 'line-cap': 'round', 'line-join': 'round' },
                paint: {
                  'line-color': ['match', ['get', 'level'], 'black', '#ffffff', 'rgba(255,255,255,0.85)'],
                  'line-width': ['interpolate', ['linear'], ['zoom'], 11, 3.2, 15, 6.2]
                }
              },
              {
                id: 'piste-lines',
                type: 'line',
                source: 'ski-pistes',
                filter: ['all', ['!=', ['get', 'level'], 'orange'], ['!=', ['get', 'level'], 'double_black']],
                layout: { 'line-cap': 'round', 'line-join': 'round' },
                paint: {
                  'line-color': [
                    'match', ['get', 'level'],
                    'green', '#16a34a',
                    'red', '#dc2626',
                    'black', '#111827',
                    '#16a34a'
                  ],
                  'line-width': ['interpolate', ['linear'], ['zoom'], 11, 2.0, 15, 3.8]
                }
              },
              {
                id: 'piste-double-black-line',
                type: 'line',
                source: 'ski-pistes',
                filter: ['==', ['get', 'level'], 'double_black'],
                layout: { 'line-cap': 'round', 'line-join': 'round' },
                paint: {
                  'line-color': '#09090b',
                  'line-width': ['interpolate', ['linear'], ['zoom'], 11, 2.1, 15, 3.9],
                  'line-dasharray': [1.4, 1.8]
                }
              },
              {
                id: 'piste-hit',
                type: 'line',
                source: 'ski-pistes',
                filter: ['!=', ['get', 'level'], 'orange'],
                layout: { 'line-cap': 'round', 'line-join': 'round' },
                paint: {
                  'line-color': '#000000',
                  'line-width': 20,
                  'line-opacity': 0.0
                }
              },
              {
                id: 'route-highlight-glow',
                type: 'line',
                source: 'ski-route-highlight',
                layout: { 'line-cap': 'round', 'line-join': 'round' },
                paint: {
                  'line-color': '#38bdf8',
                  'line-width': ['interpolate', ['linear'], ['zoom'], 11, 9, 15, 14],
                  'line-opacity': 0.45,
                  'line-blur': 3
                }
              },
              {
                id: 'route-highlight-line',
                type: 'line',
                source: 'ski-route-highlight',
                layout: { 'line-cap': 'round', 'line-join': 'round' },
                paint: {
                  'line-color': '#fde047',
                  'line-width': ['interpolate', ['linear'], ['zoom'], 11, 4.2, 15, 6.5],
                  'line-opacity': 0.95
                }
              },
              {
                id: 'gate-return-glow',
                type: 'line',
                source: 'ski-gate-return',
                layout: { 'line-cap': 'butt', 'line-join': 'round' },
                paint: {
                  'line-color': '#ffffff',
                  'line-width': 6.8,
                  'line-dasharray': [1.6, 1.3],
                  'line-opacity': 0.92
                }
              },
              {
                id: 'gate-return-line',
                type: 'line',
                source: 'ski-gate-return',
                layout: { 'line-cap': 'butt', 'line-join': 'round' },
                paint: {
                  'line-color': '#0284c7',
                  'line-width': 4.0,
                  'line-dasharray': [1.6, 1.3],
                  'line-opacity': 1.0
                }
              },
              {
                id: 'lift-casing',
                type: 'line',
                source: 'ski-lifts',
                layout: { 'line-cap': 'round', 'line-join': 'round' },
                paint: {
                  'line-color': '#0f172a',
                  'line-width': ['match', ['get', 'kind'], 'gondola', 5.5, 'carpet', 3.2, 4.2]
                }
              },
              {
                id: 'lift-lines',
                type: 'line',
                source: 'ski-lifts',
                layout: { 'line-cap': 'butt', 'line-join': 'round' },
                paint: {
                  'line-color': [
                    'match', ['get', 'liveStatus'],
                    'open', '#ea580c',
                    'standby', '#15803d',
                    'closed', '#64748b',
                    '#94a3b8'
                  ],
                  'line-width': ['match', ['get', 'kind'], 'gondola', 3.6, 'carpet', 2.0, 2.6]
                }
              },
              {
                id: 'lift-lines-stripe',
                type: 'line',
                source: 'ski-lifts',
                filter: ['in', ['get', 'liveStatus'], ['literal', ['open', 'standby']]],
                layout: { 'line-cap': 'butt', 'line-join': 'round' },
                paint: {
                  'line-color': [
                    'match', ['get', 'liveStatus'],
                    'open', '#fdba74',
                    'standby', '#bef264',
                    'transparent'
                  ],
                  'line-dasharray': [1.6, 1.6],
                  'line-width': ['case', ['==', ['get', 'kind'], 'gondola'], 3.6, 2.6]
                }
              },
              {
                id: 'lift-hit',
                type: 'line',
                source: 'ski-lifts',
                layout: { 'line-cap': 'round', 'line-join': 'round' },
                paint: {
                  'line-color': '#000000',
                  'line-width': 18,
                  'line-opacity': 0.0
                }
              },
              {
                id: 'shuttle-road-casing',
                type: 'line',
                source: 'ski-shuttles',
                layout: { 'line-cap': 'round', 'line-join': 'round' },
                paint: { 'line-color': '#1e293b', 'line-width': 5.0, 'line-opacity': 0.85 }
              },
              {
                id: 'shuttle-road-line',
                type: 'line',
                source: 'ski-shuttles',
                layout: { 'line-cap': 'butt', 'line-join': 'round' },
                paint: { 'line-color': '#facc15', 'line-width': 2.4, 'line-dasharray': [2.5, 2.0], 'line-opacity': 0.95 }
              },
              {
                id: 'border-line-casing',
                type: 'line',
                source: 'ski-borders',
                layout: { 'line-cap': 'round', 'line-join': 'round' },
                paint: { 'line-color': '#ffffff', 'line-width': 4.6, 'line-opacity': 0.88 }
              },
              {
                id: 'border-line',
                type: 'line',
                source: 'ski-borders',
                layout: { 'line-cap': 'butt', 'line-join': 'round' },
                paint: { 'line-color': '#c026d3', 'line-width': 2.4, 'line-dasharray': [4.0, 2.0, 1.0, 2.0], 'line-opacity': 0.96 }
              },
              {
                id: 'building-probe',
                type: 'fill',
                source: 'openfreemap',
                'source-layer': 'building',
                minzoom: 12.8,
                paint: {
                  'fill-color': 'rgba(0,0,0,0)',
                  'fill-outline-color': 'rgba(0,0,0,0)',
                  'fill-antialias': false,
                  'fill-opacity': 0
                }
              },
              {
                id: 'building-footprint',
                type: 'fill',
                source: 'ski-buildings',
                minzoom: 12.8,
                paint: {
                  'fill-color': '#8fa4ba',
                  'fill-opacity': 0.58
                }
              },
              {
                id: 'building-outline',
                type: 'line',
                source: 'ski-buildings',
                minzoom: 12.8,
                paint: {
                  'line-color': '#475569',
                  'line-width': 1.0,
                  'line-opacity': 0.8
                }
              },
              {
                id: 'building-3d',
                type: 'fill-extrusion',
                source: 'ski-buildings',
                minzoom: 12.8,
                paint: {
                  'fill-extrusion-color': ['interpolate', ['linear'], ['coalesce', ['get', 'render_height'], 8], 0, '#cbd5e1', 12, '#b6c7d9', 30, '#8fa4ba'],
                  'fill-extrusion-height': ['coalesce', ['get', 'render_height'], 8],
                  'fill-extrusion-base': ['coalesce', ['get', 'render_min_height'], 0],
                  'fill-extrusion-opacity': 0.92,
                  'fill-extrusion-vertical-gradient': true
                }
              },
              {
                id: 'piste-arrows',
                type: 'symbol',
                source: 'ski-pistes',
                minzoom: 12.2,
                filter: ['all', ['==', ['get', 'showArrow'], 1], ['!=', ['get', 'level'], 'orange']],
                layout: {
                  'symbol-placement': 'line',
                  'symbol-spacing': 95,
                  'icon-image': ['match', ['get', 'level'], 'green', 'piste-arrow-green', 'red', 'piste-arrow-red', 'piste-arrow-black'],
                  'icon-size': ['interpolate', ['linear'], ['zoom'], 12.2, 0.48, 15.5, 0.78],
                  'icon-keep-upright': false,
                  'icon-rotation-alignment': 'map',
                  'icon-pitch-alignment': 'map',
                  'icon-allow-overlap': true
                }
              },
              {
                id: 'gate-return-arrows',
                type: 'symbol',
                source: 'ski-gate-return',
                layout: {
                  'symbol-placement': 'line',
                  'symbol-spacing': 52,
                  'text-field': '▶',
                  'text-size': 12.5,
                  'text-font': ['Open Sans Semibold'],
                  'text-keep-upright': false,
                  'text-allow-overlap': true
                },
                paint: {
                  'text-color': '#ffffff',
                  'text-halo-color': '#0369a1',
                  'text-halo-width': 2.0
                }
              },
              {
                id: 'lift-arrows',
                type: 'symbol',
                source: 'ski-lifts',
                minzoom: 11.8,
                filter: ['==', ['get', 'showArrow'], 1],
                layout: {
                  'symbol-placement': 'line',
                  'symbol-spacing': 100,
                  'icon-image': ['match', ['get', 'liveStatus'], 'open', 'lift-arrow-open', 'standby', 'lift-arrow-standby', 'lift-arrow-closed'],
                  'icon-size': ['interpolate', ['linear'], ['zoom'], 11.8, 0.50, 15.5, 0.80],
                  'icon-keep-upright': false,
                  'icon-rotation-alignment': 'map',
                  'icon-pitch-alignment': 'map',
                  'icon-allow-overlap': true
                }
              },
              {
                id: 'lift-stations',
                type: 'circle',
                source: 'ski-stations',
                filter: ['!=', ['get', 'kind'], 'carpet'],
                paint: {
                  'circle-radius': ['case', ['==', ['get', 'kind'], 'gondola'], 4.2, 3.0],
                  'circle-color': [
                    'match', ['get', 'liveStatus'],
                    'open', '#ea580c',
                    'standby', '#15803d',
                    'closed', '#64748b',
                    '#64748b'
                  ],
                  'circle-stroke-color': '#ffffff',
                  'circle-stroke-width': 1.4
                }
              },
              {
                id: 'lift-station-icons',
                type: 'symbol',
                source: 'ski-stations',
                minzoom: 12.8,
                layout: {
                  'icon-image': ['match', ['get', 'kind'], 'gondola', 'station-gondola', 'carpet', 'station-carpet', 'station-chair'],
                  'icon-size': ['interpolate', ['linear'], ['zoom'], 12.8, 0.36, 15.5, 0.56],
                  'icon-allow-overlap': false
                }
              },
              {
                id: 'piste-labels',
                type: 'symbol',
                source: 'ski-pistes',
                minzoom: 12.2,
                filter: ['all', ['!=', ['get', 'label'], ''], ['!=', ['get', 'level'], 'orange']],
                layout: {
                  'symbol-placement': 'line',
                  'symbol-spacing': 155,
                  'text-max-angle': 75,
                  'text-padding': 1,
                  'text-field': ['step', ['zoom'], ['get', 'shortLabel'], 14.3, ['get', 'label']],
                  'text-size': ['interpolate', ['linear'], ['zoom'], 12, 9.5, 15, 11.5],
                  'text-font': ['Open Sans Semibold']
                },
                paint: {
                  'text-color': ['match', ['get', 'level'], 'green', '#14532d', 'red', '#991b1b', 'black', '#111827', 'orange', '#9a3412', '#14532d'],
                  'text-halo-color': 'rgba(255,255,255,0.92)',
                  'text-halo-width': 1.8
                }
              },
              {
                id: 'lift-labels',
                type: 'symbol',
                source: 'ski-lifts',
                minzoom: 11.2,
                filter: ['!=', ['get', 'label'], ''],
                layout: {
                  'symbol-placement': 'line',
                  'symbol-spacing': 180,
                  'text-field': ['get', 'label'],
                  'text-size': ['interpolate', ['linear'], ['zoom'], 11.2, 10, 15, 12.5],
                  'text-font': ['Open Sans Semibold'],
                  'text-optional': true
                },
                paint: {
                  'text-color': '#ffffff',
                  'text-halo-color': '#0f172a',
                  'text-halo-width': 2.0
                }
              },
              {
                id: 'shuttle-road-label',
                type: 'symbol',
                source: 'ski-shuttles',
                minzoom: 10.5,
                layout: {
                  'symbol-placement': 'line',
                  'symbol-spacing': 260,
                  'text-field': ['get', 'label'],
                  'text-size': ['interpolate', ['linear'], ['zoom'], 10.5, 9.5, 13.5, 11.5],
                  'text-font': ['Open Sans Semibold'],
                  'text-optional': true
                },
                paint: { 'text-color': '#fef08a', 'text-halo-color': '#0f172a', 'text-halo-width': 2.0 }
              },
              {
                id: 'border-label',
                type: 'symbol',
                source: 'ski-borders',
                minzoom: 10.5,
                layout: {
                  'symbol-placement': 'line',
                  'symbol-spacing': 260,
                  'text-field': ['get', 'name'],
                  'text-size': ['interpolate', ['linear'], ['zoom'], 10.5, 9.5, 13.5, 11.5],
                  'text-font': ['Open Sans Semibold'],
                  'text-optional': true
                },
                paint: { 'text-color': '#f5d0fe', 'text-halo-color': '#581c87', 'text-halo-width': 2.0 }
              },
              {
                id: 'focus-pin-glow',
                type: 'circle',
                source: 'ski-focus-pin',
                paint: {
                  'circle-radius': 16,
                  'circle-color': '#fde047',
                  'circle-opacity': 0.36,
                  'circle-stroke-width': 2.6,
                  'circle-stroke-color': '#fef08a',
                  'circle-stroke-opacity': 0.95
                }
              },
              {
                id: 'restaurant-pins',
                type: 'symbol',
                source: 'ski-restaurants',
                layout: {
                  'icon-image': ['match', ['coalesce', ['get', 'category'], ['get', 'kind'], 'restaurant'], 'pokemon', 'pikachu-icon', 'cafe', 'cafe-icon', 'bar', 'bar-icon', 'cafe-bar', 'bar-icon', 'rest-icon'],
                  'icon-size': ['interpolate', ['linear'], ['zoom'], 11.5, 0.44, 13.5, 0.62, 15.5, 0.80],
                  'icon-allow-overlap': true,
                  'icon-ignore-placement': true
                }
              },
              {
                id: 'gate-pins',
                type: 'symbol',
                source: 'ski-gates',
                layout: {
                  'icon-image': ['match', ['get', 'kind'], 'gate', 'gate-icon', 'tree-icon'],
                  'icon-size': ['interpolate', ['linear'], ['zoom'], 11.5, 0.52, 13.5, 0.72, 15.5, 0.90],
                  'icon-allow-overlap': true,
                  'icon-ignore-placement': true,
                  'text-field': ['case', ['==', ['get', 'kind'], 'gate'], ['get', 'code'], ''],
                  'text-size': 10,
                  'text-font': ['Open Sans Semibold'],
                  'text-offset': [0, 1.35],
                  'text-anchor': 'top',
                  'text-allow-overlap': true
                },
                paint: {
                  'text-color': '#ffffff',
                  'text-halo-color': ['match', ['get', 'kind'], 'gate', '#7f1d1d', '#14532d'],
                  'text-halo-width': 2.0
                }
              },
              {
                id: 'carpark-pins',
                type: 'symbol',
                source: 'ski-carparks',
                layout: {
                  'icon-image': ['match', ['get', 'kind'], 'info', 'info-icon', 'peak', 'peak-icon', 'carpark-icon'],
                  'icon-size': ['interpolate', ['linear'], ['zoom'], 11.5, 0.50, 13.5, 0.68, 15.5, 0.85],
                  'icon-allow-overlap': true,
                  'icon-ignore-placement': true
                }
              },
              {
                id: 'sector-labels',
                type: 'symbol',
                source: 'ski-sectors',
                minzoom: 10.2,
                layout: {
                  'icon-image': 'sector-pill',
                  'icon-text-fit': 'both',
                  'icon-text-fit-padding': [2, 5, 2, 5],
                  'icon-allow-overlap': true,
                  'text-field': ['get', 'label'],
                  'text-size': ['interpolate', ['linear'], ['zoom'], 10.5, 9.5, 13.0, 10.8, 14.5, 9.5],
                  'text-font': ['Open Sans Semibold'],
                  'text-offset': [0, -1.6],
                  'text-padding': 4,
                  'text-allow-overlap': true
                },
                paint: {
                  'text-color': '#f8fafc',
                  'text-opacity': ['interpolate', ['linear'], ['zoom'], 13.7, 0.96, 14.7, 0.0],
                  'icon-opacity': ['interpolate', ['linear'], ['zoom'], 13.7, 0.92, 14.7, 0.0]
                }
              },
              {
                id: 'steep-pin-layer',
                type: 'symbol',
                source: 'ski-steep-pin',
                layout: {
                  'icon-image': 'steep-icon',
                  'icon-size': 0.58,
                  'icon-allow-overlap': true,
                  'icon-ignore-placement': true,
                  'text-field': ['get', 'label'],
                  'text-size': 10.5,
                  'text-font': ['Open Sans Semibold'],
                  'text-offset': [0, 1.3],
                  'text-anchor': 'top',
                  'text-allow-overlap': true
                },
                paint: {
                  'text-color': '#ffffff',
                  'text-halo-color': '#991b1b',
                  'text-halo-width': 2.0
                }
              },
              {
                id: 'user-loc-heading',
                type: 'symbol',
                source: 'ski-user-loc',
                filter: ['has', 'heading'],
                layout: {
                  'icon-image': 'user-heading-cone',
                  'icon-size': ['interpolate', ['linear'], ['zoom'], 12, 0.95, 14, 1.15, 16, 1.35],
                  'icon-rotate': ['get', 'heading'],
                  'icon-rotation-alignment': 'map',
                  'icon-pitch-alignment': 'map',
                  'icon-allow-overlap': true,
                  'icon-ignore-placement': true
                }
              },
              {
                id: 'user-loc-halo',
                type: 'circle',
                source: 'ski-user-loc',
                paint: {
                  'circle-radius': 20,
                  'circle-color': 'rgba(56, 189, 248, 0.25)',
                  'circle-stroke-color': 'rgba(56, 189, 248, 0.7)',
                  'circle-stroke-width': 1.5
                }
              },
              {
                id: 'user-loc-dot',
                type: 'circle',
                source: 'ski-user-loc',
                paint: {
                  'circle-radius': 7.5,
                  'circle-color': '#0ea5e9',
                  'circle-stroke-color': '#ffffff',
                  'circle-stroke-width': 2.8
                }
              }
            ]
  };
}

function registerPisteMapIcons(pisteMapInstance) {
          const mkBadge = (bg, drawFn, fg = '#ffffff', ring = '#ffffff') => {
            const c = document.createElement('canvas');
            c.width = 64; c.height = 64;
            const ctx = c.getContext('2d');
            ctx.fillStyle = bg;
            ctx.beginPath(); ctx.arc(32, 32, 26, 0, Math.PI * 2); ctx.fill();
            ctx.lineWidth = 4; ctx.strokeStyle = ring; ctx.stroke();
            ctx.fillStyle = fg; ctx.strokeStyle = fg; ctx.lineCap = 'round';
            drawFn(ctx);
            return ctx.getImageData(0, 0, 64, 64);
          };
          pisteMapInstance.addImage('rest-icon', mkBadge('#ea580c', ctx => {
            ctx.lineWidth = 2.8;
            ctx.beginPath(); ctx.moveTo(23, 18); ctx.lineTo(23, 28); ctx.moveTo(19, 18); ctx.lineTo(19, 25); ctx.moveTo(27, 18); ctx.lineTo(27, 25); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(19, 25); ctx.quadraticCurveTo(23, 30, 27, 25); ctx.stroke();
            ctx.lineWidth = 3.2;
            ctx.beginPath(); ctx.moveTo(23, 28); ctx.lineTo(23, 45); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(41, 18); ctx.quadraticCurveTo(46, 24, 42, 32); ctx.lineTo(42, 45); ctx.lineTo(39, 45); ctx.lineTo(39, 18); ctx.closePath(); ctx.fill();
          }), { pixelRatio: 2 });
          pisteMapInstance.addImage('cafe-icon', mkBadge('#92400e', ctx => {
            ctx.fillRect(20, 24, 18, 13);
            ctx.beginPath(); ctx.arc(29, 37, 9, 0, Math.PI); ctx.fill();
            ctx.lineWidth = 3;
            ctx.beginPath(); ctx.arc(39, 30, 4.5, -Math.PI / 2, Math.PI / 2); ctx.stroke();
            ctx.lineWidth = 2.4;
            ctx.beginPath(); ctx.moveTo(24, 20); ctx.lineTo(24, 16); ctx.moveTo(30, 20); ctx.lineTo(30, 15); ctx.moveTo(35, 20); ctx.lineTo(35, 16); ctx.stroke();
          }), { pixelRatio: 2 });
          pisteMapInstance.addImage('bar-icon', mkBadge('#eab308', ctx => {
            ctx.fillRect(21, 22, 16, 22);
            ctx.lineWidth = 3;
            ctx.beginPath(); ctx.arc(38, 32, 4.5, -Math.PI / 2, Math.PI / 2); ctx.stroke();
            ctx.beginPath(); ctx.arc(25, 20, 4, 0, Math.PI * 2); ctx.arc(31, 19, 4.5, 0, Math.PI * 2); ctx.arc(35, 21, 3.5, 0, Math.PI * 2); ctx.fill();
          }), { pixelRatio: 2 });
          pisteMapInstance.addImage('gate-icon', mkBadge('#dc2626', ctx => {
            ctx.lineWidth = 3.6;
            ctx.beginPath(); ctx.moveTo(21, 44); ctx.lineTo(21, 20); ctx.moveTo(43, 44); ctx.lineTo(43, 20); ctx.moveTo(18, 22); ctx.lineTo(46, 22); ctx.moveTo(21, 31); ctx.lineTo(43, 31); ctx.stroke();
          }), { pixelRatio: 2 });
          pisteMapInstance.addImage('tree-icon', mkBadge('#15803d', ctx => {
            ctx.beginPath(); ctx.moveTo(32, 14); ctx.lineTo(44, 30); ctx.lineTo(37, 30); ctx.lineTo(46, 42); ctx.lineTo(18, 42); ctx.lineTo(27, 30); ctx.lineTo(20, 30); ctx.closePath(); ctx.fill();
            ctx.fillRect(29, 42, 6, 7);
          }), { pixelRatio: 2 });
          pisteMapInstance.addImage('carpark-icon', mkBadge('#1d4ed8', ctx => {
            ctx.font = 'bold 30px -apple-system, BlinkMacSystemFont, sans-serif';
            ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
            ctx.fillText('P', 32, 34);
          }), { pixelRatio: 2 });
          pisteMapInstance.addImage('info-icon', mkBadge('#0d9488', ctx => {
            ctx.font = 'bold 32px Georgia, serif';
            ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
            ctx.fillText('i', 32, 34);
          }), { pixelRatio: 2 });
          pisteMapInstance.addImage('peak-icon', mkBadge('#7c3aed', ctx => {
            ctx.beginPath();
            ctx.moveTo(32, 16);
            ctx.lineTo(48, 44);
            ctx.lineTo(16, 44);
            ctx.closePath();
            ctx.fill();
            ctx.fillStyle = '#7c3aed';
            ctx.beginPath();
            ctx.moveTo(26, 28);
            ctx.lineTo(30, 32);
            ctx.lineTo(34, 28);
            ctx.lineTo(38, 31);
            ctx.lineTo(43, 40);
            ctx.lineTo(21, 40);
            ctx.closePath();
            ctx.fill();
          }), { pixelRatio: 2 });
          pisteMapInstance.addImage('station-gondola', mkBadge('#0f172a', ctx => {
            ctx.lineWidth = 2.8;
            ctx.beginPath(); ctx.moveTo(32, 13); ctx.lineTo(32, 21); ctx.moveTo(23, 13); ctx.lineTo(41, 13); ctx.stroke();
            ctx.fillStyle = '#38bdf8';
            ctx.fillRect(20, 22, 24, 14);
            ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.4; ctx.strokeRect(20, 22, 24, 22);
            ctx.fillStyle = '#fb923c'; ctx.fillRect(21, 36, 22, 7);
          }), { pixelRatio: 2 });
          pisteMapInstance.addImage('station-chair', mkBadge('#1e293b', ctx => {
            ctx.lineWidth = 3;
            ctx.beginPath(); ctx.moveTo(32, 14); ctx.lineTo(32, 26); ctx.moveTo(21, 26); ctx.lineTo(43, 26); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(23, 26); ctx.lineTo(23, 39); ctx.lineTo(41, 39); ctx.lineTo(41, 26); ctx.stroke();
            ctx.fillStyle = '#fb923c'; ctx.fillRect(22, 34, 20, 6);
            ctx.lineWidth = 2.6; ctx.beginPath(); ctx.moveTo(27, 40); ctx.lineTo(27, 47); ctx.moveTo(37, 40); ctx.lineTo(37, 47); ctx.stroke();
          }), { pixelRatio: 2 });
          pisteMapInstance.addImage('station-carpet', mkBadge('#1e293b', ctx => {
            // Conveyor belt / magic carpet track in matching sky-blue & orange accent
            ctx.fillStyle = 'rgba(56,189,248,0.28)';
            ctx.beginPath(); ctx.moveTo(30, 41); ctx.lineTo(48, 41); ctx.lineTo(48, 48); ctx.lineTo(34, 48); ctx.closePath(); ctx.fill();
            ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
            ctx.beginPath(); ctx.moveTo(16, 41); ctx.lineTo(48, 41); ctx.moveTo(16, 48); ctx.lineTo(48, 48); ctx.stroke();
            ctx.strokeStyle = '#fb923c'; ctx.lineWidth = 2.2;
            ctx.beginPath(); ctx.moveTo(18, 44.5); ctx.lineTo(33, 44.5); ctx.stroke();
            // White skier standing on magic carpet with ski pole
            ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#ffffff'; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
            ctx.beginPath(); ctx.arc(31, 18, 3.4, 0, Math.PI * 2); ctx.fill();
            ctx.lineWidth = 3.8;
            ctx.beginPath(); ctx.moveTo(30, 23); ctx.lineTo(25.5, 30); ctx.lineTo(30, 36.5); ctx.lineTo(26, 43); ctx.stroke();
            ctx.lineWidth = 2.8;
            ctx.beginPath(); ctx.moveTo(29.5, 24.5); ctx.lineTo(35, 31.5); ctx.stroke();
            ctx.lineWidth = 1.8;
            ctx.beginPath(); ctx.moveTo(35, 31.5); ctx.lineTo(22, 38); ctx.stroke();
          }), { pixelRatio: 2 });
          pisteMapInstance.addImage('steep-icon', mkBadge('#dc2626', ctx => {
            ctx.lineWidth = 3.2;
            ctx.beginPath(); ctx.moveTo(19, 43); ctx.lineTo(45, 43); ctx.lineTo(45, 21); ctx.closePath(); ctx.stroke();
            ctx.fillStyle = '#fde047';
            ctx.beginPath(); ctx.arc(38, 36, 3.2, 0, Math.PI * 2); ctx.fill();
          }), { pixelRatio: 2 });
          const mkLineArrow = (fill, stroke) => {
            const c = document.createElement('canvas');
            c.width = 32; c.height = 32;
            const ctx = c.getContext('2d');
            ctx.beginPath();
            ctx.moveTo(7, 7.5);
            ctx.lineTo(25.5, 16);
            ctx.lineTo(7, 24.5);
            ctx.lineTo(12.2, 16);
            ctx.closePath();
            ctx.lineJoin = 'round';
            ctx.lineWidth = 4.6;
            ctx.strokeStyle = stroke;
            ctx.stroke();
            ctx.fillStyle = fill;
            ctx.fill();
            return ctx.getImageData(0, 0, 32, 32);
          };
          pisteMapInstance.addImage('piste-arrow-green', mkLineArrow('#15803d', '#ffffff'), { pixelRatio: 2 });
          pisteMapInstance.addImage('piste-arrow-red', mkLineArrow('#dc2626', '#ffffff'), { pixelRatio: 2 });
          pisteMapInstance.addImage('piste-arrow-black', mkLineArrow('#09090b', '#ffffff'), { pixelRatio: 2 });
          pisteMapInstance.addImage('lift-arrow-open', mkLineArrow('#ffffff', '#9a3412'), { pixelRatio: 2 });
          pisteMapInstance.addImage('lift-arrow-standby', mkLineArrow('#ffffff', '#14532d'), { pixelRatio: 2 });
          pisteMapInstance.addImage('lift-arrow-closed', mkLineArrow('#cbd5e1', '#0f172a'), { pixelRatio: 2 });
          const spC = document.createElement('canvas'); spC.width = 48; spC.height = 36;
          const spX = spC.getContext('2d');
          spX.beginPath(); spX.roundRect(2, 2, 44, 32, 16);
          spX.fillStyle = 'rgba(15, 23, 42, 0.86)'; spX.fill();
          spX.lineWidth = 2; spX.strokeStyle = 'rgba(94, 234, 212, 0.58)'; spX.stroke();
          pisteMapInstance.addImage('sector-pill', spX.getImageData(0, 0, 48, 36), {
            pixelRatio: 2, stretchX: [[16, 32]], stretchY: [[12, 24]], content: [12, 6, 36, 30]
          });
          pisteMapInstance.addImage('pikachu-icon', mkBadge('#facc15', ctx => {
            // Centered in 64x64 badge (center 32, 32)
            ctx.fillStyle = '#facc15'; ctx.strokeStyle = '#18181b'; ctx.lineWidth = 2.4;
            // Pointy ears with black tips
            ctx.beginPath(); ctx.moveTo(19, 27); ctx.lineTo(14, 11); ctx.lineTo(28, 21); ctx.closePath(); ctx.fill(); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(45, 27); ctx.lineTo(50, 11); ctx.lineTo(36, 21); ctx.closePath(); ctx.fill(); ctx.stroke();
            ctx.fillStyle = '#18181b';
            ctx.beginPath(); ctx.moveTo(14, 11); ctx.lineTo(19, 15); ctx.lineTo(16, 18); ctx.closePath(); ctx.fill();
            ctx.beginPath(); ctx.moveTo(50, 11); ctx.lineTo(45, 15); ctx.lineTo(48, 18); ctx.closePath(); ctx.fill();
            // Round yellow face centered at (32, 36)
            ctx.fillStyle = '#facc15';
            ctx.beginPath(); ctx.arc(32, 36, 14.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            // Eyes
            ctx.fillStyle = '#18181b';
            ctx.beginPath(); ctx.arc(26.5, 34, 2.5, 0, Math.PI * 2); ctx.arc(37.5, 34, 2.5, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#ffffff';
            ctx.beginPath(); ctx.arc(25.8, 33.2, 0.9, 0, Math.PI * 2); ctx.arc(36.8, 33.2, 0.9, 0, Math.PI * 2); ctx.fill();
            // Red cheeks
            ctx.fillStyle = '#ef4444';
            ctx.beginPath(); ctx.arc(21.5, 39, 3.1, 0, Math.PI * 2); ctx.arc(42.5, 39, 3.1, 0, Math.PI * 2); ctx.fill();
            // Cute w-smile
            ctx.strokeStyle = '#18181b'; ctx.lineWidth = 1.8; ctx.beginPath();
            ctx.moveTo(28, 40.5); ctx.quadraticCurveTo(30, 43, 32, 40.8); ctx.quadraticCurveTo(34, 43, 36, 40.5); ctx.stroke();
          }), { pixelRatio: 2 });
          // Directional GPS heading cone pointing North (0 deg) from center
          (() => {
            const c = document.createElement('canvas');
            c.width = 240; c.height = 240;
            const ctx = c.getContext('2d');
            const cx = 120, cy = 120, rOuter = 112, halfArc = 0.5;
            const a0 = -Math.PI / 2 - halfArc, a1 = -Math.PI / 2 + halfArc;
            const g = ctx.createRadialGradient(cx, cy, 12, cx, cy, rOuter);
            g.addColorStop(0, 'rgba(2, 132, 199, 0.88)');
            g.addColorStop(0.45, 'rgba(14, 165, 233, 0.52)');
            g.addColorStop(0.82, 'rgba(56, 189, 248, 0.18)');
            g.addColorStop(1, 'rgba(56, 189, 248, 0)');
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.moveTo(cx, cy);
            ctx.arc(cx, cy, rOuter, a0, a1);
            ctx.closePath();
            ctx.fill();
            // High-contrast white-tinted side rays for snow glare legibility
            ctx.strokeStyle = 'rgba(224, 242, 254, 0.72)';
            ctx.lineWidth = 2.4;
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(cx, cy);
            ctx.lineTo(cx + Math.cos(a0) * 90, cy + Math.sin(a0) * 90);
            ctx.moveTo(cx, cy);
            ctx.lineTo(cx + Math.cos(a1) * 90, cy + Math.sin(a1) * 90);
            ctx.stroke();
            // Crisp forward pointer chevron right outside the blue dot halo
            ctx.fillStyle = '#ffffff';
            ctx.strokeStyle = '#0284c7';
            ctx.lineWidth = 3;
            ctx.lineJoin = 'round';
            ctx.beginPath();
            ctx.moveTo(cx, cy - 58);
            ctx.lineTo(cx - 11, cy - 38);
            ctx.lineTo(cx, cy - 43);
            ctx.lineTo(cx + 11, cy - 38);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
            pisteMapInstance.addImage('user-heading-cone', ctx.getImageData(0, 0, 240, 240), { pixelRatio: 2 });
          })();
}
