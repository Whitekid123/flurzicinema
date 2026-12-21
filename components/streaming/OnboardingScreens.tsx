
"use client";
import Link from "next/link";
import {useEffect,useState} from "react";
import {useRouter} from "next/navigation";
import {Artwork} from "@/components/ui/Artwork";
import {streamingServices} from "@/lib/api/client";
import {useSession} from "@/lib/state/SessionContext";
import {toServiceError} from "@/lib/api/errors";
import {canPreviewProfiles,completeGenreSetup,entryGenres,finishEntry,nextEntry,saveEntryGenres} from "@/lib/entry-flow";
import type {Genre,SubscriptionPlan} from "@/types/streaming";
import {ViewerFrame,EntryLoading,Feedback} from "./EntryUI";
import {RequireAuth} from "./RequireAuth";

export function SignOutButton(){
 const {signOut}=useSession();const router=useRouter();const [busy,setBusy]=useState(false);const [error,setError]=useState("");
 async function leave(){setBusy(true);setError("");try{await signOut();router.replace("/login");}catch(e){setError(toServiceError(e).message);}finally{setBusy(false);}}
 return <span className="entry-signout"><button type="button" className="entry-text-button" onClick={leave} disabled={busy}>{busy?"Signing out…":"Sign out"}</button>{error&&<span role="alert">{error}</span>}</span>;
}

export function WelcomeScreen(){
 const {auth,authService,subscriptionService}=useSession();const router=useRouter();const [busy,setBusy]=useState(false);const [error,setError]=useState("");
 async function proceed(){
  setBusy(true);setError("");try{const result=await authService.getCurrentSession();if(!result){router.replace("/login");return;}router.push(await nextEntry(result,subscriptionService));}catch(e){setError(toServiceError(e).message);}finally{setBusy(false);}
 }
 return <RequireAuth><AdultEntryGate><ViewerFrame handover action={<SignOutButton/>}><section className="welcome-stage"><div className="welcome-copy"><span className="entry-overline">WELCOME TO FLURZI CINEMA</span><h1>Make yourself<br/>at home.</h1><p>Movies to discover. Series to get into.<br/>A viewing experience that starts with you.</p><div className="welcome-steps"><div><span>Choose your plan</span><p>Explore the viewing options.</p></div><div><span>Create your profile</span><p>Make room for your preferences.</p></div></div>{error&&<Feedback error>{error}</Feedback>}<button className="entry-button" onClick={proceed} disabled={busy}>{busy?"Please wait…":"Continue setup"}</button><p className="entry-hint">{auth.isMock?"Development preview. No subscription or payment is created.":"Complete setup to see your next available step."}</p></div><div className="welcome-films" aria-label="Original fictional film artwork"><div className="welcome-film welcome-film-back"><Artwork src="/images/last-train.webp" alt="Original artwork for The Last Train North" fill sizes="(max-width: 767px) 45vw, 25vw"/></div><div className="welcome-film welcome-film-front"><Artwork src="/images/quiet-beyond.webp" alt="Original artwork for The Quiet Beyond" fill sizes="(max-width: 767px) 50vw, 28vw"/></div><span className="welcome-film-note">THE FLURZI CINEMA COLLECTION</span></div></section></ViewerFrame></AdultEntryGate></RequireAuth>;
}

