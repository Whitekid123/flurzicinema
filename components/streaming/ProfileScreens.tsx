
"use client";
import Link from "next/link";
import {useCallback,useEffect,useRef,useState,type FormEvent,type ReactNode} from "react";
import {useRouter,useSearchParams} from "next/navigation";
import {useSession} from "@/lib/state/SessionContext";
import {canPreviewProfiles,avatarChoices,finishEntry,needsGenreSetup,rememberGenreSetup} from "@/lib/entry-flow";
import {toServiceError} from "@/lib/api/errors";
import type {ViewerProfile,ProfilePreferences} from "@/types/streaming";
import {Modal} from "@/components/ui/Modal";
import {ViewerFrame,EntryLoading,Feedback,ProfileAvatar,LockIcon,Field,PasswordField,Submit} from "./EntryUI";
import {SignOutButton} from "./OnboardingScreens";

function ProfileSetupGate({children}:{children:ReactNode}){
 const {auth,subscriptionService}=useSession();const router=useRouter();const [ready,setReady]=useState(false);const [error,setError]=useState("");const [attempt,setAttempt]=useState(0);
 useEffect(()=>{
  let current=true;
  Promise.all([subscriptionService.getSubscription(),subscriptionService.getEntitlement()]).then(([subscription,entitlement])=>{if(!current)return;if(canPreviewProfiles(auth.isMock,subscription,entitlement))setReady(true);else router.replace("/subscribe");}).catch(e=>{if(current)setError(toServiceError(e).message);});
  return()=>{current=false;};
 },[auth.isMock,subscriptionService,router,attempt]);
 if(error)return <div className="entry-gate"><Feedback error>{error}</Feedback><button className="entry-button" onClick={()=>{setError("");setAttempt(a=>a+1);}}>Try again</button></div>;
 return ready?<>{children}</>:<EntryLoading message="Checking your account setup…"/>;
}
function useProfiles(){
 const {profileService,subscriptionService}=useSession();
 const [items,setItems]=useState<ViewerProfile[]>([]);const [limit,setLimit]=useState(0);const [loading,setLoading]=useState(true);const [error,setError]=useState("");const [revision,setRevision]=useState(0);
 const reload=useCallback(()=>{setLoading(true);setError("");setRevision(n=>n+1);},[]);
 useEffect(()=>{
  let current=true;
  Promise.all([profileService.listProfiles(),subscriptionService.getEntitlement()]).then(([list,entitlement])=>{if(current){setItems(list);setLimit(entitlement.maxProfiles);setLoading(false);}}).catch(e=>{if(current){setError(toServiceError(e).message);setLoading(false);}});
  return()=>{current=false;};
 },[profileService,subscriptionService,revision]);
 return {items,limit,loading,error,reload};
}
export function ProfilesScreen({mode="choose"}:{mode?:"choose"|"new"|"manage"}){
 const {profile}=useSession();const router=useRouter();
 const openingJunior=useRef(false);
 useEffect(()=>{
  if(profile?.isKids&&!openingJunior.current)router.replace("/browse/junior#guardian");
 },[profile?.isKids,router]);
 return <ViewerFrame handover action={<SignOutButton/>}>{profile?.isKids
  ?<EntryLoading message="Opening the guardian controls…"/>
  :<ProfileSetupGate><ProfileList manage={mode==="manage"} adding={mode==="new"} onJuniorSelection={()=>{openingJunior.current=true;}}/></ProfileSetupGate>}</ViewerFrame>;
}
function ProfileList({manage,adding,onJuniorSelection}:{manage:boolean;adding:boolean;onJuniorSelection:()=>void}){
 const {profileService,setProfile,profile:currentProfile,auth}=useSession();const router=useRouter();const params=useSearchParams();
 const {items,limit,loading,error:loadError,reload}=useProfiles();
 const [busy,setBusy]=useState("");const [error,setError]=useState("");const [pinProfile,setPinProfile]=useState<ViewerProfile|null>(null);const [pin,setPin]=useState("");const [pinError,setPinError]=useState("");const [message,setMessage]=useState("");
 const editId=manage?params.get("id"):null;const editing=items.find(p=>p.id===editId);
 const closePin=()=>{if(!busy){setPinProfile(null);setPin("");setPinError("");}};
 function openProfile(selected:ViewerProfile){
  if(selected.isKids)onJuniorSelection();
  setProfile(selected);
  router.push(!selected.isKids && needsGenreSetup(selected.accountId)?"/onboarding":finishEntry(selected.isKids));
 }
 async function choose(profile:ViewerProfile){
  if(busy)return;
  if(profile.hasPin){setPinProfile(profile);setPin("");setPinError("");return;}
  setBusy(profile.id);setError("");try{openProfile(await profileService.selectProfile(profile.id));}catch(e){setError(toServiceError(e).message);}finally{setBusy("");}
 }
 async function unlock(e:FormEvent<HTMLFormElement>){
  e.preventDefault();if(!pinProfile||busy)return;
  if(!/^\d{4}$/.test(pin)){setPinError("Enter a four-digit PIN.");document.getElementById("profile-unlock-pin")?.focus();return;}
  setBusy(pinProfile.id);setPinError("");
  try{
   if(!profileService.verifyPin){setPinError("Profile PIN verification is not available. Please try again later.");return;}
   const ok=await profileService.verifyPin(pinProfile.id,pin);
   setPin("");
   if(!ok){setPinError(process.env.NEXT_PUBLIC_USE_MOCKS==="1"&&auth.isMock?"Incorrect test PIN. Use 1234 in this preview.":"Incorrect PIN. Please try again.");return;}
   openProfile(await profileService.selectProfile(pinProfile.id));
  }catch(e){setPinError(toServiceError(e).message);}finally{setBusy("");}
 }
 if(loading)return <EntryLoading message="Getting your profiles…"/>;
 if(loadError)return <div className="entry-gate"><Feedback error>{loadError}</Feedback><button className="entry-button" onClick={reload}>Try again</button></div>;
 if(editing)return <ProfileEditor key={editing.id} profile={editing} onSaved={()=>{setMessage("Profile saved.");router.replace("/profiles/manage");reload();}} onDeleted={()=>{if(currentProfile?.id===editing.id)setProfile(null);setMessage("Profile removed.");router.replace("/profiles/manage");reload();}}/>;
 if(editId&&!editing)return <div className="entry-gate"><Feedback error>This profile is no longer available.</Feedback><Link className="entry-button" href="/profiles/manage">Back to profiles</Link></div>;
 return <section className="profile-picker"><div className="entry-section-heading"><h1>{manage?"Manage profiles":"Who’s watching?"}</h1><p>{manage?"Choose a profile to edit its name, avatar and viewing preferences.":"Choose a profile to continue."}</p></div>{message&&<Feedback>{message}</Feedback>}{error&&<Feedback error>{error}</Feedback>}
  <div className="profile-grid">{items.map(profile=><button type="button" className="profile-tile" key={profile.id} disabled={Boolean(busy)} onClick={()=>manage?router.push("/profiles/manage?id="+encodeURIComponent(profile.id)):void choose(profile)} aria-label={(manage?"Edit ":"Choose ")+profile.name} aria-busy={busy===profile.id}><span className="profile-art"><span className="profile-initial" data-avatar={profile.avatarKey} data-kids={profile.isKids} aria-hidden="true">{Array.from(profile.name.trim())[0]?.toUpperCase()||"?"}</span>{manage&&<span className="profile-edit-mark" aria-hidden="true">✎</span>}</span><strong>{profile.name}</strong><span className="profile-labels">{profile.isKids&&<span>Junior</span>}{profile.hasPin&&<span><LockIcon/>PIN</span>}{busy===profile.id&&<span>Opening…</span>}</span></button>)}
  {items.length<limit&&<Link href="/profiles/new" className="profile-tile profile-add"><span className="profile-art"><span aria-hidden="true">+</span></span><strong>Add profile</strong></Link>}</div>
  {!items.length&&<p className="entry-hint">Start with a profile for yourself. You can add others later.</p>}
  <div className="profile-picker-actions"><Link href={manage?"/profiles":"/profiles/manage"} className="entry-button secondary">{manage?"Done":"Manage profiles"}</Link>{manage&&currentProfile&&<Link href="/onboarding" className="entry-text-button">Choose favourite genres</Link>}{items.length>=limit&&<p className="entry-hint">{process.env.NEXT_PUBLIC_USE_MOCKS==="1"&&auth.isMock?"Profile limit reached.":"Your account’s profile limit has been reached."}</p>}</div>
  {auth.isMock&&<p className="profile-demo-note">Development preview. Profiles and preferences last for this page session. PIN and kids settings demonstrate the interface; they do not enforce parental protection.</p>}
  {adding&&<AddProfileDialog profiles={items} limit={limit}/>}
  {pinProfile&&<Modal title={"Open "+pinProfile.name} onClose={closePin}><div className="entry-pin-dialog"><ProfileAvatar avatarKey={pinProfile.avatarKey}/><span className="entry-overline">PROFILE PIN</span><h2>Hi, {pinProfile.name}.</h2><p>Enter this profile’s PIN to continue.</p>{auth.isMock&&<p className="entry-hint">Demo PIN: 1234. This is not a secure parental control.</p>}<form className="entry-form" onSubmit={unlock} noValidate><PasswordField id="profile-unlock-pin" label="Profile PIN" autoComplete="off" inputMode="numeric" maxLength={4} value={pin} onChange={e=>setPin(e.target.value)} error={pinError} disabled={Boolean(busy)}/><Submit busy={Boolean(busy)}>Open profile</Submit><button className="entry-text-button" type="button" onClick={closePin} disabled={Boolean(busy)}>Choose another profile</button></form></div></Modal>}
 </section>;
}
function ProfileEditor({profile,onSaved,onDeleted}:{profile:ViewerProfile;onSaved:()=>void;onDeleted:()=>void}){
 const {profileService,profile:activeProfile,setProfile,auth}=useSession();
 const [name,setName]=useState(profile?.name||"");const [avatar,setAvatar]=useState(profile?.avatarKey||"orbit");const kids=profile.isKids;
 const [pin,setPin]=useState("");const [removePin,setRemovePin]=useState(false);
 const [language,setLanguage]=useState(profile?.preferences.language||"en");
 const [quality,setQuality]=useState<ProfilePreferences["playbackQuality"]>(profile?.preferences.playbackQuality||"auto");
 const [autoplay,setAutoplay]=useState(profile?.preferences.autoplay??true);const [reducedMotion,setReducedMotion]=useState(profile?.preferences.reducedMotion??false);
 const [maturity,setMaturity]=useState(profile?.preferences.maturityRating||"");
 const [busy,setBusy]=useState(false);const [error,setError]=useState("");const [errors,setErrors]=useState<Record<string,string>>({});const [deleting,setDeleting]=useState(false);
 async function submit(e:FormEvent<HTMLFormElement>){
  e.preventDefault();if(busy)return;
  const issues:Record<string,string>={};if(!name.trim()||name.trim().length>24)issues["profile-name"]="Use a name between 1 and 24 characters.";
  if(pin&&!/^\d{4}$/.test(pin))issues["profile-pin"]="Use a four-digit PIN.";
  else if(process.env.NEXT_PUBLIC_USE_MOCKS==="1"&&auth.isMock&&pin&&pin!=="1234")issues["profile-pin"]="Use test PIN 1234 in this preview. Custom PINs are unavailable.";
  setErrors(issues);setError("");if(Object.keys(issues).length){document.getElementById(Object.keys(issues)[0])?.focus();return;}
  setBusy(true);try{
   const updated=await profileService.updateProfile(profile.id,{name:name.trim(),avatarKey:avatar,pin:removePin?"":pin||undefined,preferences:{...profile.preferences,language,playbackQuality:quality,autoplay,reducedMotion,maturityRating:maturity}});
   setPin("");if(activeProfile?.id===updated.id)setProfile(updated);onSaved();
  }catch(e){setError(toServiceError(e).message);}finally{setBusy(false);}
 }
 async function remove(){
  if(!profile||busy)return;setBusy(true);setError("");try{await profileService.deleteProfile(profile.id);onDeleted?.();}catch(e){setError(toServiceError(e).message);setDeleting(false);}finally{setBusy(false);}
 }
 return <section className="profile-editor"><div className="entry-section-heading"><h1>Edit profile</h1><p>Update your profile details.</p></div>
 <form className="profile-editor-form" noValidate onSubmit={submit} aria-busy={busy}><div className="profile-preview"><ProfileAvatar avatarKey={avatar}/><strong>{name.trim()||"Your profile"}</strong><span>{kids?"Junior profile":"Adult profile"}</span></div><div className="profile-editor-fields">
 {error&&<Feedback error>{error}</Feedback>}
 <Field id="profile-name" label="Profile name" autoComplete="off" placeholder="What should we call you?" maxLength={24} value={name} onChange={e=>setName(e.target.value)} error={errors["profile-name"]} disabled={busy} required/>
 <fieldset className="avatar-picker"><legend>Choose an avatar</legend><div>{avatarChoices.map(choice=><label key={choice.key}><input type="radio" name="avatar" value={choice.key} checked={(avatar==="amber"?"orbit":avatar==="teal"?"wave":avatar)===choice.key} onChange={()=>setAvatar(choice.key)} disabled={busy}/><ProfileAvatar avatarKey={choice.key}/><span className="sr-only">{choice.label}</span></label>)}</div></fieldset>
 <fieldset className="profile-preferences"><legend>Viewing preferences</legend><div className="entry-select-grid"><label>Language preference<select value={language} onChange={e=>setLanguage(e.target.value)} disabled={busy}>{!["en","fr","es"].includes(language)&&<option value={language}>{language}</option>}<option value="en">English</option><option value="fr">French</option><option value="es">Spanish</option></select></label><label>Playback preference<select value={quality} onChange={e=>setQuality(e.target.value as ProfilePreferences["playbackQuality"])} disabled={busy}><option value="auto">Automatic preference</option><option value="low">Data Saver</option><option value="medium">Balanced</option><option value="high">Highest available</option>{quality==="4k"&&<option value="4k">Existing quality preference</option>}</select></label></div><label className="entry-select-label">Maturity preference<select value={maturity} onChange={e=>setMaturity(e.target.value)} disabled={busy}>{!["","G","PG","PG-13","R"].includes(maturity)&&<option value={maturity}>{maturity}</option>}<option value="">Not set</option><option value="G">G</option><option value="PG">PG</option>{!kids&&<><option value="PG-13">PG-13</option><option value="R">R</option></>}</select></label>{auth.isMock&&<p className="entry-hint">These settings do not enforce age restrictions in this preview.</p>}<label className="entry-check"><input type="checkbox" checked={autoplay} onChange={e=>setAutoplay(e.target.checked)} disabled={busy}/><span>Autoplay preference</span></label><label className="entry-check"><input type="checkbox" checked={reducedMotion} onChange={e=>setReducedMotion(e.target.checked)} disabled={busy}/><span>Reduce motion preference</span></label><p className="entry-hint">Available audio, captions and picture quality depend on each title and device.</p></fieldset>
 <div className="profile-control-group"><PasswordField id="profile-pin" label={profile?.hasPin?"Change profile PIN":"Profile PIN (optional)"} autoComplete="off" inputMode="numeric" maxLength={4} value={pin} onChange={e=>setPin(e.target.value)} error={errors["profile-pin"]} disabled={busy||removePin} hint={process.env.NEXT_PUBLIC_USE_MOCKS==="1"&&auth.isMock?"Use 1234 for the demo lock. The PIN is not stored; this is not secure parental protection.":profile?.hasPin?"Leave blank to keep the current PIN.":"Use four digits."}/>{profile?.hasPin&&<label className="entry-check"><input type="checkbox" checked={removePin} onChange={e=>{setRemovePin(e.target.checked);setPin("");}} disabled={busy}/><span>Remove profile PIN</span></label>}</div>
 <div className="profile-editor-actions"><Submit busy={busy}>Save changes</Submit><Link href="/profiles/manage" className="entry-button secondary" aria-disabled={busy} onClick={e=>{if(busy)e.preventDefault();}}>Cancel</Link></div>
 <button type="button" className="profile-delete-button" onClick={()=>setDeleting(true)} disabled={busy}>Delete profile</button>
 </div></form>
 {deleting&&profile&&<Modal title="Delete profile" onClose={()=>{if(!busy)setDeleting(false);}}><div className="entry-delete-dialog"><span className="entry-overline">MANAGE PROFILE</span><h2>Remove {profile.name}?</h2><p>This will remove the profile from this account. Keep it if you’re not ready to delete it.</p><button type="button" className="entry-button" onClick={remove} disabled={busy}>{busy?"Removing…":"Delete profile"}</button><button type="button" className="entry-button secondary" onClick={()=>setDeleting(false)} disabled={busy}>Keep profile</button></div></Modal>}
 </section>;
}

