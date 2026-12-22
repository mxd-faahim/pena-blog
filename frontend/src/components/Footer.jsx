import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="bg-ink text-white">
      <div className="mx-auto flex max-w-5xl flex-col gap-3 px-4 py-8 md:flex-row md:items-center md:justify-between md:px-8">
        <p>
          Pena is the Tamil word for pen. Built by Muhammadh Faahim with MongoDB, Express, React and Node.js.
        </p>
        <nav aria-label="Footer" className="flex gap-6 font-semibold">
          <Link to="/" className="hover:underline">Home</Link>
          <Link to="/write" className="hover:underline">Write</Link>
          <a href="https://github.com/mxd-faahim/pena-blog" className="hover:underline">Code</a>
        </nav>
      </div>
    </footer>
  );
}