function SubscriptionContent(){
 const {auth,subscriptionService}=useSession();
 const [plans,setPlans]=useState<SubscriptionPlan[]>([]);const [selected,setSelected]=useState("");const [loading,setLoading]=useState(true);const [busy,setBusy]=useState(false);const [error,setError]=useState("");const [saved,setSaved]=useState(false);
 const [attempt,setAttempt]=useState(0);
 useEffect(()=>{
  let current=true;
  Promise.all([subscriptionService.listPlans(),subscriptionService.getSubscription()]).then(([available,subscription])=>{
   if(!current)return;
   setPlans(available.filter(p=>p.isActive));setSelected(subscription?.planId||"");setSaved(false);setError("");setLoading(false);
  }).catch(e=>{if(current){setError(toServiceError(e).message);setLoading(false);}});
  return()=>{current=false;};
 },[subscriptionService,attempt]);
 async function choose(){
  if(!selected||busy)return;if(!auth.isMock){setError("Membership changes are currently unavailable. Please try again later.");return;}setBusy(true);setError("");
  try{const updated=await subscriptionService.changePlan(selected);const entitlement=await subscriptionService.getEntitlement();setSaved(true);if(!canPreviewProfiles(auth.isMock,updated,entitlement))setError("Your subscription is not active. Activation must be confirmed by account services before you can continue.");}catch(e){setError(toServiceError(e).message);}finally{setBusy(false);}
 }
 return <ViewerFrame action={<SignOutButton/>}><section className="subscribe-stage"><div className="entry-section-heading"><span className="entry-overline">YOUR VIEWING EXPERIENCE</span><h1>Your cinema.<br/>Your choice.</h1><p>{auth.isMock?"Choose a viewing preference to continue.":"Choose an available plan to continue setting up your account."}</p></div>
 {!auth.isMock&&<Feedback>Membership purchases are currently unavailable. You can review available plan information.</Feedback>}{auth.isMock&&<p className="subscription-disclosure">No membership is purchased here. Prices and final capabilities are unannounced. No payment is taken and no streaming entitlement is issued.</p>}
 {loading?<EntryLoading message="Loading viewing options…"/>:plans.length?<fieldset className="entry-plan-grid"><legend className="sr-only">Choose a viewing plan</legend>{plans.map(plan=><label key={plan.id} className={"entry-plan "+(selected===plan.id?"selected":"")}><input type="radio" name="plan" value={plan.id} checked={selected===plan.id} onChange={()=>{setSelected(plan.id);setSaved(false);setError("");}} disabled={busy}/><span className="entry-plan-top"><span>{plan.name.replace(/\s*\(mock\)/g,"")}</span><span className="entry-radio-mark" aria-hidden="true"/></span><strong>{auth.isMock||plan.monthlyPriceMinor===undefined||!plan.currency?"Pricing to be announced":new Intl.NumberFormat(undefined,{style:"currency",currency:plan.currency}).format(plan.monthlyPriceMinor/100)}<small>{!auth.isMock&&plan.monthlyPriceMinor!==undefined&&plan.currency?"per month":"Final details to follow"}</small></strong><span className="entry-plan-rule"/>{Object.entries(plan.capabilities).map(([label,value])=><span className="entry-plan-capability" key={label}><span>{label}</span><b>{value.replace(/\s*\(mock\)/g,"")}</b></span>)}<span className="entry-plan-bottom">{selected===plan.id?"Selected":"Select this option"}</span></label>)}</fieldset>:!error&&<Feedback>There are no plans to choose from yet. Please check back when viewing options are announced.</Feedback>}
 {error&&<Feedback error>{error}</Feedback>}
 {saved&&!error?<div className="subscription-next"><Feedback>{auth.isMock?"Your viewing preference is saved for this session. You have not purchased a membership or gained playback access.":"Your viewing option has been confirmed by account services."}</Feedback><Link className="entry-button" href="/profiles">Continue to profiles</Link></div>:<div className="subscription-actions"><button className="entry-button" disabled={!auth.isMock||busy||loading||!selected} onClick={choose} aria-busy={busy}>{busy?"Saving…":auth.isMock?"Save viewing preference":"Continue with this plan"}</button>{error&&<button className="entry-text-button" onClick={()=>{setLoading(true);setError("");setAttempt(n=>n+1);}}>Reload viewing options</button>}<Link href="/welcome" className="entry-text-button">Back to setup</Link></div>}
 <p className="entry-hint subscription-note">Need help choosing? <Link href="/help">Visit the help center.</Link></p></section></ViewerFrame>;
}
function AdultEntryGate({children}:{children:React.ReactNode}){
 const {profile}=useSession();
 const router=useRouter();
 useEffect(()=>{
  if(profile?.isKids)router.replace("/browse/junior#guardian");
 },[profile?.isKids,router]);
 return profile?.isKids?<ViewerFrame handover><EntryLoading message="Opening Cinema Junior…"/></ViewerFrame>:children;
}

export function SubscribeScreen(){return <RequireAuth><AdultEntryGate><SubscriptionContent/></AdultEntryGate></RequireAuth>;}

