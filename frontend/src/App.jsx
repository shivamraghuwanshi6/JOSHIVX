import { useEffect, useMemo, useState, useCallback } from "react";
import {
  MapContainer, TileLayer, Marker, Polyline, Tooltip, ZoomControl, useMap, useMapEvents,
} from "react-leaflet";
import L from "leaflet";
import "./App.css";

/* =====================================================================
   INDIA DESTINATIONS  (n = name, s = state, c = category, p = [lat, lon],
   b = best time to visit, w = Wikipedia page, d = short description)
   ===================================================================== */
const DESTINATIONS = [
  // Cities
  { n: "Delhi", s: "Delhi", c: "city", p: [28.6139, 77.209], b: "Oct – Mar", w: "Delhi", d: "India's capital. Old Delhi's markets, the Red Fort, India Gate and great street food." },
  { n: "Mumbai", s: "Maharashtra", c: "city", p: [19.076, 72.8777], b: "Nov – Feb", w: "Mumbai", d: "The city that never sleeps. Marine Drive, Gateway of India and Bollywood." },
  { n: "Bengaluru", s: "Karnataka", c: "city", p: [12.9716, 77.5946], b: "Oct – Feb", w: "Bengaluru", d: "India's tech capital with parks, cafes, breweries and pleasant weather." },
  { n: "Chennai", s: "Tamil Nadu", c: "city", p: [13.0827, 80.2707], b: "Nov – Feb", w: "Chennai", d: "Marina Beach, old temples, classical music and South Indian food." },
  { n: "Kolkata", s: "West Bengal", c: "city", p: [22.5726, 88.3639], b: "Oct – Mar", w: "Kolkata", d: "The cultural capital. Victoria Memorial, trams, sweets and book streets." },
  { n: "Hyderabad", s: "Telangana", c: "city", p: [17.385, 78.4867], b: "Oct – Feb", w: "Hyderabad, India", d: "Charminar, Golconda Fort and the famous Hyderabadi biryani." },
  { n: "Bhopal", s: "Madhya Pradesh", c: "city", p: [23.2599, 77.4126], b: "Oct – Mar", w: "Bhopal", d: "The City of Lakes. Upper Lake, Taj-ul-Masajid and Bhimbetka caves nearby." },

  // Hills
  { n: "Manali", s: "Himachal Pradesh", c: "hill", p: [32.2432, 77.1892], b: "Mar – Jun, Dec – Feb", w: "Manali, Himachal Pradesh", d: "Snow, Solang Valley, Rohtang Pass and adventure sports." },
  { n: "Shimla", s: "Himachal Pradesh", c: "hill", p: [31.1048, 77.1734], b: "Mar – Jun, Dec – Jan", w: "Shimla", d: "Colonial hill station with the Mall Road and the toy train." },
  { n: "Munnar", s: "Kerala", c: "hill", p: [10.0889, 77.0595], b: "Sep – Mar", w: "Munnar", d: "Endless tea gardens, mist and cool mountain air." },
  { n: "Darjeeling", s: "West Bengal", c: "hill", p: [27.041, 88.2663], b: "Mar – May, Oct – Dec", w: "Darjeeling", d: "Tea estates, the toy train and sunrise views of Kanchenjunga." },
  { n: "Ooty", s: "Tamil Nadu", c: "hill", p: [11.4102, 76.695], b: "Oct – Jun", w: "Ooty", d: "The Nilgiri hills. Botanical garden, lake and the mountain railway." },
  { n: "Leh", s: "Ladakh", c: "hill", p: [34.1526, 77.577], b: "Jun – Sep", w: "Leh", d: "High-altitude desert, monasteries, Pangong Lake and bike trips." },

  // Beaches
  { n: "Goa", s: "Goa", c: "beach", p: [15.2993, 74.124], b: "Nov – Feb", w: "Goa", d: "Beaches, old Portuguese churches, seafood and nightlife." },
  { n: "Gokarna", s: "Karnataka", c: "beach", p: [14.5479, 74.3188], b: "Oct – Mar", w: "Gokarna, Karnataka", d: "A quieter beach town with temples and clean, calm beaches." },
  { n: "Puducherry", s: "Puducherry", c: "beach", p: [11.9416, 79.8083], b: "Oct – Mar", w: "Puducherry (city)", d: "French Quarter, yellow villas, cafes and Auroville." },
  { n: "Havelock Island", s: "Andaman & Nicobar", c: "beach", p: [11.976, 92.984], b: "Nov – Apr", w: "Swaraj Dweep", d: "Crystal-clear water, scuba diving and Radhanagar Beach." },
  { n: "Kovalam", s: "Kerala", c: "beach", p: [8.4004, 76.9787], b: "Oct – Mar", w: "Kovalam", d: "Crescent beaches, a lighthouse and Ayurvedic spas." },

  // Heritage
  { n: "Jaipur", s: "Rajasthan", c: "heritage", p: [26.9124, 75.7873], b: "Oct – Mar", w: "Jaipur", d: "The Pink City. Amber Fort, Hawa Mahal and City Palace." },
  { n: "Agra", s: "Uttar Pradesh", c: "heritage", p: [27.1767, 78.0081], b: "Oct – Mar", w: "Agra", d: "Home of the Taj Mahal, Agra Fort and Fatehpur Sikri." },
  { n: "Udaipur", s: "Rajasthan", c: "heritage", p: [24.5854, 73.7125], b: "Sep – Mar", w: "Udaipur", d: "The City of Lakes. Palaces, boat rides and sunsets." },
  { n: "Hampi", s: "Karnataka", c: "heritage", p: [15.335, 76.46], b: "Oct – Feb", w: "Hampi", d: "Ruins of the Vijayanagara empire among giant boulders." },
  { n: "Khajuraho", s: "Madhya Pradesh", c: "heritage", p: [24.8318, 79.9199], b: "Oct – Mar", w: "Khajuraho Group of Monuments", d: "UNESCO temples famous for their detailed stone carvings." },
  { n: "Sanchi", s: "Madhya Pradesh", c: "heritage", p: [23.4793, 77.7396], b: "Oct – Mar", w: "Sanchi", d: "The Great Stupa, one of the oldest stone structures in India." },
  { n: "Jaisalmer", s: "Rajasthan", c: "heritage", p: [26.9157, 70.9083], b: "Nov – Feb", w: "Jaisalmer", d: "The Golden City. A living fort, havelis and Thar desert camps." },
  { n: "Mysuru", s: "Karnataka", c: "heritage", p: [12.2958, 76.6394], b: "Oct – Mar", w: "Mysore", d: "Mysore Palace, silk, sandalwood and the Dasara festival." },

  // Spiritual
  { n: "Varanasi", s: "Uttar Pradesh", c: "spiritual", p: [25.3176, 82.9739], b: "Oct – Mar", w: "Varanasi", d: "Ganga aarti, ghats and one of the oldest cities in the world." },
  { n: "Rishikesh", s: "Uttarakhand", c: "spiritual", p: [30.0869, 78.2676], b: "Sep – Nov, Feb – May", w: "Rishikesh", d: "Yoga capital with river rafting and the Laxman Jhula bridge." },
  { n: "Amritsar", s: "Punjab", c: "spiritual", p: [31.634, 74.8723], b: "Oct – Mar", w: "Amritsar", d: "The Golden Temple, free community meals and the Wagah border." },
  { n: "Ujjain", s: "Madhya Pradesh", c: "spiritual", p: [23.1765, 75.7885], b: "Oct – Mar", w: "Ujjain", d: "Mahakaleshwar Jyotirlinga and the Kumbh Mela city." },
  { n: "Tirupati", s: "Andhra Pradesh", c: "spiritual", p: [13.6288, 79.4192], b: "Sep – Feb", w: "Tirupati", d: "Home of the Tirumala Venkateswara Temple." },
  { n: "Madurai", s: "Tamil Nadu", c: "spiritual", p: [9.9252, 78.1198], b: "Oct – Mar", w: "Madurai", d: "The giant Meenakshi Amman Temple and lively old streets." },
  { n: "Pushkar", s: "Rajasthan", c: "spiritual", p: [26.4897, 74.5511], b: "Oct – Mar", w: "Pushkar", d: "A holy lake, the Brahma Temple and the famous camel fair." },

  // Wildlife
  { n: "Jim Corbett", s: "Uttarakhand", c: "wildlife", p: [29.53, 78.7747], b: "Nov – Jun", w: "Jim Corbett National Park", d: "India's oldest national park. Tigers, elephants and jungle safaris." },
  { n: "Ranthambore", s: "Rajasthan", c: "wildlife", p: [26.0173, 76.5026], b: "Oct – Jun", w: "Ranthambore National Park", d: "Best place to spot wild tigers, with an old fort inside the park." },
  { n: "Kaziranga", s: "Assam", c: "wildlife", p: [26.5775, 93.1711], b: "Nov – Apr", w: "Kaziranga National Park", d: "Home of the one-horned rhinoceros." },
  { n: "Kanha", s: "Madhya Pradesh", c: "wildlife", p: [22.3344, 80.6119], b: "Nov – Jun", w: "Kanha Tiger Reserve", d: "The jungle that inspired The Jungle Book. Tigers and barasingha." },
  { n: "Pachmarhi", s: "Madhya Pradesh", c: "wildlife", p: [22.4674, 78.4346], b: "Oct – Mar", w: "Pachmarhi", d: "Satpura's only hill station. Waterfalls, caves and forest trails." },
  { n: "Periyar", s: "Kerala", c: "wildlife", p: [9.6, 77.17], b: "Sep – May", w: "Periyar National Park", d: "Boat safaris on the lake and spice plantations in Thekkady." },
];

