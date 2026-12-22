import { useEffect, useRef, useState } from "react";
import { errorText } from "../api";
import Message from "./Message";

// A delete button that asks first.
export default function Confirm({ children, className, question, detail, action, onConfirm, label }) {
  const dialog = useRef(null);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (open) dialog.current?.showModal();
  }, [open]);

  const run = async () => {
    setBusy(true);
    setError("");
    try {
      await onConfirm();
      setOpen(false);
    } catch (err) {
      setError(errorText(err));
    }
    setBusy(false);
  };

  return (
    <>
      <button type="button" className={className} aria-label={label} onClick={() => setOpen(true)}>
        {children}
      </button>
      {open && (
        <dialog
          ref={dialog}
          onClose={() => setOpen(false)}
          className="m-auto w-[min(26rem,calc(100%-2rem))] rounded-md border-2 border-margin bg-white p-6 text-night backdrop:bg-night/50"
        >
          <h2 className="text-2xl leading-tight font-bold">{question}</h2>
          <p className="mt-2 text-soft">{detail}</p>
          <Message>{error}</Message>
          <div className="mt-6 flex justify-end gap-3">
            <button type="button" className="btn-line" onClick={() => setOpen(false)}>Keep it</button>
            <button type="button" className="btn-red" disabled={busy} onClick={run}>{action}</button>
          </div>
        </dialog>
      )}
    </>
  );
}
