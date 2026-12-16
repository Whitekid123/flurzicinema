import {afterEach,describe,expect,it,vi} from "vitest";
import {createHttpServices} from "@/lib/api/http-services";
import {createMatchService,createRoomService} from "@/lib/api/experience-http";
import {endpoint,transport} from "@/lib/api/http";

const base="https://api.example.test/v1";
const auth={user:{id:"u",emailVerified:true},account:{id:"a",emailVerified:true},
  session:{id:"s",userId:"u",accountId:"a",isMock:false,expiresAt:"2099-01-01T00:00:00Z"}};
const api=(body:unknown,status=200)=>createHttpServices(base,async()=>Response.json(body,{status}));
afterEach(()=>{vi.unstubAllGlobals();vi.useRealTimers();});

describe("production cookie transport",()=>{
  it.each(["http://api.test","https://u:p@api.test","https://api.test?token=value","https://api.test#x"])("rejects unsafe origin %s",url=>{
    expect(()=>endpoint(url)).toThrow();
  });
  it("posts login credentials only in the body without redirects or caching",async()=>{
    const send=vi.fn<typeof fetch>().mockResolvedValue(Response.json(auth));
    const input={email:"viewer@example.test",password:"local-only"};
    expect(await createHttpServices(base,send).auth.login(input)).toEqual(auth);
    const [url,init]=send.mock.calls[0];
    expect(String(url)).toBe(base+"/auth/login");
    expect(init).toMatchObject({method:"POST",body:JSON.stringify(input),credentials:"include",cache:"no-store",redirect:"error"});
    expect(init?.headers).toHaveProperty("X-Requested-With");
  });
  it.each([{isMock:true},{userId:"wrong"},{expiresAt:"invalid"},{accountId:"wrong"}])("rejects inconsistent session %o",async change=>{
    await expect(api({...auth,session:{...auth.session,...change}}).auth.getCurrentSession()).rejects.toMatchObject({code:"ACCESS_DENIED"});
  });
  it("distinguishes signed out, expired and pending verification",async()=>{
    await expect(api({},401).auth.getCurrentSession()).resolves.toBeNull();
    await expect(api({code:"SESSION_EXPIRED"},401).auth.getCurrentSession()).rejects.toMatchObject({code:"SESSION_EXPIRED"});
    await expect(api({},202).auth.register({email:"a",password:"b"})).rejects.toMatchObject({code:"EMAIL_VERIFICATION_REQUIRED"});
  });
  it("restores only a server-selected profile belonging to the verified account",async()=>{
    const selectedProfile={id:"p",accountId:"a",isKids:false,hasPin:true,preferences:{}};
    await expect(api({...auth,selectedProfile}).auth.getCurrentSession()).resolves.toMatchObject({selectedProfile});
    await expect(api({...auth,selectedProfile:{...selectedProfile,accountId:"other"}}).auth.getCurrentSession()).rejects.toMatchObject({code:"ACCESS_DENIED"});
  });
  it("encodes search and keeps paging",async()=>{
    const send=vi.fn<typeof fetch>().mockResolvedValue(Response.json({items:[],total:0}));
    await createHttpServices(base,send).catalog.search("A & B",{page:3});
    const url=new URL(String(send.mock.calls[0][0]));
    expect(url.searchParams.get("q")).toBe("A & B");
    expect(url.searchParams.get("page")).toBe("3");
  });
  it("never exposes an upstream message",async()=>{
    await expect(api({message:"sensitive details"},500).auth.getAccount()).rejects.toMatchObject({message:"Unable to complete this request."});
  });
  it("refuses the wrong profile and unlicensed sources",async()=>{
    await expect(api([{profileId:"other",titleId:"t"}]).watchlist.listWatchlist("p")).rejects.toMatchObject({code:"ACCESS_DENIED"});
    await expect(api({profileId:"p",titleId:"t",isLicensed:false,manifestUrl:"https://media.test"}).playback.getPlaybackMetadata("t",undefined,{profileId:"p"})).rejects.toMatchObject({code:"ACCESS_DENIED"});
    await expect(api({accountId:"a",canStream:"false"}).subscriptions.getEntitlement()).rejects.toMatchObject({code:"ACCESS_DENIED"});
  });
  it("accepts confirmed deletes and refuses traversal",async()=>{
    const send=vi.fn<typeof fetch>().mockResolvedValue(new Response(null,{status:204}));
    const service=createHttpServices(base,send);
    await service.watchlist.removeFromWatchlist("p","t");
    expect(String(send.mock.calls[0][0])).toBe(base+"/watchlist/t?profileId=p");
    expect(send.mock.calls[0][1]?.method).toBe("DELETE");
    await expect(service.catalog.getTitle("..")).rejects.toMatchObject({code:"VALIDATION"});
    expect(send).toHaveBeenCalledTimes(1);
  });
  it("aborts stalled fetch and does not retry a write",async()=>{
    vi.useFakeTimers();
    const send=vi.fn<typeof fetch>((_,opts)=>new Promise((_,reject)=>opts?.signal?.addEventListener("abort",()=>reject(new Error()))));
    const check=expect(transport(base,send)("/x",{method:"POST"})).rejects.toMatchObject({code:"TIMEOUT"});
    await vi.advanceTimersByTimeAsync(20001);await check;
    expect(send).toHaveBeenCalledTimes(1);
  });
  it("forwards revisions and omits local guests",async()=>{
    const send=vi.fn<typeof fetch>().mockResolvedValue(Response.json({code:"CONFLICT"},{status:409}));
    vi.stubGlobal("fetch",send);
    const service=createMatchService(base,"p");
    expect(service.addLocalParticipant).toBeUndefined();
    await expect(service.vote("s","v","c",4)).rejects.toMatchObject({code:"CONFLICT"});
    expect(JSON.parse(String(send.mock.calls[0][1]?.body))).toEqual({operation:"vote",profileId:"p",input:{id:"s",participantId:"v",candidateId:"c",revision:4}});
  });
  it("closes a mis-scoped room stream and suppresses late events",()=>{
    const close=vi.fn(),receive=vi.fn(),lost=vi.fn();
    let source:EventSource;
    vi.stubGlobal("EventSource",class{close=close;constructor(){source=this as unknown as EventSource;}});
    const stop=createRoomService(base,base+"/events","p").subscribe("r",receive,lost);
    const invalid=new MessageEvent("message",{data:JSON.stringify({type:"snapshot",snapshot:{isPreview:true}})});
    source!.onmessage!(invalid);stop();source!.onmessage!(invalid);
    expect(close).toHaveBeenCalled();expect(lost).toHaveBeenCalledTimes(1);expect(receive).not.toHaveBeenCalled();
  });
});
