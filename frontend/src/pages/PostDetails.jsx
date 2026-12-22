import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { BiEdit } from "react-icons/bi";
import { MdDelete } from "react-icons/md";
import { useUser } from "../UserContext";
import { api, errorText, showDate, showTime } from "../api";
import Comments from "../components/Comments";
import Confirm from "../components/Confirm";
import Loader from "../components/Loader";
import Message from "../components/Message";
import NotFound from "./NotFound";

export default function PostDetails() {
  const { id } = useParams();
  const { user } = useUser();
  const navigate = useNavigate();
  const [post, setPost] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    let current = true;
    setPost(null);
    setError(null);
    api
      .get(`/posts/${id}`)
      .then((res) => current && setPost(res.data))
      .catch((err) => current && setError(err));
    return () => {
      current = false;
    };
  }, [id]);

  if (error) return error.response?.status === 404 ? <NotFound /> : <Message>{errorText(error)}</Message>;
  if (!post) return <Loader label="Loading post" />;

  const mine = user && user._id === post.user?._id;
  const remove = async () => {
    await api.delete(`/posts/${id}`);
    navigate("/", { replace: true });
  };

  return (
    <>
      <title>{`${post.title} | Pena`}</title>
      <article>
        <div className="in-margin mb-3">
          <time dateTime={post.createdAt} className="font-semibold text-night">{showDate(post.createdAt)}</time>
          <span className="ml-3 md:ml-0 md:block">{showTime(post.createdAt)}</span>
        </div>
        <h1 className="max-w-3xl text-4xl leading-[1.05] font-bold tracking-tight break-words text-ink md:text-6xl">{post.title}</h1>
        <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2">
          <p>By <Link to={`/profile/${post.user?._id}`} className="link">{post.user?.username}</Link></p>
          {mine && (
            <div className="flex gap-5 font-semibold text-ink">
              <Link to={`/edit/${id}`} className="flex items-center gap-1.5 py-1 hover:underline"><BiEdit /> Edit</Link>
              <Confirm
                className="flex items-center gap-1.5 py-1 text-margin hover:underline"
                question="Delete this post?"
                detail="Its picture and comments go too. You can't get them back."
                action="Delete post"
                onConfirm={remove}
              >
                <MdDelete /> Delete
              </Confirm>
            </div>
          )}
        </div>
        {post.photo && <img src={post.photo} alt="" className="mt-8 max-h-[32rem] w-full rounded object-cover" />}
        <div className="mt-8 max-w-[68ch] font-read text-lg leading-[1.75] break-words whitespace-pre-line">{post.description}</div>
        {post.categories.length > 0 && (
          <ul aria-label="Categories" className="mt-10 flex flex-wrap gap-2">
            {post.categories.map((c) => (
              <li key={c}>
                <Link to={`/?category=${encodeURIComponent(c)}`} className="block rounded bg-wash px-3 py-1.5 font-semibold text-ink hover:bg-mark">{c}</Link>
              </li>
            ))}
          </ul>
        )}
      </article>
      <Comments postId={id} />
    </>
  );
}
