
import { useDispatch, useSelector } from "react-redux";
import { useLocation, useNavigate } from "react-router-dom";
import { adminLogout } from "../../redux/adminAuthSlice";

function AdminHeader() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const admin = useSelector((state) => state.adminAuth.admin);

  const getPageTitle = () => {
    const path = location.pathname;

    if (path === "/admin") return "Dashboard";
    if (path.includes("/admin/products")) return "Products";
    if (path.includes("/admin/users")) return "Users";
    if (path.includes("/admin/orders")) return "Orders";

    return "Admin Panel";
  };

  const handleLogout = () => {
    dispatch(adminLogout());
    navigate("/admin/login", { replace: true });
  };

  return (
    <header className="admin-header">
      <div className="admin-header-left">
        <h2>{getPageTitle()}</h2>
        <p>Welcome to SoleStreet Admin Panel</p>
      </div>

      <div className="admin-header-right">
        <div className="admin-profile">
          <div className="admin-avatar">
            {admin?.name?.charAt(0).toUpperCase() || "A"}
          </div>

          <div className="admin-profile-info">
            <h4>{admin?.name || "Admin"}</h4>
            <span>Administrator</span>
          </div>
        </div>

        <button
          className="admin-logout-btn"
          onClick={handleLogout}
        >
          Logout
        </button>
      </div>
    </header>
  );
}

export default AdminHeader;
