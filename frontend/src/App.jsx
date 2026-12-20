import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import "./App.css";

/* ---------- helpers ---------- */
const NOMINATIM = "https://nominatim.openstreetmap.org";
const STORAGE_KEY = "joshivx.trip.v1";

const TILES = {
  dark: {
    label: "Dark",
    url: "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png",
    attr: "&copy; OpenStreetMap &copy; CARTO",
  },
  streets: {
    label: "Streets",
    url: "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
    attr: "&copy; OpenStreetMap contributors",
  },
  satellite: {
    label: "Satellite",
    url: "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
    attr: "Tiles &copy; Esri",
  },
};

const WMO = {
  0: ["Clear sky", "☀️"], 1: ["Mainly clear", "🌤️"], 2: ["Partly cloudy", "⛅"], 3: ["Overcast", "☁️"],
  45: ["Fog", "🌫️"], 48: ["Rime fog", "🌫️"], 51: ["Light drizzle", "🌦️"], 53: ["Drizzle", "🌦️"],
  55: ["Heavy drizzle", "🌧️"], 61: ["Light rain", "🌧️"], 63: ["Rain", "🌧️"], 65: ["Heavy rain", "🌧️"],
  71: ["Light snow", "🌨️"], 73: ["Snow", "🌨️"], 75: ["Heavy snow", "❄️"], 80: ["Rain showers", "🌦️"],
  81: ["Rain showers", "🌧️"], 82: ["Violent showers", "⛈️"], 95: ["Thunderstorm", "⛈️"],
  96: ["Thunderstorm & hail", "⛈️"], 99: ["Thunderstorm & hail", "⛈️"],
};

const haversineKm = (a, b) => {
  const R = 6371, rad = (d) => (d * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat), dLon = rad(b.lon - a.lon);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
};

const shortName = (place) => (place.name || place.display_name || "").split(",")[0];
const subName = (place) => (place.display_name || "").split(",").slice(1).join(",").trim();
const uid = () => Math.random().toString(36).slice(2, 9);

