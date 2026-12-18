
import { useEffect, useState } from "react";
import "../styles/AdminPages.css";

const API_URL = "http://localhost:3000";

function RecycleBin() {
  const [deletedProducts, setDeletedProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // FETCH DELETED PRODUCTS
  const fetchDeletedProducts = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        `${API_URL}/deletedProducts`
      );

      if (!response.ok) {
        throw new Error("Failed to fetch deleted products");
      }

      const data = await response.json();
      setDeletedProducts(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDeletedProducts();
  }, []);

  // RESTORE PRODUCT
  const handleRestore = async (record) => {
    const confirmRestore = window.confirm(
      "Are you sure you want to restore this product?"
    );

    if (!confirmRestore) return;

    const product = record.product || record;

    try {
      // Restore product to products collection
      const restoreResponse = await fetch(
        `${API_URL}/products`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            ...product,
            id: record.originalProductId ?? product.id,
          }),
        }
      );

      if (!restoreResponse.ok) {
        throw new Error("Failed to restore product");
      }

      // Remove product from Recycle Bin
      const deleteResponse = await fetch(
        `${API_URL}/deletedProducts/${record.id}`,
        {
          method: "DELETE",
        }
      );

      if (!deleteResponse.ok) {
        // Roll back restored product if bin deletion fails
        await fetch(
          `${API_URL}/products/${record.originalProductId ?? product.id}`,
          { method: "DELETE" }
        );

        throw new Error(
          "Could not remove product from Recycle Bin"
        );
      }

      alert("Product restored successfully!");
      fetchDeletedProducts();
    } catch (err) {
      setError(err.message);
    }
  };

  // PERMANENTLY DELETE PRODUCT
  const handlePermanentDelete = async (id) => {
    const confirmDelete = window.confirm(
      "This product will be permanently deleted. Continue?"
    );

    if (!confirmDelete) return;

    try {
      const response = await fetch(
        `${API_URL}/deletedProducts/${id}`,
        {
          method: "DELETE",
        }
      );

      if (!response.ok) {
        throw new Error("Failed to permanently delete product");
      }

      alert("Product permanently deleted!");
      fetchDeletedProducts();
    } catch (err) {
      setError(err.message);
    }
  };

  // EMPTY RECYCLE BIN
  const handleEmptyBin = async () => {
    if (deletedProducts.length === 0) return;

    const confirmEmpty = window.confirm(
      "Are you sure you want to permanently delete all products?"
    );

    if (!confirmEmpty) return;

    try {
      const responses = await Promise.all(
        deletedProducts.map((record) =>
          fetch(
            `${API_URL}/deletedProducts/${record.id}`,
            { method: "DELETE" }
          )
        )
      );

      if (responses.some((response) => !response.ok)) {
        throw new Error("Failed to empty Recycle Bin");
      }

      alert("Recycle Bin emptied successfully!");
      fetchDeletedProducts();
    } catch (err) {
      setError(err.message);
      fetchDeletedProducts();
    }
  };

  if (loading) {
    return (
      <div className="admin-page recycle-bin-page">
        <h2>Loading Recycle Bin...</h2>
      </div>
    );
  }

  return (
    <div className="admin-page recycle-bin-page">

      {/* HEADER */}
      <div className="admin-page-header">
        <div>
          <h1>Recycle Bin</h1>
          <p>Manage your deleted products</p>
        </div>

        {deletedProducts.length > 0 && (
          <button
            className="delete-btn"
            onClick={handleEmptyBin}
          >
            Empty Recycle Bin
          </button>
        )}
      </div>

      {error && (
        <p className="error-message">{error}</p>
      )}

      {/* PRODUCTS TABLE */}
      <div className="admin-table-container">

        {deletedProducts.length === 0 ? (
          <div className="empty-state">
            <h3>Recycle Bin is Empty</h3>
            <p>Deleted products will appear here.</p>
          </div>
        ) : (
          <table className="admin-table">

            <thead>
              <tr>
                <th>Image</th>
                <th>Product Name</th>
                <th>Category</th>
                <th>Price</th>
                <th>Deleted Date</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {deletedProducts.map((record) => {
                const product = record.product || record;

                return (
                  <tr key={record.id}>

                    <td>
                      <img
                        src={product.image}
                        alt={product.name}
                        className="admin-product-image"
                      />
                    </td>

                    <td>{product.name}</td>

                    <td>{product.category}</td>

                    <td>
                      ₹{Number(product.price || 0).toLocaleString("en-IN")}
                    </td>

                    <td>
                      {record.deletedAt
                        ? new Date(
                            record.deletedAt
                          ).toLocaleDateString("en-IN")
                        : "-"}
                    </td>

                    <td>
                      <div className="admin-action-buttons">

                        <button
                          className="edit-btn"
                          onClick={() => handleRestore(record)}
                        >
                          Restore
                        </button>

                        <button
                          className="delete-btn"
                          onClick={() =>
                            handlePermanentDelete(record.id)
                          }
                        >
                          Delete Permanently
                        </button>

                      </div>
                    </td>

                  </tr>
                );
              })}
            </tbody>

          </table>
        )}
      </div>
    </div>
  );
}

export default RecycleBin;
