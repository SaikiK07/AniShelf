import { Link } from "react-router-dom";
import { ArrowLeft, Check, Play } from "lucide-react";

const POINTS = [
  "Stream episodes with resume playback",
  "Save anime to a personal watchlist",
  "Track your watch history and stats",
  "Join the discussion under every episode",
];

export default function AuthShell({ title, subtitle, children, footer }) {
  return (
    <div className="auth-page">
      <aside className="auth-side">
        <Link to="/" className="logo logo--lg">
          <span className="logo__mark">
            <Play size={18} fill="currentColor" />
          </span>
          <span className="logo__text">
            Ani<span>Shelf</span>
          </span>
        </Link>

        <div className="auth-side__copy">
          <h1>Every story you love, on one shelf.</h1>
          <p>
            A simple anime streaming and tracking project built with the MERN
            stack. Discover titles, keep your list organised and pick up where
            you left off.
          </p>
          <ul className="auth-side__points">
            {POINTS.map((point) => (
              <li key={point}>
                <Check size={15} /> {point}
              </li>
            ))}
          </ul>
        </div>

        <p className="auth-side__foot">
          Demo project · Original demo artwork · Public sample videos
        </p>
      </aside>

      <main className="auth-panel">
        <div className="auth-panel__top">
          <Link to="/" className="auth-back">
            <ArrowLeft size={15} /> Back to home
          </Link>
        </div>

        <div className="auth-card">
          <h2>{title}</h2>
          {subtitle && <p className="auth-card__subtitle">{subtitle}</p>}
          {children}
          {footer && <div className="auth-card__footer">{footer}</div>}
        </div>
      </main>
    </div>
  );
}
