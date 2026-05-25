import { useEffect, useMemo, useRef, useState } from "react";

const LEAFLET_CSS_URL = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
const LEAFLET_JS_URL = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";

type LeafletWindow = Window & {
  L?: any;
};

export type PropertyMapPoint = {
  id: string;
  title: string;
  city?: string;
  muhalla?: string;
  addressText?: string;
  priceText?: string;
  areaText?: string;
  propertyType?: string;
  listingType?: string;
  latitude?: number | null;
  longitude?: number | null;
};

type PropertyMapProps = {
  points: PropertyMapPoint[];
  height?: string;
  zoom?: number;
  selectedPointId?: string;
  showPopup?: boolean;
  emptyText?: string;
  satellite?: boolean;
  onPointClick?: (point: PropertyMapPoint) => void;
};

type GroupedMapPoint = {
  key: string;
  latitude: number;
  longitude: number;
  points: PropertyMapPoint[];
};

const defaultCenter = {
  latitude: 31.7554,
  longitude: 72.9146,
};

let leafletLoadPromise: Promise<any> | null = null;

function loadLeaflet() {
  const browserWindow = window as LeafletWindow;

  if (browserWindow.L) {
    return Promise.resolve(browserWindow.L);
  }

  if (leafletLoadPromise) {
    return leafletLoadPromise;
  }

  leafletLoadPromise = new Promise((resolve, reject) => {
    const existingCss = document.querySelector(
      `link[href="${LEAFLET_CSS_URL}"]`
    );

    if (!existingCss) {
      const css = document.createElement("link");
      css.rel = "stylesheet";
      css.href = LEAFLET_CSS_URL;
      document.head.appendChild(css);
    }

    const existingScript = document.querySelector(
      `script[src="${LEAFLET_JS_URL}"]`
    ) as HTMLScriptElement | null;

    if (existingScript) {
      if (browserWindow.L) {
        resolve(browserWindow.L);
        return;
      }

      existingScript.addEventListener("load", () => {
        if (browserWindow.L) {
          resolve(browserWindow.L);
        } else {
          reject(new Error("Map library failed to load."));
        }
      });

      existingScript.addEventListener("error", () => {
        reject(new Error("Map library failed to load."));
      });

      return;
    }

    const script = document.createElement("script");
    script.src = LEAFLET_JS_URL;
    script.async = true;

    script.onload = () => {
      if (browserWindow.L) {
        resolve(browserWindow.L);
      } else {
        reject(new Error("Map library failed to load."));
      }
    };

    script.onerror = () => {
      reject(new Error("Map library failed to load."));
    };

    document.body.appendChild(script);
  });

  return leafletLoadPromise;
}

function isValidCoordinate(latitude?: number | null, longitude?: number | null) {
  if (latitude === null || latitude === undefined) return false;
  if (longitude === null || longitude === undefined) return false;

  const lat = Number(latitude);
  const lng = Number(longitude);

  if (Number.isNaN(lat)) return false;
  if (Number.isNaN(lng)) return false;
  if (lat < -90 || lat > 90) return false;
  if (lng < -180 || lng > 180) return false;

  return true;
}

function getValidPoints(points: PropertyMapPoint[]) {
  return points.filter((point) =>
    isValidCoordinate(point.latitude, point.longitude)
  );
}

function normalizeListingText(value?: string) {
  const cleanValue = (value || "").toLowerCase().trim();

  if (cleanValue === "sell") return "Sale";
  if (cleanValue === "sale") return "Sale";
  if (cleanValue === "rent") return "Rent";

  return cleanValue || "Property";
}