const CATS = {
  all: { label: "All", emoji: "🇮🇳" },
  city: { label: "Cities", emoji: "🏙️" },
  hill: { label: "Hills", emoji: "🏔️" },
  beach: { label: "Beaches", emoji: "🏖️" },
  heritage: { label: "Heritage", emoji: "🏛️" },
  spiritual: { label: "Spiritual", emoji: "🛕" },
  wildlife: { label: "Wildlife", emoji: "🐅" },
};

/* ---------- constants / helpers ---------- */
const NOMINATIM = "https://nominatim.openstreetmap.org";
const STORAGE_KEY = "joshivx.trip.india.v1";
const INDIA_CENTER = [22.5, 79];
const INDIA_BOUNDS = [[3, 64], [40, 100]];

// Free map styles (no API key needed). "Dark" is the normal map darkened with CSS.
const TILES = {
  dark: { label: "Dark", url: "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", attr: "&copy; OpenStreetMap contributors", sub: "abc", max: 19 },
  streets: { label: "Streets", url: "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", attr: "&copy; OpenStreetMap contributors", sub: "abc", max: 19 },
  terrain: { label: "Terrain", url: "https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png", attr: "&copy; OpenStreetMap, SRTM | &copy; OpenTopoMap", sub: "abc", max: 17 },
  satellite: { label: "Satellite", url: "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}", attr: "Tiles &copy; Esri", sub: "", max: 18 },
};

