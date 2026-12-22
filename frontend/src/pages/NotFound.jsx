import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <>
      <title>Page not found | Pena</title>
      <h1 className="text-4xl font-bold text-ink">This page isn't in the notebook</h1>
      <p className="mt-3">The post may be deleted, or the link may have a mistake.</p>
      <Link to="/" className="btn-ink mt-6">See all posts</Link>
    </>
  );
}
