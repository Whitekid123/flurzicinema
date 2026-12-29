"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useSession } from "@/lib/state/SessionContext";
import { Feedback, Field, PasswordField } from "./EntryUI";

export function TestSignIn() {
  const router = useRouter();
  const { authService, refresh, signOut } = useSession();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  async function enter() {
    setBusy(true);
    setError(false);
    try {
      await authService.login({ email: "demo@flurzi.example", password: "preview-only" });
      await refresh();
      router.replace("/profiles");
    } catch {
      setError(true);
      setBusy(false);
    }
  }

  return (
    <>
      <h1>Welcome back</h1>
      <p className="entry-intro">Sign in with the demo account. The test credentials are ready to use.</p>
      <div className="entry-form">
        <Field label="Email address" id="email" value="demo@flurzi.example" readOnly autoComplete="off" />
        <PasswordField value="preview-only" readOnly autoComplete="off" />
        {error && <Feedback error>Couldn’t open your profiles. Please try again.</Feedback>}
        <button type="button" className="entry-button" disabled={busy} onClick={enter}>
          {busy ? "Opening profiles…" : "Sign in with test credentials"}
        </button>
      </div>
      <p className="entry-switch"><Link href="/" onClick={event => {
        event.preventDefault();
        void signOut().then(() => router.replace("/"));
      }}>Continue as a guest</Link></p>
    </>
  );
}
