
import { useEffect, useState } from "react";
import "../styles/AdminCategories.css";

const API_URL = `${import.meta.env.VITE_API_URL}/categories`;

function Categories() {
  const [categories, setCategories] = useState([]);
  const [categoryName, setCategoryName] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch categories
  const fetchCategories = async () => {
    try {
      setLoading(true);
      const response = await fetch(API_URL);

      if (!response.ok) {
        throw new Error("Failed to fetch categories");
      }

      const data = await response.json();
      setCategories(data);
      setError("");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  // Add or update category
  const handleSubmit = async (e) => {
    e.preventDefault();

    const name = categoryName.trim();

    if (!name) {
      setError("Please enter a category name");
      return;
    }

    const alreadyExists = categories.some(
      (category) =>
        category.name.toLowerCase() === name.toLowerCase() &&
        String(category.id) !== String(editingId)
    );

    if (alreadyExists) {
      setError("This category already exists");
      return;
    }

    try {
      const response = await fetch(
        editingId ? `${API_URL}/${editingId}` : API_URL,
        {
          method: editingId ? "PATCH" : "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ name }),
        }
      );

      if (!response.ok) {
        throw new Error("Unable to save category");
      }

      setCategoryName("");
      setEditingId(null);
      setError("");

      await fetchCategories();
    } catch (err) {
      setError(err.message);
    }
  };

  // Edit category
  const handleEdit = (category) => {
    setCategoryName(category.name);
    setEditingId(category.id);
    setError("");
  };

  // Delete category
  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this category?"
    );

    if (!confirmed) return;

    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error("Unable to delete category");
      }

      if (String(editingId) === String(id)) {
        setCategoryName("");
        setEditingId(null);
      }

      await fetchCategories();
    } catch (err) {
      setError(err.message);
    }
  };

  // Cancel editing
  const handleCancel = () => {
    setCategoryName("");
    setEditingId(null);
    setError("");
  };

  return (
    <div className="admin-categories-page">
      <div className="categories-header">
        <div>
          <h1>Categories</h1>
          <p>Manage your product categories</p>
        </div>

        <div className="categories-count">
          {categories.length} Categories
        </div>
      </div>

      <div className="categories-content">
        <div className="category-form-card">
          <h2>{editingId ? "Edit Category" : "Add New Category"}</h2>

          <form onSubmit={handleSubmit}>
            <label>Category Name</label>

            <input
              type="text"
              placeholder="Enter category name"
              value={categoryName}
              onChange={(e) => setCategoryName(e.target.value)}
            />

            <div className="category-form-actions">
              <button type="submit" className="category-save-btn">
                {editingId ? "Update Category" : "Add Category"}
              </button>

              {editingId && (
                <button
                  type="button"
                  className="category-cancel-btn"
                  onClick={handleCancel}
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </div>

        <div className="category-list-card">
          <h2>All Categories</h2>

          {error && <p className="category-error">{error}</p>}

          {loading ? (
            <p>Loading categories...</p>
          ) : categories.length === 0 ? (
            <p className="category-empty">No categories found.</p>
          ) : (
            <div className="category-list">
              {categories.map((category, index) => (
                <div className="category-item" key={category.id}>
                  <div className="category-info">
                    <span className="category-number">
                      {index + 1}
                    </span>
                    <span className="category-name">
                      {category.name}
                    </span>
                  </div>

                  <div className="category-actions">
                    <button
                      onClick={() => handleEdit(category)}
                      className="category-edit-btn"
                    >
                      Edit
                    </button>

                    <button
                      onClick={() => handleDelete(category.id)}
                      className="category-delete-btn"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Categories;
