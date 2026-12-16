import type { RoomEvent, RoomService, RoomSnapshot } from "@/lib/rooms";
import { validSnapshot } from "@/lib/rooms";
import type { MatchingSession, StoryMatchService } from "@/lib/storymatch";
import { validateMatchingSession } from "@/lib/storymatch";
import { endpoint, failure, transport } from "./http";

// Optional bindings for typed operations without a specified REST path.
// The selected viewer is a scope check. Only the backend cookie authenticates.
function gateway(url:string, profileId:string) {
  const request = transport(url);
  return <T>(operation:string, input:object = {}, empty=false) =>
    request<T>("",{method:"POST",body:{operation,profileId,input},empty});
}

export function createMatchService(url:string, profileId:string): StoryMatchService {
  const call = gateway(url,profileId);
  const read = (session:MatchingSession,id?:string) => {
    if (session?.isPreview !== false) throw failure("ACCESS_DENIED");
    return validateMatchingSession(session,profileId,id);
  };
  const update = async (operation:string,input:{id?:string} & Record<string,unknown>) =>
    read(await call(operation,input),input.id);
  return {
    async capabilities(){
      const result = await call<Awaited<ReturnType<StoryMatchService["capabilities"]>>>("capabilities");
      if (result?.isPreview !== false) throw failure("ACCESS_DENIED");
      return result;
    },
    list:async()=> (await call<MatchingSession[]>("list")).map(item=>read(item)),
    create:input=>update("create",input),
    get:id=>update("get",{id}),
    submitPreferences:(id,participantId,preferences,revision)=>update("submitPreferences",{id,participantId,preferences,revision}),
    generateResults:(id,revision)=>update("generateResults",{id,revision}),
    shortlist:(id,candidateId,selected,revision)=>update("shortlist",{id,candidateId,selected,revision}),
    vote:(id,participantId,candidateId,revision)=>update("vote",{id,participantId,candidateId,revision}),
    finalize:(id,candidateId,revision)=>update("finalize",{id,candidateId,revision}),
    leave:id=>call("leave",{id},true),
    end:(id,revision)=>update("end",{id,revision}),
    resolveInvitation:code=>update("resolveInvitation",{code}),
    join:code=>update("join",{code}),
  };
}

export function createRoomService(url:string, events:string, profileId:string): RoomService {
  const call = gateway(url,profileId);
  const read = (snapshot:RoomSnapshot,id?:string) => {
    if (snapshot?.isPreview !== false || snapshot.participants.some(p=>p.simulated)) throw failure("ACCESS_DENIED");
    return validSnapshot(snapshot,profileId,id);
  };
  const update = async (operation:string,input:object,id?:string) => read(await call(operation,input),id);
  return {
    async configuration(){
      const result = await call<Awaited<ReturnType<RoomService["configuration"]>>>("configuration");
      if (result?.isPreview !== false) throw failure("ACCESS_DENIED");
      return result;
    },
    async list(){
      const data = await call<Awaited<ReturnType<RoomService["list"]>>>("list");
      for (const item of [...data.current,...data.invitations??[],...data.history??[]]) read(item);
      return data;
    },
    create:input=>update("create",input),
    resolveInvitation:code=>update("resolveInvitation",{code}),
    join:code=>update("join",{code}),
    getSnapshot:id=>update("getSnapshot",{id},id),
    leave:id=>call("leave",{id},true),
    setReady:(id,ready)=>update("setReady",{id,ready},id),
    start:id=>update("start",{id},id),
    sendPlaybackIntent:(id,intent)=>update("sendPlaybackIntent",{id,intent},id),
    sendReaction:(id,reaction)=>call("sendReaction",{id,reaction},true),
    end:id=>update("end",{id},id),
    reconnect:id=>update("reconnect",{id},id),
    subscribe(id,onEvent,onError){
      const target = endpoint(events);
      target.search = new URLSearchParams({id,profileId}).toString();
      const stream = new EventSource(target,{withCredentials:true});
      let closed = false;
      let revision = -1;
      function dispose() {
        closed = true;
        clearTimeout(timeout);
        stream.close();
      }
      function lost() {
        if (closed) return;
        dispose();
        onError(failure("SYNC_UNAVAILABLE"));
      }
      const timeout = setTimeout(lost,20_000);
      stream.onerror = lost;
      stream.onmessage = message => {
        if (closed) return;
        try {
          const event: RoomEvent = JSON.parse(message.data);
          if (event.type === "snapshot") {
            const snapshot = read(event.snapshot,id);
            if (snapshot.revision <= revision) return;
            revision = snapshot.revision;
            clearTimeout(timeout);
          } else if (event.type !== "reaction" || revision < 0 || event.roomId !== id ||
            !Number.isSafeInteger(event.revision) || !["applause","laughter","surprise","heart"].includes(event.reaction)) {
            return lost();
          }
          onEvent(event);
        } catch { lost(); }
      };
      return dispose;
    },
  };
}
