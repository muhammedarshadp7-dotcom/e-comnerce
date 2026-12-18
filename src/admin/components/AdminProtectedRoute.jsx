import { Navigate } from "react-router-dom";
import { useSelector } from "react-redux";

function AdminProtectedRoute({ children }) {
  const isAuthenticated = useSelector(
    (state) => state.adminAuth.isAuthenticated
  );

  const user = useSelector(
    (state) => state.auth.user
  );

  if (user) {
    return <Navigate to="/admin/login" replace />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/admin/login" replace />;
  }

  return children;
}

export default AdminProtectedRoute;