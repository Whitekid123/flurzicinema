// Browser-only walkthrough. No credentials, entitlements or payment data are
// sent to a server. The only network resource is the public viewer catalog.
import { readViewer, setViewer } from "../test-viewer";
import { getSnapshot, mainProfileId, parseSnapshot, profileKey, storeStories } from "../saved-stories-store";
import type { ViewerProfile, WatchlistItem } from "@/types/streaming";
import type { AuthResult, ServiceRegistry } from "./services";
import { ErrorCodes, ServiceError } from "./errors";
import { emptyPage } from "./pagination";
import { viewerCatalog, getViewerTrending } from "./viewer-catalog";

const accountId = "viewer-account";
const stateKey = "flurzi:viewer-settings";
const limit = 5;
type Settings = {
  name: string;
  profiles: ViewerProfile[];
  selected: string;
  started: string;
  sessionId: string;
};
let memory: Settings | undefined;
const approved = new Set<string>();
const invalid = (message: string) => new ServiceError({ code: ErrorCodes.VALIDATION, message });
async function unavailable(): Promise<never> {
  throw new ServiceError({ code: ErrorCodes.SERVICE_UNAVAILABLE, message: "This action requires a connected account service." });
}

function save(value: Settings) {
  memory = value;
  try { sessionStorage.setItem(stateKey, JSON.stringify(value)); } catch { /* Keep this visit in memory. */ }
  return value;
}
function settings(): Settings {
  if (memory) return memory;
  try {
    const raw = JSON.parse(sessionStorage.getItem(stateKey) || "null");
    if (raw?.profiles?.some((p: ViewerProfile) => p.id === mainProfileId) && raw.sessionId) {
      memory = raw as Settings;
      return memory;
    }
  } catch { /* A previous tab state may be unreadable. */ }
  const started = new Date().toISOString();
  return save({
    name: "Viewer", selected: mainProfileId, sessionId: crypto.randomUUID(), started,
    profiles: [{
      id: mainProfileId, name: "Main", avatarKey: "amber", isKids: false, accountId,
      hasPin: false, createdAt: started, preferences: { language: "en", playbackQuality: "auto", autoplay: true },
    }],
  });
}
function session(): AuthResult | null {
  const state = readViewer();
  if (state === "guest") return null;
  const data = settings();
  const identity = { email: "viewer@flurzi.example", displayName: data.name, emailVerified: true };
  const account = { ...identity, id: accountId, createdAt: data.profiles[0].createdAt };
  return {
    account, user: { ...identity, id: "viewer", roles: ["viewer"] },
    session: {
      id: data.sessionId, userId: "viewer", accountId, isMock: false, isTestViewer: true,
      createdAt: data.started, expiresAt: new Date(Date.parse(data.started) + 86400000).toISOString(),
    },
    selectedProfile: state === "watching" ? data.profiles.find(p => p.id === data.selected) ?? null : null,
  };
}
function requireViewer() {
  const result = session();
  if (!result || Date.parse(result.session.expiresAt) <= Date.now()) {
    throw new ServiceError({ code: ErrorCodes.UNAUTHENTICATED, message: "Sign in to continue." });
  }
  return result;
}
function profile(id: string) {
  requireViewer();
  const value = settings().profiles.find(p => p.id === id);
  if (!value) throw invalid("Choose a profile to continue.");
  return value;
}
function cleanName(name: string) {
  if (!name.trim() || name.trim().length > 24) throw invalid("Enter a profile name of up to 24 characters.");
  return name.trim();
}
function checkPin(pin?: string) {
  if (pin && pin !== "1234") throw invalid("Use the test PIN 1234. Personal PINs cannot be stored here.");
}
function saved(id: string): WatchlistItem[] {
  if (requireViewer().selectedProfile?.id !== id) throw invalid("Choose this profile first.");
  const titles = parseSnapshot(getSnapshot(profileKey(id)));
  return titles.map(titleId => ({
    titleId, id: id + ":" + titleId, profileId: id, addedAt: settings().started,
  }));
}

