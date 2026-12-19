export function Loading({ label = "Loading..." }) {
  return (
    <p className="loading" role="status">
      <span className="spinner" aria-hidden="true" />
      {label}
    </p>
  );
}

export function PageLoader({ label = "Loading..." }) {
  return (
    <div className="page-loader">
      <Loading label={label} />
    </div>
  );
}

export function EmptyState({
  title = "Nothing here yet",
  message = "",
  action,
}) {
  return (
    <div className="empty-state">
      <h3>{title}</h3>
      {message && <p>{message}</p>}
      {action}
    </div>
  );
}

export function ErrorState({
  title = "Something went wrong",
  message = "The content could not be loaded.",
  onRetry,
}) {
  return (
    <div className="empty-state empty-state--error">
      <h3>{title}</h3>
      <p>{message}</p>
      {onRetry && (
        <button type="button" className="btn" onClick={onRetry}>
          Try again
        </button>
      )}
    </div>
  );
}
