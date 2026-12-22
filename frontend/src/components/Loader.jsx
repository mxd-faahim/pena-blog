export default function Loader({ label = "Loading" }) {
  return (
    <div role="status" className="flex h-[40vh] items-center justify-center">
      <span className="size-10 animate-spin rounded-full border-4 border-rule border-t-ink" />
      <span className="sr-only">{label}</span>
    </div>
  );
}
