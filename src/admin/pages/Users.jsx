
import { useEffect, useState } from "react";
import "../styles/AdminPages.css";

const API_URL = "http://localhost:3000/users";

function Users() {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedUser, setSelectedUser] = useState(null);
  const [updatingUser, setUpdatingUser] = useState(null);

  // FETCH USERS
  const fetchUsers = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(API_URL);

      if (!response.ok) {
        throw new Error("Failed to fetch users");
      }

      const data = await response.json();
      setUsers(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  // SEARCH USERS
  const filteredUsers = users.filter((user) => {
    const name = user.name?.toLowerCase() || "";
    const email = user.email?.toLowerCase() || "";
    const searchText = search.toLowerCase();

    return (
      name.includes(searchText) ||
      email.includes(searchText)
    );
  });

  // BLOCK / UNBLOCK USER
  const handleToggleBlock = async (user) => {
    const isBlocked = user.blocked === true;
    const action = isBlocked ? "unblock" : "block";

    const confirmAction = window.confirm(
      `Are you sure you want to ${action} this user?`
    );

    if (!confirmAction) return;

    try {
      setUpdatingUser(user.id);
      setError("");

      const response = await fetch(`${API_URL}/${user.id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          blocked: !isBlocked,
        }),
      });

      if (!response.ok) {
        throw new Error(`Failed to ${action} user`);
      }

      const updatedUser = await response.json();

      setUsers((prev) =>
        prev.map((item) =>
          String(item.id) === String(user.id)
            ? updatedUser
            : item
        )
      );

      if (String(selectedUser?.id) === String(user.id)) {
        setSelectedUser(updatedUser);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setUpdatingUser(null);
    }
  };

  return (
    // Users.jsx
<div className="admin-page admin-users-page">
      <div className="admin-page-heading">
        <div>
          <h1>Users Management</h1>
          <p>Manage your registered customers.</p>
        </div>
      </div>

      <div className="admin-product-toolbar">
        <input
          type="text"
          placeholder="Search by name or email..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <span>Total Users: {users.length}</span>
      </div>

      {error && <p className="admin-error">{error}</p>}

      {loading ? (
        <p>Loading users...</p>
      ) : (
        <div className="admin-table-container">
          <table className="admin-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Customer Name</th>
                <th>Email</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredUsers.length > 0 ? (
                filteredUsers.map((user) => (
                  <tr key={user.id}>
                    <td>#{user.id}</td>

                    <td>
                      <div className="admin-user-info">
                        <div className="admin-user-avatar">
                          {user.name?.charAt(0).toUpperCase() || "U"}
                        </div>
                        <span>{user.name}</span>
                      </div>
                    </td>

                    <td>{user.email}</td>

                    <td>
                      <span
                        className={`user-status ${
                          user.blocked ? "blocked" : "active"
                        }`}
                      >
                        {user.blocked ? "Blocked" : "Active"}
                      </span>
                    </td>

                    <td>
                      <div className="admin-action-buttons">
                        <button
                          className="admin-edit-btn"
                          onClick={() => setSelectedUser(user)}
                        >
                          View
                        </button>

                        <button
                          className={
                            user.blocked
                              ? "admin-unblock-btn"
                              : "admin-block-btn"
                          }
                          disabled={updatingUser === user.id}
                          onClick={() => handleToggleBlock(user)}
                        >
                          {updatingUser === user.id
                            ? "Please wait..."
                            : user.blocked
                            ? "Unblock"
                            : "Block"}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" className="admin-empty">
                    No users found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* CUSTOMER DETAILS MODAL */}
      {selectedUser && (
        <div className="admin-modal-overlay">
          <div className="admin-user-modal">
            <h2>Customer Details</h2>

            <div className="admin-user-detail">
              <strong>User ID:</strong>
              <span>{selectedUser.id}</span>
            </div>

            <div className="admin-user-detail">
              <strong>Name:</strong>
              <span>{selectedUser.name}</span>
            </div>

            <div className="admin-user-detail">
              <strong>Email:</strong>
              <span>{selectedUser.email}</span>
            </div>

            <div className="admin-user-detail">
              <strong>Status:</strong>
              <span>
                {selectedUser.blocked ? "Blocked" : "Active"}
              </span>
            </div>

            <button
              className="admin-cancel-btn"
              onClick={() => setSelectedUser(null)}
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default Users;