const WMO = {
  0: ["Clear sky", "☀️"], 1: ["Mostly clear", "🌤️"], 2: ["Partly cloudy", "⛅"], 3: ["Cloudy", "☁️"],
  45: ["Fog", "🌫️"], 48: ["Fog", "🌫️"], 51: ["Light drizzle", "🌦️"], 53: ["Drizzle", "🌦️"],
  55: ["Heavy drizzle", "🌧️"], 61: ["Light rain", "🌧️"], 63: ["Rain", "🌧️"], 65: ["Heavy rain", "🌧️"],
  71: ["Light snow", "🌨️"], 73: ["Snow", "🌨️"], 75: ["Heavy snow", "❄️"], 80: ["Rain showers", "🌦️"],
  81: ["Rain showers", "🌧️"], 82: ["Strong showers", "⛈️"], 95: ["Thunderstorm", "⛈️"],
  96: ["Thunderstorm", "⛈️"], 99: ["Thunderstorm", "⛈️"],
};

const haversineKm = (a, b) => {
  const R = 6371, rad = (d) => (d * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat), dLon = rad(b.lon - a.lon);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
};
const uid = () => Math.random().toString(36).slice(2, 9);
const firstPart = (s = "") => s.split(",")[0].trim();

const fromDest = (d) => ({
  name: d.n, state: d.s, sub: `${d.s}, India`, lat: d.p[0], lon: d.p[1],
  best: d.b, desc: d.d, wiki: d.w, cat: d.c,
});
const fromOsm = (r) => {
  const a = r.address || {};
  const state = a.state || a.state_district || "";
  const name = r.name || firstPart(r.display_name);
  return {
    name, state, sub: [a.county || a.state_district, state, "India"].filter(Boolean).filter((v, i, arr) => arr.indexOf(v) === i).join(", "),
    lat: +r.lat, lon: +r.lon, wiki: name,
  };
};

/* ---------- map icons ---------- */
const dotIcon = (emoji, hot) =>
  L.divIcon({
    className: "dot-wrap",
    html: `<div class="dot ${hot ? "dot--hot" : ""}">${emoji}</div>`,
    iconSize: [34, 34],
    iconAnchor: [17, 17],
  });
