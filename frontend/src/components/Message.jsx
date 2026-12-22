export default function Message({ children, good = false }) {
  if (!children) return null;
  return (
    <p role={good ? "status" : "alert"} className={`font-semibold ${good ? "text-ink" : "text-margin"}`}>
      {children}
    </p>
  );
}
