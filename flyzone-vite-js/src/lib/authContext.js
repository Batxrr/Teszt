import { createContext, useContext } from "react";

export const AuthContext = createContext({ user: null, token: null, ready: false, signIn: () => {}, signOut: () => {} });
export const useAuth = () => useContext(AuthContext);
