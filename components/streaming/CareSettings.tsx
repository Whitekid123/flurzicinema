"use client";

import Link from "next/link";
import { useSession } from "@/lib/state/SessionContext";
import { AccountHeading, ResourceView, useAccountResource } from "./AccountUI";
import "./care.css";

const maturityBands = ["3+", "7+", "10+", "12+"];
const parentalOptions = [
  "Require PIN to exit Junior profile",
  "Block purchase and coin store access",
  "Disable autoplay",
];
const privacyOptions = [
  "Personalised recommendations",
  "Optional analytics cookies",
  "Personalised advertising (where available)",
  "Cinema news and promotional emails",
];

export function ParentalScreen() {
  const { auth, profileService } = useSession();
  const accountId = auth.account?.id;
  const profiles = useAccountResource(() => profileService.listProfiles(), [profileService, accountId]);

  return (
    <div className="care-screen">
      <AccountHeading title="Parental controls" eyebrow="Profiles">Manage what Junior profiles can access.</AccountHeading>
      <section className="care-panel" aria-labelledby="junior-profile-title">
        <h2 id="junior-profile-title">Junior profile</h2>
        <p>Changes to Junior controls require a parent or guardian PIN.</p>
        <ResourceView resource={profiles}>
          {(items) => {
            const ownedProfiles = items.filter((item) => item.accountId === accountId);
            const juniorProfiles = ownedProfiles.filter((item) => item.isKids);

            return (
              <>
                {juniorProfiles.length ? (
                  <label className="care-field">Junior profile name
                    <select defaultValue={juniorProfiles[0].id}>
                      {juniorProfiles.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
                    </select>
                  </label>
                ) : <p>No Junior profiles are set up on this account.</p>}
                <fieldset disabled className="care-bands" aria-describedby="parental-status">
                  <legend>Age limit</legend>
                  {maturityBands.map((band) => <label key={band}><input type="radio" name="maturity-band" value={band}/><span>{band}</span></label>)}
                </fieldset>
                <fieldset disabled className="care-checks" aria-describedby="parental-status">
                  <legend className="care-visually-hidden">Junior controls</legend>
                  {parentalOptions.map((option) => <label key={option}><input type="checkbox"/>{option}</label>)}
                </fieldset>
                <p id="parental-status" className="care-note">
                  Age limits and Junior controls are unavailable until catalogue and playback restrictions are connected.
                  {!ownedProfiles.some((item) => !item.isKids && item.hasPin) && " Set a PIN on a grown-up profile before letting a child use Junior."}
                </p>
                <div className="care-actions">
                  <Link href={juniorProfiles.length ? "/profiles/manage" : "/profiles/new"} className="care-button secondary">
                    {juniorProfiles.length ? "Manage profile PINs" : "Create a Junior profile"}
                  </Link>
                  <button type="button" className="care-button" disabled>Save controls</button>
                </div>
              </>
            );
          }}
        </ResourceView>
      </section>
    </div>
  );
}

export function PrivacyScreen() {
  return (
    <div className="care-screen">
      <AccountHeading title="Privacy & notifications" eyebrow="Settings">Control your data and communication preferences.</AccountHeading>
      <section className="care-panel" aria-labelledby="privacy-choices-title">
        <h2 id="privacy-choices-title">Privacy choices</h2>
        <fieldset disabled className="care-checks" aria-describedby="privacy-status">
          <legend className="care-visually-hidden">Optional privacy and communication preferences</legend>
          {privacyOptions.map((option) => <label key={option}><input type="checkbox"/>{option}</label>)}
        </fieldset>
        <p>Essential account and payment messages can’t be disabled.</p>
        <p id="privacy-status" className="care-note">Your current privacy choices and preference changes are unavailable right now.</p>
        <button type="button" className="care-button" disabled>Save preferences</button>
        <div className="care-data-actions">
          <h3>Your data</h3>
          <p>Account data and deletion requests require identity verification. Online requests are currently unavailable.</p>
          <div className="care-actions">
            <button type="button" className="care-button secondary" disabled>Request my data</button>
            <button type="button" className="care-button secondary" disabled>Request account deletion</button>
          </div>
          <nav className="care-policy-links" aria-label="Privacy resources">
            <Link href="/legal/privacy">Privacy policy</Link>
            <Link href="/legal/cookies">Cookie policy</Link>
            <Link href="/account/notifications">View notifications</Link>
          </nav>
        </div>
      </section>
    </div>
  );
}
