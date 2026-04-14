import { useEffect, useRef, useState, useCallback } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  useMap,
  useMapEvents,
} from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import {
  RiMapPinLine,
  RiSearchLine,
  RiCloseLine,
  RiLoaderLine,
} from "react-icons/ri";

// Fix default marker icon
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

const MapFlyTo = ({ target }) => {
  const map = useMap();
  useEffect(() => {
    if (target)
      map.flyTo([target.lat, target.lng], 15, { animate: true, duration: 1 });
  }, [target, map]);
  return null;
};

const DraggableMarker = ({ position, onMove }) => {
  useMapEvents({
    click(e) {
      onMove(e.latlng);
    },
  });
  return position ? (
    <Marker
      position={position}
      draggable
      eventHandlers={{ dragend: (e) => onMove(e.target.getLatLng()) }}
    />
  ) : null;
};

const MapPicker = ({ value, onChange, height = "300px" }) => {
  const defaultPos = { lat: 30.0444, lng: 31.2357 }; // Cairo
  const [pos, setPos] = useState(
    value?.coordinates
      ? { lat: value.coordinates[1], lng: value.coordinates[0] }
      : null,
  );
  const [address, setAddress] = useState(value?.address || "");
  const [flyTarget, setFlyTarget] = useState(null);

  // Search state
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const debounceRef = useRef(null);

  const reverseGeocode = async (latlng) => {
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/reverse?lat=${latlng.lat}&lon=${latlng.lng}&format=json`,
      );
      const data = await res.json();
      return (
        data.display_name ||
        `${latlng.lat.toFixed(4)}, ${latlng.lng.toFixed(4)}`
      );
    } catch {
      return `${latlng.lat.toFixed(4)}, ${latlng.lng.toFixed(4)}`;
    }
  };

  const handleMove = async (latlng) => {
    setPos(latlng);
    const addr = await reverseGeocode(latlng);
    setAddress(addr);
    onChange?.({
      type: "Point",
      coordinates: [latlng.lng, latlng.lat],
      address: addr,
    });
  };

  const handleGPS = () => {
    navigator.geolocation?.getCurrentPosition((p) =>
      handleMove({ lat: p.coords.latitude, lng: p.coords.longitude }),
    );
  };

  const searchAddress = useCallback(async (q) => {
    if (!q || q.length < 3) {
      setResults([]);
      return;
    }
    setSearching(true);
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(q)}&format=json&limit=5&addressdetails=1`,
      );
      const data = await res.json();
      setResults(data);
      setShowResults(true);
    } catch {
      setResults([]);
    } finally {
      setSearching(false);
    }
  }, []);

  const handleQueryChange = (e) => {
    const val = e.target.value;
    setQuery(val);
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => searchAddress(val), 500);
  };

  const selectResult = async (result) => {
    const latlng = { lat: parseFloat(result.lat), lng: parseFloat(result.lon) };
    setQuery(result.display_name);
    setResults([]);
    setShowResults(false);
    setFlyTarget(latlng);
    await handleMove(latlng);
  };

  const clearSearch = () => {
    setQuery("");
    setResults([]);
    setShowResults(false);
  };

  return (
    <div className="rounded-xl overflow-hidden border border-slate-200">
      {/* Search bar */}
      <div className="relative bg-white border-b border-slate-200 p-2">
        <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2">
          {searching ? (
            <RiLoaderLine
              size={15}
              className="text-slate-400 animate-spin flex-shrink-0"
            />
          ) : (
            <RiSearchLine size={15} className="text-slate-400 flex-shrink-0" />
          )}
          <input
            type="text"
            value={query}
            onChange={handleQueryChange}
            onFocus={() => results.length && setShowResults(true)}
            placeholder="Search address or place..."
            className="flex-1 bg-transparent text-sm text-slate-700 outline-none placeholder:text-slate-400"
          />
          {query && (
            <button type="button" onClick={clearSearch}>
              <RiCloseLine
                size={15}
                className="text-slate-400 hover:text-slate-600"
              />
            </button>
          )}
        </div>

        {/* Dropdown results */}
        {showResults && results.length > 0 && (
          <div className="absolute left-2 right-2 top-full mt-1 bg-white border border-slate-200 rounded-xl shadow-lg z-[2000] max-h-52 overflow-y-auto">
            {results.map((r, i) => (
              <button
                key={i}
                type="button"
                onClick={() => selectResult(r)}
                className="w-full text-left px-4 py-3 hover:bg-slate-50 transition border-b border-slate-50 last:border-0"
              >
                <p className="text-sm font-semibold text-slate-700 truncate">
                  {r.display_name.split(",")[0]}
                </p>
                <p className="text-xs text-slate-400 truncate mt-0.5">
                  {r.display_name}
                </p>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Map */}
      <div style={{ height }} className="relative">
        <MapContainer
          center={pos || defaultPos}
          zoom={pos ? 13 : 11}
          style={{ height: "100%", width: "100%" }}
        >
          <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
          <DraggableMarker position={pos} onMove={handleMove} />
          <MapFlyTo target={flyTarget} />
        </MapContainer>
        <button
          type="button"
          onClick={handleGPS}
          className="absolute bottom-3 right-3 z-[1000] bg-white border border-slate-200 shadow-md rounded-lg px-3 py-2 text-xs font-semibold text-slate-700 flex items-center gap-1.5 hover:bg-slate-50 transition"
        >
          <RiMapPinLine size={14} className="text-primary" /> Use My Location
        </button>
      </div>

      {/* Selected address display */}
      {address && (
        <div className="px-3 py-2 bg-slate-50 border-t border-slate-100 text-xs text-slate-500 flex items-center gap-2">
          <RiMapPinLine size={12} className="text-primary flex-shrink-0" />
          <span className="truncate">{address}</span>
        </div>
      )}
    </div>
  );
};

export default MapPicker;
