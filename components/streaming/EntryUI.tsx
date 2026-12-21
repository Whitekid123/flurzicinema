
"use client";
import Link from "next/link";
import Image from "next/image";
import "@/styles/web-entry-handover.css";
import {BrandWordmark} from "@/components/ui/BrandWordmark";
import {useState,useRef,useLayoutEffect,type ReactNode,type InputHTMLAttributes} from "react";
import {Artwork} from "@/components/ui/Artwork";
import {mockMode} from "@/lib/api/client";
export function EntryBrand(){return <Link className="entry-brand" href="/" aria-label="Flurzi Cinema home"><BrandWordmark/></Link>;}
export function EntrySeal({full=false}:{full?:boolean}){
 const artwork=full?"/brand/flurzi-cinema-official.jpg":"/images/web-entry/profile-mark.webp";
 return <Link className="entry-seal" href="/" aria-label="Flurzi Cinema home"><Image src={artwork} alt="" width={full?160:112} height={full?160:112} unoptimized/></Link>;
}
export function AuthFrame({children}:{children:ReactNode}){
 return <div className="entry-app auth-shell auth-handover">
  <a className="entry-skip" href="#entry-main">Skip to content</a>
  <aside className="auth-cinema">
   <Artwork src="/images/web-entry/astronaut.webp" alt="" fill sizes="(max-width: 767px) 100vw, 50vw" priority/>
   <div className="auth-cinema-shade"/>
   <EntrySeal full/>
   <p className="auth-tagline">Every story has a front row.</p>
  </aside>
  <main id="entry-main" className="auth-main">
   <div className="auth-content">{children}</div>
   <footer className="auth-footer"><Link href="/help">Need help?</Link><div><Link href="/legal/privacy">Privacy</Link><Link href="/legal/terms">Terms</Link></div></footer>
  </main>
 </div>;
}
export function ViewerFrame({children,action,handover=false}:{children:ReactNode;action?:ReactNode;handover?:boolean}){
 return <div className={"entry-app viewer-shell"+(handover?" viewer-handover":"")}><a className="entry-skip" href="#entry-main">Skip to content</a><header className="viewer-header">{handover?<EntrySeal/>:<EntryBrand/>}<div className="viewer-header-actions">{action}<Link href="/" className="entry-back">Public website</Link></div></header><main id="entry-main" className="viewer-main"><PreviewNotice/>{children}</main><footer className="viewer-footer"><span>Flurzi Cinema</span><Link href="/help">Help center</Link></footer></div>;
}
export function PreviewNotice(){if(!mockMode)return null;return <p className="entry-preview">{mockMode?<><strong>Development preview</strong><span>Use fictional details. No real account, email or payment is created. Changes reset on refresh.</span></>:<><strong>Development preview</strong></>}</p>;}
export function Feedback({children,error=false}:{children:ReactNode;error?:boolean}){return <div className={"entry-feedback"+(error?" is-error":"")} role={error?"alert":"status"} tabIndex={-1}>{children}</div>;}
export function Field({label,error,hint,id,...props}:InputHTMLAttributes<HTMLInputElement>&{label:string;error?:string;hint?:string;id:string}){
 return <div className="entry-field"><label htmlFor={id}>{label}</label><input id={id} {...props} aria-invalid={Boolean(error)} aria-describedby={error?id+"-error":hint?id+"-hint":undefined}/>{hint&&<p id={id+"-hint"} className="entry-hint">{hint}</p>}{error&&<p id={id+"-error"} className="entry-field-error">{error}</p>}</div>;
}
export function PasswordField({label="Password",error,hint,id="password",...props}:InputHTMLAttributes<HTMLInputElement>&{label?:string;error?:string;hint?:string;id?:string}){
 const [visible,setVisible]=useState(false);
 const inputRef=useRef<HTMLInputElement>(null);
 const selection=useRef<{start:number;end:number;direction:"forward"|"backward"|"none"}|null>(null);
 useLayoutEffect(()=>{const saved=selection.current;const input=inputRef.current;if(!saved||!input)return;const frame=requestAnimationFrame(()=>{if(inputRef.current!==input||selection.current!==saved)return;input.setSelectionRange(saved.start,saved.end,saved.direction);selection.current=null;});return()=>cancelAnimationFrame(frame);},[visible]);
 function toggle(){const input=inputRef.current;if(input&&input.selectionStart!==null&&input.selectionEnd!==null)selection.current={start:input.selectionStart,end:input.selectionEnd,direction:input.selectionDirection??"none"};setVisible(value=>!value);}
 return <div className="entry-field"><label htmlFor={id}>{label}</label><div className="entry-password"><input ref={inputRef} id={id} {...props} type={visible?"text":"password"} aria-invalid={Boolean(error)} aria-describedby={error?id+"-error":hint?id+"-hint":undefined}/><button type="button" disabled={props.disabled} aria-label={(visible?"Hide ":"Show ")+label.toLowerCase()} aria-pressed={visible} onPointerDown={event=>event.preventDefault()} onClick={toggle}><svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" stroke="currentColor" strokeWidth="1.4"/><circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="1.4"/>{visible&&<path d="m3 3 18 18" stroke="currentColor" strokeWidth="1.4"/>}</svg></button></div>{hint&&<p id={id+"-hint"} className="entry-hint">{hint}</p>}{error&&<p id={id+"-error"} className="entry-field-error">{error}</p>}</div>;
}
export function Submit({busy,children,disabled=false}:{busy:boolean;children:ReactNode;disabled?:boolean}){return <button className="entry-button" type="submit" disabled={disabled||busy} aria-busy={busy}>{busy?<><span className="entry-spinner" aria-hidden="true"/>Please wait…</>:children}</button>;}
export function EntryLoading({message="Getting things ready…"}:{message?:string}){return <div className="entry-loading" role="status"><span className="entry-spinner" aria-hidden="true"/><p>{message}</p></div>;}
export function ProfileAvatar({avatarKey="orbit",name=""}:{avatarKey?:string;name?:string}){
 const key=avatarKey==="amber"?"orbit":avatarKey==="teal"?"wave":avatarKey;
 return <span className={"viewer-avatar avatar-"+key}><svg viewBox="0 0 160 160" role={name?"img":undefined} aria-label={name?name+" avatar":undefined} aria-hidden={!name}><rect width="160" height="160" rx="18" fill="currentColor"/>
 {key==="frame"?<g fill="none" stroke="#08090b" strokeWidth="5"><rect x="30" y="37" width="100" height="86" rx="32"/><path d="M51 72h12m34 0h12M58 99q22 20 44 0"/></g>:key==="echo"?<g fill="none" stroke="#f5f5f3" strokeWidth="6"><path d="M35 112V48h43a32 32 0 0 1 0 64H35Z"/><circle cx="104" cy="79" r="23"/><path d="M48 68v23"/></g>:key==="wave"?<g fill="none" stroke="#08090b" strokeWidth="5"><path d="M25 64q28-40 55 0t55 0M25 96q28-40 55 0t55 0"/></g>:key==="eclipse"?<g><circle cx="80" cy="80" r="49" fill="#f5f5f3"/><circle cx="99" cy="63" r="39" fill="#28282d"/><path d="M46 109q28 18 58-1" fill="none" stroke="#08090b" strokeWidth="4"/></g>:key==="spark"?<g fill="none" stroke="#08090b" strokeWidth="5"><path d="m80 27 12 37 40 2-32 24 11 39-31-24-32 24 11-39-31-24 40-2Z"/><path d="M69 78h3m16 0h3M71 91q9 7 18 0"/></g>:<g fill="none" stroke="#08090b" strokeWidth="5"><ellipse cx="80" cy="81" rx="54" ry="32" transform="rotate(-28 80 81)"/><circle cx="80" cy="81" r="37" fill="#e8e8e6"/><path d="M65 76h3m24 0h3M66 94q14 13 28 0"/></g>}</svg></span>;
}
export function LockIcon(){return <svg className="entry-lock" viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M6 9V6a4 4 0 0 1 8 0v3M5 9h10v8H5z" stroke="currentColor" strokeWidth="1.5"/></svg>;}
