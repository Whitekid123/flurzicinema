"use client";
import Link from "next/link";
import { testLoginEnabled } from "@/lib/api/environment";
import {useState} from "react";
import {useSession} from "@/lib/state/SessionContext";
import {ownedAccount,devicesForDisplay,canRevokeDevice,accountDate,deadline} from "@/lib/account-centre";
import type {DeviceInfo} from "@/types/streaming";
import {AccountHeading,SettingsSection,AccountDetailRow,Unavailable,ResourceView,useAccountResource,ConfirmationDialog,AccountSignOut} from "./AccountUI";
import {Feedback} from "./EntryUI";

export function AccountSecurity() {
  if (!testLoginEnabled) return <ConnectedSecurity />;
  return (
    <>
      <AccountHeading eyebrow="ACCOUNT SECURITY" title="Account security">Manage your current sign-in.</AccountHeading>
      <SettingsSection title="Sign-in details">
        <p>This session is local to this browser tab. Password recovery and email verification are unavailable.</p>
        <Link href="/account/details" className="account-text-link">View account details</Link>
      </SettingsSection>
      <SettingsSection title="Sessions & devices">
        <p>Sign out before leaving this device. Closing the tab clears your session.</p>
        <Link href="/account/devices" className="account-text-link">Review devices</Link>
        <AccountSignOut />
      </SettingsSection>
    </>
  );
}
function ConnectedSecurity(){
 const {auth,authService}=useSession();const [action,setAction]=useState<"recovery"|"verify"|null>(null),[busy,setBusy]=useState(false),[error,setError]=useState<unknown>(),[message,setMessage]=useState("");
 const account=useAccountResource(()=>authService.getAccount().then(a=>ownedAccount(a,auth.account!.id)),[authService,auth.account?.id]);
 async function send(){if(!action||!account.data||busy)return;setBusy(true);setError(undefined);try{await deadline(action==="recovery"?authService.requestPasswordRecovery({email:account.data.email}):authService.resendVerificationEmail());setMessage(auth.isMock?"Development request confirmed. No email was sent and no password was changed.":action==="recovery"?"Request received. If eligible, recovery instructions will be sent to your account email.":"Verification request received. Check your account email for instructions.");setAction(null);}catch(e){setError(e);}finally{setBusy(false);}}
 return <><AccountHeading eyebrow="ACCOUNT SECURITY" title="Account security">Review your account’s verification and recovery options.</AccountHeading>{message&&<Feedback>{message}</Feedback>}<ResourceView resource={account}>{a=><><SettingsSection title="Password & recovery" description="Use the existing recovery workflow. We never ask for your current password here."><AccountDetailRow label="Recovery destination" value={a.email}/><p>Recovery requests use this account’s email. A separate recovery address has not been supplied.</p><button className="entry-button secondary" onClick={()=>{setError(undefined);setAction("recovery");}}>Request password recovery</button>{auth.isMock&&<p className="account-footnote">Development preview: emails are not delivered and no real password is maintained.</p>}</SettingsSection><SettingsSection title="Email verification"><AccountDetailRow label="Account email" value={a.email}/><AccountDetailRow label="Verification status" value={(a.emailVerified?"Verified":"Not verified")+(auth.isMock?"":"")}/>{!a.emailVerified&&<button className="entry-button secondary" onClick={()=>{setError(undefined);setAction("verify");}}>Request verification email</button>}</SettingsSection></>}</ResourceView>
 <SettingsSection title="Sessions & devices"><p>Review devices returned by your account service. Signing out here affects this browser only.</p><Link href="/account/devices" className="account-text-link">Review devices ↗</Link><Unavailable title="Sign out everywhere is currently unavailable">Signing out across all devices is not available yet. Signing out here affects this session only.</Unavailable><AccountSignOut/></SettingsSection>
 <SettingsSection title="Additional protection"><Unavailable title="More security options will appear when supported">Two-step verification and security notification settings are currently unavailable.</Unavailable></SettingsSection>
 {action&&<ConfirmationDialog title={action==="recovery"?"Request recovery instructions?":"Request a verification email?"} description={auth.isMock?"This is a development request. No email will be delivered.":"Instructions will be requested for your account email. This action does not change your password or verification status."} confirm="Send request" busy={busy} error={error} onClose={()=>setAction(null)} onConfirm={()=>void send()}/>}</>;
}
export function AccountDevices() {
  if (!testLoginEnabled) return <ConnectedDevices />;
  return (
    <>
      <AccountHeading eyebrow="DEVICE MANAGEMENT" title="Manage devices">Review your current session.</AccountHeading>
      <SettingsSection title="This browser">
        <AccountDetailRow label="Current session" value="This tab" />
        <p>This session does not sync across devices.</p>
        <AccountSignOut />
      </SettingsSection>
    </>
  );
}
function ConnectedDevices(){
 const {auth,subscriptionService:s}=useSession();const [selected,setSelected]=useState<DeviceInfo|null>(null),[busy,setBusy]=useState(false),[error,setError]=useState<unknown>(),[message,setMessage]=useState("");
 const devices=useAccountResource(()=>s.listDevices().then(devicesForDisplay),[s,auth.account?.id]);
 async function revoke(){if(!selected||busy||!canRevokeDevice(selected,auth.isMock))return;setBusy(true);setError(undefined);try{await deadline(s.revokeDevice(selected.id));devices.replace((devices.data||[]).filter(d=>d.id!==selected.id));setSelected(null);setMessage("Device access was revoked.");}catch(e){setError(e);}finally{setBusy(false);}}
 return <><AccountHeading eyebrow="DEVICE MANAGEMENT" title="Manage devices">Review and manage your signed-in devices.</AccountHeading>{message&&<Feedback>{message}</Feedback>}<SettingsSection title="Signed-in devices" description="Your plan’s stream limit applies to simultaneous playback. You can be signed in on multiple devices."><ResourceView resource={devices}>{list=>list.length?<div className="account-device-list">{list.map(device=><article className="account-device" key={device.id}><span className="account-device-symbol" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><rect x="3" y="4" width="18" height="13" rx="2" /><path d="M8 21h8m-4-4v4" /></svg></span><div><h3>{device.label||"Unnamed device"}</h3><p>{device.platform||"Platform not supplied"}</p><small>Last reported activity: {accountDate(device.lastSeenAt)} (UTC)</small>{device.isCurrent&&<span className="account-status">Current session{auth.isMock?"":""}</span>}</div>{canRevokeDevice(device,auth.isMock)?<button type="button" className="entry-button secondary" onClick={()=>{setError(undefined);setSelected(device);}}>Sign out</button>:<p className="account-footnote">{auth.isMock?"Development device actions unavailable":device.isCurrent?"Use sign out below for this session.":"Device revocation unavailable."}</p>}</article>)}</div>:<Unavailable title="No devices reported">{auth.isMock?"The preview does not register devices or create real sessions.":"There are no devices to display for your account."}</Unavailable>}</ResourceView></SettingsSection><SettingsSection title="This browser"><AccountSignOut/></SettingsSection>{selected&&<ConfirmationDialog title={"Revoke access for "+(selected.label||"this device")+"?"} description="This device will lose access after your request is confirmed. Your current browser session will remain signed in." confirm="Revoke device access" onClose={()=>setSelected(null)} onConfirm={()=>void revoke()} busy={busy} error={error}/>}</>;
}
