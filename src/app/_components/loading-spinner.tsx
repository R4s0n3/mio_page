export default function LoadingSpinner() {
  return (
    <div
      className="flex aspect-video w-full items-center justify-center"
      role="status"
      aria-label="Loading"
    >
      <span className="size-8 animate-spin rounded-full border border-mio-border border-t-mio-ink" />
    </div>
  );
}
