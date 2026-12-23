export function LoadingSpinner({ label = "Loading...", fullPage = false }) {
  return (
    <div className={`spinner-wrapper ${fullPage ? "spinner-fullpage" : ""}`}>
      <div className="spinner" aria-hidden="true" />
      <span>{label}</span>
    </div>
  );
}