function useDebounced(value, delay = 1000) {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setV(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return v;
}

const pinIcon = (label, active) =>
  L.divIcon({
    className: "pin-wrap",
    html: `<div class="pin ${active ? "pin--active" : ""}"><span>${label}</span></div>`,
    iconSize: [34, 42],
    iconAnchor: [17, 42],
  });

const previewIcon = L.divIcon({
  className: "pin-wrap",
  html: `<div class="pin pin--preview"><span>★</span></div>`,
  iconSize: [34, 42],
  iconAnchor: [17, 42],
});

/* ---------- app ---------- */
export default function App() {
  const mapEl = useRef(null);
  const map = useRef(null);
  const tileLayer = useRef(null);
  const markerLayer = useRef(null);
  const routeLayer = useRef(null);
  const previewMarker = useRef(null);

  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [highlight, setHighlight] = useState(-1);

  const [selected, setSelected] = useState(null); // place being previewed
  const [info, setInfo] = useState({ loading: false, weather: null, wiki: null });

  const [trip, setTrip] = useState(() => {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || []; } catch { return []; }
  });
  const [activeId, setActiveId] = useState(null);
  const [tileKey, setTileKey] = useState("dark");
  const [dragIdx, setDragIdx] = useState(null);
  const [toast, setToast] = useState("");
  const [tab, setTab] = useState("explore"); // explore | trip

  const debounced = useDebounced(query);

  const flash = useCallback((msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 2200);
  }, []);

  /* persist trip */
  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(trip)); } catch { /* ignore */ }
  }, [trip]);

  /* ---------- select a place ---------- */
  const selectPlace = useCallback((place, { fly = true } = {}) => {
    const p = { ...place, lat: +place.lat, lon: +place.lon };
    setSelected(p);
    setShowResults(false);
    setTab("explore");
    if (!map.current) return;
    if (fly) map.current.flyTo([p.lat, p.lon], 10, { duration: 1.6 });
    if (previewMarker.current) previewMarker.current.remove();
    previewMarker.current = L.marker([p.lat, p.lon], { icon: previewIcon }).addTo(map.current);
  }, []);

  /* ---------- init map ---------- */
  useEffect(() => {
    if (map.current) return;
    map.current = L.map(mapEl.current, { zoomControl: false, worldCopyJump: true, minZoom: 2 }).setView([22, 30], 2);
    L.control.zoom({ position: "bottomright" }).addTo(map.current);
    markerLayer.current = L.layerGroup().addTo(map.current);
    routeLayer.current = L.layerGroup().addTo(map.current);

    map.current.on("click", async (e) => {
      const { lat, lng } = e.latlng;
      try {
        const r = await fetch(`${NOMINATIM}/reverse?format=jsonv2&lat=${lat}&lon=${lng}&zoom=10`);
        const d = await r.json();
        if (d && !d.error) {
          selectPlace({ ...d, lat, lon: lng, name: d.name || d.display_name?.split(",")[0] }, { fly: false });
        } else {
          selectPlace({ place_id: uid(), name: "Dropped pin", display_name: `Dropped pin, ${lat.toFixed(3)}, ${lng.toFixed(3)}`, lat, lon: lng }, { fly: false });
        }
      } catch {
        selectPlace({ place_id: uid(), name: "Dropped pin", display_name: `Dropped pin, ${lat.toFixed(3)}, ${lng.toFixed(3)}`, lat, lon: lng }, { fly: false });
      }
    });
  }, [selectPlace]);

  /* ---------- tile switching ---------- */
  useEffect(() => {
    if (!map.current) return;
    if (tileLayer.current) tileLayer.current.remove();
    const t = TILES[tileKey];
    tileLayer.current = L.tileLayer(t.url, { attribution: t.attr, maxZoom: 19, subdomains: "abcd" }).addTo(map.current);
  }, [tileKey]);

  /* ---------- trip markers + route ---------- */
  useEffect(() => {
    if (!map.current) return;
    markerLayer.current.clearLayers();
    routeLayer.current.clearLayers();
    trip.forEach((s, i) => {
      const m = L.marker([s.lat, s.lon], { icon: pinIcon(i + 1, s.id === activeId) }).addTo(markerLayer.current);
      m.bindTooltip(shortName(s), { direction: "top", offset: [0, -38], className: "tip" });
      m.on("click", () => { setActiveId(s.id); setTab("trip"); });
    });
    if (trip.length > 1) {
      const pts = trip.map((s) => [s.lat, s.lon]);
      L.polyline(pts, { color: "#6ee7f9", weight: 3, opacity: 0.9, dashArray: "8 10" }).addTo(routeLayer.current);
    }
  }, [trip, activeId]);

  /* ---------- autocomplete ---------- */
  useEffect(() => {
    const q = debounced.trim();
    if (q.length < 3) { setResults([]); return; }
    const ctrl = new AbortController();
    setSearching(true);
    fetch(`${NOMINATIM}/search?format=jsonv2&addressdetails=1&limit=6&q=${encodeURIComponent(q)}`, { signal: ctrl.signal })
      .then((r) => r.json())
      .then((d) => { setResults(d); setHighlight(-1); setShowResults(true); })
      .catch(() => {})
      .finally(() => setSearching(false));
    return () => ctrl.abort();
  }, [debounced]);

  /* ---------- weather + wiki for selected place ---------- */
  useEffect(() => {
    if (!selected) return;
    const ctrl = new AbortController();
    setInfo({ loading: true, weather: null, wiki: null });
    const title = shortName(selected);

    const weather = fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${selected.lat}&longitude=${selected.lon}` +
        `&current=temperature_2m,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=5`,
      { signal: ctrl.signal }
    ).then((r) => r.json()).catch(() => null);

    const wiki = fetch(
      `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title)}`,
      { signal: ctrl.signal }
    ).then((r) => (r.ok ? r.json() : null)).catch(() => null);

    Promise.all([weather, wiki]).then(([w, k]) => {
      if (!ctrl.signal.aborted) setInfo({ loading: false, weather: w, wiki: k && k.type !== "disambiguation" ? k : null });
    });
    return () => ctrl.abort();
  }, [selected]);

  /* ---------- trip actions ---------- */
  const addToTrip = () => {
    if (!selected) return;
    if (trip.some((s) => Math.abs(s.lat - selected.lat) < 0.01 && Math.abs(s.lon - selected.lon) < 0.01)) {
      flash("Already in your trip");
      return;
    }
    const stop = {
      id: uid(),
      name: shortName(selected),
      display_name: selected.display_name,
      lat: selected.lat,
      lon: selected.lon,
      days: 2,
      note: "",
    };
    setTrip((t) => [...t, stop]);
    setActiveId(stop.id);
    flash(`${stop.name} added to your trip`);
  };

  const updateStop = (id, patch) => setTrip((t) => t.map((s) => (s.id === id ? { ...s, ...patch } : s)));
  const removeStop = (id) => setTrip((t) => t.filter((s) => s.id !== id));

  const focusStop = (s) => {
    setActiveId(s.id);
    map.current?.flyTo([s.lat, s.lon], 9, { duration: 1.2 });
  };

  const fitTrip = () => {
    if (trip.length === 0) return;
    map.current.flyToBounds(L.latLngBounds(trip.map((s) => [s.lat, s.lon])).pad(0.25), { duration: 1.4 });
  };

  const onDrop = (to) => {
    if (dragIdx === null || dragIdx === to) return;
    setTrip((t) => {
      const next = [...t];
      const [moved] = next.splice(dragIdx, 1);
      next.splice(to, 0, moved);
      return next;
    });
    setDragIdx(null);
  };

  const locate = () => {
    if (!navigator.geolocation) return flash("Geolocation not supported");
    navigator.geolocation.getCurrentPosition(
      (pos) => map.current.flyTo([pos.coords.latitude, pos.coords.longitude], 11, { duration: 1.6 }),
      () => flash("Couldn't get your location")
    );
  };

  const clearTrip = () => {
    if (trip.length && window.confirm("Clear all stops from this trip?")) {
      setTrip([]);
      setActiveId(null);
    }
  };

  const exportTrip = () => {
    const lines = ["JOSHIVX Trip Plan", ""];
    trip.forEach((s, i) => lines.push(`${i + 1}. ${s.display_name} — ${s.days} day(s)${s.note ? ` — ${s.note}` : ""}`));
    lines.push("", `Total distance (straight line): ${stats.km.toLocaleString()} km`, `Total days: ${stats.days}`);
    const blob = new Blob([lines.join("\n")], { type: "text/plain" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "joshivx-trip.txt";
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const stats = useMemo(() => {
    let km = 0;
    for (let i = 1; i < trip.length; i++) km += haversineKm(trip[i - 1], trip[i]);
    return { km: Math.round(km), days: trip.reduce((n, s) => n + (+s.days || 0), 0) };
  }, [trip]);

  const legKm = (i) => (i === 0 ? null : Math.round(haversineKm(trip[i - 1], trip[i])));

  /* ---------- keyboard on search ---------- */
  const onKey = (e) => {
    if (!results.length) return;
    if (e.key === "ArrowDown") { e.preventDefault(); setHighlight((h) => (h + 1) % results.length); }
    if (e.key === "ArrowUp") { e.preventDefault(); setHighlight((h) => (h <= 0 ? results.length - 1 : h - 1)); }
    if (e.key === "Enter") { e.preventDefault(); selectPlace(results[highlight >= 0 ? highlight : 0]); }
    if (e.key === "Escape") setShowResults(false);
  };

  const w = info.weather;

  return (
    <div className="app">
      {/* ---------- sidebar ---------- */}
      <aside className="side">
        <header className="brand">
          <h1>JOSHIVX</h1>
          <p>TRAVEL INTELLIGENCE</p>
        </header>

        <div className="search">
          <span className="search__icon">⌕</span>
          <input
            value={query}
            placeholder="Search a city, landmark or country…"
            onChange={(e) => { setQuery(e.target.value); setShowResults(true); }}
            onFocus={() => results.length && setShowResults(true)}
            onKeyDown={onKey}
          />
          {searching && <span className="spinner" />}
          {query && !searching && (
            <button className="search__clear" onClick={() => { setQuery(""); setResults([]); }} aria-label="Clear">×</button>
          )}
          {showResults && results.length > 0 && (
            <ul className="suggest">
              {results.map((r, i) => (
                <li
                  key={r.place_id}
                  className={i === highlight ? "is-hl" : ""}
                  onMouseEnter={() => setHighlight(i)}
                  onMouseDown={(e) => { e.preventDefault(); selectPlace(r); setQuery(shortName(r)); }}
                >
                  <b>{shortName(r)}</b>
                  <small>{subName(r)}</small>
                </li>
              ))}
            </ul>
          )}
        </div>

        <nav className="tabs">
          <button className={tab === "explore" ? "on" : ""} onClick={() => setTab("explore")}>Explore</button>
          <button className={tab === "trip" ? "on" : ""} onClick={() => setTab("trip")}>
            My Trip {trip.length > 0 && <em>{trip.length}</em>}
          </button>
        </nav>

        <div className="panel">
          {tab === "explore" && (
            selected ? (
              <article className="card fade-in" key={selected.place_id || selected.display_name}>
                {info.wiki?.thumbnail?.source && (
                  <div className="card__img" style={{ backgroundImage: `url(${info.wiki.originalimage?.source || info.wiki.thumbnail.source})` }} />
                )}
                <div className="card__body">
                  <h2>{shortName(selected)}</h2>
                  <p className="muted">{subName(selected)}</p>

                  {info.loading && <div className="skeleton" />}

                  {w?.current && (
                    <div className="weather">
                      <div className="weather__now">
                        <span className="big">{WMO[w.current.weather_code]?.[1] ?? "🌡️"}</span>
                        <div>
                          <strong>{Math.round(w.current.temperature_2m)}°C</strong>
                          <small>{WMO[w.current.weather_code]?.[0] ?? "—"} · {Math.round(w.current.wind_speed_10m)} km/h wind</small>
                        </div>
                      </div>
                      <div className="weather__days">
                        {w.daily.time.map((d, i) => (
                          <div key={d}>
                            <small>{new Date(d).toLocaleDateString("en", { weekday: "short" })}</small>
                            <span>{WMO[w.daily.weather_code[i]]?.[1] ?? "•"}</span>
                            <small>{Math.round(w.daily.temperature_2m_max[i])}° / {Math.round(w.daily.temperature_2m_min[i])}°</small>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {info.wiki?.extract && <p className="extract">{info.wiki.extract}</p>}

                  <div className="actions">
                    <button className="btn btn--primary" onClick={addToTrip}>＋ Add to trip</button>
                    <a className="btn" target="_blank" rel="noreferrer"
                       href={`https://www.google.com/maps/dir/?api=1&destination=${selected.lat},${selected.lon}`}>Directions ↗</a>
                  </div>
                </div>
              </article>
            ) : (
              <div className="empty fade-in">
                <div className="empty__globe">🌍</div>
                <h3>Where to next?</h3>
                <p>Search above, or click anywhere on the map to drop a pin and see weather, a quick overview and add it to your trip.</p>
                <div className="chips">
                  {["Paris", "Tokyo", "Bali", "Reykjavik", "Cape Town", "Goa"].map((c) => (
                    <button key={c} onClick={() => { setQuery(c); }}>{c}</button>
                  ))}
                </div>
              </div>
            )
          )}

          {tab === "trip" && (
            trip.length === 0 ? (
              <div className="empty fade-in">
                <div className="empty__globe">🧳</div>
                <h3>Your trip is empty</h3>
                <p>Add destinations from Explore. You'll be able to reorder them, set days per stop and see the route.</p>
              </div>
            ) : (
              <div className="fade-in">
                <div className="stats">
                  <div><strong>{trip.length}</strong><small>stops</small></div>
                  <div><strong>{stats.days}</strong><small>days</small></div>
                  <div><strong>{stats.km.toLocaleString()}</strong><small>km route</small></div>
                </div>

                <ol className="stops">
                  {trip.map((s, i) => (
                    <li
                      key={s.id}
                      draggable
                      className={`${s.id === activeId ? "is-active" : ""} ${dragIdx === i ? "is-drag" : ""}`}
                      onDragStart={() => setDragIdx(i)}
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={() => onDrop(i)}
                      onDragEnd={() => setDragIdx(null)}
                      onClick={() => focusStop(s)}
                    >
                      {legKm(i) !== null && <div className="leg">↓ {legKm(i).toLocaleString()} km</div>}
                      <div className="stop__row">
                        <span className="grip">⋮⋮</span>
                        <span className="num">{i + 1}</span>
                        <div className="stop__title">
                          <b>{s.name}</b>
                          <small>{s.display_name.split(",").slice(-1)[0].trim()}</small>
                        </div>
                        <button className="x" onClick={(e) => { e.stopPropagation(); removeStop(s.id); }} aria-label="Remove">×</button>
                      </div>
                      {s.id === activeId && (
                        <div className="stop__edit" onClick={(e) => e.stopPropagation()}>
                          <label>
                            Days
                            <div className="stepper">
                              <button onClick={() => updateStop(s.id, { days: Math.max(1, s.days - 1) })}>−</button>
                              <span>{s.days}</span>
                              <button onClick={() => updateStop(s.id, { days: s.days + 1 })}>+</button>
                            </div>
                          </label>
                          <textarea
                            rows={2}
                            placeholder="Notes: hotels, things to do…"
                            value={s.note}
                            onChange={(e) => updateStop(s.id, { note: e.target.value })}
                          />
                        </div>
                      )}
                    </li>
                  ))}
                </ol>

                <div className="actions">
                  <button className="btn" onClick={fitTrip}>Fit on map</button>
                  <button className="btn" onClick={exportTrip}>Export</button>
                  <button className="btn btn--danger" onClick={clearTrip}>Clear</button>
                </div>
              </div>
            )
          )}
        </div>
      </aside>

      {/* ---------- map ---------- */}
      <main className="stage">
        <div ref={mapEl} className="map" />

        <div className="hero">
          <h2>Explore the world.</h2>
          <p>Discover your next journey with JOSHIVX.</p>
        </div>

        <div className="layers">
          {Object.entries(TILES).map(([k, t]) => (
            <button key={k} className={tileKey === k ? "on" : ""} onClick={() => setTileKey(k)}>{t.label}</button>
          ))}
        </div>

        <button className="locate" onClick={locate} title="Find my location">◎</button>

        {toast && <div className="toast">{toast}</div>}
      </main>
    </div>
  );
}