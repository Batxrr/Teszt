import { useState } from "react";
import { AuthContext } from "./authContext";

const KEY = "fz_auth";
const EMPTY = { user: null, token: null };
const load = () => {
  try { return JSON.parse(localStorage.getItem(KEY)) ?? EMPTY; } catch { return EMPTY; }
};

export function AuthProvider({ children }) {
  // A bejelentkezés oldalfrissítés után is megmarad
  const [state, setState] = useState(load);

  const signIn = (token, user) => {
    const next = { token, user };
    setState(next);
    try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* a tárhely nem elérhető */ }
  };
  const signOut = () => {
    setState(EMPTY);
    try { localStorage.removeItem(KEY); } catch { /* a tárhely nem elérhető */ }
  };

  return <AuthContext.Provider value={{ ...state, ready: true, signIn, signOut }}>{children}</AuthContext.Provider>;
}
