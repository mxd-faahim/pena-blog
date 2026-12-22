import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useUser } from "../UserContext";
import { api, errorText, showDate } from "../api";
import Confirm from "../components/Confirm";
import Field from "../components/Field";
import Loader from "../components/Loader";
import Message from "../components/Message";
import PostList from "../components/PostList";
import NotFound from "./NotFound";

function AccountForm({ onSaved }) {
  const { user, setUser } = useUser();
  const navigate = useNavigate();
  const [username, setUsername] = useState(user.username);
  const [email, setEmail] = useState(user.email);
  const [newPassword, setNewPassword] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [message, setMessage] = useState(null);
  const [busy, setBusy] = useState(false);
  const needsPassword = email.trim().toLowerCase() !== user.email || newPassword !== "";

  const save = async (e) => {
    e.preventDefault();
    setBusy(true);
    setMessage(null);
    try {
      const res = await api.put(`/users/${user._id}`, { username, email, newPassword, currentPassword });
      setUser(res.data);
      setNewPassword("");
      setCurrentPassword("");
      setMessage({ good: true, text: "Changes saved" });
      onSaved(res.data.username);
    } catch (err) {
      setMessage({ good: false, text: errorText(err) });
    }
    setBusy(false);
  };

  const remove = async () => {
    await api.delete(`/users/${user._id}`);
    navigate("/", { replace: true });
    setUser(null);
  };

  return (
    <section aria-labelledby="account" className="mb-14 max-w-md">
      <h2 id="account" className="text-2xl font-bold text-ink">Your details</h2>
      <form onSubmit={save} className="mt-5 space-y-6">
        <Field label="Username" value={username} onChange={(e) => setUsername(e.target.value)} autoComplete="username" minLength={3} maxLength={30} required />
        <Field label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" required />
        <Field label="New password" type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} autoComplete="new-password" minLength={6} maxLength={72} hint="Leave this empty to keep your password." />
        {needsPassword && (
          <Field label="Current password" type="password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} autoComplete="current-password" required hint="Needed to change your email or password." />
        )}
        <Message good={message?.good}>{message?.text}</Message>
        <div className="flex flex-wrap gap-3">
          <button className="btn-ink" disabled={busy}>Save changes</button>
          <Confirm
            className="btn-red"
            question="Delete your account?"
            detail="All your posts, pictures and comments go too. You can't get them back."
            action="Delete account"
            onConfirm={remove}
          >
            Delete account
          </Confirm>
        </div>
      </form>
    </section>
  );
}

export default function Profile() {
  const { id } = useParams();
  const { user, checking } = useUser();
  const [person, setPerson] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    api.get(`/users/${id}`).then((res) => setPerson(res.data)).catch(setError);
  }, [id]);

  if (error) return error.response?.status === 404 ? <NotFound /> : <Message>{errorText(error)}</Message>;
  if (!person || checking) return <Loader />;
  const mine = user?._id === id;

  return (
    <>
      <title>{`${person.username} | Pena`}</title>
      <header className="mb-10">
        <h1 className="text-4xl leading-tight font-bold break-words text-ink md:text-5xl">{person.username}</h1>
        <p className="mt-1 text-soft">Joined {showDate(person.createdAt)}</p>
      </header>
      {mine && <AccountForm onSaved={(username) => setPerson({ ...person, username })} />}
      <h2 className="mb-8 text-2xl font-bold text-ink">{mine ? "Your posts" : "Posts"}</h2>
      <PostList key={person.username} filter={`user=${id}`} empty="No posts yet." />
    </>
  );
}
