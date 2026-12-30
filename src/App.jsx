import React, { useState } from "react";
import Login from "./components/Login.jsx";
import Workspace from "./components/Workspace.jsx";
import { session } from "./lib/api.js";

export default function App() {
  const [auth, setAuth] = useState(() => session.get());
  const signIn = (a) => {
    session.set(a);
    setAuth(a);
  };
  const signOut = () => {
    session.set(null);
    setAuth(null);
  };
  return auth ? <Workspace auth={auth} onSignOut={signOut} /> : <Login onSignIn={signIn} />;
}
