import {
  AlertTriangle,
  Loader2,
  PlayCircle,
  RefreshCw,
  SearchX,
} from "lucide-react";

export function Spinner({ size = 20 }) {
  return <Loader2 size={size} className="spinner" aria-label="Loading" />;
}

export function PageLoader({ label = "Loading AniShelf" }) {
  return (
    <div className="page-loader">
      <div className="page-loader__mark">
        <PlayCircle size={34} />
      </div>
      <div className="page-loader__bar">
        <span />
      </div>
      <p>{label}</p>
    </div>
  );
}

export function EmptyState({
  title = "Nothing here yet",
  message = "",
  action,
  icon = "search",
}) {
  const Icon = icon === "play" ? PlayCircle : SearchX;

  return (
    <div className="empty-state">
      <div className="empty-state__icon">
        <Icon size={30} />
      </div>
      <h3>{title}</h3>
      {message && <p>{message}</p>}
      {action}
    </div>
  );
}

export function ErrorState({
  title = "Something went wrong",
  message = "We could not load this content.",
  onRetry,
}) {
  return (
    <div className="empty-state empty-state--error">
      <div className="empty-state__icon">
        <AlertTriangle size={30} />
      </div>
      <h3>{title}</h3>
      <p>{message}</p>
      {onRetry && (
        <button type="button" className="btn btn--outline" onClick={onRetry}>
          <RefreshCw size={15} /> Try again
        </button>
      )}
    </div>
  );
}

export function SkeletonCard() {
  return (
    <div className="skeleton-card" aria-hidden="true">
      <div className="skeleton skeleton-card__poster" />
      <div className="skeleton skeleton-card__line" />
      <div className="skeleton skeleton-card__line skeleton-card__line--short" />
    </div>
  );
}

export function SkeletonRows({ count = 4 }) {
  return (
    <div className="skeleton-rows" aria-hidden="true">
      {Array.from({ length: count }).map((_, index) => (
        <div key={index} className="skeleton-row">
          <div className="skeleton skeleton-row__thumb" />
          <div className="skeleton-row__text">
            <div className="skeleton skeleton-row__line" />
            <div className="skeleton skeleton-row__line skeleton-row__line--short" />
          </div>
        </div>
      ))}
    </div>
  );
}
