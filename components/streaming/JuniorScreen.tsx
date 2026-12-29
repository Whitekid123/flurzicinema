"use client";

import Image from "next/image";
import { Artwork } from "@/components/ui/Artwork";
import { titles } from "@/lib/tmdb-snapshot.json";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { useSession } from "@/lib/state/SessionContext";
import { deadline } from "@/lib/account-centre";
import { Modal } from "@/components/ui/Modal";
import { AccountSignOut, ResourceView, useAccountResource } from "./AccountUI";
import "./care.css";

const collections = ["Family favourites", "Animated adventures", "Learning & fun", "Bedtime stories"];

export function JuniorScreen() {
  const { profile } = useSession();
  const isJunior = profile?.isKids;
  const [showGuardian, setShowGuardian] = useState(false);

  return (
    <div className="junior-screen">
      <a className="entry-skip" href="#main">Skip to content</a>
      <aside className="junior-sidebar">
        <a href="#main" className="junior-brand" aria-label="Cinema Junior">
          <Image src="/brand/flurzi-cinema-official.jpg" width={122} height={122} alt="" priority/>
        </a>
        <nav aria-label="Cinema Junior navigation">
          <a href="#main" aria-current="page">Cinema Junior</a>
          {isJunior && <a href="#collections">Collections</a>}
          <a href="#guardian">Grown-ups</a>
        </nav>
        <span>Flurzi Cinema</span>
      </aside>
      <div className="junior-content">
        <header className="junior-top">
          <span>Cinema Junior</span>
          <span className="junior-profile">
            <span aria-hidden="true">{profile?.name.trim().charAt(0).toUpperCase() || "J"}</span>
            {profile?.name}
          </span>
        </header>
        <main id="main">
          <h1>Cinema Junior</h1>
          <p>Stories for curious minds and little imaginations.</p>
          <section className="junior-hero" aria-labelledby="junior-hero-title">
            <Artwork src={titles.find(item => item.title === "Toy Story")?.backdrop ?? ""} alt="" fill priority sizes="(max-width: 780px) 100vw, calc(100vw - 190px)"/>
            <div className="junior-hero-copy">
              <span>Family collection</span>
              <h2 id="junior-hero-title">Cinema Junior</h2>
              <p>Discover fun films and family adventures.</p>
              <div className="care-actions">
                {isJunior ? <a href="#collections" className="care-button">Explore Junior</a> : <Link href="/profiles" className="care-button">Choose a Junior profile</Link>}
                <a href="#guardian" className="care-button secondary">Grown-ups</a>
              </div>
            </div>
          </section>
          {isJunior && (
            <section id="collections" className="junior-collections" aria-label="Junior collections">
              {collections.map((collection) => (
                <section key={collection}>
                  <h2>{collection}</h2>
                  <p className="junior-empty">There are no titles available in this collection yet.</p>
                </section>
              ))}
            </section>
          )}
          <section id="guardian" className="care-panel junior-guardian">
            <h2>Grown-ups</h2>
            {isJunior ? (
              <>
                <p>Ask a grown-up to enter their profile PIN to leave Cinema Junior.</p>
                <div className="care-actions">
                  <button type="button" className="care-button secondary" onClick={() => setShowGuardian(true)}>Leave Cinema Junior</button>
                  <AccountSignOut/>
                </div>
              </>
            ) : (
              <>
                <p>Set up a Junior profile to open this space for a child in your household.</p>
                <div className="care-actions">
                  <Link href="/profiles/new" className="care-button secondary">Create Junior profile</Link>
                  <Link href="/account/parental" className="care-button secondary">Parental controls</Link>
                </div>
              </>
            )}
          </section>
        </main>
      </div>
      {showGuardian && isJunior && <GuardianDialog key={profile.id} onClose={() => setShowGuardian(false)}/>}
    </div>
  );
}

function GuardianDialog({ onClose }: { onClose: () => void }) {
  const { auth, profile, profileService, setProfile } = useSession();
  const router = useRouter();
  const accountId = auth.account?.id;
  const profiles = useAccountResource(() => profileService.listProfiles(), [profileService, accountId]);
  const [guardianId, setGuardianId] = useState("");
  const [pin, setPin] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const requestPending = useRef(false);
  const active = useRef(false);
  useEffect(() => {
    active.current = true;
    return () => { active.current = false; };
  }, [accountId, profile?.id]);

  const guardians = (profiles.data ?? []).filter((item) => item.accountId === accountId && !item.isKids && item.hasPin);
  const selectedGuardian = guardians.find((item) => item.id === guardianId) ?? guardians[0];

  async function verify(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selectedGuardian || !profileService.verifyPin || !profile?.isKids || !accountId || requestPending.current) return;
    if (!/^\d{4}$/.test(pin)) {
      setError("Enter the four-digit PIN for your profile.");
      return;
    }
    requestPending.current = true;
    setBusy(true);
    setError("");
    const attempt = pin;
    setPin("");
    try {
      if (!await deadline(profileService.verifyPin(selectedGuardian.id, attempt))) {
        if (active.current) setError("That PIN did not match. Try again.");
        return;
      }
      if (!active.current) return;
      const selected = await deadline(profileService.selectProfile(selectedGuardian.id));
      if (!active.current) return;
      if (selected.id !== selectedGuardian.id || selected.accountId !== accountId || selected.isKids || !selected.hasPin) {
        setError("We could not confirm the grown-up profile.");
        return;
      }
      setProfile(selected);
      onClose();
      router.replace("/browse");
    } catch {
      if (active.current) setError("We could not verify this profile. Try again shortly.");
    } finally {
      requestPending.current = false;
      if (active.current) setBusy(false);
    }
  }

  return (
    <Modal title="Grown-up PIN" onClose={() => { if (!requestPending.current) onClose(); }}>
      <div className="care-dialog">
        <h2>Grown-up PIN</h2>
        <ResourceView resource={profiles}>
          {() => selectedGuardian && profileService.verifyPin ? (
            <form className="care-form" onSubmit={verify}>
              <label>Grown-up profile
                <select value={selectedGuardian.id} disabled={busy} onChange={(event) => { setGuardianId(event.target.value); setPin(""); setError(""); }}>
                  {guardians.map((item) => <option value={item.id} key={item.id}>{item.name}</option>)}
                </select>
              </label>
              <label>Profile PIN
                <input type="password" inputMode="numeric" autoComplete="off" value={pin} maxLength={4} required disabled={busy} onChange={(event) => { setPin(event.target.value.replace(/\D/g, "")); setError(""); }}/>
              </label>
              {auth.isMock && <p>Preview verification uses the existing demo profile PIN.</p>}
              {error && <p role="alert">{error}</p>}
              <button type="submit" className="care-button" disabled={busy}>{busy ? "Checking PIN…" : "Continue to grown-up profile"}</button>
            </form>
          ) : <p>A grown-up needs a profile PIN to switch from Junior. You can sign out and ask them to sign in again.</p>}
        </ResourceView>
      </div>
    </Modal>
  );
}