const numberedIcon = (n, active) =>
  L.divIcon({
    className: "pin-wrap",
    html: `<div class="pin ${active ? "pin--active" : ""}"><span>${n}</span></div>`,
    iconSize: [34, 42],
    iconAnchor: [17, 42],
  });
const previewIcon = L.divIcon({
  className: "pin-wrap",
  html: `<div class="pin pin--preview"><span>★</span></div>`,
  iconSize: [34, 42],
  iconAnchor: [17, 42],
});

function useDebounced(value, delay = 350) {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setV(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return v;
}

/* ---------- small map helpers ---------- */
function MapUpdater({ target }) {
  const map = useMap();
  useEffect(() => {
    if (target) map.flyTo(target.position, target.zoom, { duration: 1.4 });
  }, [map, target]);
  return null;
}
function ClickToPick({ onPick }) {
  useMapEvents({ click: (e) => onPick(e.latlng) });
  return null;
}
function FitTrip({ signal, trip }) {
  const map = useMap();
  useEffect(() => {
    if (!signal || !trip.length) return;
    if (trip.length === 1) return map.flyTo([trip[0].lat, trip[0].lon], 9, { duration: 1.2 });
    map.flyToBounds(L.latLngBounds(trip.map((s) => [s.lat, s.lon])).pad(0.25), { duration: 1.4 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [signal]);
  return null;
}
function LocateMe({ signal, onError }) {
  const map = useMap();
  useEffect(() => {
    if (!signal) return;
    navigator.geolocation?.getCurrentPosition(
      (p) => map.flyTo([p.coords.latitude, p.coords.longitude], 11, { duration: 1.6 }),
      () => onError("Could not find your location")
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [signal]);
  return null;
}

/* =====================================================================
   APP
   ===================================================================== */
export default function App() {
  const [query, setQuery] = useState("");
  const [osmResults, setOsmResults] = useState([]);
  const [loadingSearch, setLoadingSearch] = useState(false);
  const [showSuggest, setShowSuggest] = useState(false);
  const [highlight, setHighlight] = useState(-1);

  const [cat, setCat] = useState("all");
  const [hover, setHover] = useState(null);
  const [selected, setSelected] = useState(null);
  const [target, setTarget] = useState({ position: INDIA_CENTER, zoom: 5 });
  const [info, setInfo] = useState({ loading: false, weather: null, wiki: null });

  const [trip, setTrip] = useState(() => {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || []; } catch { return []; }
  });
  const [activeId, setActiveId] = useState(null);
  const [tileKey, setTileKey] = useState("dark");
  const [tab, setTab] = useState("discover");
  const [dragIdx, setDragIdx] = useState(null);
  const [toast, setToast] = useState("");
  const [fitSignal, setFitSignal] = useState(0);
  const [locateSignal, setLocateSignal] = useState(0);

  const debounced = useDebounced(query);

  const flash = useCallback((msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 2400);
  }, []);

  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(trip)); } catch { /* ignore */ }
  }, [trip]);

  /* ---------- choose a place ---------- */
  const choose = useCallback((place, { fly = true, zoom = 10 } = {}) => {
    setSelected(place);
    setShowSuggest(false);
    setTab("discover");
    if (fly) setTarget({ position: [place.lat, place.lon], zoom });
  }, []);

  /* click on the map: only places inside India are allowed */
  const onMapPick = useCallback(async ({ lat, lng }) => {
    try {
      const r = await fetch(`${NOMINATIM}/reverse?format=jsonv2&lat=${lat}&lon=${lng}&zoom=10&addressdetails=1&accept-language=en`);
      const d = await r.json();
      if (d?.address?.country_code && d.address.country_code !== "in") {
        return flash("Please pick a place inside India 🇮🇳");
      }
      if (d && !d.error) return choose({ ...fromOsm(d), lat, lon: lng }, { fly: false });
    } catch { /* fall through */ }
    choose({ name: "Dropped pin", state: "", sub: `${lat.toFixed(3)}, ${lng.toFixed(3)}`, lat, lon: lng }, { fly: false });
  }, [choose, flash]);

  /* ---------- search: India only, English only ---------- */
  useEffect(() => {
    const q = debounced.trim();
    if (q.length < 3) { setOsmResults([]); return; }
    const ctrl = new AbortController();
    setLoadingSearch(true);
    fetch(
      `${NOMINATIM}/search?format=jsonv2&limit=6&countrycodes=in&addressdetails=1&accept-language=en&q=${encodeURIComponent(q)}`,
      { signal: ctrl.signal }
    )
      .then((r) => r.json())
      .then((data) => setOsmResults(data.map(fromOsm)))
      .catch((e) => { if (e.name !== "AbortError") console.error("Place search failed:", e); })
      .finally(() => setLoadingSearch(false));
    return () => ctrl.abort();
  }, [debounced]);

  const suggestions = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    const local = DESTINATIONS
      .filter((d) => d.n.toLowerCase().includes(q) || d.s.toLowerCase().includes(q))
      .slice(0, 4)
      .map((d) => ({ ...fromDest(d), featured: true }));
    const seen = new Set(local.map((l) => l.name.toLowerCase()));
    const rest = osmResults.filter((r) => !seen.has(r.name.toLowerCase()));
    return [...local, ...rest];
  }, [query, osmResults]);

  const onKey = (e) => {
    if (!suggestions.length) return;
    if (e.key === "ArrowDown") { e.preventDefault(); setHighlight((h) => (h + 1) % suggestions.length); }
    if (e.key === "ArrowUp") { e.preventDefault(); setHighlight((h) => (h <= 0 ? suggestions.length - 1 : h - 1)); }
    if (e.key === "Enter") {
      e.preventDefault();
      const s = suggestions[highlight >= 0 ? highlight : 0];
      choose(s); setQuery(s.name);
    }
    if (e.key === "Escape") setShowSuggest(false);
  };

  /* ---------- weather + Wikipedia (English) ---------- */
  useEffect(() => {
    if (!selected) return;
    const ctrl = new AbortController();
    setInfo({ loading: true, weather: null, wiki: null });
    const weather = fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${selected.lat}&longitude=${selected.lon}` +
        `&current=temperature_2m,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=5`,
      { signal: ctrl.signal }
    ).then((r) => r.json()).catch(() => null);
    const wiki = fetch(
      `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(selected.wiki || selected.name)}`,
      { signal: ctrl.signal }
    ).then((r) => (r.ok ? r.json() : null)).catch(() => null);
    Promise.all([weather, wiki]).then(([w, k]) => {
      if (!ctrl.signal.aborted) setInfo({ loading: false, weather: w, wiki: k && k.type !== "disambiguation" ? k : null });
    });
    return () => ctrl.abort();
  }, [selected]);

  /* ---------- trip actions ---------- */
  const inTrip = (p) => trip.some((s) => Math.abs(s.lat - p.lat) < 0.02 && Math.abs(s.lon - p.lon) < 0.02);

  const addToTrip = (p = selected) => {
    if (!p) return;
    if (inTrip(p)) return flash("Already in your trip");
    const stop = { id: uid(), name: p.name, state: p.state || "", lat: p.lat, lon: p.lon, best: p.best || "", days: 2, note: "" };
    setTrip((t) => [...t, stop]);
    setActiveId(stop.id);
    flash(`${stop.name} added to your trip ✓`);
  };
  const updateStop = (id, patch) => setTrip((t) => t.map((s) => (s.id === id ? { ...s, ...patch } : s)));
  const removeStop = (id) => setTrip((t) => t.filter((s) => s.id !== id));
  const focusStop = (s) => { setActiveId(s.id); setTarget({ position: [s.lat, s.lon], zoom: 9 }); };
  const onDrop = (to) => {
    if (dragIdx === null || dragIdx === to) return;
    setTrip((t) => { const n = [...t]; const [m] = n.splice(dragIdx, 1); n.splice(to, 0, m); return n; });
    setDragIdx(null);
  };
  const clearTrip = () => {
    if (trip.length && window.confirm("Remove all stops from this trip?")) { setTrip([]); setActiveId(null); }
  };
  const moveStop = (i, dir) => {
    const j = i + dir;
    if (j < 0 || j >= trip.length) return;
    setTrip((t) => { const n = [...t]; [n[i], n[j]] = [n[j], n[i]]; return n; });
  };

  // Re-order stops so the total distance is short (nearest-neighbour)
  const optimize = () => {
    if (trip.length < 3) return flash("Add at least 3 stops to optimise");
    const left = [...trip];
    const out = [left.shift()];
    while (left.length) {
      const last = out[out.length - 1];
      let bi = 0, bd = Infinity;
      left.forEach((s, i) => { const d = haversineKm(last, s); if (d < bd) { bd = d; bi = i; } });
      out.push(left.splice(bi, 1)[0]);
    }
    setTrip(out);
    flash("Stops re-ordered for the shortest route ✓");
  };

  const stats = useMemo(() => {
    let km = 0;
    for (let i = 1; i < trip.length; i++) km += haversineKm(trip[i - 1], trip[i]);
    return { km: Math.round(km), days: trip.reduce((n, s) => n + (+s.days || 0), 0) };
  }, [trip]);
  const legKm = (i) => (i === 0 ? null : Math.round(haversineKm(trip[i - 1], trip[i])));

  const exportTrip = () => {
    const lines = ["JOSHIVX - My India Trip", ""];
    trip.forEach((s, i) => lines.push(`${i + 1}. ${s.name}${s.state ? `, ${s.state}` : ""} - ${s.days} day(s)${s.best ? ` - best time: ${s.best}` : ""}${s.note ? ` - ${s.note}` : ""}`));
    lines.push("", `Stops: ${trip.length}`, `Total days: ${stats.days}`, `Approx. distance (straight line): ${stats.km.toLocaleString()} km`);
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([lines.join("\n")], { type: "text/plain" }));
    a.download = "my-india-trip.txt";
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const visible = useMemo(() => DESTINATIONS.filter((d) => cat === "all" || d.c === cat), [cat]);
  const surprise = () => {
    const d = visible[Math.floor(Math.random() * visible.length)];
    choose(fromDest(d));
  };

  const w = info.weather;
  const tile = TILES[tileKey];
  const tripNames = new Set(trip.map((s) => s.name));

  return (
    <div className="app">
      {/* ================= SIDEBAR ================= */}
      <aside className="side">
        <header className="brand">
          <h1>JOSHIVX</h1>
          <p>TRAVEL INTELLIGENCE · INDIA</p>
        </header>

        {/* search */}
        <div className="search">
          <span className="search__icon">⌕</span>
          <input
            value={query}
            placeholder="Search any place in India…"
            onChange={(e) => { setQuery(e.target.value); setShowSuggest(true); setHighlight(-1); }}
            onFocus={() => query && setShowSuggest(true)}
            onBlur={() => setTimeout(() => setShowSuggest(false), 150)}
            onKeyDown={onKey}
          />
          {loadingSearch && <span className="spinner" />}
          {query && !loadingSearch && (
            <button className="search__clear" onClick={() => { setQuery(""); setOsmResults([]); }} aria-label="Clear search">×</button>
          )}
          {showSuggest && suggestions.length > 0 && (
            <ul className="suggest">
              {suggestions.map((r, i) => (
                <li
                  key={`${r.name}-${r.lat}-${i}`}
                  className={i === highlight ? "is-hl" : ""}
                  onMouseEnter={() => setHighlight(i)}
                  onMouseDown={(e) => { e.preventDefault(); choose(r); setQuery(r.name); }}
                >
                  <b>{r.featured ? `${CATS[r.cat].emoji} ` : "📍 "}{r.name}</b>
                  <small>{r.sub}</small>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* tabs */}
        <nav className="tabs">
          <button className={tab === "discover" ? "on" : ""} onClick={() => setTab("discover")}>Discover</button>
          <button className={tab === "trip" ? "on" : ""} onClick={() => setTab("trip")}>
            My Trip {trip.length > 0 && <em>{trip.length}</em>}
          </button>
        </nav>

        <div className="panel">
          {/* ---------- DISCOVER: list ---------- */}
          {tab === "discover" && !selected && (
            <div className="fade-in">
              <div className="cats">
                {Object.entries(CATS).map(([k, c]) => (
                  <button key={k} className={cat === k ? "on" : ""} onClick={() => setCat(k)}>
                    <span>{c.emoji}</span> {c.label}
                  </button>
                ))}
              </div>

              <div className="list-head">
                <span>{visible.length} places in India</span>
                <button className="link" onClick={surprise}>🎲 Surprise me</button>
              </div>

              <div className="dests">
                {visible.map((d) => (
                  <button
                    key={d.n}
                    className={`dest ${hover === d.n ? "is-hot" : ""}`}
                    onMouseEnter={() => setHover(d.n)}
                    onMouseLeave={() => setHover(null)}
                    onClick={() => choose(fromDest(d))}
                  >
                    <span className="dest__emoji">{CATS[d.c].emoji}</span>
                    <span className="dest__txt">
                      <b>{d.n}</b>
                      <small>{d.s} · Best: {d.b}</small>
                    </span>
                    {tripNames.has(d.n) ? <span className="dest__tick">✓</span> : <span className="dest__go">→</span>}
                  </button>
                ))}
              </div>
              <p className="tip-line">💡 You can also click anywhere on the map to explore that place.</p>
            </div>
          )}

          {/* ---------- DISCOVER: selected place ---------- */}
          {tab === "discover" && selected && (
            <article className="card fade-in" key={`${selected.lat}-${selected.lon}`}>
              {info.wiki?.thumbnail?.source && (
                <div className="card__img" style={{ backgroundImage: `url(${info.wiki.originalimage?.source || info.wiki.thumbnail.source})` }} />
              )}
              <div className="card__body">
                <button className="back" onClick={() => { setSelected(null); setTarget({ position: INDIA_CENTER, zoom: 5 }); }}>← All destinations</button>
                <h2>{selected.name}</h2>
                <p className="muted">{selected.sub}</p>

                {selected.best && (
                  <div className="pills">
                    <span className="pill">📅 Best time: {selected.best}</span>
                    {selected.cat && <span className="pill">{CATS[selected.cat].emoji} {CATS[selected.cat].label}</span>}
                  </div>
                )}
                {selected.desc && <p className="desc">{selected.desc}</p>}

                {info.loading && <div className="skeleton" />}

                {w?.current && (
                  <div className="weather">
                    <div className="weather__now">
                      <span className="big">{WMO[w.current.weather_code]?.[1] ?? "🌡️"}</span>
                      <div>
                        <strong>{Math.round(w.current.temperature_2m)}°C</strong>
                        <small>{WMO[w.current.weather_code]?.[0] ?? "—"} · wind {Math.round(w.current.wind_speed_10m)} km/h</small>
                      </div>
                    </div>
                    <div className="weather__days">
                      {w.daily.time.map((d, i) => (
                        <div key={d}>
                          <small>{new Date(d).toLocaleDateString("en-IN", { weekday: "short" })}</small>
                          <span>{WMO[w.daily.weather_code[i]]?.[1] ?? "•"}</span>
                          <small>{Math.round(w.daily.temperature_2m_max[i])}° / {Math.round(w.daily.temperature_2m_min[i])}°</small>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {info.wiki?.extract && <p className="extract">{info.wiki.extract}</p>}

                <div className="actions">
                  <button className="btn btn--primary" onClick={() => addToTrip()}>
                    {inTrip(selected) ? "✓ In your trip" : "＋ Add to trip"}
                  </button>
                  <a className="btn" target="_blank" rel="noreferrer"
                     href={`https://www.google.com/maps/dir/?api=1&destination=${selected.lat},${selected.lon}`}>Directions ↗</a>
                </div>
              </div>
            </article>
          )}

          {/* ---------- MY TRIP ---------- */}
          {tab === "trip" && trip.length === 0 && (
            <div className="empty fade-in">
              <div className="empty__globe">🧳</div>
              <h3>Your trip is empty</h3>
              <p>Pick places in Discover and press “Add to trip”. Then you can set the number of days, change the order and see the route on the map.</p>
              <button className="btn btn--primary" onClick={() => setTab("discover")}>Find places</button>
            </div>
          )}

          {tab === "trip" && trip.length > 0 && (
            <div className="fade-in">
              <div className="stats">
                <div><strong>{trip.length}</strong><small>stops</small></div>
                <div><strong>{stats.days}</strong><small>days</small></div>
                <div><strong>{stats.km.toLocaleString()}</strong><small>km (approx.)</small></div>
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
                    {legKm(i) !== null && <div className="leg">↓ about {legKm(i).toLocaleString()} km</div>}
                    <div className="stop__row">
                      <span className="grip" title="Drag to re-order">⋮⋮</span>
                      <span className="num">{i + 1}</span>
                      <div className="stop__title">
                        <b>{s.name}</b>
                        <small>{s.state || "India"} · {s.days} day{s.days > 1 ? "s" : ""}</small>
                      </div>
                      <div className="mv">
                        <button onClick={(e) => { e.stopPropagation(); moveStop(i, -1); }} disabled={i === 0} aria-label="Move up">▲</button>
                        <button onClick={(e) => { e.stopPropagation(); moveStop(i, 1); }} disabled={i === trip.length - 1} aria-label="Move down">▼</button>
                      </div>
                      <button className="x" onClick={(e) => { e.stopPropagation(); removeStop(s.id); }} aria-label="Remove">×</button>
                    </div>
                    {s.id === activeId && (
                      <div className="stop__edit" onClick={(e) => e.stopPropagation()}>
                        {s.best && <div className="pill">📅 Best time: {s.best}</div>}
                        <label>
                          Days to stay
                          <div className="stepper">
                            <button onClick={() => updateStop(s.id, { days: Math.max(1, s.days - 1) })}>−</button>
                            <span>{s.days}</span>
                            <button onClick={() => updateStop(s.id, { days: s.days + 1 })}>+</button>
                          </div>
                        </label>
                        <textarea
                          rows={2}
                          placeholder="Notes: hotel, food, things to do…"
                          value={s.note}
                          onChange={(e) => updateStop(s.id, { note: e.target.value })}
                        />
                      </div>
                    )}
                  </li>
                ))}
              </ol>

              <div className="actions actions--wrap">
                <button className="btn" onClick={optimize}>✨ Best route</button>
                <button className="btn" onClick={() => setFitSignal((n) => n + 1)}>Show on map</button>
                <button className="btn" onClick={exportTrip}>Download</button>
                <button className="btn btn--danger" onClick={clearTrip}>Clear</button>
              </div>
            </div>
          )}
        </div>
      </aside>

      {/* ================= MAP ================= */}
      <main className={`stage ${tileKey === "dark" ? "is-dark" : ""}`}>
        <MapContainer
          center={INDIA_CENTER}
          zoom={5}
          minZoom={4}
          maxBounds={INDIA_BOUNDS}
          maxBoundsViscosity={0.9}
          zoomControl={false}
          className="map"
        >
          <TileLayer key={tileKey} url={tile.url} attribution={tile.attr} subdomains={tile.sub || "abc"} maxZoom={tile.max} />
          <ZoomControl position="bottomright" />
          <MapUpdater target={target} />
          <ClickToPick onPick={onMapPick} />
          <FitTrip signal={fitSignal} trip={trip} />
          <LocateMe signal={locateSignal} onError={flash} />

          {/* destination dots (hidden once they are in the trip) */}
          {tab === "discover" && visible.filter((d) => !tripNames.has(d.n)).map((d) => (
            <Marker
              key={d.n}
              position={d.p}
              icon={dotIcon(CATS[d.c].emoji, hover === d.n)}
              zIndexOffset={hover === d.n ? 1000 : 0}
              eventHandlers={{
                click: () => choose(fromDest(d)),
                mouseover: () => setHover(d.n),
                mouseout: () => setHover(null),
              }}
            >
              <Tooltip direction="top" offset={[0, -16]} className="tip">{d.n}</Tooltip>
            </Marker>
          ))}

          {/* trip route + numbered stops */}
          {trip.length > 1 && (
            <Polyline positions={trip.map((s) => [s.lat, s.lon])} pathOptions={{ color: "#6ee7f9", weight: 3, dashArray: "8 10" }} />
          )}
          {trip.map((s, i) => (
            <Marker
              key={s.id}
              position={[s.lat, s.lon]}
              icon={numberedIcon(i + 1, s.id === activeId)}
              eventHandlers={{ click: () => { setActiveId(s.id); setTab("trip"); } }}
            >
              <Tooltip direction="top" offset={[0, -38]} className="tip">{s.name}</Tooltip>
            </Marker>
          ))}

          {/* the place you are looking at */}
          {selected && tab === "discover" && <Marker position={[selected.lat, selected.lon]} icon={previewIcon} />}
        </MapContainer>

        <div className="hero">
          <h2>Explore India.</h2>
          <p>Discover your next journey with JOSHIVX.</p>
        </div>

        <div className="layers">
          {Object.entries(TILES).map(([k, t]) => (
            <button key={k} className={tileKey === k ? "on" : ""} onClick={() => setTileKey(k)}>{t.label}</button>
          ))}
        </div>

        <button className="locate" onClick={() => setLocateSignal((n) => n + 1)} title="Find my location">◎</button>
        <button className="recenter" onClick={() => setTarget({ position: INDIA_CENTER, zoom: 5 })} title="Show all of India">🇮🇳</button>

        {toast && <div className="toast">{toast}</div>}
      </main>
    </div>
  );
}