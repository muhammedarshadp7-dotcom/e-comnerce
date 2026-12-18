
import { NavLink } from "react-router-dom";

function AdminSidebar() {
  return (
    <aside className="admin-sidebar">

      {/* Logo */}
      <div className="admin-sidebar-logo">
        <div className="admin-logo-icon">S</div>
        <h2>Sole<span>Street</span></h2>
      </div>

      {/* Admin Label */}
      <div className="admin-sidebar-label">
        ADMIN MENU
      </div>

      {/* Navigation */}
      <nav className="admin-sidebar-nav">

        <NavLink
          to="/admin"
          end
          className={({ isActive }) =>
            isActive ? "admin-nav-link active" : "admin-nav-link"
          }
        >
          <span className="admin-nav-icon">▦</span>
          <span>Dashboard</span>
        </NavLink>

        <NavLink
          to="/admin/products"
          className={({ isActive }) =>
            isActive ? "admin-nav-link active" : "admin-nav-link"
          }
        >
          <span className="admin-nav-icon">◈</span>
          <span>Products</span>
        </NavLink>

        <NavLink
          to="/admin/users"
          className={({ isActive }) =>
            isActive ? "admin-nav-link active" : "admin-nav-link"
          }
        >
          <span className="admin-nav-icon">♙</span>
          <span>Users</span>
        </NavLink>

        <NavLink
          to="/admin/orders"
          className={({ isActive }) =>
            isActive ? "admin-nav-link active" : "admin-nav-link"
          }
        >
          <span className="admin-nav-icon">▤</span>
          <span>Orders</span>
        </NavLink>

        <NavLink
          to="/admin/categories"
          className={({ isActive }) =>
            isActive ? "admin-nav-link active" : "admin-nav-link"
          }
        >
          <span className="admin-nav-icon">▧</span>
          <span>Categories</span>
        </NavLink>

        {/* Recycle Bin */}
        <NavLink
          to="/admin/recycle-bin"
          className={({ isActive }) =>
            isActive ? "admin-nav-link active" : "admin-nav-link"
          }
        >
          <span className="admin-nav-icon">♲</span>
          <span>Recycle Bin</span>
        </NavLink>

      </nav>

      {/* Sidebar Footer */}
      <div className="admin-sidebar-footer">
        <p>SOLE-STREET</p>
        <span>Admin Dashboard</span>
      </div>

    </aside>
  );
}

export default AdminSidebar;
