import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { FaBars, FaPenNib, FaXmark } from "react-icons/fa6";
import { BsSearch } from "react-icons/bs";
import { useUser } from "../UserContext";
import { api } from "../api";

function SearchBar() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const search = params.get("search") || "";

  const submit = (e) => {
    e.preventDefault();
    const text = new FormData(e.currentTarget).get("search").trim();
    navigate(text ? `/?search=${encodeURIComponent(text)}` : "/");
  };

  return (
    <form onSubmit={submit} role="search" className="flex min-w-0 flex-1 items-center border-b-2 border-rule focus-within:border-ink md:max-w-xs">
      <input
        key={search}
        name="search"
        type="search"
        defaultValue={search}
        placeholder="Search posts"
        aria-label="Search posts by title"
        className="w-full min-w-0 bg-transparent py-1.5 placeholder:text-soft focus:outline-none"
      />
      <button aria-label="Search" className="p-2 text-ink">
        <BsSearch />
      </button>
    </form>
  );
}

export default function Navbar() {
  const { user, setUser, checking } = useUser();
  const { pathname, key } = useLocation();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const box = useRef(null);

  useEffect(() => setOpen(false), [key]);

  // Close the menu with Escape or a click outside it.
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    const onClick = (e) => !box.current?.contains(e.target) && setOpen(false);
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onClick);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onClick);
    };
  }, [open]);

  const logout = async () => {
    try {
      await api.post("/auth/logout");
      setUser(null);
      navigate("/login");
    } catch (err) {
      console.error(err);
    }
  };

  const item = "block w-full rounded px-3 py-2 text-left text-lg hover:bg-wash";

  return (
    <header className="border-b-2 border-rule">
      <div className="mx-auto flex max-w-5xl items-center gap-4 px-4 py-3 md:gap-8 md:px-8">
        <Link to="/" className="flex items-center gap-2 text-3xl leading-none font-bold text-ink">
          <FaPenNib aria-hidden="true" className="text-2xl" />
          Pena
        </Link>
        {pathname === "/" ? <SearchBar /> : <div className="flex-1" />}
        <nav aria-label="Main" className="flex items-center gap-2 md:ml-auto md:gap-4">
          {!checking && !user && (
            <>
              <Link to="/login" className="hidden px-2 text-lg font-semibold text-ink hover:underline sm:block">
                Log in
              </Link>
              <Link to="/register" className="btn-ink hidden sm:inline-flex">
                Sign up
              </Link>
            </>
          )}
          {user && (
            <Link to="/write" className="btn-ink hidden sm:inline-flex">
              Write
            </Link>
          )}
          {!checking && (
            <div ref={box} className={`relative ${user ? "" : "sm:hidden"}`}>
              <button
                onClick={() => setOpen(!open)}
                aria-expanded={open}
                aria-controls="menu"
                aria-label={open ? "Close menu" : "Open menu"}
                className="p-2.5 text-xl text-ink"
              >
                {open ? <FaXmark /> : <FaBars />}
              </button>
              {open && (
                <div id="menu" className="absolute right-0 z-20 mt-2 w-56 rounded-md border-2 border-ink bg-white p-2">
                  {user ? (
                    <>
                      <p className="truncate px-3 pt-1 pb-2 text-soft">{user.username}</p>
                      <Link className={item} to="/write">Write</Link>
                      <Link className={item} to="/myblogs">My blogs</Link>
                      <Link className={item} to={`/profile/${user._id}`}>Profile</Link>
                      <button className={`${item} text-margin`} onClick={logout}>Log out</button>
                    </>
                  ) : (
                    <>
                      <Link className={item} to="/login">Log in</Link>
                      <Link className={item} to="/register">Sign up</Link>
                    </>
                  )}
                </div>
              )}
            </div>
          )}
        </nav>
      </div>
    </header>
  );
}
