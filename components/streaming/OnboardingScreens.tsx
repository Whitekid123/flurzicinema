
"use client";
import { titles as films } from "@/lib/tmdb-snapshot.json";
import Link from "next/link";
import {useEffect,useState} from "react";
import {useRouter} from "next/navigation";
import {Artwork} from "@/components/ui/Artwork";
import {streamingServices} from "@/lib/api/client";
import {toServiceError} from "@/lib/api/errors";
import {useSession} from "@/lib/state/SessionContext";
import {completeGenreSetup,entryGenres,finishEntry,saveEntryGenres} from "@/lib/entry-flow";
import type {Genre} from "@/types/streaming";
import {ViewerFrame,EntryLoading,Feedback} from "./EntryUI";
import {RequireAuth} from "./RequireAuth";

export function SignOutButton(){
 const {signOut}=useSession();const router=useRouter();const [busy,setBusy]=useState(false);const [error,setError]=useState("");
 async function leave(){setBusy(true);setError("");try{await signOut();router.replace("/login");}catch(e){setError(toServiceError(e).message);}finally{setBusy(false);}}
 return <span className="entry-signout"><button type="button" className="entry-text-button" onClick={leave} disabled={busy}>{busy?"Signing out…":"Sign out"}</button>{error&&<span role="alert">{error}</span>}</span>;
}

export function WelcomeScreen(){
 const {auth}=useSession();
 return <RequireAuth><AdultEntryGate><ViewerFrame handover action={<SignOutButton/>}><section className="welcome-stage"><div className="welcome-copy"><span className="entry-overline">WELCOME TO FLURZI CINEMA</span><h1>Make yourself<br/>at home.</h1><p>Movies to discover. Series to get into.<br/>A viewing experience that starts with you.</p><div className="welcome-steps"><div><span>Create your profile</span><p>Make room for your preferences.</p></div><div><span>Choose your genres</span><p>Find stories you’ll enjoy.</p></div></div><Link className="entry-button" href="/profiles">Continue setup</Link><p className="entry-hint">{auth.isMock?"Development preview. No subscription or payment is created.":"Complete setup to see your next available step."}</p></div><div className="welcome-films" aria-label="Featured films"><div className="welcome-film welcome-film-back"><Artwork src={films[0].poster} alt={films[0].title} fill sizes="(max-width: 767px) 45vw, 25vw"/></div><div className="welcome-film welcome-film-front"><Artwork src={films[1].poster} alt={films[1].title} fill sizes="(max-width: 767px) 50vw, 28vw"/></div><span className="welcome-film-note">THE FLURZI CINEMA COLLECTION</span></div></section></ViewerFrame></AdultEntryGate></RequireAuth>;
}

function AdultEntryGate({children}:{children:React.ReactNode}){
 const {profile}=useSession();
 const router=useRouter();
 useEffect(()=>{
  if(profile?.isKids)router.replace("/browse/junior#guardian");
 },[profile?.isKids,router]);
 return profile?.isKids?<ViewerFrame handover><EntryLoading message="Opening Cinema Junior…"/></ViewerFrame>:children;
}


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
      const artwork=films.find(film=>film.genres.some(name=>name.toLowerCase()===genreArtKey(genre.slug)))?.backdrop;
      return <button key={genre.slug} type="button" className="entry-genre" aria-pressed={pressed} onClick={()=>setSelected(previous=>previous.includes(genre.slug)?previous.filter(slug=>slug!==genre.slug):[...previous,genre.slug])}>
       {artwork&&<Artwork src={artwork} alt="" fill sizes="(max-width: 767px) 46vw, 245px"/>}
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
