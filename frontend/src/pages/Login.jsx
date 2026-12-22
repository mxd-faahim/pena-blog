import { useState } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import { useUser } from "../UserContext";
import { api, errorText } from "../api";
import Field from "../components/Field";
import Message from "../components/Message";

export default function Login() {
  const { user, setUser } = useUser();
  const { state } = useLocation();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to={state?.from || "/"} replace />;

  const submit = async (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget));
    setBusy(true);
    setError("");
    try {
      const res = await api.post("/auth/login", data);
      setUser(res.data);
    } catch (err) {
      setError(errorText(err));
      setBusy(false);
    }
  };

  return (
    <div className="max-w-sm">
      <title>Log in | Pena</title>
      <h1 className="text-4xl font-bold text-ink">Log in</h1>
      <form onSubmit={submit} className="mt-8 space-y-6">
        <Field label="Email" name="email" type="email" autoComplete="email" required />
        <Field label="Password" name="password" type="password" autoComplete="current-password" required />
        <Message>{error}</Message>
        <button className="btn-ink w-full" disabled={busy}>Log in</button>
      </form>
      <p className="mt-6">New here? <Link to="/register" state={state} className="link">Sign up</Link></p>
    </div>
  );
}
