import type { AuthResult, ServiceRegistry } from "./services";
import type { CatalogTitle, Entitlement, PlaybackMetadata, ViewerProfile, WatchlistItem } from "@/types/streaming";
import type { Page } from "./pagination";
import { ServiceError } from "./errors";
import { failure, segment, transport } from "./http";

function authorized(value: AuthResult) {
  const {user,account,session} = value ?? {};
  if (!session?.id || session.isMock !== false || !user?.id || !account?.id ||
      session.userId !== user.id || session.accountId !== account.id ||
      typeof user.emailVerified !== "boolean" || typeof account.emailVerified !== "boolean" ||
      !Number.isFinite(Date.parse(session.expiresAt))) throw failure("ACCESS_DENIED");
  if (Date.parse(session.expiresAt) <= Date.now()) throw failure("SESSION_EXPIRED");
  const selected = value.selectedProfile;
  if (selected !== undefined && selected !== null) {
    if (selected.accountId !== account.id || !user.emailVerified || !account.emailVerified) throw failure("ACCESS_DENIED");
    profile(selected);
  }
  return {user,account,session,selectedProfile:selected};
}

function title(value: CatalogTitle, id?: string) {
  if (!value?.id || (id && value.id !== id) || typeof value.title !== "string" ||
      !Array.isArray(value.genres) || !Array.isArray(value.cast) || !value.artwork || !value.availability ||
      typeof value.isLicensedForPlayback !== "boolean" ||
      (value.mediaType !== "movie" && (value.mediaType !== "series" || !Array.isArray(value.seasons)))) throw failure();
  return value;
}

function profile(value: ViewerProfile, id?:string) {
  if (!value?.id || !value.accountId || (id && id !== value.id) || typeof value.isKids !== "boolean" ||
      typeof value.hasPin !== "boolean" || !value.preferences) throw failure("ACCESS_DENIED");
  return value;
}

