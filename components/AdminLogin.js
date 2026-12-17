"use client";

import { useState } from "react";

export default function AdminLogin() {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  async function login(event) {
    event.preventDefault();
    if (busy) return;
    const credentials = Object.fromEntries(new FormData(event.currentTarget));
    setBusy(true); setMessage("");
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(credentials),
      });
      if (!response.ok) throw new Error((await response.json()).error || "Sign-in failed.");
      window.location.replace("/admin");
    } catch (error) {
      setBusy(false);
      setMessage(error instanceof TypeError ? "Could not reach the server. Try again." : error.message);
    }
  }
  return <form className="panel-form login-form" onSubmit={login}>
    <fieldset disabled={busy}>
      <label>Email<input type="email" name="email" required autoComplete="username" maxLength={320} /></label>
      <label>Password<input type="password" name="password" required autoComplete="current-password" /></label>
      <button className="paper-action" type="submit">{busy ? "Signing in…" : "Sign in"}</button>
    </fieldset>
    <p className="form-status" role="status">{message}</p>
  </form>;
}
