import { Link } from "react-router-dom";
import Brand from "./Brand";

export default function AuthShell({ title, subtitle, children, footer }) {
  return (
    <div className="auth-page">
      <main className="auth-card">
        <Brand />
        <h1>{title}</h1>
        {subtitle && <p className="muted">{subtitle}</p>}
        {children}
        {footer && <div className="auth-card__footer">{footer}</div>}
        <p className="auth-card__back">
          <Link to="/">Back to home</Link>
        </p>
      </main>
    </div>
  );
}
