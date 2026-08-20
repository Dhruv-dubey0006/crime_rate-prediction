import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import client from "../api/client";
import TrendChart from "../components/TrendChart";
import { useAuth } from "../context/AuthContext";

const TREND_LABEL = { up: "Rising", down: "Falling", flat: "Stable" };

export default function CityDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [availableCategories, setAvailableCategories] = useState([]);

  const [form, setForm] = useState({ year: new Date().getFullYear(), category: "", cases: "" });
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const load = () => {
    setLoading(true);
    client
      .get(`/cities/${id}`)
      .then((res) => setData(res.data))
      .catch(() => setError("Could not load this city."))
      .finally(() => setLoading(false));
  };

  useEffect(load, [id]);

  useEffect(() => {
    client.get("/categories").then((res) => {
      setAvailableCategories(res.data);
      setForm((f) => (f.category ? f : { ...f, category: res.data[0]?.name || "" }));
    });
  }, []);

  const handleFormChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleAddRecord = async (e) => {
    e.preventDefault();
    setFormError("");
    setSubmitting(true);
    try {
      await client.post("/records", { city: id, ...form, year: Number(form.year), cases: Number(form.cases) });
      setForm({ ...form, cases: "" });
      load();
    } catch (err) {
      setFormError(err.response?.data?.message || "Failed to add record");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteRecord = async (recordId) => {
    if (!confirm("Delete this record?")) return;
    await client.delete(`/records/${recordId}`);
    load();
  };

  if (loading) return <p className="state-message">Loading...</p>;
  if (error) return <p className="state-message error">{error}</p>;
  if (!data) return null;

  const { city, records, yearlyTotals, categoryByYear, forecast, categories } = data;
  const years = yearlyTotals.map((t) => t.year);

  return (
    <div className="container">
      <Link to="/" className="back-link">
        ← Back to dashboard
      </Link>

      <div className="page-head">
        <div>
          <h1>{city.name}</h1>
          <p className="page-subhead">
            {city.state}
            {city.population ? ` · Population ${city.population.toLocaleString()}` : ""}
          </p>
        </div>
      </div>

      {forecast?.nextYear ? (
        <div className={`forecast-card trend-${forecast.trend}`}>
          <div>
            <span className="forecast-label">{forecast.nextYear} forecast (total cases)</span>
            <span className="forecast-value">{forecast.predictedCases}</span>
          </div>
          <div>
            <span className="forecast-label">Trend</span>
            <span className="forecast-value">
              {TREND_LABEL[forecast.trend]} ({forecast.changePercent > 0 ? "+" : ""}
              {forecast.changePercent}%)
            </span>
          </div>
          <div>
            <span className="forecast-label">Fit confidence (R²)</span>
            <span className="forecast-value">{forecast.r2}</span>
          </div>
        </div>
      ) : (
        <p className="state-message">Not enough historical data yet to forecast this city.</p>
      )}

      {yearlyTotals.length > 0 && <TrendChart yearlyTotals={yearlyTotals} forecast={forecast} />}

      {years.length > 0 && (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Category</th>
                {years.map((y) => (
                  <th key={y}>{y}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {categories.map((cat) => (
                <tr key={cat}>
                  <td>{cat}</td>
                  {years.map((y) => (
                    <td key={y}>{categoryByYear[y]?.[cat] ?? "—"}</td>
                  ))}
                </tr>
              ))}
              <tr className="total-row">
                <td>Total</td>
                {years.map((y) => (
                  <td key={y}>{yearlyTotals.find((t) => t.year === y)?.cases ?? 0}</td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      )}

      {user && (
        <section className="manage-section">
          <h2>Manage records</h2>

          <form className="record-form" onSubmit={handleAddRecord}>
            {formError && <p className="form-error">{formError}</p>}
            <label>
              Year
              <input type="number" name="year" value={form.year} onChange={handleFormChange} required />
            </label>
            <label>
              Category
              <select name="category" value={form.category} onChange={handleFormChange} required>
                {availableCategories.length === 0 && <option value="">No categories yet</option>}
                {availableCategories.map((cat) => (
                  <option key={cat._id} value={cat.name}>
                    {cat.name}
                  </option>
                ))}
              </select>
              {availableCategories.length === 0 && (
                <span className="page-subhead">
                  <Link to="/categories">Add a category</Link> before recording data.
                </span>
              )}
            </label>
            <label>
              Cases
              <input
                type="number"
                name="cases"
                min="0"
                value={form.cases}
                onChange={handleFormChange}
                required
              />
            </label>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? "Adding..." : "Add record"}
            </button>
          </form>

          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Year</th>
                  <th>Category</th>
                  <th>Cases</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {records.map((r) => (
                  <tr key={r._id}>
                    <td>{r.year}</td>
                    <td>{r.category}</td>
                    <td>{r.cases}</td>
                    <td>
                      <button className="btn btn-ghost btn-sm" onClick={() => handleDeleteRecord(r._id)}>
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}
