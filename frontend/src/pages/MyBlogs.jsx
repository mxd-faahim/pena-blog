import { Link } from "react-router-dom";
import { useUser } from "../UserContext";
import PostList from "../components/PostList";

export default function MyBlogs() {
  const { user } = useUser();
  return (
    <>
      <title>My blogs | Pena</title>
      <h1 className="mb-10 text-4xl font-bold text-ink">My blogs</h1>
      <PostList
        filter={`user=${user._id}`}
        empty={<>You haven't written anything yet. <Link to="/write" className="link">Write your first post</Link></>}
      />
    </>
  );
}
