import { createContext, useContext, useEffect, useState } from "react";
import { authApi } from "../api/auth";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);      // null = not logged in
  const [loading, setLoading] = useState(true); // true while we ask /me

  // On startup: is there a valid cookie?
  useEffect(() => {
    authApi
      .me()
      .then((data) => setUser(data.user))
      .catch(() => setUser(null)) // 401 → not logged in, that's fine
      .finally(() => setLoading(false));
  }, []);

  // The cookie is set by the server; we only keep the user in memory
  const login = async (credentials) => {
    const data = await authApi.login(credentials);
    setUser(data.user);
    return data.user;
  };

  const signup = async (info) => {
    const data = await authApi.signup(info);
    setUser(data.user);
    return data.user;
  };

  // "Try the demo": the server creates a sandbox account and logs us in
  const tryDemo = async () => {
    const data = await authApi.demo();
    setUser(data.user);
    return data.user;
  };

  // After the name changes on the Profile page: update the sidebar too
  const updateUser = (changes) => setUser((u) => (u ? { ...u, ...changes } : u));

  const logout = async () => {
    await authApi.logout(); // the server clears the cookie
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, signup, logout, tryDemo, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
}

// The hook every component will use: const { user } = useAuth();
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}