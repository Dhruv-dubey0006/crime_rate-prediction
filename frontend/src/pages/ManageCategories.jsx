import { useEffect, useState } from "react";
import client from "../api/client";

export default function ManageCategories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState("");
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  const load = () => {
    setLoading(true);
    client
      .get("/categories")
      .then((res) => setCategories(res.data))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const handleAddCategory = async (e) => {
    e.preventDefault();
    setFormError("");
    setSubmitting(true);
    try {
      await client.post("/categories", { name });
      setName("");
      load();
    } catch (err) {
      setFormError(err.response?.data?.message || "Failed to add category");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteCategory = async (id) => {
    if (!confirm("Delete this category?")) return;
    setDeleteError("");
    try {
      await client.delete(`/categories/${id}`);
      load();
    } catch (err) {
      setDeleteError(err.response?.data?.message || "Failed to delete category");
    }
  };

  return (
    <div className="container">
      <h1>Manage Categories</h1>
      <p className="page-subhead">Add or remove the crime categories used when recording data for a city.</p>

      <form className="record-form" onSubmit={handleAddCategory}>
        {formError && <p className="form-error">{formError}</p>}
        <label>
          Category name
          <input type="text" name="name" value={name} onChange={(e) => setName(e.target.value)} required />
        </label>
        <button type="submit" className="btn btn-primary" disabled={submitting}>
          {submitting ? "Adding..." : "Add category"}
        </button>
      </form>

      {loading && <p className="state-message">Loading...</p>}
      {deleteError && <p className="form-error">{deleteError}</p>}

      <div className="table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>Category</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {categories.map((c) => (
              <tr key={c._id}>
                <td>{c.name}</td>
                <td>
                  <button className="btn btn-ghost btn-sm" onClick={() => handleDeleteCategory(c._id)}>
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!loading && categories.length === 0 && (
          <p className="state-message">No categories yet. Add one above.</p>
        )}
      </div>
    </div>
  );
}
