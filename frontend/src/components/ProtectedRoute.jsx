import { Link, Navigate, useLocation } from "react-router-dom";
import { ShieldAlert } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { PageLoader } from "./States";

export function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return <PageLoader label="Checking your session" />;

  if (!user) {
    const redirect = encodeURIComponent(location.pathname + location.search);
    return <Navigate to={`/login?redirect=${redirect}`} replace />;
  }

  return children;
}

export function AdminRoute({ children }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return <PageLoader label="Checking permissions" />;

  if (!user) {
    const redirect = encodeURIComponent(location.pathname + location.search);
    return <Navigate to={`/login?redirect=${redirect}`} replace />;
  }

  if (user.role !== "admin") {
    return (
      <div className="container section">
        <div className="access-denied">
          <ShieldAlert size={38} />
          <h1>Admin access required</h1>
          <p>
            Your account does not have permission to open the dashboard. Sign in
            with the admin demo account to manage the catalog.
          </p>
          <div className="access-denied__actions">
            <Link to="/" className="btn btn--primary">
              Back to home
            </Link>
            <Link to="/profile" className="btn btn--outline">
              My profile
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return children;
}
