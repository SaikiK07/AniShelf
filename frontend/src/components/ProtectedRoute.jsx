import { Link, Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { PageLoader } from "./States";

export function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return <PageLoader label="Checking your session..." />;

  if (!user) {
    const redirect = encodeURIComponent(location.pathname + location.search);
    return <Navigate to={`/login?redirect=${redirect}`} replace />;
  }

  return children;
}

export function AdminRoute({ children }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return <PageLoader label="Checking permissions..." />;

  if (!user) {
    const redirect = encodeURIComponent(location.pathname + location.search);
    return <Navigate to={`/login?redirect=${redirect}`} replace />;
  }

  if (user.role !== "admin") {
    return (
      <div className="container section">
        <div className="notice-box">
          <h1>Admin access required</h1>
          <p>
            Your account does not have permission to open the admin page. Sign
            in with an admin account to manage the catalog.
          </p>
          <p className="actions">
            <Link to="/" className="btn btn--primary">
              Back to home
            </Link>
            <Link to="/profile" className="btn">
              Profile
            </Link>
          </p>
        </div>
      </div>
    );
  }

  return children;
}
