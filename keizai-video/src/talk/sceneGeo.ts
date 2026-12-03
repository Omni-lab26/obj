import {
  geoCentroid,
  geoGraticule10,
  geoMercator,
  geoNaturalEarth1,
  geoPath,
  GeoProjection,
} from "d3-geo";
import type {
  Feature,
  FeatureCollection,
  Geometry,
  MultiPolygon,
  Polygon,
  Position,
} from "geojson";
import { feature, mesh } from "topojson-client";
import type { GeometryCollection, Topology } from "topojson-specification";
import worldTopo from "world-atlas/countries-50m.json";

// Country shapes for scene maps: Natural Earth (public domain) via world-atlas.
const world = worldTopo as unknown as Topology;
const raw = feature(
  world,
  world.objects.countries as GeometryCollection,
) as FeatureCollection<Geometry>;

const RUSSIA = "643";
const JAPAN = "392";

/** Iturup, Kunashir, Shikotan and the Habomai islets: drawn as part of Japan. */
const isNorthernTerritory = (rings: Position[][]) => {
  const [lon, lat] = geoCentroid({ type: "Polygon", coordinates: rings });
  return lon > 145.2 && lon < 149.3 && lat > 43.2 && lat < 45.9;
};
const polygons = (g: Geometry): Position[][][] =>
  g.type === "Polygon"
    ? [(g as Polygon).coordinates]
    : g.type === "MultiPolygon"
      ? (g as MultiPolygon).coordinates
      : [];

const islands = polygons(
  raw.features.find((f) => String(f.id) === RUSSIA)!.geometry,
).filter(isNorthernTerritory);
if (islands.length === 0) throw new Error("Northern Territories not found");

const countries: Feature<Geometry>[] = raw.features.map((f) => {
  const id = String(f.id);
  if (id === RUSSIA) {
    const rest = polygons(f.geometry).filter((p) => !isNorthernTerritory(p));
    return { ...f, geometry: { type: "MultiPolygon", coordinates: rest } };
  }
  if (id === JAPAN) {
    const all = [...polygons(f.geometry), ...islands];
    return { ...f, geometry: { type: "MultiPolygon", coordinates: all } };
  }
  return f;
});

const land = feature(
  world,
  world.objects.land as GeometryCollection,
) as FeatureCollection<Geometry>;
// Borders are the arcs two countries share; the islands share none, so no line is drawn to Russia.
const borders = mesh(
  world,
  world.objects.countries as GeometryCollection,
  (a, b) => a !== b,
);

export type LonLat = [number, number];
export type MapView = {
  /** The point [lon, lat] placed at the middle of the canvas */
  center: LonLat;
  /** d3 projection scale (pixels per radian; about 150 shows the whole world) */
  scale: number;
  /** d3 rotation [λ, φ, γ]; by default the centre's longitude faces the viewer */
  rotate?: [number, number] | [number, number, number];
  /** Mercator (default) or Natural Earth for world-wide views */
  proj?: "mercator" | "natural";
};

export type SceneMap = {
  project: (p: LonLat) => [number, number];
  land: string;
  borders: string;
  graticule: string;
  /** Path of the countries with these ISO 3166 numeric codes */
  region: (ids: (string | number)[]) => string;
};

const code = (id: string | number) => String(id).padStart(3, "0");
const cache = new Map<string, SceneMap>();

/** Projection and static paths for one map view, computed once. */
export const sceneMap = (view: MapView): SceneMap => {
  const key = JSON.stringify(view);
  const hit = cache.get(key);
  if (hit) return hit;
  const projection: GeoProjection = (
    view.proj === "natural" ? geoNaturalEarth1() : geoMercator()
  )
    .rotate(view.rotate ?? [-view.center[0], 0, 0])
    .scale(view.scale)
    .translate([960, 540]);
  // Shift so that the centre point lands in the middle of the canvas, whatever the rotation.
  const c = projection(view.center)!;
  projection.translate([1920 - c[0], 1080 - c[1]]);
  // Nothing outside the canvas (plus a margin) is ever seen: the camera never zooms out past it.
  projection.clipExtent([
    [-80, -80],
    [2000, 1160],
  ]);
  const path = geoPath(projection);
  const regions = new Map<string, string>();
  const map: SceneMap = {
    project: (p) => projection(p) ?? [-9999, -9999],
    land: path(land) ?? "",
    borders: path(borders) ?? "",
    graticule: path(geoGraticule10()) ?? "",
    region: (ids) => {
      const k = ids.map(code).join(",");
      if (!regions.has(k)) {
        const want = new Set(ids.map(code));
        const fc: FeatureCollection<Geometry> = {
          type: "FeatureCollection",
          features: countries.filter((f) => want.has(String(f.id))),
        };
        if (fc.features.length === 0)
          throw new Error(`No country with code ${k}`);
        regions.set(k, path(fc) ?? "");
      }
      return regions.get(k)!;
    },
  };
  cache.set(key, map);
  return map;
};