function escapeHtml(value?: string) {
  if (!value) return "";

  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function getGroupKey(point: PropertyMapPoint) {
  const latitude = Number(point.latitude).toFixed(5);
  const longitude = Number(point.longitude).toFixed(5);

  return `${latitude},${longitude}`;
}

function groupPoints(points: PropertyMapPoint[]) {
  const groups = new Map<string, GroupedMapPoint>();

  points.forEach((point) => {
    const key = getGroupKey(point);
    const latitude = Number(point.latitude);
    const longitude = Number(point.longitude);

    const existing = groups.get(key);

    if (existing) {
      existing.points.push(point);
      return;
    }

    groups.set(key, {
      key,
      latitude,
      longitude,
      points: [point],
    });
  });

  return Array.from(groups.values());
}

function buildSinglePropertyHtml(point: PropertyMapPoint) {
  const location = [point.muhalla, point.city].filter(Boolean).join(", ");
  const listingText = normalizeListingText(point.listingType);
  const propertyType = point.propertyType || "Property";

  return `
    <div style="min-width:250px; max-width:310px;">
      <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap;">
        <span style="display:inline-flex; align-items:center; border-radius:999px; background:#020617; color:#fff; padding:4px 9px; font-size:11px; font-weight:800;">
          ${escapeHtml(listingText)}
        </span>
        <span style="display:inline-flex; align-items:center; border-radius:999px; background:#f1f5f9; color:#334155; padding:4px 9px; font-size:11px; font-weight:700; text-transform:capitalize;">
          ${escapeHtml(propertyType)}
        </span>
      </div>

      <div style="margin-top:10px; font-size:15px; font-weight:800; color:#0f172a; line-height:1.35;">
        ${escapeHtml(point.title)}
      </div>

      ${
        point.priceText
          ? `<div style="margin-top:8px; font-size:15px; font-weight:900; color:#0f172a;">${escapeHtml(
              point.priceText
            )}</div>`
          : ""
      }

      ${
        point.areaText
          ? `<div style="margin-top:6px; font-size:13px; font-weight:700; color:#475569;">Area: ${escapeHtml(
              point.areaText
            )}</div>`
          : ""
      }

      ${
        location
          ? `<div style="margin-top:7px; font-size:12px; color:#64748b; line-height:1.45;">${escapeHtml(
              location
            )}</div>`
          : ""
      }

      ${
        point.addressText
          ? `<div style="margin-top:6px; font-size:12px; color:#64748b; line-height:1.45;">${escapeHtml(
              point.addressText
            )}</div>`
          : ""
      }

      <button
        type="button"
        data-property-id="${escapeHtml(point.id)}"
        style="margin-top:12px; width:100%; border:0; border-radius:11px; background:#020617; color:white; padding:10px 12px; font-size:12px; font-weight:800; cursor:pointer;"
      >
        View property
      </button>
    </div>
  `;
}

function buildGroupedPropertiesHtml(group: GroupedMapPoint) {
  if (group.points.length === 1) {
    return buildSinglePropertyHtml(group.points[0]);
  }

  const location = [group.points[0]?.muhalla, group.points[0]?.city]
    .filter(Boolean)
    .join(", ");

  const cards = group.points
    .map((point) => {
      const listingText = normalizeListingText(point.listingType);
      const propertyType = point.propertyType || "Property";

      return `
        <div style="border:1px solid #e2e8f0; border-radius:14px; padding:11px; background:#fff; margin-top:9px;">
          <div style="display:flex; align-items:center; justify-content:space-between; gap:8px;">
            <span style="border-radius:999px; background:#020617; color:#fff; padding:3px 8px; font-size:10px; font-weight:800;">
              ${escapeHtml(listingText)}
            </span>
            <span style="font-size:11px; font-weight:700; color:#64748b; text-transform:capitalize;">
              ${escapeHtml(propertyType)}
            </span>
          </div>

          <div style="margin-top:8px; font-size:13px; font-weight:800; color:#0f172a; line-height:1.35;">
            ${escapeHtml(point.title)}
          </div>

          <div style="margin-top:7px; display:grid; grid-template-columns:1fr; gap:3px;">
            ${
              point.priceText
                ? `<div style="font-size:12px; font-weight:900; color:#0f172a;">${escapeHtml(
                    point.priceText
                  )}</div>`
                : ""
            }
            ${
              point.areaText
                ? `<div style="font-size:12px; font-weight:700; color:#475569;">Area: ${escapeHtml(
                    point.areaText
                  )}</div>`
                : ""
            }
            ${
              point.muhalla || point.city
                ? `<div style="font-size:11px; color:#64748b;">${escapeHtml(
                    [point.muhalla, point.city].filter(Boolean).join(", ")
                  )}</div>`
                : ""
            }
          </div>

          <button
            type="button"
            data-property-id="${escapeHtml(point.id)}"
            style="margin-top:9px; width:100%; border:0; border-radius:10px; background:#020617; color:white; padding:8px 10px; font-size:11px; font-weight:800; cursor:pointer;"
          >
            View
          </button>
        </div>
      `;
    })
    .join("");

  return `
    <div style="min-width:290px; max-width:340px;">
      <div style="display:flex; align-items:center; justify-content:space-between; gap:10px;">
        <div>
          <div style="font-size:15px; font-weight:900; color:#0f172a;">
            ${group.points.length} properties here
          </div>
          ${
            location
              ? `<div style="margin-top:3px; font-size:12px; color:#64748b;">${escapeHtml(
                  location
                )}</div>`
              : ""
          }
        </div>

        <span style="border-radius:999px; background:#020617; color:#fff; padding:6px 10px; font-size:12px; font-weight:900;">
          ${group.points.length}
        </span>
      </div>

      <div style="margin-top:10px; max-height:340px; overflow-y:auto; padding-right:3px;">
        ${cards}
      </div>
    </div>
  `;
}

function createMarkerIcon(L: any, group: GroupedMapPoint) {
  const count = group.points.length;
  const firstPoint = group.points[0];
  const listingText = normalizeListingText(firstPoint.listingType);
  const label = count > 1 ? count.toString() : listingText;

  return L.divIcon({
    className: "property-map-custom-marker",
    html: `
      <div style="
        position:relative;
        display:flex;
        align-items:center;
        justify-content:center;
        min-width:${count > 1 ? "38px" : "60px"};
        height:35px;
        padding:0 10px;
        border-radius:999px;
        background:#020617;
        color:#ffffff;
        font-size:12px;
        font-weight:900;
        box-shadow:0 12px 30px rgba(2,6,23,0.35);
        border:2px solid rgba(255,255,255,0.95);
        white-space:nowrap;
      ">
        ${escapeHtml(label)}
        <span style="
          position:absolute;
          left:50%;
          bottom:-7px;
          width:13px;
          height:13px;
          background:#020617;
          border-right:2px solid rgba(255,255,255,0.95);
          border-bottom:2px solid rgba(255,255,255,0.95);
          transform:translateX(-50%) rotate(45deg);
        "></span>
      </div>
    `,
    iconSize: [count > 1 ? 42 : 66, 45],
    iconAnchor: [count > 1 ? 21 : 33, 43],
    popupAnchor: [0, -40],
  });
}

export default function PropertyMap({
  points,
  height = "420px",
  zoom = 13,
  selectedPointId,
  showPopup = true,
  emptyText = "No map location available yet.",
  satellite = true,
  onPointClick,
}: PropertyMapProps) {
  const mapElementRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<any>(null);
  const markerLayerRef = useRef<any>(null);
  const tileLayerRef = useRef<any>(null);
  const [loadError, setLoadError] = useState("");

  const validPoints = useMemo(() => getValidPoints(points), [points]);
  const groupedPoints = useMemo(() => groupPoints(validPoints), [validPoints]);

  useEffect(() => {
    let cancelled = false;

    const setupMap = async () => {
      try {
        const L = await loadLeaflet();

        if (cancelled || !mapElementRef.current) return;

        if (!mapRef.current) {
          const startPoint = validPoints[0];

          const center = startPoint
            ? [Number(startPoint.latitude), Number(startPoint.longitude)]
            : [defaultCenter.latitude, defaultCenter.longitude];

          mapRef.current = L.map(mapElementRef.current, {
            zoomControl: true,
            scrollWheelZoom: false,
          }).setView(center, zoom);

          markerLayerRef.current = L.layerGroup().addTo(mapRef.current);
        }

        if (tileLayerRef.current) {
          mapRef.current.removeLayer(tileLayerRef.current);
        }

        tileLayerRef.current = satellite
          ? L.tileLayer(
              "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
              {
                maxZoom: 19,
                attribution:
                  "Tiles &copy; Esri &mdash; Source: Esri, Maxar, Earthstar Geographics",
              }
            )
          : L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
              maxZoom: 19,
              attribution:
                '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
            });

        tileLayerRef.current.addTo(mapRef.current);
        setLoadError("");

        window.setTimeout(() => {
          mapRef.current?.invalidateSize();
        }, 150);
      } catch (error) {
        console.log("Map load error:", error);

        if (!cancelled) {
          setLoadError("Could not load map.");
        }
      }
    };

    setupMap();

    return () => {
      cancelled = true;
    };
  }, [validPoints, zoom, satellite]);

  useEffect(() => {
    let cancelled = false;

    const renderMarkers = async () => {
      try {
        const L = await loadLeaflet();

        if (cancelled || !mapRef.current || !markerLayerRef.current) return;

        markerLayerRef.current.clearLayers();

        if (groupedPoints.length === 0) {
          mapRef.current.setView(
            [defaultCenter.latitude, defaultCenter.longitude],
            13
          );

          window.setTimeout(() => {
            mapRef.current?.invalidateSize();
          }, 150);

          return;
        }

        const bounds = L.latLngBounds([]);

        groupedPoints.forEach((group) => {
          const marker = L.marker([group.latitude, group.longitude], {
            title:
              group.points.length > 1
                ? `${group.points.length} properties`
                : group.points[0].title,
            icon: createMarkerIcon(L, group),
          });

          if (showPopup) {
            marker.bindPopup(buildGroupedPropertiesHtml(group), {
              closeButton: true,
              maxWidth: 370,
              className:
                group.points.length > 1
                  ? "property-map-popup-group"
                  : "property-map-popup-single",
            });
          }

          marker.addTo(markerLayerRef.current);
          bounds.extend([group.latitude, group.longitude]);

          const isSelected = group.points.some(
            (point) => selectedPointId === point.id
          );

          if (isSelected && showPopup) {
            window.setTimeout(() => {
              marker.openPopup();
            }, 250);
          }
        });

        if (groupedPoints.length === 1) {
          const group = groupedPoints[0];
          mapRef.current.setView([group.latitude, group.longitude], zoom);
        } else {
          mapRef.current.fitBounds(bounds, {
            padding: [45, 45],
            maxZoom: 17,
          });
        }

        window.setTimeout(() => {
          mapRef.current?.invalidateSize();
        }, 150);
      } catch (error) {
        console.log("Map marker render error:", error);
      }
    };

    renderMarkers();

    return () => {
      cancelled = true;
    };
  }, [groupedPoints, selectedPointId, showPopup, zoom]);

  useEffect(() => {
    const handlePopupButtonClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;

      if (!target) return;

      const propertyId = target.getAttribute("data-property-id");

      if (!propertyId) return;

      const point = validPoints.find((item) => item.id === propertyId);

      if (point && onPointClick) {
        onPointClick(point);
      }
    };

    document.addEventListener("click", handlePopupButtonClick);

    return () => {
      document.removeEventListener("click", handlePopupButtonClick);
    };
  }, [validPoints, onPointClick]);

  if (loadError) {
    return (
      <div
        className="flex items-center justify-center rounded-2xl border border-slate-200 bg-slate-50 text-sm font-medium text-slate-500"
        style={{ height }}
      >
        {loadError}
      </div>
    );
  }

  return (
    <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-slate-100">
      {validPoints.length === 0 ? (
        <div
          className="absolute inset-0 z-10 flex items-center justify-center bg-slate-50 px-4 text-center text-sm font-medium text-slate-500"
          style={{ height }}
        >
          {emptyText}
        </div>
      ) : null}

      <div ref={mapElementRef} style={{ height, width: "100%" }} />
    </div>
  );
}