export const viewerServices: ServiceRegistry = {
  auth: {
    async login(input) {
      if (input.email !== "demo@flurzi.example" || input.password !== "preview-only") throw invalid("Use the supplied test credentials.");
      approved.clear();
      save({ ...settings(), started: new Date().toISOString(), sessionId: crypto.randomUUID() });
      setViewer("choosing");
      return requireViewer();
    },
    async getCurrentSession() { return session(); },
    async logout() { approved.clear(); setViewer("guest"); },
    async getAccount() { return requireViewer().account; },
    async updateAccount({ displayName }) {
      requireViewer();
      if (!displayName.trim() || displayName.length > 80) throw invalid("Enter your display name.");
      save({ ...settings(), name: displayName.trim() });
      return requireViewer().account;
    },
    register: unavailable, verifyEmail: unavailable, resendVerificationEmail: unavailable,
    requestPasswordRecovery: unavailable, resetPassword: unavailable,
  },
  profiles: {
    async listProfiles() { requireViewer(); return structuredClone(settings().profiles); },
    async createProfile(input) {
      requireViewer();
      const data = settings();
      if (data.profiles.length >= limit) throw invalid("The profile limit has been reached.");
      checkPin(input.pin);
      const item: ViewerProfile = {
        id: crypto.randomUUID(), accountId, name: cleanName(input.name), avatarKey: input.avatarKey || "orbit",
        isKids: !!input.isKids, hasPin: !!input.pin, createdAt: new Date().toISOString(),
        preferences: { language: "en", playbackQuality: "auto", autoplay: !input.isKids },
      };
      save({ ...data, profiles: [...data.profiles, item] });
      return item;
    },
    async updateProfile(id, input) {
      const old = profile(id);
      checkPin(input.pin);
      const updated = {
        ...old, name: cleanName(input.name ?? old.name), avatarKey: input.avatarKey ?? old.avatarKey,
        hasPin: input.pin === undefined ? old.hasPin : !!input.pin,
        preferences: { ...old.preferences, ...input.preferences },
      };
      approved.delete(id);
      save({ ...settings(), profiles: settings().profiles.map(p => p.id === id ? updated : p) });
      return updated;
    },
    async deleteProfile(id) {
      profile(id);
      if (id === mainProfileId) throw invalid("Keep the main profile for sign-in.");
      const data = settings();
      approved.delete(id);
      storeStories(profileKey(id), []);
      save({ ...data, profiles: data.profiles.filter(p => p.id !== id) });
      if (data.selected === id) setViewer("choosing");
    },
    async verifyPin(id, pin) {
      approved.delete(id);
      if (!profile(id).hasPin || pin !== "1234") return false;
      approved.add(id);
      return true;
    },
    async selectProfile(id) {
      const item = profile(id);
      if (item.hasPin && !approved.delete(id)) throw invalid("Enter the profile PIN.");
      save({ ...settings(), selected: id });
      setViewer("watching");
      return item;
    },
  },
  catalog: viewerCatalog,
  recommendations: {
    async listNotifications(page) { requireViewer(); return emptyPage(page?.pageSize); },
    markNotificationRead: unavailable,
    async getHomeRails(id) {
      if (profile(id).isKids) return [];
      const [trending, movies, series] = await Promise.all([
        getViewerTrending(), viewerCatalog.listTitles({ mediaType: "movie", pageSize: 40 }),
        viewerCatalog.listTitles({ mediaType: "series", pageSize: 20 }),
      ]);
      const ranked = new Set(trending.map(t => t.id));
      return [
        { id: "trending", title: "Trending This Week", items: trending },
        { id: "movies", title: "More movies to explore", items: movies.items.filter(t => !ranked.has(t.id)) },
        { id: "series", title: "Series to explore", items: series.items },
      ];
    },
  },
  subscriptions: {
    async listPlans() { return []; },
    async getSubscription() { requireViewer(); return null; },
    async getEntitlement() { requireViewer(); return { accountId, maxProfiles: limit, maxStreams: 0, canStream: false, canDownload: false }; },
    async getBillingHistory(page) { requireViewer(); return emptyPage(page?.pageSize); },
    async listDevices() { requireViewer(); return []; },
    changePlan: unavailable, cancelSubscription: unavailable, revokeDevice: unavailable,
  },
  watchlist: {
    async listWatchlist(id) { return saved(id); },
    async isInWatchlist(id, titleId) { return saved(id).some(item => item.titleId === titleId); },
    async addToWatchlist(id, titleId) {
      if (!await viewerCatalog.getTitle(titleId)) throw invalid("This title is unavailable.");
      const ids = saved(id).map(item => item.titleId);
      if (!ids.includes(titleId)) storeStories(profileKey(id), [...ids, titleId]);
      return saved(id).find(item => item.titleId === titleId)!;
    },
    async removeFromWatchlist(id, titleId) {
      storeStories(profileKey(id), saved(id).map(item => item.titleId).filter(item => item !== titleId));
    },
  },
  playback: {
    async getPlaybackMetadata(titleId, episodeId) { return { titleId, episodeId, captions: [], isLicensed: false }; },
    reportProgress: unavailable, reportCompleted: unavailable,
  },
};
