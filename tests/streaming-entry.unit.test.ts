
import {describe,it,expect} from "vitest";
import {createMockServices} from "../lib/api/mocks/mockServices";
import {unavailableServices} from "../lib/api/client";
import {canPreviewProfiles,failedSession,nextEntry,passwordIssue,safeEntryDestination,sessionState,validEmail} from "../lib/entry-flow";
const login=async()=>{const services=createMockServices();const result=await services.auth.login({email:"demo@flurzi.example",password:"fixture"});return {services,result};};
describe("Phase 2A entry boundaries",()=>{
 it("starts signed out and blocks profile mutations before login",async()=>{const s=createMockServices();expect(await s.auth.getCurrentSession()).toBeNull();await expect(s.profiles.createProfile({name:"Someone"})).rejects.toMatchObject({code:"UNAUTHENTICATED"});});
 it("fails closed without a production adapter",async()=>{await expect(unavailableServices().auth.getCurrentSession()).rejects.toMatchObject({code:"SERVICE_UNAVAILABLE"});});
 it("does not accept mock sessions as production sessions",async()=>{const {result}=await login();expect(sessionState(result,false).status).toBe("access-denied");expect(sessionState(result,true).isMock).toBe(true);});
 it("validates email and password guidance",()=>{expect(validEmail(" movie@flurzi.example ")).toBe(true);for(const value of ["broken","x@","a@b","a b@c.example"])expect(validEmail(value)).toBe(false);expect(passwordIssue("short")).toBeTruthy();expect(passwordIssue("fictional-only")).toBe("");});
 it("requires verification after signup, rejects invalid links, and consumes the demo link",async()=>{const s=createMockServices();const account=await s.auth.register({email:"new@flurzi.example",password:"fictional-only"});expect(sessionState(account,true).status).toBe("email-verification-required");expect(await nextEntry(account,s.subscriptions,true)).toBe("/verify-email");await expect(s.auth.verifyEmail("expired")).rejects.toMatchObject({code:"VALIDATION"});await s.auth.verifyEmail("mock-verification");expect((await s.auth.getCurrentSession())?.user.emailVerified).toBe(true);await expect(s.auth.verifyEmail("mock-verification")).rejects.toThrow();});
 it("keeps a selected plan as a preference without granting an active subscription or streaming",async()=>{const {services:s,result}=await login();expect(await nextEntry(result,s.subscriptions)).toBe("/subscribe");const plan=(await s.subscriptions.listPlans())[0];const sub=await s.subscriptions.changePlan(plan.id);expect(sub.status).toBe("none");const entitlement=await s.subscriptions.getEntitlement();expect(entitlement.canStream).toBe(false);expect(canPreviewProfiles(false,sub,entitlement)).toBe(false);expect(canPreviewProfiles(true,sub,entitlement)).toBe(true);expect(await nextEntry(result,s.subscriptions)).toBe("/profiles");});
 it("does not repeat welcome for a returning viewer with a saved preview choice",async()=>{const {services:s}=await login();await s.subscriptions.changePlan("mock-essential");await s.auth.logout();const returning=await s.auth.login({email:"demo@flurzi.example",password:"fixture"});expect(await nextEntry(returning,s.subscriptions)).toBe("/profiles");});
 it("creates, edits, selects and deletes the matching profile, preserving all supported preferences",async()=>{const {services:s}=await login();const created=await s.profiles.createProfile({name:"Mina",avatarKey:"echo",isKids:true});expect(created.avatarKey).toBe("echo");expect(created.isKids).toBe(true);const updated=await s.profiles.updateProfile(created.id,{name:"Mina TV",avatarKey:"frame",isKids:false,preferences:{autoplay:false,reducedMotion:true,language:"fr",playbackQuality:"high",maturityRating:"PG"}});expect(updated.id).toBe(created.id);expect(updated.preferences).toMatchObject({autoplay:false,reducedMotion:true,language:"fr",playbackQuality:"high",maturityRating:"PG"});expect((await s.profiles.selectProfile(created.id)).name).toBe("Mina TV");await s.profiles.deleteProfile(created.id);expect((await s.profiles.listProfiles()).some(p=>p.id===created.id)).toBe(false);await expect(s.profiles.selectProfile(created.id)).rejects.toMatchObject({code:"NOT_FOUND"});});
 it("keeps mutation responses separate from the service's in-memory data",async()=>{const {services:s}=await login();const list=await s.profiles.listProfiles();list[0].name="Tampered";expect((await s.profiles.listProfiles())[0].name).toBe("Main");});
 it("requires a correct demo PIN before selecting the matching locked profile and never returns a stored PIN",async()=>{const {services:s}=await login();await expect(s.profiles.selectProfile("mock-profile-kids")).rejects.toThrow();expect(await s.profiles.verifyPin?.("mock-profile-kids","9999")).toBe(false);expect(await s.profiles.verifyPin?.("mock-profile-kids","1234")).toBe(true);const profile=await s.profiles.selectProfile("mock-profile-kids");expect(profile.id).toBe("mock-profile-kids");expect("pin" in profile).toBe(false);await s.profiles.updateProfile(profile.id,{pin:""});expect((await s.profiles.selectProfile(profile.id)).hasPin).toBe(false);});
 it("validates names and profile limits",async()=>{const {services:s}=await login();await expect(s.profiles.createProfile({name:" "})).rejects.toThrow();for(const name of ["A","B","C"])await s.profiles.createProfile({name});await expect(s.profiles.createProfile({name:"D"})).rejects.toThrow();});
 it("recovery does not enumerate accounts and reset links are single use in the demo",async()=>{const {services:s}=await login();await s.auth.requestPasswordRecovery({email:"unknown@flurzi.example"});await expect(s.auth.resetPassword({token:"expired",newPassword:"fictional-only"})).rejects.toThrow();await s.auth.resetPassword({token:"mock-reset",newPassword:"fictional-only"});expect(await s.auth.getCurrentSession()).toBeNull();await expect(s.auth.resetPassword({token:"mock-reset",newPassword:"fictional-only"})).rejects.toThrow();});
});

