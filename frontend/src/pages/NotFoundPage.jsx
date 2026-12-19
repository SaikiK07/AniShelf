import { Link } from "react-router-dom";
import useDocumentTitle from "../hooks/useDocumentTitle";

export default function NotFoundPage() {
  useDocumentTitle("Page not found");

  return (
    <div className="container section">
      <div className="notice-box">
        <h1>404 - Page not found</h1>
        <p>The page you requested does not exist.</p>
        <p className="actions">
          <Link to="/" className="btn btn--primary">
            Go to home
          </Link>
          <Link to="/browse" className="btn">
            Browse anime
          </Link>
        </p>
      </div>
    </div>
  );
}
