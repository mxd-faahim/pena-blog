import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { BiEdit } from "react-icons/bi";
import { MdDelete } from "react-icons/md";
import { useUser } from "../UserContext";
import { api, errorText, showDate, showTime } from "../api";
import Confirm from "./Confirm";
import Message from "./Message";

function CommentForm({ start = "", button, onSave, onCancel }) {
  const [text, setText] = useState(start);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await onSave(text);
      setText("");
    } catch (err) {
      setError(errorText(err));
    }
    setBusy(false);
  };

  return (
    <form onSubmit={submit} className="space-y-3">
      <textarea
        required
        rows={2}
        maxLength={1000}
        value={text}
        onChange={(e) => setText(e.target.value)}
        aria-label="Your comment"
        placeholder="Write a comment"
        className="line-input resize-y"
      />
      <Message>{error}</Message>
      <div className="flex gap-3">
        <button className="btn-ink" disabled={busy || !text.trim()}>{button}</button>
        {onCancel && <button type="button" className="btn-line" onClick={onCancel}>Cancel</button>}
      </div>
    </form>
  );
}

function Comment({ comment, mine, onChange, onDelete }) {
  const [editing, setEditing] = useState(false);
  return (
    <li className="border-b-2 border-rule py-5">
      <div className="flex flex-wrap items-center gap-x-3">
        <Link to={`/profile/${comment.user?._id}`} className="font-semibold hover:underline">{comment.user?.username}</Link>
        <time dateTime={comment.createdAt} className="text-base text-soft">
          {showDate(comment.createdAt)}, {showTime(comment.createdAt)}
        </time>
        {mine && !editing && (
          <span className="ml-auto flex text-xl text-ink">
            <button className="p-2 hover:text-night" aria-label="Edit comment" onClick={() => setEditing(true)}><BiEdit /></button>
            <Confirm
              className="p-2 hover:text-margin"
              label="Delete comment"
              question="Delete this comment?"
              detail="You can't get it back."
              action="Delete comment"
              onConfirm={() => onDelete(comment._id)}
            >
              <MdDelete />
            </Confirm>
          </span>
        )}
      </div>
      {editing ? (
        <CommentForm
          start={comment.comment}
          button="Save comment"
          onCancel={() => setEditing(false)}
          onSave={async (text) => {
            await onChange(comment._id, text);
            setEditing(false);
          }}
        />
      ) : (
        <p className="mt-1 break-words whitespace-pre-line">{comment.comment}</p>
      )}
    </li>
  );
}

export default function Comments({ postId }) {
  const { user } = useUser();
  const { pathname } = useLocation();
  const [comments, setComments] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get(`/comments/post/${postId}`)
      .then((res) => setComments(res.data))
      .catch((err) => setError(errorText(err)));
  }, [postId]);

  const add = async (comment) => {
    const res = await api.post("/comments", { comment, postId });
    setComments((list) => [...list, res.data]);
  };
  const change = async (id, comment) => {
    const res = await api.put(`/comments/${id}`, { comment });
    setComments((list) => list.map((c) => (c._id === id ? res.data : c)));
  };
  const remove = async (id) => {
    await api.delete(`/comments/${id}`);
    setComments((list) => list.filter((c) => c._id !== id));
  };

  return (
    <section aria-labelledby="comments-title" className="mt-14 max-w-2xl">
      <h2 id="comments-title" className="text-2xl font-bold text-ink">
        {comments.length ? `Comments (${comments.length})` : "Comments"}
      </h2>
      <Message>{error}</Message>
      {comments.length > 0 && (
        <ul className="mb-6">
          {comments.map((c) => (
            <Comment key={c._id} comment={c} mine={user?._id === c.user?._id} onChange={change} onDelete={remove} />
          ))}
        </ul>
      )}
      <div className="mt-4">
        {user ? (
          <CommentForm button="Add comment" onSave={add} />
        ) : (
          <p>
            <Link to="/login" state={{ from: pathname }} className="link">Log in</Link> to write a comment.
          </p>
        )}
      </div>
    </section>
  );
}
