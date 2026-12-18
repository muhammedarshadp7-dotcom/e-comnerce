import { useEffect, useState } from "react";
import {
  Navigate,
  useLocation,
  useNavigate,
} from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { logout } from "../redux/authSlice";

const API_URL = "http://localhost:3000/users";

function ProtectedRoute({ children }) {
  const user = useSelector((state) => state.auth.user);
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [status, setStatus] = useState("checking");

  useEffect(() => {
    if (!user) return;

    let active = true;

    const checkUserStatus = async () => {
      try {
        const response = await fetch(
          `${API_URL}/${user.id}`
        );

        if (!response.ok) {
          throw new Error("Unable to verify account status");
        }

        const currentUser = await response.json();

        if (!active) return;

        if (currentUser.blocked === true) {
          dispatch(logout());

          navigate("/login", {
            replace: true,
            state: {
              blocked: true,
            },
          });

          return;
        }

        setStatus("allowed");
      } catch (error) {
        if (active) {
          console.error("Account verification error:", error);
          setStatus("error");
        }
      }
    };

    checkUserStatus();

    // Check account status every 10 seconds
    const interval = setInterval(checkUserStatus, 10000);

    return () => {
      active = false;
      clearInterval(interval);
    };
  }, [user, dispatch, navigate]);

  if (!user) {
    return (
      <Navigate
        to="/login"
        state={{ from: location }}
        replace
      />
    );
  }

  if (status === "checking") {
    return <p>Verifying your account...</p>;
  }

  if (status === "error") {
    return (
      <p>
        Unable to verify your account. Please try again.
      </p>
    );
  }

  return children;
}

export default ProtectedRoute;