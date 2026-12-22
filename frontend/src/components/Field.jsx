import { useId } from "react";

export default function Field({ label, hint, ...input }) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="font-semibold">{label}</label>
      <input id={id} className="line-input" aria-describedby={hint ? `${id}-hint` : undefined} {...input} />
      {hint && <p id={`${id}-hint`} className="mt-1 text-base text-soft">{hint}</p>}
    </div>
  );
}