function AddProfileDialog({profiles,limit}:{profiles:ViewerProfile[];limit:number}){
 const {auth,profile,profileService,setProfile}=useSession();
 const router=useRouter();
 const [name,setName]=useState("");
 const [junior,setJunior]=useState(false);
 const [guardianId,setGuardianId]=useState(profile?.hasPin?profile.id:"");
 const [pin,setPin]=useState("");
 const [busy,setBusy]=useState(false);
 const [error,setError]=useState("");
 const [nameError,setNameError]=useState("");
 const guardians=profiles.filter(candidate=>!candidate.isKids&&candidate.hasPin);
 const guardian=guardians.find(candidate=>candidate.id===guardianId)??guardians[0];
 const atLimit=profiles.length>=limit;
 function close(){if(!busy)router.replace("/profiles");}

 async function submit(event:FormEvent<HTMLFormElement>){
  event.preventDefault();
  if(busy||atLimit)return;
  setError("");
  if(!name.trim()){
   setNameError("Enter a profile name.");
   document.getElementById("profile-name")?.focus();
   return;
  }
  setNameError("");
  if(junior&&(!guardian||!/^\d{4}$/.test(pin))){
   setError("Enter the guardian’s four-digit PIN.");
   return;
  }
  setBusy(true);
  try{
   if(junior&&guardian){
    if(!profileService.verifyPin||!await profileService.verifyPin(guardian.id,pin)){
     setError("The guardian PIN could not be verified. Check it and try again.");
     return;
    }
    const adult=await profileService.selectProfile(guardian.id);
    setProfile(adult);
   }
   const created=await profileService.createProfile({name:name.trim(),avatarKey:junior?"wave":"orbit",isKids:junior});
   if(!junior&&!profiles.length)rememberGenreSetup(created.accountId);
   router.replace("/profiles");
  }catch(e){
   setError(toServiceError(e).message);
  }finally{
   setPin("");
   setBusy(false);
  }
 }

 return <Modal title="Add profile" onClose={close}>
  <section className="profile-add-dialog">
   <h1>Add profile</h1>
   <p>Create a separate cinema experience.</p>
   {atLimit?<><Feedback error>Your account’s profile limit has been reached.</Feedback><Link className="entry-button secondary" href="/profiles">Back to profiles</Link></>:<form className="entry-form" noValidate onSubmit={submit} aria-busy={busy}>
    {error&&<Feedback error>{error}</Feedback>}
    <Field id="profile-name" label="Profile name" placeholder="Enter a name" autoComplete="off" maxLength={24} value={name} onChange={event=>setName(event.target.value)} error={nameError} disabled={busy} required/>
    <fieldset className="profile-type" disabled={busy}>
     <legend>Profile type</legend>
     <label><input type="radio" name="new-profile-type" checked={!junior} onChange={()=>setJunior(false)}/>Adult</label>
     <label><input type="radio" name="new-profile-type" checked={junior} onChange={()=>setJunior(true)}/>Junior</label>
    </fieldset>
    <p className="entry-hint">Junior profiles use the Cinema Junior catalogue and have no purchase access through this interface. Adult verification is required.</p>
    {junior&&<div className="profile-control-group">
     {guardians.length?<><label className="entry-select-label">Guardian profile<select value={guardian?.id} onChange={event=>setGuardianId(event.target.value)} disabled={busy}>{guardians.map(candidate=><option key={candidate.id} value={candidate.id}>{candidate.name}</option>)}</select></label>
      <PasswordField id="guardian-pin" label="Guardian PIN" autoComplete="off" inputMode="numeric" maxLength={4} value={pin} onChange={event=>setPin(event.target.value)} disabled={busy} hint={auth.isMock?"Use the guardian’s test PIN in this preview.":undefined}/></>:<p className="entry-hint">Set a PIN for an adult profile in <Link href="/profiles/manage">Manage profiles</Link> to continue.</p>}
    </div>}
    <div className="profile-editor-actions"><Submit busy={busy} disabled={junior&&!guardian}>Create profile</Submit><button type="button" className="entry-button secondary" onClick={close} disabled={busy}>Cancel</button></div>
   </form>}
  </section>
 </Modal>;
}