describe("session and onboarding edge cases",()=>{
 it("maps expired sessions and API failures to their existing model states",async()=>{
  const {result}=await login();result.session.expiresAt="2000-01-01T00:00:00.000Z";expect(sessionState(result,true).status).toBe("session-expired");
  for(const [code,status] of [["UNAUTHENTICATED","unauthenticated"],["SESSION_EXPIRED","session-expired"],["EMAIL_VERIFICATION_REQUIRED","email-verification-required"],["SUBSCRIPTION_REQUIRED","subscription-required"],["SERVICE_UNAVAILABLE","service-unavailable"]])expect(failedSession({code,message:"Safe message"},false).status).toBe(status);
 });
 it("does not permit cancelled mock preferences to skip subscription onboarding",async()=>{const {services:s}=await login();await s.subscriptions.changePlan("mock-essential");const cancelled=await s.subscriptions.cancelSubscription();expect(canPreviewProfiles(true,cancelled,await s.subscriptions.getEntitlement())).toBe(false);});
 it("blocks profile access before verification and clears mock sessions on sign out",async()=>{const s=createMockServices();await s.auth.register({email:"pending@flurzi.example",password:"fictional-only"});await expect(s.profiles.listProfiles()).rejects.toMatchObject({code:"EMAIL_VERIFICATION_REQUIRED"});await s.auth.logout();expect(await s.auth.getCurrentSession()).toBeNull();await expect(s.profiles.listProfiles()).rejects.toMatchObject({code:"UNAUTHENTICATED"});});
});

describe("entry destination paths",()=>{
 it("returns to eligible internal routes with the original filters and fragment",()=>{
  expect(safeEntryDestination("/browse/titles/demo?season=2#episodes")).toBe("/browse/titles/demo?season=2#episodes");
  expect(safeEntryDestination("/rewards/ads")).toBe("/rewards/ads");
  expect(safeEntryDestination("/checkout/mock-plan")).toBe("/checkout/mock-plan");
 });
 it("rejects external URLs, traversal, and paths outside the viewer entry flow",()=>{
  for(const path of [
   "https://example.com/browse","//example.com/browse","/\\example.com",
   "/browse/../admin","/browse/%2e%2e/admin","/browse/%252e%252e/admin",
   "/browse/%2F%2Fexample.com","/admin","/profiles","/browser","/watch/%FF",
  ])expect(safeEntryDestination(path)).toBeNull();
 });
});
