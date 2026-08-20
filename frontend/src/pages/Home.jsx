import { useEffect, useMemo, useState } from "react";
import client from "../api/client";
import CityCard from "../components/CityCard";

export default function Home() {
  const [cities, setCities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [stateFilter, setStateFilter] = useState("");

  useEffect(() => {
    client
      .get("/cities")
      .then((res) => setCities(res.data))
      .catch(() => setError("Could not load cities right now."))
      .finally(() => setLoading(false));
  }, []);

  const states = useMemo(() => [...new Set(cities.map((c) => c.state))].sort(), [cities]);

  const filtered = cities.filter((c) => {
    const matchesSearch = c.name.toLowerCase().includes(search.toLowerCase());
    const matchesState = !stateFilter || c.state === stateFilter;
    return matchesSearch && matchesState;
  });

  const risingCount = cities.filter((c) => c.forecast?.trend === "up").length;

  return (
    <div className="container">
      <section className="hero">
        <h1>City Crime Trends &amp; Forecast</h1>
        <p>
          Browse historical crime data across cities and see a next-year forecast computed with
          linear trend regression.
        </p>
      </section>

      {!loading && !error && (
        <div className="stat-row">
          <div className="stat-tile">
            <span className="stat-tile-value">{cities.length}</span>
            <span className="stat-tile-label">Cities tracked</span>
          </div>
          <div className="stat-tile">
            <span className="stat-tile-value">{risingCount}</span>
            <span className="stat-tile-label">Cities trending up</span>
          </div>
        </div>
      )}

      <div className="filters-bar">
        <input
          type="text"
          placeholder="Search by city name..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="filter-search"
        />
        <select value={stateFilter} onChange={(e) => setStateFilter(e.target.value)}>
          <option value="">All states</option>
          {states.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      {loading && <p className="state-message">Loading cities...</p>}
      {error && <p className="state-message error">{error}</p>}
      {!loading && !error && filtered.length === 0 && (
        <p className="state-message">No cities found. Try a different filter.</p>
      )}

      <div className="city-grid">
        {filtered.map((city) => (
          <CityCard key={city._id} city={city} />
        ))}
      </div>
    </div>
  );
}