export function createHttpServices(base: string, send: typeof fetch = fetch): ServiceRegistry {
  const request = transport(base, send);
  const post = <T>(path:string, body?:unknown) => request<T>(path,{method:"POST",body});
  const action = (path:string, body?:unknown) => request<void>(path,{method:"POST",body,empty:true});
  const remove = (path:string, query?:object) => request<void>(path,{method:"DELETE",query,empty:true});
  const profiles = (id:string) => "/profiles/"+segment(id);
  const titles = (id:string) => "/titles/"+segment(id);
  const page = async (path:string,query?:object) => {
    const data = await request<Page<CatalogTitle>>(path,{query});
    if (!Array.isArray(data?.items) || !Number.isInteger(data.total)) throw failure();
    data.items.forEach(item=>title(item));
    return data;
  };
  const listWatchlist = async (profileId:string) => {
    const items = await request<WatchlistItem[]>("/watchlist",{query:{profileId}});
    if (!Array.isArray(items) || items.some(item=>item.profileId !== profileId || !item.titleId)) throw failure("ACCESS_DENIED");
    return items;
  };
  const displayNameUrl = process.env.NEXT_PUBLIC_FLURZI_DISPLAY_NAME_URL;
  const planning = process.env.NEXT_PUBLIC_FLURZI_PLANNING_URL;
  return {
    auth: {
      register:async input=>authorized(await post("/auth/register",input)),
      login:async input=>authorized(await post("/auth/login",input)),
      logout:()=>action("/auth/logout"),
      async getCurrentSession() {
        try {
          const result = await request<AuthResult|null>("/auth/session");
          return result === null ? null : authorized(result);
        } catch (error) {
          if (error instanceof ServiceError && error.code === "UNAUTHENTICATED") return null;
          throw error;
        }
      },
      verifyEmail:token=>action("/auth/verify-email",{token}),
      resendVerificationEmail:()=>action("/auth/resend-verification"),
      requestPasswordRecovery:input=>action("/auth/password-recovery",input),
      resetPassword:input=>action("/auth/reset-password",input),
      getAccount:()=>request("/account"),
      ...(displayNameUrl && {async updateAccount(input:{displayName:string}) {
        const displayName = input.displayName.trim();
        if (!displayName || displayName.length > 80) throw failure("VALIDATION");
        return transport(displayNameUrl,send)<AuthResult["account"]>("",{method:"PATCH",body:{displayName}});
      }}),
    },
    profiles:{
      listProfiles:async()=> (await request<ViewerProfile[]>("/profiles")).map(item=>profile(item)),
      createProfile:async input=>profile(await post("/profiles",input)),
      updateProfile:async(id,input)=>profile(await request(profiles(id),{method:"PATCH",body:input}),id),
      deleteProfile:id=>remove(profiles(id)),
      selectProfile:async id=>profile(await post(profiles(id)+"/select"),id),
      verifyPin:async(id,pin)=>(await post<{ok:boolean}>(profiles(id)+"/verify-pin",{pin})).ok === true,
    },
    catalog:{
      listTitles:query=>page("/titles",query),
      async getTitle(id) {
        try {
          const result = await request<CatalogTitle|null>(titles(id));
          return result === null ? null : title(result,id);
        } catch(error) {
          if(error instanceof ServiceError && error.code === "NOT_FOUND") return null;
          throw error;
        }
      },
      search:(q,query)=>page("/titles/search",{...query,q}),
      listGenres:()=>request("/genres"),
      listRecommendations:async(id,profileId)=>(await request<CatalogTitle[]>(titles(id)+"/recommendations",{query:{profileId}})).map(item=>title(item)),
      getContinueWatching:profileId=>request("/watching",{query:{profileId}}),
      getViewingHistory:(profileId,query)=>request("/history",{query:{...query,profileId}}),
    },
    subscriptions:{
      listPlans:()=>request("/plans"),
      getSubscription:()=>request("/subscription"),
      async getEntitlement() {
        const data = await request<Entitlement>("/entitlement");
        if (!data?.accountId || typeof data.canStream !== "boolean") throw failure("ACCESS_DENIED");
        return data;
      },
      getBillingHistory:query=>request("/billing",{query}),
      changePlan:planId=>post("/subscription/change-plan",{planId}),
      cancelSubscription:()=>post("/subscription/cancel"),
      listDevices:()=>request("/devices"),
      revokeDevice:id=>remove("/devices/"+segment(id)),
    },
    watchlist:{
      listWatchlist,
      async addToWatchlist(profileId,titleId) {
        const item = await request<WatchlistItem>("/watchlist",{method:"POST",query:{profileId},body:{titleId}});
        if (item?.profileId !== profileId || item.titleId !== titleId) throw failure("ACCESS_DENIED");
        return item;
      },
      removeFromWatchlist:(profileId,id)=>remove("/watchlist/"+segment(id),{profileId}),
      isInWatchlist:async(profileId,id)=>(await listWatchlist(profileId)).some(item=>item.titleId===id),
    },
    playback:{
      ...(planning && {getDataPlanningMetadata:({signal,...identity})=>transport(planning,send)("",{query:identity,signal})}),
      async getPlaybackMetadata(titleId,episodeId,context) {
        const profileId = context?.profileId;
        if (!profileId) throw failure("ACCESS_DENIED");
        const data = await request<PlaybackMetadata>("/playback/"+segment(titleId),{query:{episodeId,profileId},signal:context.signal});
        if (data?.profileId !== profileId || data.titleId !== titleId || data.episodeId !== episodeId ||
            data.isLicensed !== true || !data.playbackSessionId || !(Date.parse(data.expiresAt??"")>Date.now())) throw failure("ACCESS_DENIED");
        return data;
      },
      reportProgress:input=>post("/playback/progress",input),
      reportCompleted:(titleId,episodeId,context)=>action("/playback/completed",{titleId,episodeId,...context}),
    },
    recommendations:{
      listNotifications:query=>request("/notifications",{query}),
      markNotificationRead:id=>action("/notifications/"+segment(id)+"/read"),
      getHomeRails:profileId=>request("/home",{query:{profileId}}),
    },
  };
}
