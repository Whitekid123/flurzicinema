"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { setViewer, useTestViewer } from "@/lib/test-viewer";
import { EntryLoading, Field, PasswordField, ViewerFrame } from "./EntryUI";

export function TestSignIn() {
  const router = useRouter();
  const viewer = useTestViewer();

  return (
    <>
      <h1>Welcome back</h1>
      <p className="entry-intro">Sign in with the demo account. The test credentials are ready to use.</p>
      <div className="entry-form">
        <Field label="Email address" id="email" value="demo@flurzi.example" readOnly autoComplete="off" />
        <PasswordField value="preview-only" readOnly autoComplete="off" />
        <button type="button" className="entry-button" onClick={() => {
          if (viewer !== "watching") setViewer("choosing");
          router.replace("/profiles");
        }}>Sign in with test credentials</button>
      </div>
      <p className="entry-switch"><Link href="/" onClick={() => setViewer("guest")}>Continue as a guest</Link></p>
    </>
  );
}

export function TestProfiles() {
  const router = useRouter();
  const viewer = useTestViewer();
  useEffect(() => {
    if (viewer === "guest") router.replace("/login");
  }, [viewer, router]);
  if (!viewer || viewer === "guest") return <div className="entry-app"><EntryLoading /></div>;

  return (
    <ViewerFrame handover action={
      <button type="button" className="entry-text-button" onClick={() => setViewer("guest")}>Sign out</button>
    }>
      <section className="profile-picker">
        <div className="entry-section-heading">
          <h1>Who’s watching?</h1>
          <p>Choose your profile to continue.</p>
        </div>
        <div className="profile-grid">
          <button className="profile-tile" type="button" onClick={() => {
            setViewer("watching");
            router.replace("/");
          }}>
            <span className="profile-art"><span className="profile-initial" data-avatar="amber" aria-hidden="true">D</span></span>
            <strong>Demo profile</strong>
          </button>
        </div>
        <p className="entry-hint">This profile’s watchlist stays in this tab until you close it.</p>
      </section>
    </ViewerFrame>
  );
}
