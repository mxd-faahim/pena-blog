import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { FaXmark } from "react-icons/fa6";
import { useUser } from "../UserContext";
import { api, errorText, shrinkImage } from "../api";
import Field from "../components/Field";
import Loader from "../components/Loader";
import Message from "../components/Message";
import NotFound from "./NotFound";

// One page for both jobs: /write makes a new post, /edit/:id changes an old one.
export default function WritePost() {
  const { id } = useParams();
  const { user } = useUser();
  const navigate = useNavigate();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [cats, setCats] = useState([]);
  const [cat, setCat] = useState("");
  const [photo, setPhoto] = useState(""); // saved picture
  const [file, setFile] = useState(null); // newly chosen picture
  const [preview, setPreview] = useState("");
  const [state, setState] = useState(id ? "loading" : "ready");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!id) return;
    api
      .get(`/posts/${id}`)
      .then(({ data }) => {
        if (data.user?._id !== user._id) return setState("missing");
        setTitle(data.title);
        setDescription(data.description);
        setCats(data.categories);
        setPhoto(data.photo);
        setState("ready");
      })
      .catch(() => setState("missing"));
  }, [id, user._id]);

  useEffect(() => {
    if (!file) return setPreview("");
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const withTyped = () => {
    const name = cat.trim();
    const known = cats.some((c) => c.toLowerCase() === name.toLowerCase());
    return name && !known && cats.length < 6 ? [...cats, name] : cats;
  };
  const addCategory = () => {
    setCats(withTyped());
    setCat("");
  };

  const chooseFile = (e) => {
    const chosen = e.target.files[0];
    e.target.value = "";
    if (!chosen) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(chosen.type)) {
      return setError("Choose a JPG, PNG or WebP picture");
    }
    setError("");
    setFile(chosen);
  };

  const submit = async (e) => {
    e.preventDefault();
    setState("saving");
    setError("");
    try {
      let picture = photo;
      if (file) {
        const form = new FormData();
        form.append("file", await shrinkImage(file), "photo.jpg");
        picture = (await api.post("/images", form)).data.url;
        setPhoto(picture);
        setFile(null);
      }
      const post = { title, description, photo: picture, categories: withTyped() };
      const res = id ? await api.put(`/posts/${id}`, post) : await api.post("/posts", post);
      navigate(`/posts/post/${res.data._id}`, { replace: true });
    } catch (err) {
      setError(err.isAxiosError ? errorText(err) : "That picture can't be opened. Choose another one");
      setState("ready");
    }
  };

  if (state === "loading") return <Loader />;
  if (state === "missing") return <NotFound />;

  const shown = preview || photo;

  return (
    <>
      <title>{`${id ? "Edit post" : "Write a post"} | Pena`}</title>
      <h1 className="text-4xl font-bold text-ink">{id ? "Edit post" : "Write a post"}</h1>
      <form onSubmit={submit} className="mt-8 max-w-3xl space-y-8">
        <Field label="Title" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={140} required />

        <div>
          <p className="font-semibold">Picture (optional)</p>
          {shown && <img src={shown} alt="Your chosen picture" className="mt-3 max-h-80 rounded object-cover" />}
          <div className="mt-3 flex flex-wrap gap-3">
            <label className="btn-line cursor-pointer has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-ink">
              {shown ? "Change picture" : "Choose a picture"}
              <input type="file" accept="image/jpeg,image/png,image/webp" onChange={chooseFile} className="sr-only" />
            </label>
            {shown && (
              <button type="button" className="btn-red" onClick={() => { setFile(null); setPhoto(""); }}>Remove picture</button>
            )}
          </div>
        </div>

        <div>
          <label htmlFor="category" className="font-semibold">Categories (up to 6)</label>
          <div className="flex items-end gap-3">
            <input
              id="category"
              value={cat}
              onChange={(e) => setCat(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  addCategory();
                }
              }}
              maxLength={30}
              placeholder="For example, Java"
              disabled={cats.length >= 6}
              className="line-input"
            />
            <button type="button" className="btn-line" onClick={addCategory} disabled={!cat.trim()}>Add</button>
          </div>
          {cats.length > 0 && (
            <ul className="mt-3 flex flex-wrap gap-2">
              {cats.map((c) => (
                <li key={c} className="flex items-center rounded bg-wash pl-3 font-semibold text-ink">
                  {c}
                  <button type="button" aria-label={`Remove ${c}`} className="p-2.5 hover:text-margin" onClick={() => setCats(cats.filter((x) => x !== c))}>
                    <FaXmark />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div>
          <label htmlFor="description" className="font-semibold">Post</label>
          <textarea
            id="description"
            rows={14}
            required
            maxLength={30000}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Leave an empty line to start a new paragraph"
            className="mt-2 w-full rounded-md border-2 border-rule p-4 font-read text-lg leading-[1.75] placeholder:text-soft/80 focus:border-ink focus:outline-none"
          />
        </div>

        <Message>{error}</Message>
        <button className="btn-ink" disabled={state === "saving"}>
          {state === "saving" ? "Saving" : id ? "Save changes" : "Publish post"}
        </button>
      </form>
    </>
  );
}