const handoverGenres = [
 {slug:"sci-fi",name:"Sci-Fi"},
 {slug:"action",name:"Action"},
 {slug:"family",name:"Family"},
 {slug:"fantasy",name:"Fantasy"},
 {slug:"mystery",name:"Mystery"},
 {slug:"drama",name:"Drama"},
 {slug:"adventure",name:"Adventure"},
 {slug:"thriller",name:"Thriller"},
];
function genreArtKey(slug:string){
 if(slug==="scifi"||slug==="science-fiction")return "sci-fi";
 return handoverGenres.some(genre=>genre.slug===slug)?slug:null;
}

function GenreContent(){
 const {auth,profile}=useSession();
 if(!profile)return null;
 return <GenrePicker key={profile.id} profileId={profile.id} accountId={profile.accountId} isPreview={auth.isMock}/>;
}

function GenrePicker({profileId,accountId,isPreview}:{profileId:string;accountId:string;isPreview:boolean}){
 const router=useRouter();
 const [genres,setGenres]=useState<Genre[]>([]);
 const [selected,setSelected]=useState(()=>entryGenres(profileId));
 const [loading,setLoading]=useState(true);
 const [error,setError]=useState("");
 const [attempt,setAttempt]=useState(0);

 useEffect(()=>{
  let active=true;
  streamingServices.catalog.listGenres().then(data=>{
   if(!Array.isArray(data))throw new Error("Genre choices are unavailable.");
   const available = data.filter(genre=>typeof genre?.slug==="string"&&typeof genre.name==="string");
   const preferred = handoverGenres.flatMap(genre=>{
    const match=available.find(item=>genreArtKey(item.slug)===genre.slug);
    if(match)return [match];
    return isPreview?[{id:"preview-"+genre.slug,...genre}]:[];
   });
   if(active)setGenres(isPreview?preferred:[...preferred,...available.filter(genre=>!preferred.some(item=>item.slug===genre.slug))]);
  }).catch(()=>{
   if(active)setError("Genre choices are unavailable. Try again or skip this step.");
  }).finally(()=>{
   if(active)setLoading(false);
  });
  return()=>{active=false;};
 },[attempt,isPreview]);

 function proceed(save:boolean){
  if(save)saveEntryGenres(profileId,selected.filter(slug=>genres.some(genre=>genre.slug===slug)));
  completeGenreSetup(accountId);
  router.replace(finishEntry(false));
 }

 return <ViewerFrame handover action={<SignOutButton/>}>
  <section className="genre-onboarding" aria-labelledby="genre-title">
   <div className="entry-section-heading">
    <h1 id="genre-title">Choose what you love</h1>
    <p>Select your favourite genres. You can change these under Manage profiles.</p>
   </div>
   {loading?<EntryLoading message="Loading genres…"/>:error?<><Feedback error>{error}</Feedback><button type="button" className="entry-text-button" onClick={()=>{setLoading(true);setError("");setAttempt(n=>n+1);}}>Try again</button></>:genres.length?
    <div className="entry-genre-grid">
     {genres.map(genre=>{
      const pressed=selected.includes(genre.slug);
      const artwork=genreArtKey(genre.slug);
      return <button key={genre.slug} type="button" className="entry-genre" aria-pressed={pressed} onClick={()=>setSelected(previous=>previous.includes(genre.slug)?previous.filter(slug=>slug!==genre.slug):[...previous,genre.slug])}>
       {artwork&&<Artwork src={"/images/web-entry/"+artwork+".webp"} alt="" fill sizes="(max-width: 767px) 46vw, 245px"/>}
       {pressed&&<span className="entry-genre-check" aria-hidden="true">✓</span>}
       <span className="entry-genre-name">{genre.name}</span>
      </button>;
     })}
    </div>:<Feedback>There are no genre choices available right now.</Feedback>}
   <div className="entry-genre-actions">
    <button type="button" className="entry-button" onClick={()=>proceed(true)} disabled={loading||Boolean(error)||!genres.length}>Continue to Flurzi Cinema</button>
    <button type="button" className="entry-text-button" onClick={()=>proceed(false)}>Skip for now</button>
   </div>
   <p className="entry-hint">Choices are saved in this browser tab for this profile.</p>
  </section>
 </ViewerFrame>;
}

export function GenreOnboardingScreen(){
 return <RequireAuth requireProfile><AdultEntryGate><GenreContent/></AdultEntryGate></RequireAuth>;
}
