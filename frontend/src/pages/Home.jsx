import { Link, useSearchParams } from "react-router-dom";
import { useUser } from "../UserContext";
import PostList from "../components/PostList";

export default function Home() {
  const { user, checking } = useUser();
  const [params] = useSearchParams();
  const search = params.get("search");
  const category = params.get("category");
  const filter = new URLSearchParams({ ...(search && { search }), ...(category && { category }) }).toString();

  return (
    <>
      <title>Pena</title>
      {filter ? (
        <header className="mb-10">
          <h1 className="text-3xl leading-tight font-bold break-words md:text-4xl">
            {search ? `Posts with “${search}” in the title` : `Posts in ${category}`}
          </h1>
          <p className="mt-3"><Link to="/" className="link">See all posts</Link></p>
        </header>
      ) : (
        <header className="mb-12">
          <h1 className="max-w-xl text-5xl leading-[0.98] font-bold tracking-tight text-ink md:text-7xl">
            Learn it, then write it down.
          </h1>
          <p className="mt-4 max-w-md text-xl leading-snug">
            Short posts by students, in the words they'd use to explain it to a friend.
          </p>
          {!checking && (
            <Link to={user ? "/write" : "/register"} className="btn-ink mt-6">
              {user ? "Write a post" : "Sign up to write"}
            </Link>
          )}
        </header>
      )}
      <PostList
        filter={filter}
        empty={filter ? "No posts match. Try a shorter word, or see all posts." : "No posts yet. Yours can be the first."}
      />
    </>
  );
}
