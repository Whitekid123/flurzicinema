import {toServiceError} from "./api/errors";

import type { AuthResult, SubscriptionService } from "@/lib/api/services";
import type { AuthState, Entitlement, Subscription } from "@/types/streaming";
export function validEmail(value:string){return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());}
export function passwordIssue(value:string){return value.length<8?"Use at least 8 characters.":value.length>128?"Use no more than 128 characters.":"";}
export function sessionState(result:AuthResult|null,isMock:boolean):AuthState{
 if(!result)return {status:"unauthenticated",isMock};
 if(Date.parse(result.session.expiresAt)<=Date.now())return {status:"session-expired",isMock};
 if(result.session.isMock&&!isMock)return {status:"access-denied",isMock:false};
 return {status:result.user.emailVerified&&result.account.emailVerified?"authenticated":"email-verification-required",user:result.user,account:result.account,session:result.session,isMock:result.session.isMock};
}
export function canPreviewProfiles(isMock:boolean,subscription:Subscription|null,entitlement:Entitlement){
 return entitlement.canStream || Boolean(isMock&&subscription?.status==="none"&&subscription.planId);
}
export async function nextEntry(result:AuthResult,subscriptions:SubscriptionService,newAccount=false){
 if(!result.user.emailVerified||!result.account.emailVerified)return "/verify-email";
 if(newAccount)return "/welcome";
 const [subscription,entitlement]=await Promise.all([subscriptions.getSubscription(),subscriptions.getEntitlement()]);
 return canPreviewProfiles(result.session.isMock,subscription,entitlement)?"/profiles":"/subscribe";
}
export const avatarChoices=[
 {key:"orbit",label:"Orbit"},{key:"frame",label:"Frame"},{key:"echo",label:"Echo"},
 {key:"wave",label:"Wave"},{key:"eclipse",label:"Eclipse"},{key:"spark",label:"Spark"},
] as const;

export function failedSession(error:unknown,isMock:boolean):AuthState{
 const code=toServiceError(error).code;
 const status=code==="UNAUTHENTICATED"?"unauthenticated":code==="SESSION_EXPIRED"?"session-expired":code==="EMAIL_VERIFICATION_REQUIRED"?"email-verification-required":code==="SUBSCRIPTION_REQUIRED"?"subscription-required":"service-unavailable";
 return {status,isMock};
}

const destinationKey = "flurzi:entry:destination";
const onboardingKey = "flurzi:entry:onboarding";
const routeOrigin = "https://flurzi.invalid";
const entryRoots = new Set(["browse", "watch", "account", "coins", "premium", "rewards", "checkout"]);

export function safeEntryDestination(value: string) {
 const path = value.split(/[?#]/, 1)[0];
 if (!/^\/(?!\/)/.test(path) || /[\\\u0000-\u0020\u007f]/.test(value) || /%(?:2f|5c|25|0[0-9a-f]|1[0-9a-f]|7f)/i.test(path)) return null;
 try {
  const route = new URL(value, routeOrigin);
  const decodedPath = decodeURIComponent(path);
  if (/(?:^|\/)\.{1,2}(?:\/|$)/.test(decodedPath)) return null;
  if (route.origin !== routeOrigin || !entryRoots.has(route.pathname.split("/")[1])) return null;
  return route.pathname + route.search + route.hash;
 } catch {
  return null;
 }
}

function readEntryValue(key: string) {
 try { return sessionStorage.getItem(key); } catch { return null; }
}

function writeEntryValue(key: string, value: string | null) {
 try {
  if (value === null) sessionStorage.removeItem(key);
  else sessionStorage.setItem(key, value);
 } catch { /* Navigation still works when browser storage is unavailable. */ }
}

export function rememberEntryDestination(value: string) {
 const safe = safeEntryDestination(value);
 if (safe) writeEntryValue(destinationKey, safe);
}

export function clearEntryProgress() {
 writeEntryValue(destinationKey, null);
 writeEntryValue(onboardingKey, null);
}

export function finishEntry(isKids: boolean) {
 const destination = readEntryValue(destinationKey);
 writeEntryValue(destinationKey, null);
 return isKids ? "/browse/junior" : (destination && safeEntryDestination(destination)) || "/browse";
}

export function rememberGenreSetup(accountId: string) {
 writeEntryValue(onboardingKey, accountId);
}

export function needsGenreSetup(accountId: string) {
 return readEntryValue(onboardingKey) === accountId;
}

export function completeGenreSetup(accountId: string) {
 if (needsGenreSetup(accountId)) writeEntryValue(onboardingKey, null);
}

export function saveEntryGenres(profileId: string, genres: string[]) {
 writeEntryValue("flurzi:genres:" + profileId, JSON.stringify(genres));
}

export function entryGenres(profileId: string): string[] {
 const stored = readEntryValue("flurzi:genres:" + profileId);
 if (!stored) return [];
 try {
  const genres: unknown = JSON.parse(stored);
  return Array.isArray(genres) ? genres.filter((genre): genre is string => typeof genre === "string") : [];
 } catch {
  return [];
 }
}
