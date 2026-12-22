import { useState } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import { useUser } from "../UserContext";
import { api, errorText } from "../api";
import Field from "../components/Field";
import Message from "../components/Message";

export default function Register() {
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
      const res = await api.post("/auth/register", data);
      setUser(res.data);
    } catch (err) {
      setError(errorText(err));
      setBusy(false);
    }
  };

  return (
    <div className="max-w-sm">
      <title>Sign up | Pena</title>
      <h1 className="text-4xl font-bold text-ink">Sign up</h1>
      <form onSubmit={submit} className="mt-8 space-y-6">
        <Field label="Username" name="username" autoComplete="username" minLength={3} maxLength={30} required hint="Everyone sees this name on your posts." />
        <Field label="Email" name="email" type="email" autoComplete="email" required hint="Only you can see it." />
        <Field label="Password" name="password" type="password" autoComplete="new-password" minLength={6} maxLength={72} required hint="At least 6 characters." />
        <Message>{error}</Message>
        <button className="btn-ink w-full" disabled={busy}>Sign up</button>
      </form>
      <p className="mt-6">Already have an account? <Link to="/login" state={state} className="link">Log in</Link></p>
    </div>
  );
}
