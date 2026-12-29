"use client";
import Link from "next/link";
import { testLoginEnabled } from "@/lib/api/environment";
import {DataBudgetCalculator} from "./DataSense";
import {useState,useEffect,useRef,type FormEvent} from "react";
import {useSession} from "@/lib/state/SessionContext";
import {ownedAccount,validateDisplayName,savePlaybackPreferences,accountError,deadline} from "@/lib/account-centre";
import type { ProfilePreferences, ViewerProfile } from "@/types/streaming";
import {AccountHeading,SettingsSection,AccountDetailRow,Unavailable,ResourceView,useAccountResource,AccountSignOut} from "./AccountUI";
import {Feedback,Field,Submit} from "./EntryUI";

const settingsLinks = [
  { title: "Subscription", description: "Manage plan, billing and renewal", href: "/account/billing", action: "Manage" },
  { title: "Devices", description: "Review signed-in sessions", href: "/account/devices", action: "View devices" },
  { title: "Playback preferences", description: "Audio, captions, quality and autoplay", href: "/account/preferences", action: "Manage" },
  { title: "Parental controls", description: "Manage age restrictions and PINs", href: "/account/parental", action: "Manage" },
  { title: "Notifications", description: "Account and viewing updates", href: "/account/notifications", action: "View inbox" },
  { title: "Privacy", description: "Data, consent and communications", href: "/account/privacy", action: "Manage" },
  { title: "Help & support", description: "Find answers and troubleshooting tips", href: "/help", action: "Get help" },
];

export function AccountOverview() {
  const { auth, profile, authService } = useSession();
  const account = useAccountResource(
    () => authService.getAccount().then(value => ownedAccount(value, auth.account!.id)),
    [authService, auth.account?.id],
  );
  return (
    <>
      <AccountHeading eyebrow="SETTINGS" title="Settings">Manage your account, preferences and cinema experience.</AccountHeading>
      <div className="account-settings-identity">
        <ResourceView resource={account}>{value => (
          <>
            <div><h2>{value.displayName || profile?.name || "Your account"}</h2><p>{testLoginEnabled ? "Signed in on this tab" : value.email}</p></div>
            <Link className="account-button" href="/account/details">Edit account details</Link>
          </>
        )}</ResourceView>
      </div>
      <nav className="account-settings-list" aria-label="Settings sections">
        {settingsLinks.map(item => (
          <Link key={item.href} href={item.href}>
            <span><strong>{item.title}</strong><small>{item.description}</small></span>
            <span className="account-settings-action" aria-hidden="true">{item.action}</span>
          </Link>
        ))}
      </nav>
      <div className="account-settings-actions">
        <Link className="account-button" href="/profiles/manage">Manage profiles</Link>
        <Link className="account-button" href="/account/security">Account security</Link>
        <AccountSignOut />
      </div>
    </>
  );
}
export function AccountDetails() {
  const { auth, authService } = useSession();
  const account = useAccountResource(
    () => authService.getAccount().then(value => ownedAccount(value, auth.account!.id)),
    [authService, auth.account?.id],
  );
  return (
    <>
      <AccountHeading eyebrow="ACCOUNT DETAILS" title="Account details">
        {testLoginEnabled
          ? "Change your display name for this tab. Your changes last until you close it."
          : "Manage your display name, email address and account information."}
      </AccountHeading>
      <ResourceView resource={account}>{value => (
        <>
          <SettingsSection title="Account identity">
            <AccountDetailRow label="Display name" value={value.displayName || "Not supplied"} />
            {!testLoginEnabled && (
              <>
                <AccountDetailRow label="Email address" value={value.email} />
                <AccountDetailRow label="Email verification" value={value.emailVerified ? "Verified" : "Not verified"} />
              </>
            )}
            {value.locale && <AccountDetailRow label="Account locale" value={value.locale} />}
            {value.region && <AccountDetailRow label="Account region" value={value.region} />}
          </SettingsSection>
          {authService.updateAccount ? (
            <DisplayNameEditor initial={value.displayName || ""} save={async displayName => {
              const updated = await deadline(authService.updateAccount!({ displayName }));
              account.replace(ownedAccount(updated, value.id));
            }} />
          ) : (
            <Unavailable title="Account editing is currently unavailable">
              Your details are available to view. Please try again later to make changes.
            </Unavailable>
          )}
          {!testLoginEnabled && (
            <>
              <Unavailable title="Email changes need verification">Changing your email address is currently unavailable.</Unavailable>
              <p className="account-footnote">{auth.isMock ? "These are development account details. No real account was created." : "Account changes must be confirmed before they appear here."}</p>
            </>
          )}
        </>
      )}</ResourceView>
    </>
  );
}
function DisplayNameEditor({initial,save}:{initial:string;save:(value:string)=>Promise<void>}){
 const [value,setValue]=useState(initial),[busy,setBusy]=useState(false),[error,setError]=useState(""),[message,setMessage]=useState("");
 async function submit(e:FormEvent){e.preventDefault();if(busy)return;const issue=validateDisplayName(value);setError(issue);setMessage("");if(issue)return;setBusy(true);try{await save(value.trim());setMessage("Display name saved.");}catch(e){setError(accountError(e).message);}finally{setBusy(false);}}
 return <SettingsSection title="Update your display name"><form className="account-form" onSubmit={submit} noValidate><Field id="account-name" label="Display name" maxLength={80} value={value} onChange={e=>setValue(e.target.value)} disabled={busy} error={error}/>{message&&<Feedback>{message}</Feedback>}<div className="account-actions"><Submit busy={busy}>Save display name</Submit><button type="button" className="entry-button secondary" disabled={busy} onClick={()=>{setValue(initial);setError("");setMessage("");}}>Cancel changes</button></div></form></SettingsSection>;
}
const languages = [["en", "English"], ["fr", "French"], ["es", "Spanish"]] as const;
const qualityOptions = {
  auto: "Auto (recommended)",
  low: "Data Saver",
  medium: "Balanced",
  high: "Highest available",
  "4k": "Existing quality preference",
} as const;

