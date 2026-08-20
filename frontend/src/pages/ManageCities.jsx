import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import client from "../api/client";

export default function ManageCities() {
  const [cities, setCities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ name: "", state: "", population: "" });
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const load = () => {
    setLoading(true);
    client
      .get("/cities")
      .then((res) => setCities(res.data))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleAddCity = async (e) => {
    e.preventDefault();
    setFormError("");
    setSubmitting(true);
    try {
      await client.post("/cities", {
        name: form.name,
        state: form.state,
        population: form.population ? Number(form.population) : undefined,
      });
      setForm({ name: "", state: "", population: "" });
      load();
    } catch (err) {
      setFormError(err.response?.data?.message || "Failed to add city");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteCity = async (id) => {
    if (!confirm("Delete this city and all of its crime records?")) return;
    await client.delete(`/cities/${id}`);
    load();
  };

  return (
    <div className="container">
      <h1>Manage Cities</h1>
      <p className="page-subhead">Add a new city, then open it to add yearly crime records.</p>

      <form className="record-form" onSubmit={handleAddCity}>
        {formError && <p className="form-error">{formError}</p>}
        <label>
          City name
          <input type="text" name="name" value={form.name} onChange={handleChange} required />
        </label>
        <label>
          State
          <input type="text" name="state" value={form.state} onChange={handleChange} required />
        </label>
        <label>
          Population (optional)
          <input type="number" name="population" min="0" value={form.population} onChange={handleChange} />
        </label>
        <button type="submit" className="btn btn-primary" disabled={submitting}>
          {submitting ? "Adding..." : "Add city"}
        </button>
      </form>

      {loading && <p className="state-message">Loading...</p>}

      <div className="table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>City</th>
              <th>State</th>
              <th>Population</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {cities.map((c) => (
              <tr key={c._id}>
                <td>
                  <Link to={`/cities/${c._id}`}>{c.name}</Link>
                </td>
                <td>{c.state}</td>
                <td>{c.population ? c.population.toLocaleString() : "—"}</td>
                <td>
                  <button className="btn btn-ghost btn-sm" onClick={() => handleDeleteCity(c._id)}>
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
