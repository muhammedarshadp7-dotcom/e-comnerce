
import { Navigate } from "react-router-dom";
import { useSelector } from "react-redux";

function AdminProtectedRoute({ children }) {
  const isAuthenticated = useSelector(
    (state) => state.adminAuth.isAuthenticated === false  );

 console.log(isAuthenticated,"ars")
  if (!isAuthenticated) {
    return <Navigate to="/admin/login" replace />;
  }
  
  return children;
}

export default AdminProtectedRoute;