function LanguageOptions({ value, captions = false }: { value: string; captions?: boolean }) {
  return (
    <>
      <option value="">No preference</option>
      {captions && <option value="off">Off</option>}
      {value && value !== "off" && !languages.some(([language]) => language === value) && <option value={value}>{value}</option>}
      {languages.map(([language, label]) => <option key={language} value={language}>{label}</option>)}
    </>
  );
}

export function AccountPreferences() {
  const { profile } = useSession();
  return (
    <>
      <AccountHeading eyebrow="PLAYBACK PREFERENCES" title="Playback preferences">Customise your viewing experience.</AccountHeading>
      {profile ? (
        <>
          <PlaybackPreferences key={profile.id} profile={profile} />
          <details className="data-sense ds-independent"><summary>Plan a viewing budget</summary><DataBudgetCalculator /></details>
          <Link className="account-text-link" href="/profiles/manage">Manage profiles and motion preferences</Link>
        </>
      ) : (
        <Unavailable title="Choose a viewing profile">Select the profile you want to customise. <Link href="/profiles">Choose profile ↗</Link></Unavailable>
      )}
    </>
  );
}

function PlaybackPreferences({ profile }: { profile: ViewerProfile }) {
  const { auth, profileService, setProfile } = useSession();
  const mounted = useRef(true);
  const pending = useRef(false);
  useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; };
  }, []);
  const [audio, setAudio] = useState(profile.preferences.audioLanguage ?? "");
  const [subtitles, setSubtitles] = useState(profile.preferences.subtitleLanguage ?? "");
  const [quality, setQuality] = useState(profile.preferences.playbackQuality ?? "auto");
  const [autoplay, setAutoplay] = useState(profile.preferences.autoplay ?? false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  function reset(preferences: ProfilePreferences) {
    setAudio(preferences.audioLanguage ?? "");
    setSubtitles(preferences.subtitleLanguage ?? "");
    setQuality(preferences.playbackQuality ?? "auto");
    setAutoplay(preferences.autoplay ?? false);
  }

  function toggleCaptions(enabled: boolean) {
    if (!enabled) {
      setSubtitles("off");
      return;
    }
    const saved = profile.preferences.subtitleLanguage;
    setSubtitles(saved && saved !== "off" ? saved : profile.preferences.language || "en");
  }

  async function save(event: FormEvent) {
    event.preventDefault();
    if (pending.current) return;
    const current = profile.preferences;
    const changes: Partial<ProfilePreferences> = {};
    if (audio !== (current.audioLanguage ?? "")) changes.audioLanguage = audio;
    if (subtitles !== (current.subtitleLanguage ?? "")) changes.subtitleLanguage = subtitles;
    if (quality !== (current.playbackQuality ?? "auto")) changes.playbackQuality = quality;
    if (autoplay !== (current.autoplay ?? false)) changes.autoplay = autoplay;
    if (Object.keys(changes).length === 0) {
      setError("");
      setMessage("Your preferences are up to date.");
      return;
    }
    pending.current = true;
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const updated = await savePlaybackPreferences(profileService, auth.account!.id, profile, changes);
      if (!mounted.current) return;
      setProfile(updated);
      reset(updated.preferences);
      setMessage(testLoginEnabled ? "Preferences saved for this tab." : auth.isMock ? "Preferences saved for this preview session." : "Preferences saved.");
    } catch (reason) {
      if (!mounted.current) return;
      reset(current);
      setError(accountError(reason).message);
    } finally {
      pending.current = false;
      if (mounted.current) setBusy(false);
    }
  }

  return (
    <div id="datasense">
      <SettingsSection title="Audio & video" description={"Preferences for " + profile.name + "."}>
        <form className="account-form account-playback-form" aria-busy={busy} onSubmit={save}>
          <div className="account-playback-fields">
            <label>Preferred audio language
              <select value={audio} onChange={event => setAudio(event.target.value)} disabled={busy}>
                <LanguageOptions value={audio} />
              </select>
            </label>
            <label>Preferred subtitle language
              <select value={subtitles} onChange={event => setSubtitles(event.target.value)} disabled={busy}>
                <LanguageOptions value={subtitles} captions />
              </select>
            </label>
            <label>Video quality
              <select value={quality} onChange={event => setQuality(event.target.value as keyof typeof qualityOptions)} disabled={busy}>
                {Object.entries(qualityOptions).filter(([value]) => value !== "4k" || quality === value).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
              </select>
            </label>
            <label>Default playback speed<select defaultValue="unavailable" disabled><option value="unavailable">Set in the player</option></select></label>
          </div>
          <div className="account-playback-options">
            <label><input type="checkbox" checked={autoplay} onChange={event => setAutoplay(event.target.checked)} disabled={busy} /> Save autoplay preference</label>
            <label><input type="checkbox" checked={subtitles !== "off" && Boolean(subtitles)} onChange={event => toggleCaptions(event.target.checked)} disabled={busy} /> Enable preferred subtitles by default</label>
            <label><input type="checkbox" disabled /> Mute Spotlight clips <small>Unavailable</small></label>
          </div>
          <p className="account-footnote">The player uses preferred audio and subtitles when matching tracks are available. Set playback speed in the player. Video quality and autoplay are saved as profile preferences.</p>
          {error && <Feedback error>{error}</Feedback>}
          {message && <Feedback>{message}</Feedback>}
          <div className="account-actions">
            <Submit busy={busy}>Save preferences</Submit>
            <button type="button" className="entry-button secondary" disabled={busy} onClick={() => { reset(profile.preferences); setMessage(""); setError(""); }}>Discard changes</button>
          </div>
        </form>
      </SettingsSection>
    </div>
  );
}
