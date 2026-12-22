import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api, errorText, showDate } from "../api";
import Loader from "./Loader";
import Message from "./Message";

function PostItem({ post }) {
  return (
    <article className="relative border-b-2 border-rule py-8 first:pt-0">
      <div className="in-margin">
        <time dateTime={post.createdAt} className="font-semibold text-night">{showDate(post.createdAt)}</time>
        <span className="ml-3 md:ml-0 md:block">{post.minutes} min read</span>
      </div>
      <div className="mt-2 flex flex-col-reverse gap-5 sm:flex-row md:mt-0">
        <div className="min-w-0 flex-1">
          <h2 className="text-2xl leading-tight font-bold break-words text-ink md:text-3xl">
            {/* The link covers the whole item, so you can click anywhere on it. */}
            <Link to={`/posts/post/${post._id}`} className="decoration-2 underline-offset-4 after:absolute after:inset-0 hover:underline">
              {post.title}
            </Link>
          </h2>
          <p className="mt-2 line-clamp-3 font-read text-base leading-relaxed break-words">{post.excerpt}</p>
          <p className="mt-3 text-soft">
            By{" "}
            <Link to={`/profile/${post.user?._id}`} className="relative z-10 font-semibold text-night hover:underline">
              {post.user?.username}
            </Link>
          </p>
        </div>
        {post.photo && (
          <img src={post.photo} alt="" loading="lazy" className="aspect-[3/2] w-full self-start rounded object-cover sm:w-44 lg:w-56" />
        )}
      </div>
    </article>
  );
}

// Loads posts for the home page, My blogs and profiles. `filter` is sent to the API.
export default function PostList({ filter = "", empty }) {
  const [posts, setPosts] = useState(null);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let current = true; // ignore old answers if the filter changes quickly
    setPosts(null);
    setError("");
    setPage(1);
    api
      .get(`/posts?${filter}`)
      .then((res) => {
        if (!current) return;
        setPosts(res.data.posts);
        setHasMore(res.data.hasMore);
      })
      .catch((err) => current && setError(errorText(err)));
    return () => {
      current = false;
    };
  }, [filter]);

  const loadMore = async () => {
    setBusy(true);
    try {
      const res = await api.get(`/posts?${filter}&page=${page + 1}`);
      setPosts([...posts, ...res.data.posts]);
      setHasMore(res.data.hasMore);
      setPage(page + 1);
      setError("");
    } catch (err) {
      setError(errorText(err));
    }
    setBusy(false);
  };

  if (!posts) return error ? <Message>{error}</Message> : <Loader label="Loading posts" />;
  if (!posts.length) return <div className="py-6 text-lg">{empty}</div>;

  return (
    <>
      {posts.map((post) => <PostItem key={post._id} post={post} />)}
      <div className="mt-8 space-y-3">
        <Message>{error}</Message>
        {hasMore && <button className="btn-line" onClick={loadMore} disabled={busy}>Show older posts</button>}
      </div>
    </>
  );
}
