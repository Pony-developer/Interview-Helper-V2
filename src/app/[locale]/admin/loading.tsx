/**
 * Shown inside the admin frame (header and admin nav stay put) while the next admin page loads.
 * Without it, the nearest boundary is above the admin layout, so moving between admin pages
 * gave no feedback until the new page had fully rendered.
 */
export default function Loading() {
  return (
    <div role="status" aria-busy="true" aria-label="Loading" className="animate-pulse">
      <div className="h-8 w-56 rounded-lg bg-paper-3" />
      <div className="mt-3 h-4 w-80 max-w-full rounded bg-paper-2" />
      <div className="mt-10 space-y-3">
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} className="h-14 rounded-2xl border border-paper-3 bg-white" />
        ))}
      </div>
    </div>
  );
}
