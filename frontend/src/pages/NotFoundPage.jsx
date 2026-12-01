import { Link } from "react-router-dom";
import { Compass, Home, Search } from "lucide-react";
import useDocumentTitle from "../hooks/useDocumentTitle";

export default function NotFoundPage() {
  useDocumentTitle("Page not found");

  return (
    <div className="container not-found">
      <div className="not-found__art" aria-hidden="true">
        <span>4</span>
        <span className="not-found__zero">
          <Search size={54} />
        </span>
        <span>4</span>
      </div>
      <h1>This page wandered off the shelf</h1>
      <p>
        The link may be broken, or the page may have been moved. Let&apos;s get
        you back to something worth watching.
      </p>
      <div className="not-found__actions">
        <Link to="/" className="btn btn--primary btn--lg">
          <Home size={17} /> Back home
        </Link>
        <Link to="/browse" className="btn btn--outline btn--lg">
          <Compass size={17} /> Browse anime
        </Link>
      </div>
    </div>
  );
}
