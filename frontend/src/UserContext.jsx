import { createContext, useContext, useEffect, useState } from "react";
import { api } from "./api";

const UserContext = createContext(null);

// Keeps the logged-in user in one place, so any page can ask "who is this?"
export function UserProvider({ children }) {
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    api
      .get("/auth/refetch")
      .then((res) => setUser(res.data))
      .catch((err) => console.error(err))
      .finally(() => setChecking(false));
  }, []);

  return <UserContext.Provider value={{ user, setUser, checking }}>{children}</UserContext.Provider>;
}

export const useUser = () => useContext(UserContext);
