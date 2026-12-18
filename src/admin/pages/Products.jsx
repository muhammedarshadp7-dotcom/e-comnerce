
import { useEffect, useState } from "react";
import "../styles/AdminPages.css";

const API_URL = "http://localhost:3000/products";
const CATEGORY_API_URL = "http://localhost:3000/categories";
const RECYCLE_API_URL = "http://localhost:3000/deletedProducts";

const initialForm = {
  name: "",
  category: "",
  price: "",
  rating: "4.5",
  description: "",
  image: "",
  stock: "",
};

function Products() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // FETCH PRODUCTS
  const fetchProducts = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(API_URL);

      if (!response.ok) {
        throw new Error("Failed to fetch products");
      }

      const data = await response.json();
      setProducts(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // FETCH CATEGORIES
  const fetchCategories = async () => {
    try {
      const response = await fetch(CATEGORY_API_URL);

      if (!response.ok) {
        throw new Error("Failed to fetch categories");
      }

      const data = await response.json();
      setCategories(data);

      return data;
    } catch (err) {
      setError(err.message);
      return [];
    }
  };

  useEffect(() => {
    fetchProducts();
    fetchCategories();
  }, []);

  // HANDLE INPUT
  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // OPEN ADD FORM
  const handleAdd = async () => {
    const data = await fetchCategories();

    setForm({
      ...initialForm,
      category: data[0]?.name || "",
    });

    setEditingId(null);
    setShowForm(true);
  };

  // OPEN EDIT FORM
  const handleEdit = async (product) => {
    await fetchCategories();

    setForm({
      name: product.name || "",
      category: product.category || "",
      price: product.price ?? "",
      rating: product.rating ?? "4.5",
      description: product.description || "",
      image: product.image || "",
      stock: product.stock ?? "",
    });

    setEditingId(product.id);
    setShowForm(true);
  };

  // SAVE PRODUCT
  const handleSubmit = async (e) => {
    e.preventDefault();

    const currentTime = new Date().toISOString();

    const existingProduct = products.find(
      (product) => String(product.id) === String(editingId)
    );

    const productData = {
      ...form,
      price: Number(form.price),
      rating: Number(form.rating),
      stock: Number(form.stock),
      createdAt: existingProduct?.createdAt || currentTime,
      updatedAt: currentTime,
    };

    try {
      const response = await fetch(
        editingId ? `${API_URL}/${editingId}` : API_URL,
        {
          method: editingId ? "PATCH" : "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(productData),
        }
      );

      if (!response.ok) {
        throw new Error("Unable to save product");
      }

      await response.json();

      await fetchProducts();

      setShowForm(false);
      setForm(initialForm);
      setEditingId(null);
    } catch (err) {
      console.error(err);
      setError(err.message);
    }
  };

  // MOVE PRODUCT TO RECYCLE BIN
  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Move this product to Recycle Bin?"
    );

    if (!confirmDelete) return;

    const product = products.find(
      (item) => String(item.id) === String(id)
    );

    if (!product) {
      setError("Product not found");
      return;
    }

    let recycleRecordId = null;

    try {
      // Save product in Recycle Bin
      const recycleResponse = await fetch(RECYCLE_API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          product: product,
          originalProductId: product.id,
          deletedAt: new Date().toISOString(),
        }),
      });

      if (!recycleResponse.ok) {
        throw new Error("Unable to move product to Recycle Bin");
      }

      const recycleRecord = await recycleResponse.json();
      recycleRecordId = recycleRecord.id;

      // Remove product from active products
      const deleteResponse = await fetch(`${API_URL}/${id}`, {
        method: "DELETE",
      });

      if (!deleteResponse.ok) {
        throw new Error("Unable to remove product");
      }

      await fetchProducts();

      
    } catch (err) {
      // Roll back recycle record if product deletion failed
      if (recycleRecordId !== null) {
        await fetch(`${RECYCLE_API_URL}/${recycleRecordId}`, {
          method: "DELETE",
        });
      }

      console.error(err);
      setError(err.message);
    }
  };

  // SEARCH PRODUCTS
  const filteredProducts = products.filter((product) =>
    product.name?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="admin-page">
      <div className="admin-page-heading">
        <div>
          <h1>Products Management</h1>
          <p>Manage your SoleStreet products.</p>
        </div>

        <button className="admin-add-btn" onClick={handleAdd}>
          + Add Product
        </button>
      </div>

      <div className="admin-product-toolbar">
        <input
          type="text"
          placeholder="Search products..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <span>Total Products: {products.length}</span>
      </div>

      {error && <p className="admin-error">{error}</p>}

      {loading ? (
        <p>Loading products...</p>
      ) : (
        <div className="admin-table-container">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>Category</th>
                <th>Price</th>
                <th>Rating</th>
                <th>Stock</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredProducts.length > 0 ? (
                filteredProducts.map((product) => (
                  <tr key={product.id}>
                    <td>
                      <div className="admin-product-info">
                        <img
                          src={product.image}
                          alt={product.name}
                        />
                        <span>{product.name}</span>
                      </div>
                    </td>

                    <td>{product.category}</td>

                    <td>
                      ₹{Number(product.price).toLocaleString("en-IN")}
                    </td>

                    <td>⭐ {product.rating}</td>

                    <td>
                      <span
                        className={
                          Number(product.stock) === 0
                            ? "stock-out"
                            : "stock-available"
                        }
                      >
                        {product.stock}
                      </span>
                    </td>

                    <td>
                      <div className="admin-action-buttons">
                        <button
                          className="admin-edit-btn"
                          onClick={() => handleEdit(product)}
                        >
                          Edit
                        </button>

                        <button
                          className="admin-delete-btn"
                          onClick={() => handleDelete(product.id)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="admin-empty">
                    No products found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* ADD / EDIT PRODUCT FORM */}
      {showForm && (
        <div className="admin-modal-overlay">
          <div className="admin-product-modal">
            <h2>
              {editingId ? "Edit Product" : "Add New Product"}
            </h2>

            <form onSubmit={handleSubmit}>
              <label>Product Name</label>
              <input
                type="text"
                name="name"
                value={form.name}
                onChange={handleChange}
                required
              />

              <label>Category</label>
              <select
                name="category"
                value={form.category}
                onChange={handleChange}
                required
              >
                <option value="">Select Category</option>

                {categories.map((category) => (
                  <option
                    key={category.id}
                    value={category.name}
                  >
                    {category.name}
                  </option>
                ))}
              </select>

              <label>Price</label>
              <input
                type="number"
                name="price"
                value={form.price}
                onChange={handleChange}
                min="0"
                required
              />

              <label>Rating</label>
              <input
                type="number"
                name="rating"
                value={form.rating}
                onChange={handleChange}
                min="0"
                max="5"
                step="0.1"
                required
              />

              <label>Description</label>
              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                required
              />

              <label>Image URL</label>
              <input
                type="url"
                name="image"
                value={form.image}
                onChange={handleChange}
                required
              />

              <label>Stock Quantity</label>
              <input
                type="number"
                name="stock"
                value={form.stock}
                onChange={handleChange}
                min="0"
                required
              />

              <div className="admin-modal-actions">
                <button
                  type="submit"
                  className="admin-add-btn"
                  disabled={categories.length === 0}
                >
                  {editingId ? "Update Product" : "Save Product"}
                </button>

                <button
                  type="button"
                  className="admin-cancel-btn"
                  onClick={() => setShowForm(false)}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Products;
