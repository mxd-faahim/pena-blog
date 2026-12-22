import { useEffect } from "react";
import { Navigate, Outlet, Route, Routes, useLocation } from "react-router-dom";
import { useUser } from "./UserContext";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import Loader from "./components/Loader";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import PostDetails from "./pages/PostDetails";
import WritePost from "./pages/WritePost";
import Profile from "./pages/Profile";
import MyBlogs from "./pages/MyBlogs";
import NotFound from "./pages/NotFound";

// Pages inside this need a login. After logging in, you return to the page you wanted.
function MembersOnly() {
  const { user, checking } = useUser();
  const { pathname } = useLocation();
  if (checking) return <Loader />;
  return user ? <Outlet /> : <Navigate to="/login" replace state={{ from: pathname }} />;
}

export default function App() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <div className="flex min-h-dvh flex-col">
      <Navbar />
      <main className="sheet pt-8 pb-20 md:pt-12">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/posts/post/:id" element={<PostDetails />} />
          <Route path="/profile/:id" element={<Profile key={pathname} />} />
          <Route element={<MembersOnly />}>
            <Route path="/write" element={<WritePost key="new" />} />
            <Route path="/edit/:id" element={<WritePost key={pathname} />} />
            <Route path="/myblogs" element={<MyBlogs />} />
          </Route>
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}
